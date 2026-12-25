import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { appendLog, DeploymentRow, getDb, ProjectRow } from "@/lib/db";

const rollbackSchema = z.object({
  deploymentId: z.string().min(1),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const db = getDb();
  const project = db
    .prepare(`SELECT * FROM projects WHERE user_id = ? AND (id = ? OR slug = ?)`)
    .get(user.id, id, id) as unknown as ProjectRow | undefined;

  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  const body = await req.json().catch(() => null);
  const parsed = rollbackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "deploymentId is required." }, { status: 400 });
  }

  const target = db
    .prepare(`SELECT * FROM deployments WHERE id = ? AND project_id = ?`)
    .get(parsed.data.deploymentId, project.id) as unknown as DeploymentRow | undefined;

  if (!target) {
    return NextResponse.json({ error: "Deployment not found." }, { status: 404 });
  }
  if (target.status !== "ready") {
    return NextResponse.json({ error: "Only ready deployments can be promoted to production." }, { status: 400 });
  }

  const now = new Date().toISOString();
  db.prepare(`UPDATE projects SET active_deployment_id = ?, updated_at = ? WHERE id = ?`).run(
    target.id,
    now,
    project.id
  );
  appendLog(target.id, "success", `Promoted to production (/sites/${project.slug})`);

  return NextResponse.json({
    ok: true,
    activeDeploymentId: target.id,
    productionUrl: `/sites/${project.slug}`,
  });
}
