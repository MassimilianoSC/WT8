/**
 * Modello Excel dell'import (contratto §12): il file vuoto, con le intestazioni giuste, che l'ADMIN scarica per un
 * gestore e poi ricarica compilato. PURO: nasce dal template compilato, quindi è sempre allineato ai suoi campi.
 *
 * - Foglio "Dati" (il primo: è l'unico che l'import legge): una colonna per ogni campo importabile, cioè i MASTER
 *   non calcolati e non ripetibili (stessa regola di columns.ts). Prima le tre colonne della chiave D-49, poi le
 *   altre nell'ordine della scheda.
 * - Intestazione: l'etichetta del campo quando nel template è unica, altrimenti "flowId etichetta" (D-30: lì conta
 *   il codice). In questo modo mapColumns riconosce ogni colonna del modello.
 * - Foglio "Istruzioni": regole generali e, per ogni colonna, tipo, obbligatorietà e come compilarla.
 * - Foglio "Elenchi": le voci ammesse dei campi a elenco, una colonna per campo.
 */
import * as XLSX from "xlsx";
import { NO_DATE_LABEL, type FieldOccurrenceDTO, type TemplateDTO } from "@/lib/contract";
import { notImportable } from "@/lib/import/columns";
import { MAX_ROWS } from "@/lib/import/sheet";
import { GROUP_LABELS } from "@/lib/practice/labels";
import { IDENTITY_FLOWS } from "@/lib/store/practice-factory";

export const MODEL_SHEETS = { data: "Dati", help: "Istruzioni", lists: "Elenchi" } as const;

const KEY_FLOWS: readonly string[] = [IDENTITY_FLOWS.codiceG7, IDENTITY_FLOWS.codiceSito, IDENTITY_FLOWS.nomeSito];
const NEW_PRACTICE_FLOWS: readonly string[] = Object.values(IDENTITY_FLOWS);

export interface ModelColumn {
  /** Intestazione da scrivere nel foglio "Dati". */
  header: string;
  flowId: string;
  label: string;
  occurrence: FieldOccurrenceDTO;
  /** KEY = serve sempre (chiave D-49); NEW = serve per creare una pratica nuova (D-38). */
  required: "KEY" | "NEW" | null;
}

type ModelTemplate = Pick<TemplateDTO, "occurrences" | "transversal" | "sections">;

/** Colonne del modello, nell'ordine del foglio. */
export function modelColumns(template: ModelTemplate): ModelColumn[] {
  const labelCount = new Map<string, number>();
  for (const o of [...template.occurrences, ...template.transversal]) labelCount.set(o.label.trim(), (labelCount.get(o.label.trim()) ?? 0) + 1);

  const seen = new Set<string>();
  const columns: ModelColumn[] = [];
  for (const o of template.occurrences) {
    if (o.kind !== "MASTER" || !o.flowId || notImportable(o) || seen.has(o.flowId)) continue;
    seen.add(o.flowId);
    const label = o.label.trim();
    // Un'etichetta che comincia come un flowId verrebbe letta come flowId: anche lì si mette il codice davanti.
    const byLabel = label !== "" && labelCount.get(label) === 1 && !/^F\d{3}(\s|$)/.test(label);
    columns.push({
      header: byLabel ? label : `${o.flowId} ${label}`.trim(),
      flowId: o.flowId,
      label,
      occurrence: o,
      required: KEY_FLOWS.includes(o.flowId) ? "KEY" : o.required || NEW_PRACTICE_FLOWS.includes(o.flowId) ? "NEW" : null,
    });
  }
  const rank = (c: ModelColumn) => {
    const i = KEY_FLOWS.indexOf(c.flowId);
    return i === -1 ? KEY_FLOWS.length : i;
  };
  // Ordinamento stabile: fuori dalla chiave resta l'ordine della scheda.
  return columns.map((c, i) => ({ c, i })).sort((a, b) => rank(a.c) - rank(b.c) || a.i - b.i).map((x) => x.c);
}

const TYPE_LABEL: Record<FieldOccurrenceDTO["dataType"], string> = {
  TEXT: "Testo",
  LONGTEXT: "Testo lungo",
  NUMBER: "Numero",
  DATE: "Data",
  SELECT: "Elenco (una voce)",
  MULTISELECT: "Elenco (più voci)",
  USER: "Utente",
  USERS: "Utenti (più di uno)",
};

