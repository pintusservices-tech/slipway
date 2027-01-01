import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { generateId, hashPassword } from "@/lib/crypto";
import { createSession, SESSION_COOKIE_NAME, sessionCookieOptions } from "@/lib/auth";

const signupSchema = z.object({
  email: z.string().email().max(180),
  name: z.string().max(80).optional(),
  password: z.string().max(128).optional(),
});

function deriveNameFromEmail(email: string): string {
  const local = email.split("@")[0] || "Developer";
  const cleaned = local.replace(/[._-]+/g, " ").trim();
  if (!cleaned) return "Developer";
  return cleaned
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ")
    .slice(0, 80);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const passwordInput = parsed.data.password?.trim() || "";
    if (passwordInput.length > 0 && passwordInput.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters." },
        { status: 400 }
      );
    }

    const db = getDb();
    const email = parsed.data.email.trim().toLowerCase();
    const existing = db.prepare(`SELECT id FROM users WHERE email = ?`).get(email);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in instead." },
        { status: 409 }
      );
    }

    const name = parsed.data.name?.trim() || deriveNameFromEmail(email);
    const passwordToHash = passwordInput || crypto.randomBytes(24).toString("hex");

    const userId = generateId("usr");
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO users (id, email, name, password_hash, plan, created_at)
       VALUES (?, ?, ?, ?, 'hobby', ?)`
    ).run(userId, email, name, hashPassword(passwordToHash), now);

    const { token, expiresAt } = createSession(userId);
    const res = NextResponse.json({
      user: { id: userId, email, name, plan: "hobby", created_at: now },
    });
    res.cookies.set(SESSION_COOKIE_NAME, token, sessionCookieOptions(expiresAt, req));
    return res;
  } catch {
    return NextResponse.json({ error: "Signup failed." }, { status: 500 });
  }
}
