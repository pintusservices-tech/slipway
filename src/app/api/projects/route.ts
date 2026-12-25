import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { DeploymentRow, getDb, ProjectRow } from "@/lib/db";
import { generateId } from "@/lib/crypto";
import { slugify } from "@/lib/paths";
import { triggerDeployment } from "@/lib/deployer";
import { getPlan } from "@/lib/brand";

const fileSchema = z.object({
  path: z.string().min(1).max(300),
  content: z.string().max(2_000_000),
  encoding: z.enum(["utf8", "base64"]).optional(),
});

const createProjectSchema = z.object({
  name: z.string().min(2).max(60),
  slug: z.string().max(48).optional(),
  description: z.string().max(240).optional(),
  sourceType: z.enum(["template", "git", "upload"]),
  templateId: z.string().max(60).optional(),
  repoUrl: z.string().max(300).optional(),
  branch: z.string().max(80).optional(),
  framework: z.string().max(40).optional(),
  rootDir: z.string().max(120).optional(),
  installCommand: z.string().max(200).optional(),
  buildCommand: z.string().max(200).optional(),
  outputDir: z.string().max(120).optional(),
  files: z.array(fileSchema).max(100).optional(),
});

export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const projects = db
    .prepare(`SELECT * FROM projects WHERE user_id = ? ORDER BY updated_at DESC`)
    .all(user.id) as unknown as ProjectRow[];

  const enriched = projects.map((p) => {
    const latestDeployment = db
      .prepare(
        `SELECT * FROM deployments WHERE project_id = ? ORDER BY created_at DESC LIMIT 1`
      )
      .get(p.id) as unknown as DeploymentRow | undefined;

    const activeDeployment = p.active_deployment_id
      ? (db
          .prepare(`SELECT * FROM deployments WHERE id = ?`)
          .get(p.active_deployment_id) as unknown as DeploymentRow | undefined)
      : undefined;

    const countRow = db
      .prepare(`SELECT COUNT(*) AS c FROM deployments WHERE project_id = ?`)
      .get(p.id) as { c: number };

    return {
      ...p,
      deploymentCount: countRow.c,
      latestDeployment: latestDeployment ?? null,
      activeDeployment: activeDeployment ?? null,
      productionUrl: activeDeployment ? `/sites/${p.slug}` : null,
    };
  });

  const plan = getPlan(user.plan);
  return NextResponse.json({
    projects: enriched,
    plan,
    usage: {
      projects: projects.length,
      deployments: enriched.reduce((sum, p) => sum + p.deploymentCount, 0),
    },
  });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = createProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid project configuration." },
      { status: 400 }
    );
  }

  const db = getDb();
  const plan = getPlan(user.plan);
  const currentCount = db
    .prepare(`SELECT COUNT(*) AS c FROM projects WHERE user_id = ?`)
    .get(user.id) as { c: number };
  if (currentCount.c >= plan.limits.projects) {
    return NextResponse.json(
      { error: `Plan limit reached (${plan.limits.projects} projects on ${plan.name}).` },
      { status: 403 }
    );
  }

  const data = parsed.data;
  if (data.sourceType === "git" && !data.repoUrl?.trim()) {
    return NextResponse.json({ error: "Repository URL is required for Git imports." }, { status: 400 });
  }
  if (data.sourceType === "upload" && (!data.files || data.files.length === 0)) {
    return NextResponse.json({ error: "Upload at least one file to deploy." }, { status: 400 });
  }

  let slug = slugify(data.slug?.trim() || data.name);
  const slugExists = db.prepare(`SELECT id FROM projects WHERE slug = ?`).get(slug);
  if (slugExists) {
    slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
  }

  const id = generateId("prj");
  const now = new Date().toISOString();
  const branch = data.branch?.trim() || "main";
  const framework = data.framework?.trim() || (data.sourceType === "git" ? "auto" : "static");
  const templateId = data.sourceType === "template" ? data.templateId || "saas-landing" : null;

  db.prepare(
    `INSERT INTO projects (
      id, user_id, name, slug, description, repo_url, branch, source_type,
      template_id, framework, root_dir, install_command, build_command, output_dir,
      custom_domain, active_deployment_id, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, ?, ?)`
  ).run(
    id,
    user.id,
    data.name.trim(),
    slug,
    data.description?.trim() || "",
    data.sourceType === "git" ? data.repoUrl?.trim() || null : null,
    branch,
    data.sourceType,
    templateId,
    framework,
    data.rootDir?.trim() || ".",
    data.installCommand?.trim() || null,
    data.buildCommand?.trim() || null,
    data.outputDir?.trim() || null,
    now,
    now
  );

  const project = db.prepare(`SELECT * FROM projects WHERE id = ?`).get(id) as unknown as ProjectRow;
  const deployment = triggerDeployment({
    project,
    environment: "production",
    templateId: templateId ?? undefined,
    repoUrl: data.sourceType === "git" ? data.repoUrl?.trim() : undefined,
    branch,
    files: data.files,
    commitMessage:
      data.sourceType === "template"
        ? `Initial deploy from "${templateId}" template`
        : data.sourceType === "upload"
          ? `Initial upload (${data.files?.length ?? 0} files)`
          : `Initial deploy from ${branch}`,
  });

  return NextResponse.json({ project, deployment }, { status: 201 });
}
