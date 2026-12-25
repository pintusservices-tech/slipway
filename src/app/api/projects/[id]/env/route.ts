import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { EnvVarRow, getDb, ProjectRow } from "@/lib/db";
import { decryptValue, encryptValue, generateId } from "@/lib/crypto";
import { maskSecret } from "@/lib/format";

const envSchema = z.object({
  key: z
    .string()
    .min(1)
    .max(100)
    .regex(/^[A-Z_][A-Z0-9_]*$/i, "Use letters, numbers, and underscores only."),
  value: z.string().min(1).max(4000),
  target: z.enum(["all", "production", "preview"]).default("all"),
});

function getProject(userId: string, idOrSlug: string): ProjectRow | undefined {
  const db = getDb();
  return db
    .prepare(`SELECT * FROM projects WHERE user_id = ? AND (id = ? OR slug = ?)`)
    .get(userId, idOrSlug, idOrSlug) as unknown as ProjectRow | undefined;
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const project = getProject(user.id, id);
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  const reveal = req.nextUrl.searchParams.get("reveal") === "1";
  const db = getDb();
  const rows = db
    .prepare(`SELECT * FROM env_vars WHERE project_id = ? ORDER BY key ASC`)
    .all(project.id) as unknown as EnvVarRow[];

  const vars = rows.map((row) => {
    const plain = decryptValue(row.value_encrypted);
    return {
      id: row.id,
      key: row.key,
      value: reveal ? plain : maskSecret(plain),
      target: row.target,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  });

  return NextResponse.json({ envVars: vars });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const project = getProject(user.id, id);
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  const body = await req.json().catch(() => null);
  const parsed = envSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid environment variable." },
      { status: 400 }
    );
  }

  const db = getDb();
  const now = new Date().toISOString();
  const encrypted = encryptValue(parsed.data.value);
  const key = parsed.data.key.trim().toUpperCase();

  db.prepare(
    `INSERT INTO env_vars (id, project_id, key, value_encrypted, target, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(project_id, key, target) DO UPDATE SET value_encrypted = excluded.value_encrypted, updated_at = excluded.updated_at`
  ).run(generateId("env"), project.id, key, encrypted, parsed.data.target, now, now);

  return NextResponse.json({ ok: true, key, target: parsed.data.target }, { status: 201 });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const project = getProject(user.id, id);
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  const envId = req.nextUrl.searchParams.get("envId");
  if (!envId) return NextResponse.json({ error: "Missing envId" }, { status: 400 });

  const db = getDb();
  db.prepare(`DELETE FROM env_vars WHERE id = ? AND project_id = ?`).run(envId, project.id);
  return NextResponse.json({ ok: true });
}
