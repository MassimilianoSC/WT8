// @vitest-environment node
/** Modello Excel dell'import (§12): per ogni gestore il file generato è riletto e riconosciuto per intero dall'import. */
import { describe, expect, it } from "vitest";
import * as XLSX from "xlsx";
import { TEMPLATE_IDS, type UserDTO } from "@/lib/contract";
import { mapColumns, notImportable } from "@/lib/import/columns";
import { buildImportModel, columnHint, modelColumns, MODEL_SHEETS } from "@/lib/import/model";
import { readSheet } from "@/lib/import/sheet";
import { COMPILED_TEMPLATES } from "@/lib/templates/compiled";
import { importModel } from "@/services/import-v2/model";
import { missingKeyColumns } from "@/services/import-v2/plan";

const noLists = new Map<string, string[]>();

describe.each(TEMPLATE_IDS)("modello di import: %s", (templateId) => {
  const { template } = COMPILED_TEMPLATES[templateId];
  const columns = modelColumns(template);
  const bytes = buildImportModel({ template, listValues: noLists });

  it("il primo foglio ha solo le intestazioni, tutte riconosciute e importabili", () => {
    const sheet = readSheet(bytes);
    expect(sheet.sheetName).toBe(MODEL_SHEETS.data);
    expect(sheet.rows).toEqual([]);
    expect(sheet.headers).toEqual(columns.map((c) => c.header));
    const mapped = mapColumns(template, sheet.headers);
    expect(mapped.filter((c) => !c.importable)).toEqual([]);
    expect(mapped.map((c) => c.flowId)).toEqual(columns.map((c) => c.flowId));
    expect(missingKeyColumns(template, mapped)).toEqual([]);
  });

  it("contiene tutti e soli i campi importabili, la chiave per prima, il resto nell'ordine della scheda", () => {
    const expected = [...new Set(template.occurrences.filter((o) => o.kind === "MASTER" && o.flowId && !notImportable(o)).map((o) => o.flowId!))];
    expect(columns.map((c) => c.flowId).sort()).toEqual([...expected].sort());
    expect(columns.slice(0, 3).map((c) => [c.flowId, c.required])).toEqual([["F001", "KEY"], ["F002", "KEY"], ["F003", "KEY"]]);
    const rest = columns.slice(3).map((c) => c.flowId);
    expect(rest).toEqual(expected.filter((f) => rest.includes(f)));
    expect(new Set(columns.map((c) => c.header)).size).toBe(columns.length);
  });

  it("il foglio Istruzioni descrive ogni colonna", () => {
    const wb = XLSX.read(bytes, { type: "array" });
    expect(wb.SheetNames).toEqual([MODEL_SHEETS.data, MODEL_SHEETS.help]);
    const rows = XLSX.utils.sheet_to_json<string[]>(wb.Sheets[MODEL_SHEETS.help], { header: 1, defval: "" });
    const start = rows.findIndex((r) => r[0] === "Colonna");
    expect(start).toBeGreaterThan(0);
    const table = rows.slice(start + 1);
    expect(table.map((r) => r[0])).toEqual(columns.map((c) => c.header));
    expect(table.every((r) => r[5] && r[6] && r[7])).toBe(true);
    expect(table.slice(0, 3).map((r) => r[6])).toEqual(["Sempre", "Sempre", "Sempre"]);
  });
});

describe("modello di import: elenchi e accesso", () => {
  const { template } = COMPILED_TEMPLATES.INWIT;
  const columns = modelColumns(template);

  it("un'etichetta ripetuta nel template ha per intestazione il flowId seguito dall'etichetta", () => {
    const count = new Map<string, number>();
    for (const o of [...template.occurrences, ...template.transversal]) count.set(o.label.trim(), (count.get(o.label.trim()) ?? 0) + 1);
    for (const c of columns) expect(c.header).toBe(count.get(c.label) === 1 ? c.label : `${c.flowId} ${c.label}`);
    expect(columns.some((c) => c.header !== c.label)).toBe(true);
  });

  it("foglio Elenchi con le voci dei campi a elenco, non di utenti e ISTAT", () => {
    const withList = columns.find((c) => c.occurrence.list && c.occurrence.list.kind !== "ISTAT" && c.occurrence.list.kind !== "USERS")!;
    const listValues = new Map([[withList.occurrence.list!.listId, ["Prima voce", "Seconda voce"]]]);
    const wb = XLSX.read(buildImportModel({ template, listValues }), { type: "array" });
    expect(wb.SheetNames).toEqual([MODEL_SHEETS.data, MODEL_SHEETS.help, MODEL_SHEETS.lists]);
    const rows = XLSX.utils.sheet_to_json<string[]>(wb.Sheets[MODEL_SHEETS.lists], { header: 1, defval: "" });
    const col = rows[0].indexOf(withList.header);
    expect(col).toBeGreaterThanOrEqual(0);
    expect(rows.slice(1, 3).map((r) => r[col])).toEqual(["Prima voce", "Seconda voce"]);
    expect(columnHint(template, withList, true)).toContain(MODEL_SHEETS.lists);
    // Il foglio in più non cambia ciò che l'import legge.
    expect(readSheet(buildImportModel({ template, listValues })).headers).toEqual(columns.map((c) => c.header));
  });

  it("solo ADMIN e solo un gestore valido (prima di leggere il database)", async () => {
    const user = { id: "u", name: "U", email: "u@x", status: "active", isAdmin: false, memberships: [], createdAt: "", updatedAt: "" } as UserDTO;
    const db = null as never;
    await expect(importModel(db, user, "INWIT")).rejects.toMatchObject({ status: 403 });
    await expect(importModel(db, { ...user, isAdmin: true }, "BOH")).rejects.toMatchObject({ status: 422 });
    await expect(importModel(db, { ...user, isAdmin: true }, null)).rejects.toMatchObject({ status: 422 });
  });
});
