import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/get-user";
import { getStripe } from "@/lib/billing/stripe";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { env } from "@/lib/env";

export const runtime = "nodejs";

export async function POST() {
  const user = await requireUser();
  const stripe = getStripe();
  const supabase = createSupabaseAdminClient();
  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("stripe_customer_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!subscription?.stripe_customer_id) {
    return NextResponse.json({ ok: false, error: "No Stripe customer found." }, { status: 404 });
  }

  const session = await stripe.billingPortal.sessions.create({
    customer: subscription.stripe_customer_id,
    return_url: `${env.NEXT_PUBLIC_APP_URL}/dashboard`
  });

  return NextResponse.json({ ok: true, url: session.url });
}