/** Come si compila la colonna: le stesse regole di convert.ts, in parole. */
export function columnHint(template: Pick<TemplateDTO, "occurrences">, c: ModelColumn, hasValues: boolean): string {
  const o = c.occurrence;
  const many = o.dataType === "MULTISELECT" || o.dataType === "USERS";
  const sep = many ? " Più valori nella stessa cella separati da punto e virgola (;)." : "";
  switch (o.dataType) {
    case "TEXT":
    case "LONGTEXT":
      return "Testo libero.";
    case "NUMBER":
      return c.flowId === IDENTITY_FLOWS.codiceG7 ? "Numero intero, senza decimali." : "Numero; i decimali con la virgola o con il punto.";
    case "DATE":
      return `Data di Excel oppure testo gg/mm/aaaa. Se la data non esiste scrivere «${NO_DATE_LABEL}».`;
    case "USER":
    case "USERS": {
      const role = o.list?.userRole ? ` con ruolo ${o.list.userRole}` : "";
      const none = o.list?.allowNone ? " Oppure «Nessuno»." : "";
      return `Nome o email di un utente attivo del gestore${role}.${none}${sep}`;
    }
    default: {
      if (o.list?.kind === "ISTAT") {
        const parent = o.list.parentFlowId ? template.occurrences.find((x) => x.kind === "MASTER" && x.flowId === o.list!.parentFlowId) : undefined;
        return `Nome o codice ISTAT.${parent ? ` Deve appartenere a «${parent.label.trim()}» della stessa riga.` : ""}${sep}`;
      }
      return hasValues
        ? `Una voce dell'elenco, scritta come nel foglio «${MODEL_SHEETS.lists}» (colonna «${c.header}»).${sep}`
        : `Una voce dell'elenco del campo (Configurazione → Liste).${sep}`;
    }
  }
}

export interface ModelInput {
  template: ModelTemplate & Pick<TemplateDTO, "label" | "baseline" | "version">;
  /** Voci attive delle liste, per listId, nell'ordine in cui mostrarle. */
  listValues: ReadonlyMap<string, readonly string[]>;
}

const width = (cells: ReadonlyArray<unknown>, min = 10, max = 60) => ({
  wch: Math.min(max, Math.max(min, ...cells.map((c) => String(c ?? "").length + 2))),
});

/** Il file .xlsx del modello. */
export function buildImportModel(input: ModelInput): Uint8Array {
  const { template, listValues } = input;
  const columns = modelColumns(template);
  const section = new Map(template.sections.map((s) => [s.key, s]));
  const valuesOf = (c: ModelColumn) => {
    const list = c.occurrence.list;
    if (!list || list.kind === "ISTAT" || list.kind === "USERS") return [];
    return listValues.get(list.listId) ?? [];
  };

  const wb = XLSX.utils.book_new();

  const data = XLSX.utils.aoa_to_sheet([columns.map((c) => c.header)]);
  data["!cols"] = columns.map((c) => width([c.header], 12, 40));
  XLSX.utils.book_append_sheet(wb, data, MODEL_SHEETS.data);

  const rules = [
    [`Modello di import — ${template.label}`],
    [`Campi del ${template.baseline} (versione ${template.version}). Se i campi del gestore cambiano, scaricare di nuovo il modello.`],
    [],
    [`1. Compilare solo il foglio «${MODEL_SHEETS.data}»: una riga per pratica, a partire dalla riga 2. Massimo ${MAX_ROWS} righe per file.`],
    ["2. Non modificare la riga 1 (le intestazioni): è da lì che l'import riconosce le colonne. Dove due campi hanno lo stesso nome l'intestazione comincia con il codice del campo (es. F056)."],
    ["3. Le colonne che non servono si possono lasciare vuote o cancellare, tranne le tre della chiave (Obbligatoria = «Sempre»)."],
    ["4. Una cella vuota non compila nulla. L'import non sovrascrive mai un campo già compilato."],
    ["5. Il file vale per questo solo gestore: nella pagina Import scegliere lo stesso gestore prima di caricarlo."],
    ["6. Prima della conferma l'anteprima mostra, riga per riga, cosa verrebbe creato, aggiornato o saltato."],
    [],
  ];
  const table = [
    ["Colonna", "Codice campo", "Campo", "Gruppo", "Sezione", "Tipo", "Obbligatoria", "Come compilarla"],
    ...columns.map((c) => {
      const s = section.get(c.occurrence.sectionKey);
      return [
        c.header,
        c.flowId,
        c.label,
        GROUP_LABELS[c.occurrence.ownerGroup],
        s ? `${s.subsection ? `${s.subsection} · ` : ""}${s.label}` : "",
        TYPE_LABEL[c.occurrence.dataType],
        c.required === "KEY" ? "Sempre" : c.required === "NEW" ? "Per una pratica nuova" : "No",
        columnHint(template, c, valuesOf(c).length > 0),
      ];
    }),
  ];
  const help = XLSX.utils.aoa_to_sheet([...rules, ...table]);
  help["!cols"] = table[0].map((_, i) => width(table.map((r) => r[i]), 12, i === 7 ? 90 : 45));
  XLSX.utils.book_append_sheet(wb, help, MODEL_SHEETS.help);

  const withValues = columns.filter((c) => valuesOf(c).length > 0);
  if (withValues.length > 0) {
    const height = Math.max(...withValues.map((c) => valuesOf(c).length));
    const aoa: string[][] = [withValues.map((c) => c.header)];
    for (let r = 0; r < height; r++) aoa.push(withValues.map((c) => valuesOf(c)[r] ?? ""));
    const lists = XLSX.utils.aoa_to_sheet(aoa);
    lists["!cols"] = withValues.map((c) => width([c.header, ...valuesOf(c)], 12, 45));
    XLSX.utils.book_append_sheet(wb, lists, MODEL_SHEETS.lists);
  }

  return new Uint8Array(XLSX.write(wb, { type: "array", bookType: "xlsx" }) as ArrayBuffer);
}
