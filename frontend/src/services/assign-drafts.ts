/**
 * Bozze delle mail dell'Assegna (prova di dicembre 2026, interruttore PH_ASSEGNA_BOZZE in lib/features.ts).
 *
 * Con l'interruttore acceso l'Assegna (services/practices-v2/commands.ts) manda le notifiche in-app come sempre ma
 * NON mette mail nell'outbox: crea qui UNA bozza con gli stessi destinatari che avrebbero ricevuto la mail automatica
 * (Cc = destinatari per conoscenza della policy). Chi ha assegnato la apre in Gmail, la invia a mano e ne segna l'esito
 * (inviata o no, destinatari cambiati, testo cambiato): i conteggi servono a decidere se riattivare l'invio automatico.
 *
 * La collezione assign_drafts è separata dall'outbox e il worker non la legge: spegnendo l'interruttore nessuna bozza
 * parte. Le bozze le leggono tutti gli utenti attivi; l'esito lo segnano chi ha assegnato e l'ADMIN.
 */
import { ObjectId, type Db, type Filter } from "mongodb";
import type {
  AssignDraftCloseRequest,
  AssignDraftCountsDTO,
  AssignDraftDTO,
  AssignDraftListResponse,
  AssignDraftStatus,
  GroupId,
  SelectValue,
  UserDTO,
} from "@/lib/contract";
import { HttpError } from "@/lib/http-error";
import { groupsLabel } from "@/lib/practice/labels";
import { store } from "@/lib/store/db";
import type { OperationContext } from "@/lib/store/transaction";
import type { AssignDraftDoc, PracticeDoc } from "@/lib/store/types";

export const ASSIGN_DRAFT_LIMIT_DEFAULT = 100;
export const ASSIGN_DRAFT_LIMIT_MAX = 500;
const STATUSES: readonly AssignDraftStatus[] = ["DA_INVIARE", "INVIATA", "NON_INVIATA"];

/* ---------- testo ---------- */

export interface AssignDraftText {
  codiceSito: string;
  nomeSito: string;
  /** Etichetta del Cliente Finale della pratica ("" se manca). */
  clienteFinale: string;
  groups: readonly GroupId[];
  /** Scritte dal PM nella finestra Assegna; mancanti → segnaposto da completare in Gmail. */
  lavorazione: string | null;
  /** AAAA-MM-GG. */
  forecast: string | null;
  link: string;
}

export const LAVORAZIONE_PLACEHOLDER = "{LAVORAZIONE DA INSERIRE}";
export const FORECAST_PLACEHOLDER = "{FORECAST DA INSERIRE}";

const itDay = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
const joined = (...parts: string[]) => parts.map((p) => p.trim()).filter(Boolean).join(" ");

/** Testo deciso da M l'11/12/2026: "[Codice sito] [Nome sito] - Assegnazione [gruppi] [Cliente Finale]". */
export function assignDraftSubject(t: Pick<AssignDraftText, "codiceSito" | "nomeSito" | "clienteFinale" | "groups">): string {
  return `${joined(t.codiceSito, t.nomeSito)} - ${joined("Assegnazione", groupsLabel(t.groups), t.clienteFinale)}`;
}

/** Testo semplice deciso da M (11/12/2026), più il link alla pratica. La nota dell'Assegna non entra nella mail. */
export function assignDraftBody(t: AssignDraftText): string {
  const lavorazione = t.lavorazione?.trim() || LAVORAZIONE_PLACEHOLDER;
  const forecast = t.forecast ? itDay(t.forecast) : FORECAST_PLACEHOLDER;
  return [
    "Ciao,",
    `la presente per assegnarti ${lavorazione} del sito ${joined(t.codiceSito, t.nomeSito, t.clienteFinale)}.`,
    "",
    `Il forecast è ${forecast}.`,
    "",
    `Apri la pratica: ${t.link}`,
    "",
    "Grazie",
  ].join("\n");
}

/** Etichetta di un valore di lista (la lista del gestore prevale su quella comune); "Altro" → il testo scritto. */
export async function selectLabelOf(
  ctx: Pick<OperationContext, "db" | "session">,
  templateId: PracticeDoc["templateId"],
  listId: string | undefined,
  v: SelectValue | null | undefined
): Promise<string> {
  if (!v?.code) return "";
  if (v.code === "ALTRO" && v.otherText?.trim()) return v.otherText.trim();
  if (!listId) return v.code;
  const lists = await store.lists(ctx.db).find({ listId, templateId: { $in: [templateId, null] } }, { session: ctx.session }).toArray();
  const list = lists.find((l) => l.templateId === templateId) ?? lists[0];
  return list?.items.find((i) => i.code === v.code)?.label ?? v.code;
}

