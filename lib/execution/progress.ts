import type { ModuleRecord, WorksheetFieldRecord, WorksheetResponseRowRecord } from "@/types/database";

export function isModuleComplete(fields: WorksheetFieldRecord[], rows: WorksheetResponseRowRecord[]) {
  if (!fields.some((field) => field.required)) {
    return rows.length > 0;
  }

  return rows.some((row) =>
    fields
      .filter((field) => field.required)
      .every((field) => String(row.values[field.id] ?? "").trim().length > 0)
  );
}

export function listCompletedModuleIds({
  modules,
  fieldMap,
  rowMap
}: {
  modules: ModuleRecord[];
  fieldMap: Map<string, WorksheetFieldRecord[]>;
  rowMap: Map<string, WorksheetResponseRowRecord[]>;
}) {
  return modules
    .filter((module) => isModuleComplete(fieldMap.get(module.id) ?? [], rowMap.get(module.id) ?? []))
    .map((module) => module.id);
}

export function getNextModule(modules: ModuleRecord[], moduleId: string) {
  const index = modules.findIndex((module) => module.id === moduleId);
  return index >= 0 ? modules[index + 1] ?? null : null;
}
