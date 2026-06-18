import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface UserEntitlements {
  plan: "free" | "pro" | "team";
  status: "inactive" | "trialing" | "active" | "past_due" | "canceled" | "unpaid";
  isPro: boolean;
}

export async function getUserEntitlements(userId: string): Promise<UserEntitlements> {
  const supabase = await createSupabaseServerClient();
  const { data: subscription, error } = await supabase
    .from("subscriptions")
    .select("plan,status,current_period_end")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load entitlements: ${error.message}`);
  }

  const isPro = Boolean(
    subscription &&
      ["pro", "team"].includes(subscription.plan) &&
      ["trialing", "active"].includes(subscription.status)
  );

  return {
    plan: (subscription?.plan ?? "free") as UserEntitlements["plan"],
    status: (subscription?.status ?? "inactive") as UserEntitlements["status"],
    isPro
  };
}

export async function requirePro(userId: string) {
  const entitlements = await getUserEntitlements(userId);

  if (!entitlements.isPro) {
    throw new Error("Pro access required.");
  }

  return entitlements;
}
