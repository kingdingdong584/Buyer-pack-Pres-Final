import { headers } from "next/headers";
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { env } from "@/lib/env";
import { getStripe } from "@/lib/billing/stripe";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { logger } from "@/lib/observability/logger";

export const runtime = "nodejs";

function mapSubscriptionStatus(status: Stripe.Subscription.Status) {
  switch (status) {
    case "active":
      return "active";
    case "trialing":
      return "trialing";
    case "past_due":
      return "past_due";
    case "canceled":
      return "canceled";
    case "unpaid":
      return "unpaid";
    default:
      return "inactive";
  }
}

async function markEventProcessed(eventId: string, eventType: string, payload: unknown) {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase
    .from("stripe_webhook_events")
    .insert({
      event_id: eventId,
      event_type: eventType,
      payload
    });

  if (error) {
    if (error.code === "23505") {
      return false;
    }
    throw new Error(`Failed to persist webhook event: ${error.message}`);
  }

  return true;
}

export async function POST(request: Request) {
  const signature = (await headers()).get("stripe-signature");
  const body = await request.text();

  if (!signature || !env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Missing Stripe webhook configuration." }, { status: 400 });
  }

  let event: Stripe.Event;
  const stripe = getStripe();

  try {
    event = stripe.webhooks.constructEvent(body, signature, env.STRIPE_WEBHOOK_SECRET);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid webhook signature.";
    logger.warn("stripe_webhook_invalid_signature", { message });
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const fresh = await markEventProcessed(event.id, event.type, event.data.object);

  if (!fresh) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  const supabase = createSupabaseAdminClient();

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.userId;

      if (userId) {
        await supabase.from("subscriptions").upsert(
          {
            user_id: userId,
            stripe_customer_id: String(session.customer),
            stripe_subscription_id: String(session.subscription),
            plan: "pro",
            status: "active"
          },
          { onConflict: "user_id" }
        );
      }
    }

    if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
      const subscription = event.data.object as Stripe.Subscription;
      const customerId = String(subscription.customer);

      await supabase
        .from("subscriptions")
        .update({
          stripe_subscription_id: subscription.id,
          stripe_customer_id: customerId,
          plan: subscription.status === "active" || subscription.status === "trialing" ? "pro" : "free",
          status: mapSubscriptionStatus(subscription.status),
          current_period_end: new Date(subscription.current_period_end * 1000).toISOString()
        })
        .eq("stripe_customer_id", customerId);
    }

    logger.info("stripe_webhook_processed", { eventId: event.id, eventType: event.type });
    return NextResponse.json({ received: true });
  } catch (error) {
    logger.error("stripe_webhook_failed", {
      eventId: event.id,
      eventType: event.type,
      error: error instanceof Error ? error.message : "Unknown webhook error"
    });
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}
