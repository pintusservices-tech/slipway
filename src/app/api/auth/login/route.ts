import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb, UserRow } from "@/lib/db";
import { verifyPassword } from "@/lib/crypto";
import { createSession, SESSION_COOKIE_NAME, sessionCookieOptions, toSafeUser } from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
    }
    const db = getDb();
    const row = db
      .prepare(`SELECT * FROM users WHERE email = ?`)
      .get(parsed.data.email.trim().toLowerCase()) as UserRow | undefined;

    if (!row || !verifyPassword(parsed.data.password, row.password_hash)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const { token, expiresAt } = createSession(row.id);
    const res = NextResponse.json({ user: toSafeUser(row) });
    res.cookies.set(SESSION_COOKIE_NAME, token, sessionCookieOptions(expiresAt, req));
    return res;
  } catch {
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
