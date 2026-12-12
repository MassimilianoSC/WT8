/**
 * GET /api/import/model (contratto §12): il modello Excel dell'import per un gestore. PM o team leader del gestore e ADMIN (D-211), nessuna scrittura.
 * Le voci degli elenchi sono quelle ATTIVE in questo momento, le stesse che l'anteprima accetta (lookups.ts).
 */
import type { Db } from "mongodb";
import { TEMPLATE_IDS, type TemplateId, type UserDTO } from "@/lib/contract";
import { HttpError } from "@/lib/http-error";
import { buildImportModel } from "@/lib/import/model";
import { store } from "@/lib/store/db";
import { COMPILED_TEMPLATES } from "@/lib/templates/compiled";
import { assertCanImport } from "@/services/import-v2/preview";

export interface ImportModelFile {
  filename: string;
  body: Uint8Array;
}

export async function importModel(db: Db, user: UserDTO, templateIdRaw: string | null): Promise<ImportModelFile> {
  assertCanImport(user);
  if (!templateIdRaw || !(TEMPLATE_IDS as readonly string[]).includes(templateIdRaw)) throw new HttpError("Gestore non valido", 422);
  assertCanImport(user, templateIdRaw);
  const templateId = templateIdRaw as TemplateId;
  const { template } = COMPILED_TEMPLATES[templateId];

  const lists = await store.lists(db)
    .find({ templateId: { $in: [templateId, null] } }, { projection: { listId: 1, templateId: 1, items: 1 } })
    .toArray();
  // Lista del template se c'è, altrimenti quella comune (come lookups.ts).
  const chosen = new Map<string, (typeof lists)[number]>();
  for (const l of lists) if (!chosen.has(l.listId) || l.templateId === templateId) chosen.set(l.listId, l);

  const listValues = new Map<string, string[]>();
  for (const [listId, l] of chosen) {
    const active = l.items.filter((i) => i.active).sort((a, b) => a.order - b.order);
    const count = new Map<string, number>();
    for (const i of active) count.set(i.label.trim().toLocaleLowerCase("it"), (count.get(i.label.trim().toLocaleLowerCase("it")) ?? 0) + 1);
    // Un'etichetta ripetuta nella lista è ambigua per l'import: lì si indica il codice.
    listValues.set(listId, active.map((i) => (count.get(i.label.trim().toLocaleLowerCase("it")) === 1 ? i.label.trim() : i.code)));
  }

  return { filename: `modello-import-${templateId}.xlsx`, body: buildImportModel({ template, listValues }) };
}
