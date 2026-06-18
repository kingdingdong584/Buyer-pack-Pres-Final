import type { Profile } from "@/types/database";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getProfile(userId: string): Promise<Profile | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();

  if (error) {
    throw new Error(`Failed to load profile: ${error.message}`);
  }

  return data as Profile | null;
}
