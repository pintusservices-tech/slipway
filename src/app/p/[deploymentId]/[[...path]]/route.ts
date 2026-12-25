import { NextRequest, NextResponse } from "next/server";
import { DeploymentRow, getDb } from "@/lib/db";
import { serveArtifactFile } from "@/lib/serve-artifact";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ deploymentId: string; path?: string[] }> }
) {
  const { deploymentId, path: pathSegments } = await context.params;
  const db = getDb();
  const deployment = db
    .prepare(`SELECT * FROM deployments WHERE id = ?`)
    .get(deploymentId) as unknown as DeploymentRow | undefined;

  if (!deployment) {
    return new NextResponse(
      `<!doctype html><html><body style="font-family:system-ui;background:#09090b;color:#f4f4f5;padding:48px"><h1>Preview not found</h1><p>No deployment found with id <code>${deploymentId.replace(/</g, "&lt;")}</code>.</p></body></html>`,
      { status: 404, headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  }

  return serveArtifactFile(deployment.artifact_dir, pathSegments, {
    deploymentId: deployment.id,
    environment: deployment.environment,
  });
}
