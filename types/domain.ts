import type {
  ModuleRecord,
  SystemRecord,
  UserModuleProgressRecord,
  UserSystemProgressRecord,
  WorksheetFieldRecord,
  WorksheetResponseRowRecord
} from "@/types/database";

export interface SystemWithModules extends SystemRecord {
  modules: ModuleRecord[];
}

export interface ModuleBundle extends ModuleRecord {
  worksheetFields: WorksheetFieldRecord[];
  savedRows: WorksheetResponseRowRecord[];
  progress: UserModuleProgressRecord | null;
}

export interface ExecutionState {
  system: SystemRecord;
  modules: ModuleRecord[];
  progress: UserSystemProgressRecord | null;
  currentModule: ModuleBundle | null;
}
