import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { getDb, ProjectRow } from "@/lib/db";
import { triggerDeployment } from "@/lib/deployer";

const deploySchema = z.object({
  environment: z.enum(["production", "preview"]).optional(),
  commitMessage: z.string().max(200).optional(),
  branch: z.string().max(80).optional(),
  templateId: z.string().max(60).optional(),
  files: z
    .array(
      z.object({
        path: z.string().min(1).max(300),
        content: z.string().max(2_000_000),
        encoding: z.enum(["utf8", "base64"]).optional(),
      })
    )
    .max(200)
    .optional(),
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

  const body = await req.json().catch(() => ({}));
  const parsed = deploySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid deploy payload." }, { status: 400 });
  }

  const deployment = triggerDeployment({
    project,
    environment: parsed.data.environment ?? "production",
    commitMessage: parsed.data.commitMessage,
    branch: parsed.data.branch ?? project.branch,
    templateId: parsed.data.templateId,
    files: parsed.data.files,
  });

  return NextResponse.json(
    {
      deployment,
      productionUrl: `/sites/${project.slug}`,
      previewUrl: `/p/${deployment.id}`,
    },
    { status: 201 }
  );
}
