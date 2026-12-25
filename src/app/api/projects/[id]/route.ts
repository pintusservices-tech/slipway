import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { DeploymentRow, getDb, ProjectRow } from "@/lib/db";
import { removeDeploymentArtifacts, removeProjectBuildArtifacts } from "@/lib/deployer";

const patchSchema = z.object({
  name: z.string().min(2).max(60).optional(),
  description: z.string().max(240).optional(),
  branch: z.string().min(1).max(80).optional(),
  rootDir: z.string().max(120).optional(),
  installCommand: z.string().max(200).nullable().optional(),
  buildCommand: z.string().max(200).nullable().optional(),
  outputDir: z.string().max(120).nullable().optional(),
  customDomain: z.string().max(120).nullable().optional(),
});

function findProjectForUser(userId: string, idOrSlug: string): ProjectRow | undefined {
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
  const project = findProjectForUser(user.id, id);
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  const db = getDb();
  const deployments = db
    .prepare(`SELECT * FROM deployments WHERE project_id = ? ORDER BY created_at DESC LIMIT 50`)
    .all(project.id) as unknown as DeploymentRow[];

  const envCount = db
    .prepare(`SELECT COUNT(*) AS c FROM env_vars WHERE project_id = ?`)
    .get(project.id) as { c: number };

  return NextResponse.json({
    project,
    deployments,
    envCount: envCount.c,
    productionUrl: project.active_deployment_id ? `/sites/${project.slug}` : null,
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const project = findProjectForUser(user.id, id);
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }

  const d = parsed.data;
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE projects SET
      name = ?, description = ?, branch = ?, root_dir = ?,
      install_command = ?, build_command = ?, output_dir = ?, custom_domain = ?, updated_at = ?
     WHERE id = ?`
  ).run(
    d.name !== undefined ? d.name.trim() : project.name,
    d.description !== undefined ? d.description.trim() : project.description,
    d.branch !== undefined ? d.branch.trim() : project.branch,
    d.rootDir !== undefined ? d.rootDir.trim() || "." : project.root_dir,
    d.installCommand !== undefined ? d.installCommand?.trim() || null : project.install_command,
    d.buildCommand !== undefined ? d.buildCommand?.trim() || null : project.build_command,
    d.outputDir !== undefined ? d.outputDir?.trim() || null : project.output_dir,
    d.customDomain !== undefined ? d.customDomain?.trim() || null : project.custom_domain,
    now,
    project.id
  );

  const updated = db.prepare(`SELECT * FROM projects WHERE id = ?`).get(project.id);
  return NextResponse.json({ project: updated });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const project = findProjectForUser(user.id, id);
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  const db = getDb();
  const depRows = db
    .prepare(`SELECT id FROM deployments WHERE project_id = ?`)
    .all(project.id) as { id: string }[];

  db.prepare(`DELETE FROM projects WHERE id = ?`).run(project.id);
  removeDeploymentArtifacts(depRows.map((d) => d.id));
  removeProjectBuildArtifacts(project.id);

  return NextResponse.json({ ok: true });
}
