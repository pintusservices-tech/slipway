import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb, UserRow } from "@/lib/db";
import { generateId, hashPassword } from "@/lib/crypto";
import { createSession, SESSION_COOKIE_NAME, sessionCookieOptions } from "@/lib/auth";

interface GitHubUser {
  id: number;
  login: string;
  name: string | null;
  email: string | null;
}

interface GitHubEmail {
  email: string;
  primary: boolean;
  verified: boolean;
}

export async function GET(req: NextRequest) {
  const clientId = process.env.GITHUB_CLIENT_ID?.trim();
  const clientSecret = process.env.GITHUB_CLIENT_SECRET?.trim();
  const origin =
    process.env.APP_URL?.trim() ||
    `${req.headers.get("x-forwarded-proto") || "https"}://${req.headers.get("host")}`;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(`${origin}/signup?error=github_not_configured`);
  }

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const expectedState = req.cookies.get("slipway_oauth_state")?.value;

  if (!code || !state || !expectedState || state !== expectedState) {
    return NextResponse.redirect(`${origin}/signup?error=github_state_mismatch`);
  }

  try {
    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
      }),
    });
    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return NextResponse.redirect(`${origin}/signup?error=github_token_failed`);
    }

    const ghHeaders = {
      Authorization: `Bearer ${tokenData.access_token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "Slipway-Cloud",
    };

    const userRes = await fetch("https://api.github.com/user", { headers: ghHeaders });
    if (!userRes.ok) {
      return NextResponse.redirect(`${origin}/signup?error=github_user_failed`);
    }
    const ghUser = (await userRes.json()) as GitHubUser;

    let email = ghUser.email?.trim().toLowerCase() || "";
    if (!email) {
      const emailsRes = await fetch("https://api.github.com/user/emails", { headers: ghHeaders });
      if (emailsRes.ok) {
        const emails = (await emailsRes.json()) as GitHubEmail[];
        const primary =
          emails.find((e) => e.primary && e.verified) ||
          emails.find((e) => e.verified) ||
          emails[0];
        if (primary?.email) email = primary.email.trim().toLowerCase();
      }
    }
    if (!email) {
      email = `${ghUser.login.toLowerCase()}@users.noreply.github.com`;
    }

    const displayName = (ghUser.name || ghUser.login || "GitHub Developer").trim().slice(0, 80);

    const db = getDb();
    let existing = db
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
    res.cookies.delete("slipway_oauth_state");
    return res;
  } catch {
    return NextResponse.redirect(`${origin}/signup?error=github_oauth_error`);
  }
}
