import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { appendLog, DeploymentRow, EnvVarRow, getDb, ProjectRow } from "./db";
import { decryptValue, generateId, generateShortSha } from "./crypto";
import { getBuildsDir, getDeploymentsDir, resolveSafeChildPath } from "./paths";
import { getTemplate } from "./templates";

export interface DeployFileInput {
  path: string;
  content: string;
  encoding?: "utf8" | "base64";
}

export interface TriggerDeployOptions {
  project: ProjectRow;
  environment?: "production" | "preview";
  commitMessage?: string;
  commitSha?: string;
  branch?: string;
  files?: DeployFileInput[];
  templateId?: string;
  repoUrl?: string;
}

function getDirectorySize(dir: string): number {
  let total = 0;
  if (!fs.existsSync(dir)) return 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      total += getDirectorySize(full);
    } else if (entry.isFile()) {
      total += fs.statSync(full).size;
    }
  }
  return total;
}

function copyDirectory(src: string, dest: string) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirectory(from, to);
    } else if (entry.isFile()) {
      fs.copyFileSync(from, to);
    }
  }
}

function getProjectEnv(projectId: string, environment: "production" | "preview"): Record<string, string> {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT * FROM env_vars WHERE project_id = ? AND (target = 'all' OR target = ?)`
    )
    .all(projectId, environment) as unknown as EnvVarRow[];

  const env: Record<string, string> = {};
  for (const row of rows) {
    try {
      env[row.key] = decryptValue(row.value_encrypted);
    } catch {
      // Skip unreadable env var
    }
  }
  return env;
}

function runCommand(
  command: string,
  args: string[],
  cwd: string,
  env: NodeJS.ProcessEnv,
  deploymentId: string,
  timeoutMs = 120_000,
  useShell = false
): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      env,
      shell: useShell,
      stdio: ["ignore", "pipe", "pipe"],
    });

    const timer = setTimeout(() => {
      child.kill("SIGTERM");
      reject(new Error(`Command timed out after ${Math.round(timeoutMs / 1000)}s`));
    }, timeoutMs);

    const logChunk = (level: "info" | "warn", chunk: Buffer) => {
      const lines = chunk
        .toString("utf8")
        .split(/\r?\n/)
        .map((l) => l.trimEnd())
        .filter(Boolean);
      for (const line of lines.slice(0, 60)) {
        appendLog(deploymentId, level, line.slice(0, 500));
      }
    };

    child.stdout?.on("data", (d: Buffer) => logChunk("info", d));
    child.stderr?.on("data", (d: Buffer) => logChunk("warn", d));
    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve();
      else reject(new Error(`Command exited with status ${code}`));
    });
  });
}

function detectFrameworkAndOutput(workDir: string): {
  framework: string;
  outputDir: string;
  installCmd: string | null;
  buildCmd: string | null;
} {
  const pkgPath = path.join(workDir, "package.json");
  if (!fs.existsSync(pkgPath)) {
    return { framework: "static", outputDir: ".", installCmd: null, buildCmd: null };
  }

  try {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8")) as {
      scripts?: Record<string, string>;
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    const deps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
    const hasBuild = Boolean(pkg.scripts?.build);

    if (deps.next) {
      return {
        framework: "nextjs",
        outputDir: "out",
        installCmd: "npm install --no-audit --no-fund",
        buildCmd: hasBuild ? "npm run build" : null,
      };
    }
    if (deps.vite || deps.astro) {
      return {
        framework: deps.astro ? "astro" : "vite",
        outputDir: "dist",
        installCmd: "npm install --no-audit --no-fund",
        buildCmd: hasBuild ? "npm run build" : null,
      };
    }
    if (deps["react-scripts"]) {
      return {
        framework: "react",
        outputDir: "build",
        installCmd: "npm install --no-audit --no-fund",
        buildCmd: hasBuild ? "npm run build" : null,
      };
    }
    return {
      framework: hasBuild ? "node" : "static",
      outputDir: hasBuild ? "dist" : ".",
      installCmd: hasBuild ? "npm install --no-audit --no-fund" : null,
      buildCmd: hasBuild ? "npm run build" : null,
    };
  } catch {
    return { framework: "static", outputDir: ".", installCmd: null, buildCmd: null };
  }
}

export function createDeploymentRecord(options: TriggerDeployOptions): DeploymentRow {
  const db = getDb();
  const id = generateId("dep");
  const now = new Date().toISOString();
  const env = options.environment ?? "production";
  const branch = options.branch ?? options.project.branch ?? "main";
  const commitSha = options.commitSha ?? generateShortSha();
  const commitMessage =
    options.commitMessage?.trim() ||
    (options.files?.length
      ? `Uploaded ${options.files.length} file${options.files.length === 1 ? "" : "s"}`
      : options.repoUrl || options.project.repo_url
        ? `Deploy from ${branch}`
        : `Rebuild ${options.project.name}`);

  db.prepare(
    `INSERT INTO deployments (
      id, project_id, status, environment, commit_sha, commit_message, branch,
      artifact_dir, preview_url, build_duration_ms, size_bytes, error_message,
      created_at, started_at, finished_at
    ) VALUES (?, ?, 'queued', ?, ?, ?, ?, NULL, ?, NULL, 0, NULL, ?, NULL, NULL)`
  ).run(id, options.project.id, env, commitSha, commitMessage, branch, `/p/${id}`, now);

  appendLog(id, "info", `Queued ${env} deployment ${id} for ${options.project.slug}`);

  return db.prepare(`SELECT * FROM deployments WHERE id = ?`).get(id) as unknown as DeploymentRow;
}

export async function runDeploymentJob(
  deploymentId: string,
  options: TriggerDeployOptions
): Promise<void> {
  const db = getDb();
  const startedAt = Date.now();
  const startIso = new Date(startedAt).toISOString();

  db.prepare(`UPDATE deployments SET status = 'building', started_at = ? WHERE id = ?`).run(
    startIso,
    deploymentId
  );

  const buildDir = path.join(getBuildsDir(), options.project.id, deploymentId);
  const artifactDir = path.join(getDeploymentsDir(), deploymentId);

  try {
    fs.mkdirSync(buildDir, { recursive: true });
    fs.mkdirSync(artifactDir, { recursive: true });

    const repoUrl = options.repoUrl ?? options.project.repo_url;
    const branch = options.branch ?? options.project.branch ?? "main";

    if (options.files && options.files.length > 0) {
      appendLog(deploymentId, "info", `Receiving ${options.files.length} uploaded file(s)...`);
      for (const file of options.files) {
        const cleanRel = file.path.replace(/^\/+/, "");
        const dest = resolveSafeChildPath(buildDir, cleanRel);
        if (!dest) {
          throw new Error(`Invalid file path rejected: ${file.path}`);
        }
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        if (file.encoding === "base64") {
          fs.writeFileSync(dest, Buffer.from(file.content, "base64"));
        } else {
          fs.writeFileSync(dest, file.content, "utf8");
        }
      }
      appendLog(deploymentId, "info", "Files written to isolated build directory");
      copyDirectory(buildDir, artifactDir);
    } else if (options.templateId || (!repoUrl && options.project.template_id)) {
      const tplId = options.templateId ?? options.project.template_id ?? "saas-landing";
      const tpl = getTemplate(tplId);
      if (!tpl) {
        throw new Error(`Unknown starter template: ${tplId}`);
      }
      appendLog(deploymentId, "info", `Generating starter template "${tpl.name}"...`);
      await new Promise((r) => setTimeout(r, 250));
      const files = tpl.files(options.project.name, options.project.slug);
      for (const [filename, content] of Object.entries(files)) {
        const dest = resolveSafeChildPath(buildDir, filename);
        if (!dest) continue;
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.writeFileSync(dest, content, "utf8");
      }
      appendLog(deploymentId, "info", `Optimizing ${Object.keys(files).length} static assets...`);
      await new Promise((r) => setTimeout(r, 250));
      copyDirectory(buildDir, artifactDir);
    } else if (repoUrl) {
      if (process.env.SLIPWAY_ALLOW_GIT_BUILDS === "false") {
        throw new Error(
          "Git builds are temporarily disabled in public preview mode while sandboxed Docker runners roll out. Use a Starter Template or static file upload."
        );
      }
      if (!/^https?:\/\//i.test(repoUrl) && !repoUrl.startsWith("git@")) {
        throw new Error("Repository URL must start with https://, http://, or git@");
      }
      appendLog(deploymentId, "info", `Cloning ${repoUrl} (branch: ${branch})...`);
      await runCommand(
        "git",
        ["clone", "--depth", "1", "--branch", branch, repoUrl, buildDir],
        process.cwd(),
        { ...process.env, GIT_TERMINAL_PROMPT: "0" },
        deploymentId,
        90_000,
        false
      );

      const rootSub = options.project.root_dir && options.project.root_dir !== "."
        ? resolveSafeChildPath(buildDir, options.project.root_dir)
        : buildDir;
      if (!rootSub || !fs.existsSync(rootSub)) {
        throw new Error(`Root directory "${options.project.root_dir}" not found in repository`);
      }

      const detected = detectFrameworkAndOutput(rootSub);
      const installCmd = options.project.install_command?.trim() || detected.installCmd;
      const buildCmd = options.project.build_command?.trim() || detected.buildCmd;
      const outputDirRel = options.project.output_dir?.trim() || detected.outputDir;

      appendLog(deploymentId, "info", `Detected framework: ${detected.framework} (output: ${outputDirRel})`);

      const projectEnv = getProjectEnv(
        options.project.id,
        options.environment ?? "production"
      );
      const buildEnv: NodeJS.ProcessEnv = {
        PATH: process.env.PATH,
        HOME: process.env.HOME,
        NODE_ENV: "production",
        SLIPWAY: "1",
        SLIPWAY_ENV: options.environment ?? "production",
        ...projectEnv,
      };

      if (installCmd) {
        appendLog(deploymentId, "info", `Running install: ${installCmd}`);
        await runCommand(installCmd, [], rootSub, buildEnv, deploymentId, 120_000, true);
      }

      if (buildCmd) {
        appendLog(deploymentId, "info", `Running build: ${buildCmd}`);
        await runCommand(buildCmd, [], rootSub, buildEnv, deploymentId, 180_000, true);
      }

      const resolvedOutput = resolveSafeChildPath(rootSub, outputDirRel);
      const publishDir =
        resolvedOutput && fs.existsSync(resolvedOutput) ? resolvedOutput : rootSub;

      appendLog(
        deploymentId,
        "info",
        `Publishing build output from ${path.relative(buildDir, publishDir) || "."}...`
      );
      copyDirectory(publishDir, artifactDir);
    } else {
      throw new Error("No deployment source provided (upload files, choose a template, or link a Git repo).");
    }

    const sizeBytes = getDirectorySize(artifactDir);
    const durationMs = Date.now() - startedAt;
    const finishedAt = new Date().toISOString();

    db.prepare(
      `UPDATE deployments
       SET status = 'ready', artifact_dir = ?, build_duration_ms = ?, size_bytes = ?, finished_at = ?
       WHERE id = ?`
    ).run(artifactDir, durationMs, sizeBytes, finishedAt, deploymentId);

    const environment = options.environment ?? "production";
    if (environment === "production") {
      db.prepare(
        `UPDATE projects SET active_deployment_id = ?, updated_at = ? WHERE id = ?`
      ).run(deploymentId, finishedAt, options.project.id);
      appendLog(
        deploymentId,
        "success",
        `Production live at /sites/${options.project.slug} (${durationMs}ms, ${sizeBytes} bytes)`
      );
    } else {
      db.prepare(`UPDATE projects SET updated_at = ? WHERE id = ?`).run(
        finishedAt,
        options.project.id
      );
      appendLog(
        deploymentId,
        "success",
        `Preview live at /p/${deploymentId} (${durationMs}ms, ${sizeBytes} bytes)`
      );
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const durationMs = Date.now() - startedAt;
    const finishedAt = new Date().toISOString();
    appendLog(deploymentId, "error", `Deployment failed: ${message}`);
    db.prepare(
      `UPDATE deployments
       SET status = 'failed', error_message = ?, build_duration_ms = ?, finished_at = ?
       WHERE id = ?`
    ).run(message, durationMs, finishedAt, deploymentId);
  }
}

export function triggerDeployment(options: TriggerDeployOptions): DeploymentRow {
  const deployment = createDeploymentRecord(options);
  // Kick off asynchronously so the API returns immediately and UI streams/polls logs.
  queueMicrotask(() => {
    void runDeploymentJob(deployment.id, options);
  });
  return deployment;
}

export function removeDeploymentArtifacts(deploymentIds: string[]) {
  for (const id of deploymentIds) {
    const dir = path.join(getDeploymentsDir(), id);
    if (fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
}

export function removeProjectBuildArtifacts(projectId: string) {
  const dir = path.join(getBuildsDir(), projectId);
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
