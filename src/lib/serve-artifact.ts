import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { getMimeType } from "./mime";
import { resolveSafeChildPath } from "./paths";

export function serveArtifactFile(
  artifactDir: string | null,
  pathSegments: string[] | undefined,
  meta: { deploymentId: string; projectSlug?: string; environment?: string }
): NextResponse {
  if (!artifactDir || !fs.existsSync(artifactDir)) {
    return new NextResponse(
      `<!doctype html><html><body style="font-family:system-ui;background:#09090b;color:#f4f4f5;padding:48px"><h1>Deployment artifact not found</h1><p>This deployment (${meta.deploymentId}) has no published files yet.</p></body></html>`,
      { status: 404, headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  }

  const rawRel = pathSegments && pathSegments.length > 0 ? pathSegments.join("/") : "index.html";
  const resolved = resolveSafeChildPath(artifactDir, rawRel);
  if (!resolved) {
    return NextResponse.json({ error: "Forbidden path" }, { status: 403 });
  }

  let targetFile = resolved;
  if (fs.existsSync(/*turbopackIgnore: true*/ targetFile) && fs.statSync(/*turbopackIgnore: true*/ targetFile).isDirectory()) {
    targetFile = path.join(targetFile, "index.html");
  } else if (!fs.existsSync(/*turbopackIgnore: true*/ targetFile) && !path.extname(rawRel)) {
    // Clean URL or SPA fallback
    const htmlCandidate = `${targetFile}.html`;
    const spaFallback = path.join(artifactDir, "index.html");
    if (fs.existsSync(/*turbopackIgnore: true*/ htmlCandidate) && fs.statSync(/*turbopackIgnore: true*/ htmlCandidate).isFile()) {
      targetFile = htmlCandidate;
    } else if (fs.existsSync(/*turbopackIgnore: true*/ spaFallback)) {
      targetFile = spaFallback;
    }
  }

  if (!fs.existsSync(/*turbopackIgnore: true*/ targetFile) || !fs.statSync(/*turbopackIgnore: true*/ targetFile).isFile()) {
    return new NextResponse(
      `<!doctype html><html><body style="font-family:system-ui;background:#09090b;color:#f4f4f5;padding:48px"><h1>404 — Not found</h1><p>File <code>/${rawRel.replace(/</g, "&lt;")}</code> was not found in deployment <code>${meta.deploymentId}</code>.</p></body></html>`,
      { status: 404, headers: { "Content-Type": "text/html; charset=utf-8" } }
    );
  }

  const body = fs.readFileSync(/*turbopackIgnore: true*/ targetFile);
  const headers: Record<string, string> = {
    "Content-Type": getMimeType(targetFile),
    "X-Slipway-Deployment": meta.deploymentId,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": targetFile.endsWith(".html")
      ? "no-cache"
      : "public, max-age=3600",
  };
  if (meta.projectSlug) headers["X-Slipway-Project"] = meta.projectSlug;
  if (meta.environment) headers["X-Slipway-Environment"] = meta.environment;

  return new NextResponse(body, { status: 200, headers });
}
