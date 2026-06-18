import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getUser() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user;
}

export async function requireUser(nextPath?: string) {
  const user = await getUser();

  if (!user) {
    if (nextPath) {
      redirect(`/auth/sign-in?next=${encodeURIComponent(nextPath)}` as `/auth/sign-in?next=${string}`);
    }

    redirect("/auth/sign-in");
  }

  return user;
}