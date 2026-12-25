import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { DeploymentRow, getDb, LogRow, ProjectRow } from "@/lib/db";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const db = getDb();
  const deployment = db
    .prepare(`SELECT * FROM deployments WHERE id = ?`)
    .get(id) as unknown as DeploymentRow | undefined;

  if (!deployment) return NextResponse.json({ error: "Deployment not found" }, { status: 404 });

  const project = db
    .prepare(`SELECT * FROM projects WHERE id = ? AND user_id = ?`)
    .get(deployment.project_id, user.id) as unknown as ProjectRow | undefined;

  if (!project) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const logs = db
    .prepare(`SELECT * FROM deployment_logs WHERE deployment_id = ? ORDER BY id ASC`)
    .all(deployment.id) as unknown as LogRow[];

  return NextResponse.json({
    deployment,
    project,
    logs,
    isActive: project.active_deployment_id === deployment.id,
    productionUrl: project.active_deployment_id ? `/sites/${project.slug}` : null,
  });
}
