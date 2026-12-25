import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

const INDIE_PRICE_ID = "price_1UqeZc10OPdKBOqwKz1fVssL";
const TEAM_PRICE_ID = "price_1UqeZd10OPdKBOqwkP2zIAov";

function verifyStripeSignature(payload: string, header: string, secret: string): boolean {
  const parts = header.split(",").map((p) => p.trim());
  let timestamp = "";
  const signatures: string[] = [];

  for (const part of parts) {
    const [k, v] = part.split("=");
    if (k === "t" && v) timestamp = v;
    if (k === "v1" && v) signatures.push(v);
  }

  if (!timestamp || signatures.length === 0) return false;

  const tsNum = Number(timestamp);
  if (!Number.isFinite(tsNum)) return false;
  const ageSeconds = Math.abs(Math.floor(Date.now() / 1000) - tsNum);
  if (ageSeconds > 300) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${payload}`, "utf8")
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "hex");
  return signatures.some((sig) => {
    try {
      const sigBuf = Buffer.from(sig, "hex");
      return sigBuf.length === expectedBuf.length && crypto.timingSafeEqual(sigBuf, expectedBuf);
    } catch {
      return false;
    }
  });
}

function inferPlan(obj: Record<string, unknown>): "indie" | "team" {
  const amount = Number(obj.amount_total ?? obj.amount_paid ?? 0);
  if (amount >= 2000) return "team";

  const items = (obj.items as { data?: Array<{ price?: { id?: string } }> } | undefined)?.data;
  const firstPriceId = items?.[0]?.price?.id;
  if (firstPriceId === TEAM_PRICE_ID) return "team";
  if (firstPriceId === INDIE_PRICE_ID) return "indie";

  return "indie";
}

export async function POST(req: NextRequest) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "STRIPE_WEBHOOK_SECRET is not configured on this server." },
      { status: 503 }
    );
  }

  const sigHeader = req.headers.get("stripe-signature") ?? "";
  const rawBody = await req.text();

  if (!verifyStripeSignature(rawBody, sigHeader, webhookSecret)) {
    return NextResponse.json({ error: "Invalid Stripe signature." }, { status: 400 });
  }

  let event: { id?: string; type?: string; data?: { object?: Record<string, unknown> } };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const eventType = event.type ?? "unknown";
  const obj = event.data?.object ?? {};
  const db = getDb();

  if (eventType === "checkout.session.completed") {
    const customerDetails = (obj.customer_details as { email?: string } | undefined) ?? {};
    const email = String(customerDetails.email ?? obj.customer_email ?? "")
      .trim()
      .toLowerCase();
    const plan = inferPlan(obj);

    if (email) {
      db.prepare(`UPDATE users SET plan = ? WHERE lower(email) = ?`).run(plan, email);
    }
    console.info(
      JSON.stringify({ event: "stripe_checkout_completed", email: email || null, plan })
    );
  } else if (eventType === "customer.subscription.deleted") {
    const email = String(obj.customer_email ?? "").trim().toLowerCase();
    if (email) {
      db.prepare(`UPDATE users SET plan = 'hobby' WHERE lower(email) = ?`).run(email);
    }
    console.info(
      JSON.stringify({ event: "stripe_subscription_deleted", subscriptionId: obj.id ?? null })
    );
  } else if (eventType === "invoice.payment_failed") {
    console.warn(
      JSON.stringify({
        event: "stripe_payment_failed",
        invoiceId: obj.id ?? null,
        customerEmail: obj.customer_email ?? null,
      })
    );
  }

  return NextResponse.json({ received: true, type: eventType });
}
