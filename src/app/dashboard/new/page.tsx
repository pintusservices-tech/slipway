"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, FileUp, GitBranch, LayoutTemplate, Rocket } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { STARTER_TEMPLATES } from "@/lib/templates";
import { cn } from "@/lib/format";

type SourceType = "template" | "git" | "upload";

interface UploadedFile {
  path: string;
  content: string;
  encoding: "utf8" | "base64";
}

function NewProjectForm() {
  const router = useRouter();
  const [sourceType, setSourceType] = useState<SourceType>("template");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [templateId, setTemplateId] = useState(STARTER_TEMPLATES[0].id);
  const [repoUrl, setRepoUrl] = useState("");
  const [branch, setBranch] = useState("main");
  const [installCommand, setInstallCommand] = useState("");
  const [buildCommand, setBuildCommand] = useState("");
  const [outputDir, setOutputDir] = useState("");
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files ?? []);
    const loaded: UploadedFile[] = [];
    for (const file of selected) {
      const relPath =
        (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;
      const isText =
        /\.(html?|css|js|mjs|json|svg|txt|xml|md)$/i.test(file.name) ||
        file.type.startsWith("text/");
      if (isText) {
        loaded.push({
          path: relPath.replace(/^[^/]+\//, (m) => (selected.length > 1 ? "" : m)),
          content: await file.text(),
          encoding: "utf8",
        });
      } else {
        const buffer = await file.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        let binary = "";
        for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
        loaded.push({
          path: relPath.replace(/^[^/]+\//, (m) => (selected.length > 1 ? "" : m)),
          content: btoa(binary),
          encoding: "base64",
        });
      }
    }
    setFiles(loaded);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (sourceType === "upload" && files.length === 0) {
      setError("Please select at least one file (e.g. index.html) to deploy.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          sourceType,
          templateId: sourceType === "template" ? templateId : undefined,
          repoUrl: sourceType === "git" ? repoUrl : undefined,
          branch,
          installCommand: installCommand || undefined,
          buildCommand: buildCommand || undefined,
          outputDir: outputDir || undefined,
          files: sourceType === "upload" ? files : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to create project.");
        return;
      }
      router.push(`/dashboard/deployments/${data.deployment.id}`);
    } catch {
      setError("Network error while creating project.");
    } finally {
      setSubmitting(false);
    }
  }

  const tabs: Array<{ id: SourceType; label: string; desc: string; icon: typeof LayoutTemplate }> = [
    { id: "template", label: "Starter Template", desc: "Instant offline launch", icon: LayoutTemplate },
    { id: "git", label: "Git Repository", desc: "Clone & build any repo", icon: GitBranch },
    { id: "upload", label: "Upload Static Files", desc: "Drop HTML, CSS & JS", icon: FileUp },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white mb-4"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to projects
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight text-white">Deploy a new project</h1>
        <p className="mt-1.5 text-sm text-zinc-400">
          Pick a starter template, import a Git repository, or upload static files directly.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Source selector */}
        <div className="grid sm:grid-cols-3 gap-3">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = sourceType === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSourceType(t.id)}
                className={cn(
                  "rounded-xl border p-4 text-left transition-all cursor-pointer",
                  active
                    ? "border-emerald-500/70 bg-emerald-500/10"
                    : "border-zinc-800 bg-[#111114] hover:border-zinc-700"
                )}
              >
                <Icon className={cn("h-5 w-5", active ? "text-emerald-400" : "text-zinc-400")} />
                <div className="mt-3 text-sm font-semibold text-white">{t.label}</div>
                <div className="mt-0.5 text-xs text-zinc-400">{t.desc}</div>
              </button>
            );
          })}
        </div>

        {/* Common fields */}
        <div className="rounded-2xl border border-zinc-800 bg-[#111114] p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Project name</label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My Awesome App"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Description <span className="text-zinc-600">(optional)</span>
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Landing page, SaaS dashboard, API docs..."
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Source-specific */}
        {sourceType === "template" && (
          <div className="rounded-2xl border border-zinc-800 bg-[#111114] p-6 space-y-4">
            <h2 className="text-sm font-semibold text-white">Choose a starter template</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {STARTER_TEMPLATES.map((tpl) => {
                const selected = templateId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setTemplateId(tpl.id)}
                    className={cn(
                      "rounded-xl border p-4 text-left transition-colors cursor-pointer",
                      selected
                        ? "border-emerald-500 bg-emerald-500/10"
                        : "border-zinc-800 bg-zinc-900/50 hover:border-zinc-700"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-white">{tpl.name}</span>
                      <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[10px] font-medium text-zinc-300">
                        {tpl.badge}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">{tpl.description}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {sourceType === "git" && (
          <div className="rounded-2xl border border-zinc-800 bg-[#111114] p-6 space-y-4">
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Repository URL
                </label>
                <input
                  type="url"
                  required
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  placeholder="https://github.com/owner/repo.git"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm font-mono text-white outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">Branch</label>
                <input
                  type="text"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  placeholder="main"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm font-mono text-white outline-none focus:border-emerald-500"
                />
              </div>
            </div>
            <div className="grid sm:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Install command <span className="text-zinc-600">(auto)</span>
                </label>
                <input
                  type="text"
                  value={installCommand}
                  onChange={(e) => setInstallCommand(e.target.value)}
                  placeholder="npm install"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-mono text-white outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Build command <span className="text-zinc-600">(auto)</span>
                </label>
                <input
                  type="text"
                  value={buildCommand}
                  onChange={(e) => setBuildCommand(e.target.value)}
                  placeholder="npm run build"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-mono text-white outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Output dir <span className="text-zinc-600">(auto)</span>
                </label>
                <input
                  type="text"
                  value={outputDir}
                  onChange={(e) => setOutputDir(e.target.value)}
                  placeholder="dist"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-mono text-white outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>
        )}

        {sourceType === "upload" && (
          <div className="rounded-2xl border border-zinc-800 bg-[#111114] p-6 space-y-4">
            <label className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-700 bg-zinc-900/40 px-6 py-10 text-center cursor-pointer hover:border-emerald-500/60 transition-colors">
              <FileUp className="h-7 w-7 text-emerald-400" />
              <span className="mt-3 text-sm font-medium text-white">
                Select files to deploy
              </span>
              <span className="mt-1 text-xs text-zinc-500">
                Include an <code className="text-zinc-300">index.html</code> plus any CSS, JS, or image assets
              </span>
              <input
                type="file"
                multiple
                onChange={handleFileSelect}
                className="sr-only"
              />
            </label>
            {files.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-zinc-400">
                  {files.length} file{files.length === 1 ? "" : "s"} ready to upload:
                </p>
                <div className="max-h-36 overflow-y-auto rounded-lg border border-zinc-800 bg-zinc-950 p-2.5 font-mono text-xs text-zinc-300 space-y-1">
                  {files.map((f) => (
                    <div key={f.path}>{f.path}</div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {error}
          </div>
        )}

        <div className="flex items-center justify-end gap-3">
          <Link
            href="/dashboard"
            className="rounded-xl border border-zinc-700 px-4 py-2.5 text-sm font-medium text-zinc-300 hover:text-white"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 transition-colors cursor-pointer disabled:opacity-60"
          >
            <Rocket className="h-4 w-4" />
            {submitting ? "Deploying..." : "Deploy now"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function NewProjectPage() {
  return <DashboardShell>{() => <NewProjectForm />}</DashboardShell>;
}
