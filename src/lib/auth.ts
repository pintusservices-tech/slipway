import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { getDb, UserRow } from "./db";
import { hashToken } from "./crypto";

export const SESSION_COOKIE_NAME = "slipway_session";
const SESSION_DAYS = 14;

export interface SafeUser {
  id: string;
  email: string;
  name: string;
  plan: string;
  created_at: string;
}

export function toSafeUser(row: UserRow): SafeUser {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    plan: row.plan,
    created_at: row.created_at,
  };
}

export function createSession(userId: string): { token: string; expiresAt: Date } {
  const db = getDb();
  const token = `sws_${crypto.randomBytes(24).toString("hex")}`;
  const tokenHash = hashToken(token);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  db.prepare(
    `INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)`
  ).run(tokenHash, userId, expiresAt.toISOString(), now.toISOString());

  return { token, expiresAt };
}

export function deleteSession(token: string) {
  const db = getDb();
  db.prepare(`DELETE FROM sessions WHERE token_hash = ?`).run(hashToken(token));
}

function getUserBySessionToken(token: string): SafeUser | null {
  const db = getDb();
  const tokenHash = hashToken(token);
  const row = db
    .prepare(
      `SELECT u.id, u.email, u.name, u.password_hash, u.plan, u.created_at, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`
    )
    .get(tokenHash) as (UserRow & { expires_at: string }) | undefined;

  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare(`DELETE FROM sessions WHERE token_hash = ?`).run(tokenHash);
    return null;
  }
  return toSafeUser(row);
}

function getUserByApiToken(token: string): SafeUser | null {
  const db = getDb();
  const tokenHash = hashToken(token);
  const row = db
    .prepare(
      `SELECT u.id, u.email, u.name, u.password_hash, u.plan, u.created_at, t.id AS token_id
       FROM api_tokens t
       JOIN users u ON u.id = t.user_id
       WHERE t.token_hash = ?`
    )
    .get(tokenHash) as (UserRow & { token_id: string }) | undefined;

  if (!row) return null;
  db.prepare(`UPDATE api_tokens SET last_used_at = ? WHERE id = ?`).run(
    new Date().toISOString(),
    row.token_id
  );
  return toSafeUser(row);
}

export async function getCurrentUser(req?: NextRequest): Promise<SafeUser | null> {
  // 1. Check Bearer token (CLI / programmatic API)
  const authHeader = req?.headers.get("authorization");
  if (authHeader?.toLowerCase().startsWith("bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token.startsWith("swp_")) {
      return getUserByApiToken(token);
    }
    if (token.startsWith("sws_")) {
      return getUserBySessionToken(token);
    }
  }

  // 2. Check session cookie
  const cookieToken = req
    ? req.cookies.get(SESSION_COOKIE_NAME)?.value
    : (await cookies()).get(SESSION_COOKIE_NAME)?.value;

  if (!cookieToken) return null;
  return getUserBySessionToken(cookieToken);
}

export function getDemoUser(): SafeUser | null {
  const db = getDb();
  const row = db
    .prepare(`SELECT * FROM users WHERE email = ?`)
    .get("demo@slipway.dev") as UserRow | undefined;
  return row ? toSafeUser(row) : null;
}

export function sessionCookieOptions(expiresAt: Date, req?: NextRequest) {
  const forwardedProto = req?.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const isHttps =
    process.env.FORCE_SECURE_COOKIES === "1" ||
    forwardedProto === "https" ||
    req?.nextUrl.protocol === "https:";
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isHttps,
    path: "/",
    expires: expiresAt,
  };
}
