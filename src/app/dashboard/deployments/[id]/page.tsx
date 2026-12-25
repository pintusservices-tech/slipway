"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, ExternalLink, Terminal } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { StatusBadge } from "@/components/StatusBadge";
import { cn, formatBytes, formatDuration, timeAgo } from "@/lib/format";

interface DeploymentDetail {
  id: string;
  project_id: string;
  status: string;
  environment: string;
  commit_sha: string;
  commit_message: string;
  branch: string;
  preview_url: string;
  build_duration_ms: number | null;
  size_bytes: number;
  error_message: string | null;
  created_at: string;
}

interface LogItem {
  id: number;
  level: "info" | "warn" | "error" | "success";
  message: string;
  timestamp: string;
}

function DeploymentViewer({ id }: { id: string }) {
  const [deployment, setDeployment] = useState<DeploymentDetail | null>(null);
  const [project, setProject] = useState<{ id: string; name: string; slug: string } | null>(null);
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [isActive, setIsActive] = useState(false);
  const [productionUrl, setProductionUrl] = useState<string | null>(null);
  const [promoting, setPromoting] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    const res = await fetch(`/api/deployments/${id}`);
    if (!res.ok) return;
    const data = await res.json();
    setDeployment(data.deployment);
    setProject(data.project);
    setLogs(data.logs);
    setIsActive(Boolean(data.isActive));
    setProductionUrl(data.productionUrl);
  }, [id]);

  useEffect(() => {
    void load();
    const timer = setInterval(() => {
      if (!deployment || deployment.status === "queued" || deployment.status === "building") {
        void load();
      }
    }, 800);
    return () => clearInterval(timer);
  }, [load, deployment]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs.length]);

  async function promote() {
    if (!project || !deployment) return;
    setPromoting(true);
    const res = await fetch(`/api/projects/${project.id}/rollback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deploymentId: deployment.id }),
    });
    setPromoting(false);
    if (res.ok) void load();
  }

  if (!deployment || !project) {
    return <div className="py-12 text-center text-sm text-zinc-500">Loading deployment...</div>;
  }

  const levelColor = (level: LogItem["level"]) =>
    level === "error"
      ? "text-rose-400"
      : level === "warn"
        ? "text-amber-300"
        : level === "success"
          ? "text-emerald-400"
          : "text-zinc-300";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <Link
          href={`/dashboard/projects/${project.id}`}
          className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to {project.name}
        </Link>
        <span className="font-mono text-xs text-zinc-500">{deployment.id}</span>
      </div>

      {/* Summary card */}
      <div className="rounded-2xl border border-zinc-800 bg-[#111114] p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <StatusBadge status={deployment.status} />
              {isActive && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" />
                  Live in Production
                </span>
              )}
              <span className="font-mono text-xs uppercase text-zinc-500">
                {deployment.environment}
              </span>
            </div>
            <h1 className="mt-2.5 text-xl font-semibold text-white">
              {deployment.commit_message}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {deployment.status === "ready" && (
              <a
                href={deployment.preview_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
              >
                Open Preview
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {deployment.status === "ready" && productionUrl && isActive && (
              <a
                href={productionUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-emerald-400"
              >
                Open Production
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {deployment.status === "ready" && !isActive && (
              <button
                onClick={promote}
                disabled={promoting}
                className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 cursor-pointer disabled:opacity-60"
              >
                {promoting ? "Promoting..." : "Promote to Production"}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-zinc-800/80 text-xs">
          <div>
            <span className="text-zinc-500">Branch / Commit</span>
            <p className="mt-1 font-mono text-zinc-200">
              {deployment.branch} · {deployment.commit_sha}
            </p>
          </div>
          <div>
            <span className="text-zinc-500">Build Duration</span>
            <p className="mt-1 font-mono text-zinc-200">
              {formatDuration(deployment.build_duration_ms)}
            </p>
          </div>
          <div>
            <span className="text-zinc-500">Artifact Size</span>
            <p className="mt-1 font-mono text-zinc-200">
              {formatBytes(deployment.size_bytes)}
            </p>
          </div>
          <div>
            <span className="text-zinc-500">Created</span>
            <p className="mt-1 text-zinc-200">{timeAgo(deployment.created_at)}</p>
          </div>
        </div>
      </div>

      {/* Live Build Logs */}
      <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#0b0b0e]">
        <div className="flex items-center justify-between border-b border-zinc-800/80 bg-zinc-900/60 px-4 py-3">
          <div className="flex items-center gap-2 text-sm font-medium text-zinc-200">
            <Terminal className="h-4 w-4 text-emerald-400" />
            Build Logs
          </div>
          <span className="font-mono text-xs text-zinc-500">
            {logs.length} line{logs.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="terminal-scroll max-h-[460px] overflow-y-auto p-4 font-mono text-xs leading-relaxed space-y-1">
          {logs.length === 0 ? (
            <div className="text-zinc-500">Waiting for build runner output...</div>
          ) : (
            logs.map((line) => (
              <div key={line.id} className="flex gap-3">
                <span className="text-zinc-600 shrink-0 select-none">
                  {new Date(line.timestamp).toLocaleTimeString()}
                </span>
                <span className={cn("whitespace-pre-wrap break-all", levelColor(line.level))}>
                  {line.message}
                </span>
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>
      </div>
    </div>
  );
}

export default function DeploymentPage() {
  const params = useParams<{ id: string }>();
  return <DashboardShell>{() => <DeploymentViewer id={params.id} />}</DashboardShell>;
}
