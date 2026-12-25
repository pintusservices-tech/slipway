#!/usr/bin/env node
/**
 * Slipway CLI — Zero-dependency deployment client
 *
 * Usage:
 *   export SLIPWAY_TOKEN=swp_...
 *   node ./bin/slipway.mjs projects
 *   node ./bin/slipway.mjs deploy [dir] --project <slug-or-id> [--env production|preview] [--url http://localhost:3000]
 *   node ./bin/slipway.mjs logs <deploymentId> [--url http://localhost:3000]
 */
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const command = args[0];

function getFlag(name, fallback) {
  const idx = args.indexOf(`--${name}`);
  if (idx !== -1 && args[idx + 1]) return args[idx + 1];
  return fallback;
}

const baseUrl = (getFlag("url", process.env.SLIPWAY_URL || "http://localhost:3000")).replace(/\/$/, "");
const token = getFlag("token", process.env.SLIPWAY_TOKEN || "");

function authHeaders() {
  if (!token) {
    console.error("Error: Missing SLIPWAY_TOKEN. Create a token at /dashboard/settings or pass --token.");
    process.exit(1);
  }
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

function collectFiles(rootDir, currentDir = rootDir, results = []) {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  for (const entry of entries) {
    if (["node_modules", ".git", ".next", ".slipway"].includes(entry.name)) continue;
    const full = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(rootDir, full, results);
    } else if (entry.isFile()) {
      const rel = path.relative(rootDir, full).replace(/\\/g, "/");
      const ext = path.extname(entry.name).toLowerCase();
      const isText = [".html", ".htm", ".css", ".js", ".mjs", ".json", ".svg", ".txt", ".xml", ".md"].includes(ext);
      if (isText) {
        results.push({ path: rel, content: fs.readFileSync(full, "utf8"), encoding: "utf8" });
      } else {
        results.push({ path: rel, content: fs.readFileSync(full).toString("base64"), encoding: "base64" });
      }
    }
  }
  return results;
}

async function listProjects() {
  const res = await fetch(`${baseUrl}/api/projects`, { headers: authHeaders() });
  const data = await res.json();
  if (!res.ok) {
    console.error("Failed:", data.error || res.statusText);
    process.exit(1);
  }
  if (!data.projects.length) {
    console.log("No projects yet. Create one at", `${baseUrl}/dashboard/new`);
    return;
  }
  for (const p of data.projects) {
    const status = p.latestDeployment?.status ?? "none";
    console.log(`• ${p.name} (${p.slug})  [${status}]  ${p.productionUrl ? baseUrl + p.productionUrl : "(not live)"}`);
  }
}

async function deploy() {
  const dirArg = args[1] && !args[1].startsWith("--") ? args[1] : ".";
  const project = getFlag("project", "");
  const env = getFlag("env", "production");
  const message = getFlag("message", `CLI deploy from ${path.basename(path.resolve(dirArg))}`);

  if (!project) {
    console.error("Error: --project <slug-or-id> is required.");
    process.exit(1);
  }

  const targetDir = path.resolve(dirArg);
  if (!fs.existsSync(targetDir) || !fs.statSync(targetDir).isDirectory()) {
    console.error(`Error: Directory not found: ${targetDir}`);
    process.exit(1);
  }

  const files = collectFiles(targetDir);
  if (!files.length) {
    console.error("Error: No deployable files found in", targetDir);
    process.exit(1);
  }

  console.log(`▸ Uploading ${files.length} file(s) to ${project} (${env})...`);
  const res = await fetch(`${baseUrl}/api/projects/${encodeURIComponent(project)}/deploy`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ environment: env, commitMessage: message, files }),
  });
  const data = await res.json();
  if (!res.ok) {
    console.error("Deploy failed:", data.error || res.statusText);
    process.exit(1);
  }

  const depId = data.deployment.id;
  console.log(`▸ Deployment queued: ${depId}`);

  // Poll until ready or failed
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 600));
    const check = await fetch(`${baseUrl}/api/deployments/${depId}`, { headers: authHeaders() });
    if (!check.ok) continue;
    const state = await check.json();
    const status = state.deployment.status;
    if (status === "ready") {
      console.log(`✓ Ready in ${state.deployment.build_duration_ms}ms (${state.deployment.size_bytes} bytes)`);
      console.log(`  Preview:    ${baseUrl}${state.deployment.preview_url}`);
      if (env === "production") {
        console.log(`  Production: ${baseUrl}/sites/${state.project.slug}`);
      }
      return;
    }
    if (status === "failed") {
      console.error(`✗ Deployment failed: ${state.deployment.error_message}`);
      process.exit(1);
    }
  }
  console.log(`Still building. Inspect logs at ${baseUrl}/dashboard/deployments/${depId}`);
}

async function logs() {
  const depId = args[1];
  if (!depId) {
    console.error("Error: Usage: slipway logs <deploymentId>");
    process.exit(1);
  }
  const res = await fetch(`${baseUrl}/api/deployments/${encodeURIComponent(depId)}`, {
    headers: authHeaders(),
  });
  const data = await res.json();
  if (!res.ok) {
    console.error("Failed:", data.error || res.statusText);
    process.exit(1);
  }
  for (const line of data.logs) {
    console.log(`[${new Date(line.timestamp).toLocaleTimeString()}] [${line.level.toUpperCase()}] ${line.message}`);
  }
}

async function main() {
  if (command === "projects") return listProjects();
  if (command === "deploy") return deploy();
  if (command === "logs") return logs();

  console.log(`Slipway CLI

Commands:
  projects                                   List all projects in your workspace
  deploy [dir] --project <slug> [--env ...]  Upload and deploy a local folder
  logs <deploymentId>                        Show build logs for a deployment

Options:
  --url <url>       API base URL (default: http://localhost:3000)
  --token <token>   Personal API token (or set SLIPWAY_TOKEN)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
