import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { BRAND } from "@/lib/brand";

export async function GET() {
  const db = getDb();
  const projects = db.prepare(`SELECT COUNT(*) AS c FROM projects`).get() as { c: number };
  const deployments = db.prepare(`SELECT COUNT(*) AS c FROM deployments`).get() as { c: number };
  return NextResponse.json({
    ok: true,
    service: BRAND.name,
    version: "0.1.0",
    stats: {
      projects: projects.c,
      deployments: deployments.c,
    },
    timestamp: new Date().toISOString(),
  });
}
