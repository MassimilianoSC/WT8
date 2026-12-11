// @vitest-environment node
/**
 * Bozze delle mail dell'Assegna (PH_ASSEGNA_BOZZE, prova di dicembre 2026) sul replica set usa-e-getta:
 *   node scripts/db/mongo-rs.mjs start --port 27021
 *   MONGO_RS_TEST_URL="mongodb://127.0.0.1:27021/?directConnection=true" yarn vitest run tests/server/assign-drafts.test.ts
 *   node scripts/db/mongo-rs.mjs stop
 */
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { MongoClient, ObjectId, type Db } from "mongodb";
import type { GroupId, MembershipDTO, SelectValue, UserDTO } from "@/lib/contract";
import { features } from "@/lib/features";
import { bootstrapStore, store } from "@/lib/store/db";
import type { StoreUserDoc } from "@/lib/store/types";
import { assignPractice, createPractice, deletePractice, type PracticeDeps } from "@/services/practices-v2/commands";
import {
  assignDraftBody,
  assignDraftSubject,
  closeAssignDraft,
  FORECAST_PLACEHOLDER,
  LAVORAZIONE_PLACEHOLDER,
  listAssignDrafts,
  parseAssignDraftQuery,
} from "@/services/assign-drafts";
import { toUserDTO } from "@/services/users-v2";
import { assertDisposableTarget } from "../../scripts/db/guard";

describe("testo della bozza (senza database)", () => {
  it("testo dell'11/12/2026: oggetto e corpo con lavorazione, forecast (gg/mm/aaaa) e link; senza dati, i segnaposto", () => {
    const t = { codiceSito: "MI001", nomeSito: "Milano", clienteFinale: "WIND 3", groups: ["UT_PE", "DL"] as const, link: "https://x/pratiche/1" };
    expect(assignDraftSubject({ ...t, lavorazione: " la VS " })).toBe("MI001 Milano - Assegnazione la VS WIND 3");
    expect(assignDraftSubject({ ...t, lavorazione: "la VS", clienteFinale: "" })).toBe("MI001 Milano - Assegnazione la VS");
    expect(assignDraftSubject({ ...t, lavorazione: null })).toBe(`MI001 Milano - Assegnazione ${LAVORAZIONE_PLACEHOLDER} WIND 3`);
    expect(assignDraftBody({ ...t, lavorazione: "  la VS  ", forecast: "2026-12-20" })).toBe(
      "Ciao,\nla presente per assegnarti la VS del sito MI001 Milano WIND 3.\n\nIl forecast è 20/12/2026.\n\nApri la pratica: https://x/pratiche/1\n\nGrazie"
    );
    const empty = assignDraftBody({ ...t, lavorazione: " ", forecast: null });
    expect(empty).toContain(`assegnarti ${LAVORAZIONE_PLACEHOLDER} del sito`);
    expect(empty).toContain(`Il forecast è ${FORECAST_PLACEHOLDER}.`);
  });

  it("interruttore: spento se manca o non vale true", () => {
    const env = (vars: Record<string, string>) => vars as unknown as NodeJS.ProcessEnv;
    expect(features(env({})).assegnaBozze).toBe(false);
    expect(features(env({ PH_ASSEGNA_BOZZE: "1" })).assegnaBozze).toBe(false);
    expect(features(env({ PH_ASSEGNA_BOZZE: "true" })).assegnaBozze).toBe(true);
  });

  it("parametri dell'elenco: 400 se non validi", () => {
    expect(() => parseAssignDraftQuery(new URLSearchParams("practiceId=xyz"))).toThrow(expect.objectContaining({ status: 400 }));
    expect(() => parseAssignDraftQuery(new URLSearchParams("status=BOH"))).toThrow(expect.objectContaining({ status: 400 }));
    expect(() => parseAssignDraftQuery(new URLSearchParams("mine=si"))).toThrow(expect.objectContaining({ status: 400 }));
    expect(() => parseAssignDraftQuery(new URLSearchParams("limit=501"))).toThrow(expect.objectContaining({ status: 400 }));
    expect(parseAssignDraftQuery(new URLSearchParams("status=INVIATA&mine=true&limit=5"))).toEqual({ status: "INVIATA", mine: true, limit: 5 });
  });
});

