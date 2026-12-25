"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ExternalLink,
  Eye,
  EyeOff,
  History,
  KeyRound,
  RefreshCw,
  Settings,
  Trash2,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { StatusBadge } from "@/components/StatusBadge";
import { cn, formatBytes, formatDuration, timeAgo } from "@/lib/format";

interface ProjectDetail {
  id: string;
  name: string;
  slug: string;
  description: string;
  repo_url: string | null;
  branch: string;
  source_type: string;
  framework: string;
  root_dir: string;
  install_command: string | null;
  build_command: string | null;
  output_dir: string | null;
  custom_domain: string | null;
  active_deployment_id: string | null;
  updated_at: string;
}

interface DeploymentItem {
  id: string;
  status: string;
  environment: string;
  commit_sha: string;
  commit_message: string;
  branch: string;
  preview_url: string;
  build_duration_ms: number | null;
  size_bytes: number;
  created_at: string;
}

interface EnvItem {
  id: string;
  key: string;
  value: string;
  target: "all" | "production" | "preview";
}

type Tab = "deployments" | "env" | "settings";

function ProjectDetailView({ id }: { id: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("deployments");
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [deployments, setDeployments] = useState<DeploymentItem[]>([]);
  const [envVars, setEnvVars] = useState<EnvItem[]>([]);
  const [revealEnv, setRevealEnv] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  // Env form
  const [envKey, setEnvKey] = useState("");
  const [envVal, setEnvVal] = useState("");
  const [envTarget, setEnvTarget] = useState<"all" | "production" | "preview">("all");

  // Settings form
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editBranch, setEditBranch] = useState("main");
  const [editDomain, setEditDomain] = useState("");
  const [editBuildCmd, setEditBuildCmd] = useState("");
  const [editOutputDir, setEditOutputDir] = useState("");

  const loadProject = useCallback(async () => {
    const res = await fetch(`/api/projects/${id}`);
    if (!res.ok) {
      setLoading(false);
      return;
    }
    const data = await res.json();
    setProject(data.project);
    setDeployments(data.deployments);
    setEditName((prev) => prev || data.project.name);
    setEditDesc((prev) => prev || data.project.description || "");
    setEditBranch(data.project.branch);
    setEditDomain(data.project.custom_domain || "");
    setEditBuildCmd(data.project.build_command || "");
    setEditOutputDir(data.project.output_dir || "");
    setLoading(false);
  }, [id]);

  const loadEnv = useCallback(async (reveal: boolean) => {
    const res = await fetch(`/api/projects/${id}/env?reveal=${reveal ? "1" : "0"}`);
    if (res.ok) {
      const data = await res.json();
      setEnvVars(data.envVars);
    }
  }, [id]);

  useEffect(() => {
    void loadProject();
    const timer = setInterval(loadProject, 4000);
    return () => clearInterval(timer);
  }, [loadProject]);

  useEffect(() => {
    if (tab === "env") void loadEnv(revealEnv);
  }, [tab, revealEnv, loadEnv]);

  async function redeploy(environment: "production" | "preview" = "production") {
    setBusy(true);
    setNotice("");
    const res = await fetch(`/api/projects/${id}/deploy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ environment }),
    });
    const data = await res.json();
    setBusy(false);
    if (res.ok && data.deployment) {
      router.push(`/dashboard/deployments/${data.deployment.id}`);
    } else {
      setNotice(data.error ?? "Redeploy failed.");
    }
  }

  async function rollback(deploymentId: string) {
    setBusy(true);
    const res = await fetch(`/api/projects/${id}/rollback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deploymentId }),
    });
    setBusy(false);
    if (res.ok) {
      setNotice("Production pointer updated instantaneously.");
      void loadProject();
    }
  }

  async function addEnv(e: FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/projects/${id}/env`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: envKey, value: envVal, target: envTarget }),
    });
    if (res.ok) {
      setEnvKey("");
      setEnvVal("");
      setNotice("Encrypted environment variable saved.");
      void loadEnv(revealEnv);
    }
  }

  async function removeEnv(envId: string) {
    await fetch(`/api/projects/${id}/env?envId=${envId}`, { method: "DELETE" });
    void loadEnv(revealEnv);
  }

  async function saveSettings(e: FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: editName,
        description: editDesc,
        branch: editBranch,
        customDomain: editDomain || null,
        buildCommand: editBuildCmd || null,
        outputDir: editOutputDir || null,
      }),
    });
    if (res.ok) {
      setNotice("Project settings saved.");
      void loadProject();
    }
  }

  async function deleteProject() {
    if (!confirm(`Delete "${project?.name}" and all its deployments permanently?`)) return;
    const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
    if (res.ok) router.push("/dashboard");
  }

  if (loading) {
    return <div className="py-12 text-center text-sm text-zinc-500">Loading project...</div>;
  }

  if (!project) {
    return (
      <div className="py-12 text-center space-y-3">
        <p className="text-zinc-300">Project not found.</p>
        <Link href="/dashboard" className="text-sm text-emerald-400 underline">
          Return to dashboard
        </Link>
      </div>
    );
  }

  const productionUrl = project.active_deployment_id ? `/sites/${project.slug}` : null;

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All projects
      </Link>

      {/* Top banner */}
      <div className="rounded-2xl border border-zinc-800 bg-[#111114] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-semibold tracking-tight text-white">{project.name}</h1>
            <span className="rounded-full border border-zinc-700 bg-zinc-800/70 px-2.5 py-0.5 font-mono text-xs text-zinc-300">
              {project.framework}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-zinc-400">
            {productionUrl ? (
              <a
                href={productionUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-emerald-400 hover:text-emerald-300"
              >
                {productionUrl}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : (
              <span className="text-zinc-500">No production deployment yet</span>
            )}
            {project.custom_domain && (
              <span className="font-mono text-xs text-zinc-400">
                Domain: {project.custom_domain}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => redeploy("preview")}
            disabled={busy}
            className="rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-800 cursor-pointer disabled:opacity-60"
          >
            Deploy Preview
          </button>
          <button
            onClick={() => redeploy("production")}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Redeploy
          </button>
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-300">
          {notice}
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-zinc-800">
        {[
          { id: "deployments" as Tab, label: "Deployments", icon: History },
          { id: "env" as Tab, label: "Environment Variables", icon: KeyRound },
          { id: "settings" as Tab, label: "Settings", icon: Settings },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => {
                setTab(t.id);
                setNotice("");
              }}
              className={cn(
                "inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm transition-colors cursor-pointer",
                tab === t.id
                  ? "border-emerald-400 text-white font-medium"
                  : "border-transparent text-zinc-400 hover:text-zinc-200"
              )}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Deployments tab */}
      {tab === "deployments" && (
        <div className="rounded-2xl border border-zinc-800 bg-[#111114] divide-y divide-zinc-800/80">
          {deployments.length === 0 ? (
            <div className="p-10 text-center text-sm text-zinc-500">
              No deployments yet. Click Redeploy to trigger your first build.
            </div>
          ) : (
            deployments.map((d) => {
              const isActive = d.id === project.active_deployment_id;
              return (
                <div
                  key={d.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-zinc-900/30 transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <StatusBadge status={d.status} />
                      {isActive && (
                        <span className="rounded-full bg-emerald-500/20 border border-emerald-500/40 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                          Current Production
                        </span>
                      )}
                      <span className="font-mono text-xs text-zinc-500 uppercase">
                        {d.environment}
                      </span>
                      <span className="font-mono text-xs text-zinc-500">{d.commit_sha}</span>
                    </div>
                    <Link
                      href={`/dashboard/deployments/${d.id}`}
                      className="block text-sm font-medium text-white hover:text-emerald-300 truncate"
                    >
                      {d.commit_message}
                    </Link>
                    <p className="text-xs text-zinc-500">
                      {timeAgo(d.created_at)} · {formatDuration(d.build_duration_ms)} · {formatBytes(d.size_bytes)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {d.status === "ready" && (
                      <a
                        href={d.preview_url}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 inline-flex items-center gap-1"
                      >
                        Preview
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    {d.status === "ready" && !isActive && (
                      <button
                        onClick={() => rollback(d.id)}
                        disabled={busy}
                        className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
                      >
                        Promote
                      </button>
                    )}
                    <Link
                      href={`/dashboard/deployments/${d.id}`}
                      className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:text-white"
                    >
                      Logs
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Env tab */}
      {tab === "env" && (
        <div className="space-y-5">
          <form
            onSubmit={addEnv}
            className="rounded-2xl border border-zinc-800 bg-[#111114] p-5 grid sm:grid-cols-12 gap-3 items-end"
          >
            <div className="sm:col-span-4">
              <label className="block text-xs text-zinc-400 mb-1">Key</label>
              <input
                type="text"
                required
                value={envKey}
                onChange={(e) => setEnvKey(e.target.value.toUpperCase())}
                placeholder="API_SECRET_KEY"
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm font-mono text-white outline-none focus:border-emerald-500"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-xs text-zinc-400 mb-1">Value (AES-256-GCM encrypted)</label>
              <input
                type="text"
                required
                value={envVal}
                onChange={(e) => setEnvVal(e.target.value)}
                placeholder="sk_live_..."
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm font-mono text-white outline-none focus:border-emerald-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-zinc-400 mb-1">Scope</label>
              <select
                value={envTarget}
                onChange={(e) => setEnvTarget(e.target.value as "all" | "production" | "preview")}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-2 text-sm text-zinc-200 outline-none focus:border-emerald-500"
              >
                <option value="all">All</option>
                <option value="production">Production</option>
                <option value="preview">Preview</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full rounded-lg bg-emerald-500 px-3 py-2 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 cursor-pointer"
              >
                Save
              </button>
            </div>
          </form>

          <div className="rounded-2xl border border-zinc-800 bg-[#111114] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3 border-b border-zinc-800">
              <span className="text-xs font-medium text-zinc-400">
                {envVars.length} variable{envVars.length === 1 ? "" : "s"}
              </span>
              <button
                onClick={() => setRevealEnv((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs text-zinc-300 hover:text-white cursor-pointer"
              >
                {revealEnv ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                {revealEnv ? "Hide values" : "Reveal values"}
              </button>
            </div>
            {envVars.length === 0 ? (
              <p className="p-8 text-center text-sm text-zinc-500">
                No environment variables configured yet.
              </p>
            ) : (
              <div className="divide-y divide-zinc-800/70">
                {envVars.map((v) => (
                  <div
                    key={v.id}
                    className="px-5 py-3 flex items-center justify-between gap-4 text-sm"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="font-mono text-white font-medium">{v.key}</span>
                      <span className="font-mono text-xs text-zinc-400 truncate">{v.value}</span>
                      <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[10px] uppercase text-zinc-400">
                        {v.target}
                      </span>
                    </div>
                    <button
                      onClick={() => removeEnv(v.id)}
                      className="text-zinc-500 hover:text-rose-400 cursor-pointer"
                      title="Delete variable"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Settings tab */}
      {tab === "settings" && (
        <div className="space-y-6">
          <form
            onSubmit={saveSettings}
            className="rounded-2xl border border-zinc-800 bg-[#111114] p-6 space-y-4"
          >
            <h2 className="text-base font-semibold text-white">General &amp; Build Settings</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Project name</label>
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Production branch</label>
                <input
                  value={editBranch}
                  onChange={(e) => setEditBranch(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm font-mono text-white outline-none focus:border-emerald-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-zinc-400 mb-1">Description</label>
                <input
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-zinc-400 mb-1">Custom domain</label>
                <input
                  value={editDomain}
                  onChange={(e) => setEditDomain(e.target.value)}
                  placeholder="app.yourdomain.com"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm font-mono text-white outline-none focus:border-emerald-500"
                />
                {editDomain && (
                  <p className="mt-1.5 text-xs text-zinc-500">
                    DNS setup (production): add a CNAME record pointing <code className="text-zinc-300">{editDomain}</code> → <code className="text-zinc-300">cname.slipway.app</code>.
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Build command</label>
                <input
                  value={editBuildCmd}
                  onChange={(e) => setEditBuildCmd(e.target.value)}
                  placeholder="Auto-detected"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm font-mono text-white outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Output directory</label>
                <input
                  value={editOutputDir}
                  onChange={(e) => setEditOutputDir(e.target.value)}
                  placeholder="Auto-detected"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm font-mono text-white outline-none focus:border-emerald-500"
                />
              </div>
            </div>
            <div className="pt-2">
              <button
                type="submit"
                className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 cursor-pointer"
              >
                Save changes
              </button>
            </div>
          </form>

          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-rose-300">Danger zone</h3>
              <p className="text-xs text-zinc-400 mt-1">
                Deleting this project removes all deployment artifacts, logs, and encrypted variables permanently.
              </p>
            </div>
            <button
              onClick={deleteProject}
              className="rounded-xl border border-rose-500/50 bg-rose-500/15 px-4 py-2 text-sm font-semibold text-rose-300 hover:bg-rose-500/25 cursor-pointer shrink-0"
            >
              Delete Project
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProjectPage() {
  const params = useParams<{ id: string }>();
  return <DashboardShell>{() => <ProjectDetailView id={params.id} />}</DashboardShell>;
}
