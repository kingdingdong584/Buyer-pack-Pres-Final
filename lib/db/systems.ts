import type { SystemRecord } from "@/types/database";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function listPublishedSystems(): Promise<SystemRecord[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("systems")
    .select("*")
    .eq("status", "published")
    .order("order_index");

  if (error) {
    throw new Error(`Failed to load systems: ${error.message}`);
  }

  return (data ?? []) as SystemRecord[];
}

export async function getSystemBySlug(slug: string): Promise<SystemRecord | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("systems")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load system: ${error.message}`);
  }

  return data as SystemRecord | null;
}

export async function getSystemById(id: string): Promise<SystemRecord | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("systems")
    .select("*")
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load system: ${error.message}`);
  }

  return data as SystemRecord | null;
}
