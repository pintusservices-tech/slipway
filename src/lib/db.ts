import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { getDbPath, getDeploymentsDir } from "./paths";
import { generateId, generateShortSha, hashPassword } from "./crypto";
import { getTemplate } from "./templates";

let dbInstance: DatabaseSync | null = null;

export interface UserRow {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  plan: string;
  created_at: string;
}

export interface ProjectRow {
  id: string;
  user_id: string;
  name: string;
  slug: string;
  description: string;
  repo_url: string | null;
  branch: string;
  source_type: "git" | "template" | "upload";
  template_id: string | null;
  framework: string;
  root_dir: string;
  install_command: string | null;
  build_command: string | null;
  output_dir: string | null;
  custom_domain: string | null;
  active_deployment_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface DeploymentRow {
  id: string;
  project_id: string;
  status: "queued" | "building" | "ready" | "failed" | "canceled";
  environment: "production" | "preview";
  commit_sha: string;
  commit_message: string;
  branch: string;
  artifact_dir: string | null;
  preview_url: string;
  build_duration_ms: number | null;
  size_bytes: number;
  error_message: string | null;
  created_at: string;
  started_at: string | null;
  finished_at: string | null;
}

export interface LogRow {
  id: number;
  deployment_id: string;
  level: "info" | "warn" | "error" | "success";
  message: string;
  timestamp: string;
}

export interface EnvVarRow {
  id: string;
  project_id: string;
  key: string;
  value_encrypted: string;
  target: "all" | "production" | "preview";
  created_at: string;
  updated_at: string;
}

export interface ApiTokenRow {
  id: string;
  user_id: string;
  name: string;
  prefix: string;
  token_hash: string;
  created_at: string;
  last_used_at: string | null;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      plan TEXT NOT NULL DEFAULT 'indie',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS api_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      prefix TEXT NOT NULL,
      token_hash TEXT UNIQUE NOT NULL,
      created_at TEXT NOT NULL,
      last_used_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      repo_url TEXT,
      branch TEXT NOT NULL DEFAULT 'main',
      source_type TEXT NOT NULL DEFAULT 'template',
      template_id TEXT,
      framework TEXT NOT NULL DEFAULT 'static',
      root_dir TEXT NOT NULL DEFAULT '.',
      install_command TEXT,
      build_command TEXT,
      output_dir TEXT,
      custom_domain TEXT,
      active_deployment_id TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS deployments (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'queued',
      environment TEXT NOT NULL DEFAULT 'production',
      commit_sha TEXT NOT NULL,
      commit_message TEXT NOT NULL,
      branch TEXT NOT NULL DEFAULT 'main',
      artifact_dir TEXT,
      preview_url TEXT NOT NULL,
      build_duration_ms INTEGER,
      size_bytes INTEGER NOT NULL DEFAULT 0,
      error_message TEXT,
      created_at TEXT NOT NULL,
      started_at TEXT,
      finished_at TEXT,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS deployment_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      deployment_id TEXT NOT NULL,
      level TEXT NOT NULL DEFAULT 'info',
      message TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      FOREIGN KEY (deployment_id) REFERENCES deployments(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS env_vars (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      key TEXT NOT NULL,
      value_encrypted TEXT NOT NULL,
      target TEXT NOT NULL DEFAULT 'all',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(project_id, key, target),
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS waitlist (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      current_host TEXT,
      monthly_spend TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_projects_user ON projects(user_id);
    CREATE INDEX IF NOT EXISTS idx_deployments_project ON deployments(project_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_logs_deployment ON deployment_logs(deployment_id, id ASC);
  `);
}

function seedDemoWorkspace(db: DatabaseSync) {
  const existing = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get("demo@slipway.dev") as { id: string } | undefined;
  if (existing) return;

  const now = new Date().toISOString();
  const demoUserId = "usr_demo_slipway";
  db.prepare(
    `INSERT INTO users (id, email, name, password_hash, plan, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    demoUserId,
    "demo@slipway.dev",
    "Demo Founder",
    hashPassword("slipway-demo"),
    "indie",
    now
  );

  const demoProjects = [
    {
      name: "Acme Launch",
      slug: "acme-launch",
      description: "Production marketing site and waitlist for our SaaS beta.",
      templateId: "saas-landing",
      commitMsg: "Initial launch page deployed from template",
      durationMs: 840,
      customDomain: "acme.example.dev",
    },
    {
      name: "API Status",
      slug: "api-status",
      description: "Public operational uptime page for our core services.",
      templateId: "status-page",
      commitMsg: "Publish 30-day uptime snapshot",
      durationMs: 620,
      customDomain: null,
    },
  ];

  for (const p of demoProjects) {
    const projectId = generateId("prj");
    const deploymentId = generateId("dep");
    const tpl = getTemplate(p.templateId);
    const artifactDir = path.join(getDeploymentsDir(), deploymentId);
    fs.mkdirSync(artifactDir, { recursive: true });

    let totalBytes = 0;
    if (tpl) {
      const files = tpl.files(p.name, p.slug);
      for (const [filename, content] of Object.entries(files)) {
        const dest = path.join(artifactDir, filename);
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.writeFileSync(dest, content, "utf8");
        totalBytes += Buffer.byteLength(content, "utf8");
      }
    }

    db.prepare(
      `INSERT INTO projects (
        id, user_id, name, slug, description, repo_url, branch, source_type,
        template_id, framework, root_dir, install_command, build_command, output_dir,
        custom_domain, active_deployment_id, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      projectId,
      demoUserId,
      p.name,
      p.slug,
      p.description,
      null,
      "main",
      "template",
      p.templateId,
      "static",
      ".",
      null,
      null,
      ".",
      p.customDomain,
      deploymentId,
      now,
      now
    );

    db.prepare(
      `INSERT INTO deployments (
        id, project_id, status, environment, commit_sha, commit_message, branch,
        artifact_dir, preview_url, build_duration_ms, size_bytes, error_message,
        created_at, started_at, finished_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      deploymentId,
      projectId,
      "ready",
      "production",
      generateShortSha(),
      p.commitMsg,
      "main",
      artifactDir,
      `/p/${deploymentId}`,
      p.durationMs,
      totalBytes,
      null,
      now,
      now,
      now
    );

    const logStmt = db.prepare(
      `INSERT INTO deployment_logs (deployment_id, level, message, timestamp) VALUES (?, ?, ?, ?)`
    );
    logStmt.run(deploymentId, "info", `Queued deployment ${deploymentId} for ${p.slug}`, now);
    logStmt.run(deploymentId, "info", `Materialized starter template "${p.templateId}"`, now);
    logStmt.run(deploymentId, "info", `Bundled static output (${totalBytes} bytes)`, now);
    logStmt.run(deploymentId, "success", `Live at /sites/${p.slug} (immutable preview /p/${deploymentId})`, now);
  }
}

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;
  const db = new DatabaseSync(getDbPath());
  initSchema(db);
  seedDemoWorkspace(db);
  dbInstance = db;
  return db;
}

export function appendLog(
  deploymentId: string,
  level: LogRow["level"],
  message: string
) {
  const db = getDb();
  db.prepare(
    `INSERT INTO deployment_logs (deployment_id, level, message, timestamp) VALUES (?, ?, ?, ?)`
  ).run(deploymentId, level, message, new Date().toISOString());
}
