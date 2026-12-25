"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ExternalLink,
  FolderKanban,
  GitBranch,
  Plus,
  Rocket,
  Search,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { StatusBadge } from "@/components/StatusBadge";
import { formatDuration, timeAgo } from "@/lib/format";

interface ProjectItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  source_type: string;
  repo_url: string | null;
  branch: string;
  framework: string;
  custom_domain: string | null;
  updated_at: string;
  deploymentCount: number;
  productionUrl: string | null;
  latestDeployment: {
    id: string;
    status: string;
    commit_sha: string;
    commit_message: string;
    build_duration_ms: number | null;
    created_at: string;
  } | null;
}

interface OverviewResponse {
  projects: ProjectItem[];
  plan: {
    name: string;
    price: number;
    limits: { projects: number; bandwidthGb: number; buildMinutes: number; seats: number };
  };
  usage: {
    projects: number;
    deployments: number;
  };
}

function DashboardOverview() {
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    const res = await fetch("/api/projects", { credentials: "include", cache: "no-store" });
    if (res.ok) {
      setData(await res.json());
    }
    setLoading(false);
  }

  useEffect(() => {
    void load();
    const interval = setInterval(load, 4000);
    return () => clearInterval(interval);
  }, []);

  const filtered =
    data?.projects.filter(
      (p) =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.slug.toLowerCase().includes(query.toLowerCase())
    ) ?? [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            Projects
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Deploy, inspect logs, manage secrets, and roll back any project in one click.
          </p>
        </div>
        <Link
          href="/dashboard/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 transition-colors"
        >
          <Plus className="h-4 w-4" />
          New Project
        </Link>
      </div>

      {/* Usage Strip */}
      {data && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-zinc-800 bg-[#111114] p-4">
            <span className="text-xs text-zinc-500">Active Projects</span>
            <div className="mt-1.5 text-2xl font-semibold font-mono text-white">
              {data.usage.projects}
              <span className="text-sm text-zinc-500 font-normal">
                {" "}/ {data.plan.limits.projects}
              </span>
            </div>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-[#111114] p-4">
            <span className="text-xs text-zinc-500">Total Deployments</span>
            <div className="mt-1.5 text-2xl font-semibold font-mono text-white">
              {data.usage.deployments}
            </div>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-[#111114] p-4">
            <span className="text-xs text-zinc-500">Included Bandwidth</span>
            <div className="mt-1.5 text-2xl font-semibold font-mono text-white">
              {data.plan.limits.bandwidthGb} <span className="text-sm text-zinc-500 font-normal">GB</span>
            </div>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-[#111114] p-4">
            <span className="text-xs text-zinc-500">Monthly Bill</span>
            <div className="mt-1.5 text-2xl font-semibold font-mono text-emerald-400">
              ${data.plan.price}
              <span className="text-sm text-zinc-500 font-normal"> flat</span>
            </div>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search projects by name or slug..."
          className="w-full rounded-xl border border-zinc-800 bg-[#111114] pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-emerald-500"
        />
      </div>

      {/* Grid */}
      {loading ? (
        <div className="text-sm text-zinc-500 py-12 text-center">Loading projects...</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-[#111114] p-12 text-center">
          <FolderKanban className="mx-auto h-9 w-9 text-zinc-600" />
          <h2 className="mt-4 text-lg font-medium text-white">No projects found</h2>
          <p className="mt-1.5 text-sm text-zinc-400">
            {query ? "Try a different search query." : "Launch your first app from a template, Git repo, or uploaded files."}
          </p>
          {!query && (
            <Link
              href="/dashboard/new"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-emerald-400"
            >
              <Rocket className="h-4 w-4" />
              Deploy your first project
            </Link>
          )}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((p) => (
            <div
              key={p.id}
              className="group rounded-2xl border border-zinc-800 bg-[#111114] p-5 hover:border-zinc-700 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      href={`/dashboard/projects/${p.id}`}
                      className="text-lg font-semibold text-white group-hover:text-emerald-300 transition-colors"
                    >
                      {p.name}
                    </Link>
                    <p className="font-mono text-xs text-zinc-500 mt-0.5">
                      /sites/{p.slug}
                    </p>
                  </div>
                  {p.latestDeployment ? (
                    <StatusBadge status={p.latestDeployment.status} />
                  ) : (
                    <StatusBadge status="queued" />
                  )}
                </div>

                {p.description && (
                  <p className="mt-3 text-sm text-zinc-400 line-clamp-2">{p.description}</p>
                )}

                {p.latestDeployment && (
                  <div className="mt-4 rounded-xl border border-zinc-800/80 bg-zinc-900/50 px-3.5 py-2.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-zinc-300 truncate">
                        {p.latestDeployment.commit_message}
                      </span>
                      <span className="font-mono text-zinc-500 shrink-0">
                        {p.latestDeployment.commit_sha}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-zinc-800/70 flex items-center justify-between gap-2 text-xs text-zinc-500">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 capitalize">
                    <GitBranch className="h-3.5 w-3.5" />
                    {p.branch}
                  </span>
                  <span>{formatDuration(p.latestDeployment?.build_duration_ms)}</span>
                  <span>{timeAgo(p.updated_at)}</span>
                </div>
                <div className="flex items-center gap-3">
                  {p.productionUrl && (
                    <a
                      href={p.productionUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-medium"
                    >
                      Visit
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  <Link
                    href={`/dashboard/projects/${p.id}`}
                    className="text-zinc-300 hover:text-white font-medium"
                  >
                    Manage →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return <DashboardShell>{() => <DashboardOverview />}</DashboardShell>;
}
