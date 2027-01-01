import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb, UserRow } from "@/lib/db";
import { generateId, hashPassword } from "@/lib/crypto";
import { createSession, SESSION_COOKIE_NAME, sessionCookieOptions } from "@/lib/auth";

interface GoogleUserInfo {
  sub: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
}

export async function GET(req: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const origin =
    process.env.APP_URL?.trim() ||
    `${req.headers.get("x-forwarded-proto") || "https"}://${req.headers.get("host")}`;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(`${origin}/signup?error=google_not_configured`);
  }

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const expectedState = req.cookies.get("slipway_google_oauth_state")?.value;

  if (!code || !state || !expectedState || state !== expectedState) {
    return NextResponse.redirect(`${origin}/signup?error=google_state_mismatch`);
  }

  try {
    const redirectUri = `${origin.replace(/\/$/, "")}/api/auth/google/callback`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return NextResponse.redirect(`${origin}/signup?error=google_token_failed`);
    }

    const userRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    if (!userRes.ok) {
      return NextResponse.redirect(`${origin}/signup?error=google_user_failed`);
    }

    const gUser = (await userRes.json()) as GoogleUserInfo;
    const email = gUser.email?.trim().toLowerCase();
    if (!email) {
      return NextResponse.redirect(`${origin}/signup?error=google_email_missing`);
    }

    const displayName = (gUser.name || email.split("@")[0] || "Developer").trim().slice(0, 80);

    const db = getDb();
    const existing = db
      .prepare(`SELECT * FROM users WHERE email = ?`)
      .get(email) as UserRow | undefined;

    let userId: string;
    if (existing) {
      userId = existing.id;
    } else {
      userId = generateId("usr");
      const now = new Date().toISOString();
      const randomPass = crypto.randomBytes(24).toString("hex");
      db.prepare(
        `INSERT INTO users (id, email, name, password_hash, plan, created_at)
         VALUES (?, ?, ?, ?, 'hobby', ?)`
      ).run(userId, email, displayName, hashPassword(randomPass), now);
    }

    const { token, expiresAt } = createSession(userId);
    const res = NextResponse.redirect(`${origin}/dashboard`);
    res.cookies.set(SESSION_COOKIE_NAME, token, sessionCookieOptions(expiresAt, req));
    res.cookies.delete("slipway_google_oauth_state");
    return res;
  } catch {
    return NextResponse.redirect(`${origin}/signup?error=google_oauth_error`);
  }
}