/* ---------- creazione (dentro la transazione dell'Assegna) ---------- */

export interface NewAssignDraft {
  eventKey: string;
  practice: Pick<PracticeDoc, "_id" | "templateId">;
  revision: number;
  codiceSito: string;
  nomeSito: string;
  gestore: string;
  clienteFinale: string;
  actor: Pick<UserDTO, "id" | "name">;
  groups: GroupId[];
  note: string | null;
  lavorazione: string | null;
  forecast: string | null;
  recipients: AssignDraftDoc["recipients"];
  link: string;
}

/** Una bozza per Assegna, idempotente sull'eventKey (un ritentativo della stessa operazione non la duplica). */
export async function createAssignDraft(ctx: Pick<OperationContext, "db" | "session" | "now">, d: NewAssignDraft): Promise<void> {
  const lavorazione = d.lavorazione?.trim() || null;
  const text: AssignDraftText = { codiceSito: d.codiceSito, nomeSito: d.nomeSito, clienteFinale: d.clienteFinale, groups: d.groups, lavorazione, forecast: d.forecast, link: d.link };
  const doc: Omit<AssignDraftDoc, "_id"> = {
    eventKey: d.eventKey,
    practiceId: d.practice._id,
    templateId: d.practice.templateId,
    revision: d.revision,
    codiceSito: d.codiceSito,
    nomeSito: d.nomeSito,
    gestore: d.gestore,
    actorId: new ObjectId(d.actor.id),
    actorName: d.actor.name,
    groups: d.groups,
    note: d.note?.trim() || null,
    clienteFinale: d.clienteFinale || null,
    lavorazione,
    forecast: d.forecast,
    // Prima i destinatari diretti, poi quelli per conoscenza; per nome.
    recipients: [...d.recipients].sort((x, y) => Number(x.perConoscenza) - Number(y.perConoscenza) || x.name.localeCompare(y.name, "it")),
    subject: assignDraftSubject(text),
    body: assignDraftBody(text),
    link: d.link,
    createdAt: ctx.now,
    status: "DA_INVIARE",
    closedAt: null,
    closedById: null,
    closedByName: null,
    recipientsChanged: null,
    textChanged: null,
    comment: null,
  };
  await store.assignDrafts(ctx.db).updateOne({ eventKey: d.eventKey }, { $setOnInsert: { _id: new ObjectId(), ...doc } }, { upsert: true, session: ctx.session });
}

/* ---------- lettura ---------- */

const canClose = (d: AssignDraftDoc, user: UserDTO) => user.isAdmin || d.actorId.toHexString() === user.id;

export function toAssignDraftDTO(d: AssignDraftDoc, user: UserDTO): AssignDraftDTO {
  return {
    id: d._id.toHexString(),
    createdAt: d.createdAt.toISOString(),
    practiceId: d.practiceId.toHexString(),
    revision: d.revision,
    codiceSito: d.codiceSito,
    nomeSito: d.nomeSito,
    gestore: d.gestore,
    actorId: d.actorId.toHexString(),
    actorName: d.actorName,
    groups: d.groups,
    note: d.note,
    recipients: d.recipients.map((r) => ({ name: r.name, email: r.email, groups: r.groups, perConoscenza: r.perConoscenza })),
    subject: d.subject,
    body: d.body,
    link: d.link,
    status: d.status,
    closedAt: d.closedAt ? d.closedAt.toISOString() : null,
    closedByName: d.closedByName,
    recipientsChanged: d.recipientsChanged,
    textChanged: d.textChanged,
    comment: d.comment,
    canClose: canClose(d, user),
  };
}

export interface AssignDraftQuery {
  practiceId?: ObjectId;
  status?: AssignDraftStatus;
  mine?: boolean;
  limit?: number;
}

