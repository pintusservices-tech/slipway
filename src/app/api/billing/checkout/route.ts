import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { BRAND } from "@/lib/brand";
import { getDb } from "@/lib/db";
import { generateId } from "@/lib/crypto";

export const dynamic = "force-dynamic";

const checkoutSchema = z.object({
  planId: z.enum(["indie", "team"]),
  email: z.string().email().max(180).optional(),
});

function getPaymentLink(planId: "indie" | "team", email?: string): string | null {
  const raw =
    planId === "indie"
      ? process.env.NEXT_PUBLIC_STRIPE_INDIE_URL?.trim()
      : process.env.NEXT_PUBLIC_STRIPE_TEAM_URL?.trim();
  if (!raw || !/^https:\/\/buy\.stripe\.com\//i.test(raw)) return null;
  const url = new URL(raw);
  if (email) url.searchParams.set("prefilled_email", email);
  return url.toString();
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Select a valid plan (Indie or Team)." }, { status: 400 });
    }

    const { planId, email } = parsed.data;
    const cleanEmail = email?.trim().toLowerCase();

    // 1. Direct Stripe Payment Link (fastest zero-secret setup)
    const paymentLink = getPaymentLink(planId, cleanEmail);
    if (paymentLink) {
      return NextResponse.json({ configured: true, url: paymentLink });
    }

    // 2. Stripe Checkout Session API (when secret key + price IDs are configured)
    const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
    const priceId =
      planId === "indie"
        ? process.env.STRIPE_PRICE_INDIE?.trim()
        : process.env.STRIPE_PRICE_TEAM?.trim();

    if (secretKey && priceId) {
      const form = new URLSearchParams();
      form.set("mode", "subscription");
      form.set("line_items[0][price]", priceId);
      form.set("line_items[0][quantity]", "1");
      form.set("allow_promotion_codes", "true");
      form.set("success_url", `${BRAND.siteUrl}/subscribe?success=1&plan=${planId}`);
      form.set("cancel_url", `${BRAND.siteUrl}/subscribe?canceled=1&plan=${planId}`);
      if (cleanEmail) form.set("customer_email", cleanEmail);

      const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: form.toString(),
      });
      const session = (await stripeRes.json()) as { url?: string; error?: { message?: string } };
      if (!stripeRes.ok || !session.url) {
        return NextResponse.json(
          { error: session.error?.message ?? "Could not start Stripe checkout." },
          { status: 502 }
        );
      }
      return NextResponse.json({ configured: true, url: session.url });
    }

    // 3. Graceful fallback before Stripe credentials are added: record plan intent safely
    if (cleanEmail) {
      const db = getDb();
      const existing = db.prepare(`SELECT id FROM waitlist WHERE email = ?`).get(cleanEmail);
      const spendTag = planId === "indie" ? "subscribe:indie-9" : "subscribe:team-29";
      if (!existing) {
        db.prepare(
          `INSERT INTO waitlist (id, email, current_host, monthly_spend, created_at) VALUES (?, ?, ?, ?, ?)`
        ).run(generateId("wl"), cleanEmail, "direct-subscribe", spendTag, new Date().toISOString());
      } else {
        db.prepare(`UPDATE waitlist SET monthly_spend = ? WHERE email = ?`).run(
          spendTag,
          cleanEmail
        );
      }
    }

    return NextResponse.json({
      configured: false,
      reserved: Boolean(cleanEmail),
      planId,
      message: cleanEmail
        ? `Your ${planId === "indie" ? "Indie ($9/mo)" : "Team ($29/mo)"} subscription request is saved! Stripe checkout goes live as soon as the payment link is connected.`
        : `Online card checkout is being connected via Stripe. Enter your email to reserve ${planId === "indie" ? "Indie ($9/mo)" : "Team ($29/mo)"} founding pricing or email ${BRAND.supportEmail}.`,
    });
  } catch {
    return NextResponse.json({ error: "Could not process subscription request." }, { status: 500 });
  }
}
