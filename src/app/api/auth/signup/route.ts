import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { generateId, hashPassword } from "@/lib/crypto";
import { createSession, SESSION_COOKIE_NAME, sessionCookieOptions } from "@/lib/auth";

const signupSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email().max(180),
  password: z.string().min(8).max(128),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid signup details." },
        { status: 400 }
      );
    }

    const db = getDb();
    const email = parsed.data.email.trim().toLowerCase();
    const existing = db.prepare(`SELECT id FROM users WHERE email = ?`).get(email);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const userId = generateId("usr");
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO users (id, email, name, password_hash, plan, created_at)
       VALUES (?, ?, ?, ?, 'hobby', ?)`
    ).run(userId, email, parsed.data.name.trim(), hashPassword(parsed.data.password), now);

    const { token, expiresAt } = createSession(userId);
    const res = NextResponse.json({
      user: { id: userId, email, name: parsed.data.name.trim(), plan: "hobby", created_at: now },
    });
    res.cookies.set(SESSION_COOKIE_NAME, token, sessionCookieOptions(expiresAt, req));
    return res;
  } catch {
    return NextResponse.json({ error: "Signup failed." }, { status: 500 });
  }
}
