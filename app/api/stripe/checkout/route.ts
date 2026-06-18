import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/get-user";
import { getProfile } from "@/lib/db/profile";
import { getStripe } from "@/lib/billing/stripe";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { env } from "@/lib/env";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await requireUser();
  const stripe = getStripe();
  const supabase = createSupabaseAdminClient();
  const payload = await request.json().catch(() => ({} as { interval?: "month" | "year" }));
  const priceId = payload.interval === "year" ? env.STRIPE_PRICE_PRO_YEARLY : env.STRIPE_PRICE_PRO_MONTHLY;

  if (!priceId) {
    return NextResponse.json({ ok: false, error: "Missing Stripe price configuration." }, { status: 500 });
  }

  const [profileResponse, subscriptionResponse] = await Promise.all([
    getProfile(user.id),
    supabase.from("subscriptions").select("*").eq("user_id", user.id).maybeSingle()
  ]);

  let customerId = subscriptionResponse.data?.stripe_customer_id ?? null;

  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user.email,
      name: profileResponse?.full_name || undefined,
      metadata: { userId: user.id }
    });
    customerId = customer.id;

    await supabase
      .from("subscriptions")
      .upsert({
        user_id: user.id,
        stripe_customer_id: customerId,
        plan: "free",
        status: "inactive"
      }, { onConflict: "user_id" });
  }

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: env.STRIPE_SUCCESS_URL,
    cancel_url: env.STRIPE_CANCEL_URL,
    allow_promotion_codes: true,
    metadata: { userId: user.id }
  });

  return NextResponse.json({ ok: true, url: session.url });
}
