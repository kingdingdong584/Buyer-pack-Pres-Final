import type { ModuleRecord, UserModuleProgressRecord } from "@/types/database";

export function getCurrentModule(
  modules: ModuleRecord[],
  progressRows: UserModuleProgressRecord[],
  activeModuleId: string | null
): ModuleRecord | null {
  if (activeModuleId) {
    return modules.find((module) => module.id === activeModuleId) ?? null;
  }

  const started = progressRows.find((row) => row.status === "in_progress" || row.status === "available");

  if (started) {
    return modules.find((module) => module.id === started.module_id) ?? null;
  }

  return modules[0] ?? null;
}
