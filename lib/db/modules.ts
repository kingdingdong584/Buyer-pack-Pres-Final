import type { ModuleRecord, WorksheetFieldRecord } from "@/types/database";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function listModulesBySystem(systemId: string): Promise<ModuleRecord[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("modules")
    .select("*")
    .eq("system_id", systemId)
    .order("order_index");

  if (error) {
    throw new Error(`Failed to load modules: ${error.message}`);
  }

  return (data ?? []) as ModuleRecord[];
}

export async function getModuleBySlug(systemId: string, slug: string): Promise<ModuleRecord | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("modules")
    .select("*")
    .eq("system_id", systemId)
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load module: ${error.message}`);
  }

  return data as ModuleRecord | null;
}

export async function getModuleById(id: string): Promise<ModuleRecord | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("modules").select("*").eq("id", id).maybeSingle();

  if (error) {
    throw new Error(`Failed to load module: ${error.message}`);
  }

  return data as ModuleRecord | null;
}

export async function listWorksheetFields(moduleId: string): Promise<WorksheetFieldRecord[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("worksheet_fields")
    .select("*")
    .eq("module_id", moduleId)
    .order("order_index");

  if (error) {
    throw new Error(`Failed to load worksheet fields: ${error.message}`);
  }

  return (data ?? []) as WorksheetFieldRecord[];
}

export async function listWorksheetFieldsByModuleIds(moduleIds: string[]) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("worksheet_fields")
    .select("*")
    .in("module_id", moduleIds)
    .order("order_index");

  if (error) {
    throw new Error(`Failed to load worksheet fields: ${error.message}`);
  }

  const map = new Map<string, WorksheetFieldRecord[]>();
  for (const row of (data ?? []) as WorksheetFieldRecord[]) {
    const list = map.get(row.module_id) ?? [];
    list.push(row);
    map.set(row.module_id, list);
  }

  return map;
}
