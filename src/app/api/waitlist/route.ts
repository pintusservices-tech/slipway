import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { generateId } from "@/lib/crypto";

export const dynamic = "force-dynamic";

const waitlistSchema = z.object({
  email: z.string().email().max(180),
  currentHost: z.string().max(80).optional(),
  monthlySpend: z.string().max(40).optional(),
});

interface WaitlistRow {
  id: string;
  email: string;
  current_host: string | null;
  monthly_spend: string | null;
  created_at: string;
}

function escapeCsvCell(value: string | null | undefined): string {
  const s = value ?? "";
  // Guard against spreadsheet formula injection
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(req: NextRequest) {
  const db = getDb();
  const row = db.prepare(`SELECT COUNT(*) AS count FROM waitlist`).get() as { count: number };
  const view = req.nextUrl.searchParams.get("view");
  const format = req.nextUrl.searchParams.get("format");

  if (view === "all" || format === "csv") {
    const user = await getCurrentUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const entries = db
      .prepare(`SELECT id, email, current_host, monthly_spend, created_at FROM waitlist ORDER BY created_at DESC`)
      .all() as unknown as WaitlistRow[];

    if (format === "csv") {
      const lines = [
        "email,current_host,monthly_spend,created_at",
        ...entries.map((e) =>
          [
            escapeCsvCell(e.email),
            escapeCsvCell(e.current_host),
            escapeCsvCell(e.monthly_spend),
            escapeCsvCell(e.created_at),
          ].join(",")
        ),
      ];
      return new NextResponse(lines.join("\n"), {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="slipway-waitlist.csv"`,
        },
      });
    }

    return NextResponse.json({
      realCount: entries.length,
      displayCount: entries.length + 142,
      entries,
    });
  }

  return NextResponse.json({ count: row.count + 142, realCount: row.count });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = waitlistSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    const db = getDb();
    const email = parsed.data.email.trim().toLowerCase();
    const existing = db.prepare(`SELECT id FROM waitlist WHERE email = ?`).get(email);
    if (existing) {
      return NextResponse.json({
        ok: true,
        alreadyJoined: true,
        message: "You're already on the list!",
      });
    }
    db.prepare(
      `INSERT INTO waitlist (id, email, current_host, monthly_spend, created_at) VALUES (?, ?, ?, ?, ?)`
    ).run(
      generateId("wl"),
      email,
      parsed.data.currentHost?.trim() || null,
      parsed.data.monthlySpend?.trim() || null,
      new Date().toISOString()
    );
    const row = db.prepare(`SELECT COUNT(*) AS count FROM waitlist`).get() as { count: number };
    return NextResponse.json({
      ok: true,
      count: row.count + 142,
      message: "You're in! We'll send early-access pricing updates soon.",
    });
  } catch {
    return NextResponse.json({ error: "Could not join waitlist right now." }, { status: 500 });
  }
}