/** ?practiceId=<24 hex>&status=DA_INVIARE|INVIATA|NON_INVIATA&mine=true|false&limit=1..500 (400 se non validi). */
export function parseAssignDraftQuery(params: URLSearchParams): AssignDraftQuery {
  const q: AssignDraftQuery = {};
  const practiceId = params.get("practiceId");
  if (practiceId) {
    if (!/^[0-9a-f]{24}$/i.test(practiceId)) throw new HttpError("Parametro practiceId non valido", 400);
    q.practiceId = new ObjectId(practiceId);
  }
  const status = params.get("status");
  if (status) {
    if (!STATUSES.includes(status as AssignDraftStatus)) throw new HttpError("Parametro status non valido", 400);
    q.status = status as AssignDraftStatus;
  }
  const mine = params.get("mine");
  if (mine !== null && mine !== "" && mine !== "true" && mine !== "false") throw new HttpError("Parametro mine non valido", 400);
  if (mine === "true") q.mine = true;
  const rawLimit = params.get("limit");
  if (rawLimit !== null && rawLimit !== "") {
    const limit = Number(rawLimit);
    if (!Number.isInteger(limit) || limit < 1 || limit > ASSIGN_DRAFT_LIMIT_MAX) throw new HttpError("Parametro limit non valido", 400);
    q.limit = limit;
  }
  return q;
}

/** Conteggi su TUTTE le bozze, indipendenti dai filtri dell'elenco. */
export async function countAssignDrafts(db: Db): Promise<AssignDraftCountsDTO> {
  const c = store.assignDrafts(db);
  const [total, daInviare, inviate, nonInviate, destinatariCambiati, testoCambiato] = await Promise.all([
    c.countDocuments({}),
    c.countDocuments({ status: "DA_INVIARE" }),
    c.countDocuments({ status: "INVIATA" }),
    c.countDocuments({ status: "NON_INVIATA" }),
    c.countDocuments({ recipientsChanged: true }),
    c.countDocuments({ textChanged: true }),
  ]);
  return { total, daInviare, inviate, nonInviate, destinatariCambiati, testoCambiato };
}

/** Tutti gli utenti attivi leggono tutte le bozze (decisione di M, 11/12/2026), dalla più recente. */
export async function listAssignDrafts(db: Db, user: UserDTO, q: AssignDraftQuery = {}): Promise<AssignDraftListResponse> {
  const filter: Filter<AssignDraftDoc> = {
    ...(q.practiceId ? { practiceId: q.practiceId } : {}),
    ...(q.status ? { status: q.status } : {}),
    ...(q.mine ? { actorId: new ObjectId(user.id) } : {}),
  };
  const [docs, counts] = await Promise.all([
    store.assignDrafts(db).find(filter).sort({ createdAt: -1, _id: -1 }).limit(q.limit ?? ASSIGN_DRAFT_LIMIT_DEFAULT).toArray(),
    countAssignDrafts(db),
  ]);
  return { items: docs.map((d) => toAssignDraftDTO(d, user)), counts };
}

/* ---------- esito ---------- */

/**
 * PATCH: chi ha assegnato o l'ADMIN segna INVIATA (con le annotazioni) o NON_INVIATA. Si può correggere in seguito:
 * ogni chiamata sostituisce l'esito precedente. Con NON_INVIATA le annotazioni su destinatari e testo non valgono.
 */
export async function closeAssignDraft(db: Db, user: UserDTO, id: string, req: AssignDraftCloseRequest, now: Date = new Date()): Promise<AssignDraftDTO> {
  if (!/^[0-9a-f]{24}$/i.test(id)) throw new HttpError("Bozza non trovata", 404);
  const _id = new ObjectId(id);
  const draft = await store.assignDrafts(db).findOne({ _id });
  if (!draft) throw new HttpError("Bozza non trovata", 404);
  if (!canClose(draft, user)) throw new HttpError("Solo chi ha assegnato la pratica o un amministratore può segnare l'esito", 403);
  const sent = req.status === "INVIATA";
  const updated = await store.assignDrafts(db).findOneAndUpdate(
    { _id },
    {
      $set: {
        status: req.status,
        closedAt: now,
        closedById: new ObjectId(user.id),
        closedByName: user.name,
        recipientsChanged: sent ? req.recipientsChanged === true : null,
        textChanged: sent ? req.textChanged === true : null,
        comment: req.comment?.trim() || null,
      },
    },
    { returnDocument: "after" }
  );
  if (!updated) throw new HttpError("Bozza non trovata", 404);
  return toAssignDraftDTO(updated, user);
}