const URL_RS = process.env.MONGO_RS_TEST_URL;
describe.skipIf(!URL_RS)("bozze delle mail dell'Assegna sul replica set usa-e-getta", () => {
  let client: MongoClient;
  let db: Db;
  let deps: PracticeDeps;
  const DB = `practicehub_test_drafts_${Date.now()}`;
  const now = new Date("2026-12-11T09:00:00Z");
  const users: Record<string, UserDTO> = {};
  const before = process.env.PH_ASSEGNA_BOZZE;

  const m = (group: MembershipDTO["group"], role: MembershipDTO["role"], leader = false): MembershipDTO => ({ templateId: "INWIT", group, role, leader });
  async function user(key: string, memberships: MembershipDTO[], extra: Partial<StoreUserDoc> = {}): Promise<UserDTO> {
    const doc: StoreUserDoc = { _id: new ObjectId(), email: `${key}@test.local`, name: key, passwordHash: null, status: "active", isAdmin: false, memberships, authVersion: 1, createdAt: now, updatedAt: now, ...extra };
    await store.users(db).insertOne(doc);
    return (users[key] = toUserDTO(doc));
  }
  const base = { templateId: "INWIT" as const, committente: { code: "TODOS" } as SelectValue, clienteFinale: { code: "INWIT" } as SelectValue, codiceG7: "4501", nomeSito: "Milano Centro" };
  const create = (codiceSito: string, by = users.pm) => createPractice(deps, by, { ...base, codiceSito });

  beforeAll(async () => {
    assertDisposableTarget(URL_RS!, DB);
    client = await new MongoClient(URL_RS!).connect();
    db = client.db(DB);
    deps = { client, db, clock: () => now };
    await bootstrapStore(db);
    await user("leader", [m("PM_PERMESSI", "PM", true)]);
    await user("pm", [m("PM_PERMESSI", "PM")]);
    await user("ut", [m("UT_PE", "UT")]);
    await user("pe", [m("UT_PE", "PE")]);
    await user("dl", [m("DL", "DL")]);
    await user("aie", [m("AIE", "AIE")]);
    await user("admin", [], { isAdmin: true });
    await user("utOff", [m("UT_PE", "UT")], { status: "deactivated" });
  });
  afterEach(() => {
    process.env.PH_ASSEGNA_BOZZE = "true";
  });
  afterAll(async () => {
    if (before === undefined) delete process.env.PH_ASSEGNA_BOZZE;
    else process.env.PH_ASSEGNA_BOZZE = before;
    await client?.db(DB).dropDatabase();
    await client?.close();
  });

  it("acceso: notifiche come sempre, nessuna mail in coda, UNA bozza con A e Cc (DL per conoscenza); il ritentativo non la duplica", async () => {
    process.env.PH_ASSEGNA_BOZZE = "true";
    const d = await create("BOZZA1");
    const op = crypto.randomUUID();
    const req = { revision: 1, groups: ["UT_PE"] as GroupId[], note: "Urgente <davvero>", lavorazione: "la VS <plinto>", forecast: "2026-12-20", operationId: op };
    const r = await assignPractice(deps, users.pm, d.id, req);
    const key = `assign:${d.id}:${r.revision}`;

    const notified = (await store.notifications(db).find({ eventKey: key }).toArray()).map((n) => n.userId.toHexString()).sort();
    expect(notified).toEqual([users.ut.id, users.pe.id, users.dl.id].sort());
    expect(await store.outbox(db).countDocuments({ eventKey: key })).toBe(0);

    const drafts = await store.assignDrafts(db).find({ eventKey: key }).toArray();
    expect(drafts).toHaveLength(1);
    const draft = drafts[0];
    expect(draft).toMatchObject({
      revision: r.revision,
      codiceSito: "BOZZA1",
      nomeSito: "Milano Centro",
      actorName: "pm",
      groups: ["UT_PE"],
      note: "Urgente <davvero>",
      clienteFinale: "Inwit",
      lavorazione: "la VS <plinto>",
      forecast: "2026-12-20",
      subject: "BOZZA1 Milano Centro - Assegnazione la VS <plinto> Inwit",
      status: "DA_INVIARE",
      recipientsChanged: null,
      textChanged: null,
    });
    // Testo semplice: niente escape HTML (va in Gmail così com'è); la nota resta nella notifica, non nella mail.
    expect(draft.body).toContain("la presente per assegnarti la VS <plinto> del sito BOZZA1 Milano Centro Inwit.");
    expect(draft.body).toContain("Il forecast è 20/12/2026.");
    expect(draft.body).toContain(`/pratiche/${d.id}`);
    expect(draft.body).not.toContain("Urgente");
    expect(draft.recipients.map((x) => [x.name, x.perConoscenza, x.groups])).toEqual([
      ["pe", false, "UT/PE"],
      ["ut", false, "UT/PE"],
      ["dl", true, "UT/PE"],
    ]);
    // Mai chi assegna, mai gli utenti disattivati.
    expect(draft.recipients.map((x) => x.email)).not.toContain("pm@test.local");
    expect(draft.recipients.map((x) => x.email)).not.toContain("utOff@test.local");

    const again = await assignPractice(deps, users.pm, d.id, req);
    expect(again.revision).toBe(r.revision);
    expect(await store.assignDrafts(db).countDocuments({ practiceId: new ObjectId(d.id) })).toBe(1);
  });

  it("acceso: ogni nuova Assegna ha la sua bozza; senza destinatari la bozza c'è comunque (vuota)", async () => {
    process.env.PH_ASSEGNA_BOZZE = "true";
    const d = await create("BOZZA2");
    const r1 = await assignPractice(deps, users.pm, d.id, { revision: 1, groups: ["AIE"] });
    const r2 = await assignPractice(deps, users.aie, d.id, { revision: r1.revision, groups: ["AIE"] }).catch(() => null);
    // AIE non ha il permesso di assegnare: la seconda la fa il PM leader.
    expect(r2).toBeNull();
    const r3 = await assignPractice(deps, users.leader, d.id, { revision: r1.revision, groups: ["AIE", "DL"] });
    const list = await store.assignDrafts(db).find({ practiceId: new ObjectId(d.id) }).sort({ revision: 1 }).toArray();
    expect(list.map((x) => x.revision)).toEqual([r1.revision, r3.revision]);
    expect(list[1].recipients.map((x) => x.name).sort()).toEqual(["aie", "dl"]);

    const lonely = await user("lonely", [m("PM_PERMESSI", "PM"), m("AIE", "AIE")]);
    await store.users(db).updateOne({ _id: new ObjectId(users.aie.id) }, { $set: { status: "deactivated" } });
    const p = await create("BOZZA3", lonely);
    const r = await assignPractice(deps, lonely, p.id, { revision: 1, groups: ["AIE"] });
    const empty = await store.assignDrafts(db).findOne({ eventKey: `assign:${p.id}:${r.revision}` });
    expect(empty!.recipients).toEqual([]);
    await store.users(db).updateOne({ _id: new ObjectId(users.aie.id) }, { $set: { status: "active" } });
  });

  it("spento: invio automatico come prima, nessuna bozza", async () => {
    process.env.PH_ASSEGNA_BOZZE = "false";
    const d = await create("AUTO1");
    const r = await assignPractice(deps, users.pm, d.id, { revision: 1, groups: ["DL"] });
    const key = `assign:${d.id}:${r.revision}`;
    expect(await store.outbox(db).countDocuments({ eventKey: key })).toBe(1);
    expect(await store.assignDrafts(db).countDocuments({ eventKey: key })).toBe(0);
  });

  it("elenco per tutti, filtri, conteggi; esito solo da chi ha assegnato o dall'ADMIN, correggibile", async () => {
    process.env.PH_ASSEGNA_BOZZE = "true";
    const d = await create("ESITO");
    const r = await assignPractice(deps, users.pm, d.id, { revision: 1, groups: ["DL"] });

    const all = await listAssignDrafts(db, users.ut);
    const mine = all.items.find((x) => x.revision === r.revision && x.practiceId === d.id)!;
    expect(mine).toMatchObject({ canClose: false, status: "DA_INVIARE", recipients: [{ name: "dl", email: "dl@test.local", perConoscenza: false }] });
    expect(all.counts.total).toBe(all.items.length);
    expect((await listAssignDrafts(db, users.pm, { practiceId: new ObjectId(d.id) })).items).toHaveLength(1);
    expect((await listAssignDrafts(db, users.pm, { mine: true })).items.every((x) => x.actorName === "pm")).toBe(true);
    expect((await listAssignDrafts(db, users.pm, { practiceId: new ObjectId(d.id) })).items[0].canClose).toBe(true);

    await expect(closeAssignDraft(db, users.dl, mine.id, { status: "INVIATA" }, now)).rejects.toMatchObject({ status: 403 });
    await expect(closeAssignDraft(db, users.pm, "nonvalido", { status: "INVIATA" }, now)).rejects.toMatchObject({ status: 404 });
    await expect(closeAssignDraft(db, users.pm, new ObjectId().toHexString(), { status: "INVIATA" }, now)).rejects.toMatchObject({ status: 404 });

    const sent = await closeAssignDraft(db, users.pm, mine.id, { status: "INVIATA", recipientsChanged: true, comment: "  mancava un AIE " }, now);
    expect(sent).toMatchObject({ status: "INVIATA", recipientsChanged: true, textChanged: false, comment: "mancava un AIE", closedByName: "pm", closedAt: now.toISOString() });
    let counts = (await listAssignDrafts(db, users.ut)).counts;
    expect(counts).toMatchObject({ inviate: 1, destinatariCambiati: 1, testoCambiato: 0 });
    expect(counts.daInviare).toBe(counts.total - 1);

    // L'ADMIN corregge: non inviata, le annotazioni su destinatari e testo non valgono più.
    const fixed = await closeAssignDraft(db, users.admin, mine.id, { status: "NON_INVIATA", recipientsChanged: true }, now);
    expect(fixed).toMatchObject({ status: "NON_INVIATA", recipientsChanged: null, textChanged: null, comment: null, closedByName: "admin" });
    counts = (await listAssignDrafts(db, users.ut)).counts;
    expect(counts).toMatchObject({ inviate: 0, nonInviate: 1, destinatariCambiati: 0 });
    expect((await listAssignDrafts(db, users.ut, { status: "NON_INVIATA" })).items.map((x) => x.id)).toEqual([mine.id]);
  });

  it("cancellare la pratica toglie anche le sue bozze", async () => {
    process.env.PH_ASSEGNA_BOZZE = "true";
    const d = await create("CANC");
    const r = await assignPractice(deps, users.pm, d.id, { revision: 1, groups: ["DL"] });
    expect(await store.assignDrafts(db).countDocuments({ practiceId: new ObjectId(d.id) })).toBe(1);
    await deletePractice(deps, users.pm, d.id, { revision: r.revision });
    expect(await store.assignDrafts(db).countDocuments({ practiceId: new ObjectId(d.id) })).toBe(0);
  });
});
