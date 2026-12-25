import { NextRequest, NextResponse } from "next/server";
import { DeploymentRow, getDb, ProjectRow } from "@/lib/db";
import { serveArtifactFile } from "@/lib/serve-artifact";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string; path?: string[] }> }
) {
  const { slug, path: pathSegments } = await context.params;
  const db = getDb();
  const project = db
    .prepare(`SELECT * FROM projects WHERE slug = ?`)
    .get(slug) as unknown as ProjectRow | undefined;

  if (!project || !project.active_deployment_id) {
    return new NextResponse(
      `<!doctype html><html><body style="font-family:system-ui;background:#09090b;color:#f4f4f5;padding:48px"><h1>Site not deployed</h1><p>No active production deployment found for <code>${slug.replace(/</g, "&lt;")}</code>.</p></body></html>`,
      { status: 404, headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  }

  const deployment = db
    .prepare(`SELECT * FROM deployments WHERE id = ?`)
    .get(project.active_deployment_id) as unknown as DeploymentRow | undefined;

  return serveArtifactFile(deployment?.artifact_dir ?? null, pathSegments, {
    deploymentId: project.active_deployment_id,
    projectSlug: project.slug,
    environment: "production",
  });
}
