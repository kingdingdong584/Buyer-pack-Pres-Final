import type { WorksheetFieldRecord, WorksheetResponseRowRecord } from "@/types/database";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function listWorksheetRows(userId: string, moduleId: string): Promise<WorksheetResponseRowRecord[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("worksheet_response_rows")
    .select("*")
    .eq("user_id", userId)
    .eq("module_id", moduleId)
    .order("row_index");

  if (error) {
    throw new Error(`Failed to load worksheet rows: ${error.message}`);
  }

  return (data ?? []) as WorksheetResponseRowRecord[];
}

export function isWorksheetRowComplete(
  fields: WorksheetFieldRecord[],
  values: Record<string, string | number | boolean | null>
) {
  return fields
    .filter((field) => field.required)
    .every((field) => {
      const value = values[field.id];
      if (typeof value === "boolean") return true;
      return String(value ?? "").trim().length > 0;
    });
}

export async function saveWorksheetRows({
  userId,
  systemId,
  moduleId,
  rows,
  fields
}: {
  userId: string;
  systemId: string;
  moduleId: string;
  rows: Array<{ rowIndex: number; values: Record<string, string | number | boolean | null> }>;
  fields: WorksheetFieldRecord[];
}) {
  const supabase = await createSupabaseServerClient();

  const payload = rows.map((row) => ({
    user_id: userId,
    system_id: systemId,
    module_id: moduleId,
    row_index: row.rowIndex,
    values: row.values,
    is_complete: isWorksheetRowComplete(fields, row.values),
    saved_at: new Date().toISOString()
  }));

  const { error } = await supabase
    .from("worksheet_response_rows")
    .upsert(payload, { onConflict: "user_id,module_id,row_index" });

  if (error) {
    throw new Error(`Failed to save worksheet rows: ${error.message}`);
  }

  return listWorksheetRows(userId, moduleId);
}
