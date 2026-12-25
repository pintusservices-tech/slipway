import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { ApiTokenRow, getDb } from "@/lib/db";
import { generateId, hashToken } from "@/lib/crypto";

const createTokenSchema = z.object({
  name: z.string().min(1).max(60),
});

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, user_id, name, prefix, created_at, last_used_at
       FROM api_tokens WHERE user_id = ? ORDER BY created_at DESC`
    )
    .all(user.id) as unknown as Omit<ApiTokenRow, "token_hash">[];

  return NextResponse.json({ tokens: rows });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = createTokenSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Token name is required." }, { status: 400 });
  }

  const rawToken = `swp_${crypto.randomBytes(24).toString("hex")}`;
  const id = generateId("tok");
  const prefix = rawToken.slice(0, 12);
  const now = new Date().toISOString();

  const db = getDb();
  db.prepare(
    `INSERT INTO api_tokens (id, user_id, name, prefix, token_hash, created_at, last_used_at)
     VALUES (?, ?, ?, ?, ?, ?, NULL)`
  ).run(id, user.id, parsed.data.name.trim(), prefix, hashToken(rawToken), now);

  return NextResponse.json({
    token: { id, name: parsed.data.name.trim(), prefix, created_at: now },
    secret: rawToken,
  });
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing token id." }, { status: 400 });

  const db = getDb();
  db.prepare(`DELETE FROM api_tokens WHERE id = ? AND user_id = ?`).run(id, user.id);
  return NextResponse.json({ ok: true });
}
