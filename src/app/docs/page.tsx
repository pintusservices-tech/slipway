import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { BRAND } from "@/lib/brand";

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      <header className="border-b border-zinc-800/70 bg-[#09090b]/90 backdrop-blur-md sticky top-0 z-20">
        <div className="mx-auto max-w-5xl px-6 py-4 flex items-center justify-between">
          <BrandLogo />
          <div className="flex items-center gap-4 text-sm">
            <Link href="/" className="text-zinc-400 hover:text-white inline-flex items-center gap-1.5">
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </Link>
            <Link
              href="/dashboard"
              className="rounded-lg bg-white px-3.5 py-1.5 font-semibold text-zinc-950 hover:bg-zinc-200 inline-flex items-center gap-1.5"
            >
              Console
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-14 space-y-12">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-emerald-400">
            Documentation
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-white">
            {BRAND.name} Quickstart
          </h1>
          <p className="mt-3 text-zinc-400 leading-relaxed">
            {BRAND.name} ships with a local SQLite control plane, a real build &amp; artifact runner,
            live static hosting under <code className="text-zinc-200">/sites/&lt;slug&gt;</code>,
            immutable previews under <code className="text-zinc-200">/p/&lt;deploymentId&gt;</code>,
            and a zero-dependency CLI.
          </p>
        </div>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-white">1. Deploy via the Dashboard</h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Open <Link href="/dashboard" className="text-emerald-400 underline">/dashboard</Link>, click{" "}
            <strong className="text-zinc-200">New Project</strong>, and choose one of three deployment methods:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-sm text-zinc-300">
            <li><strong className="text-white">Starter Template:</strong> Instant offline deploy from 4 built-in templates.</li>
            <li><strong className="text-white">Git Repository:</strong> Clones any public HTTPS repo, auto-detects framework, runs install &amp; build with your encrypted env vars.</li>
            <li><strong className="text-white">File Upload:</strong> Drop HTML/CSS/JS/asset files straight from your browser.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-white">2. Deploy with the CLI</h2>
          <p className="text-sm text-zinc-400">
            First create an API token in{" "}
            <Link href="/dashboard/settings" className="text-emerald-400 underline">
              Workspace Settings
            </Link>
            , then deploy any static directory:
          </p>
          <pre className="rounded-xl border border-zinc-800 bg-[#111114] p-5 text-sm font-mono text-emerald-300 overflow-x-auto">
{`export SLIPWAY_TOKEN=swp_your_token_here
node ./bin/slipway.mjs projects
node ./bin/slipway.mjs deploy ./dist --project acme-launch
node ./bin/slipway.mjs deploy ./dist --project acme-launch --env preview
node ./bin/slipway.mjs logs dep_xxxxxxxx`}
          </pre>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-white">3. REST API Endpoints</h2>
          <div className="overflow-x-auto rounded-xl border border-zinc-800">
            <table className="w-full text-sm text-left">
              <thead className="bg-zinc-900/70 text-zinc-400 border-b border-zinc-800">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Method</th>
                  <th className="px-4 py-2.5 font-medium">Endpoint</th>
                  <th className="px-4 py-2.5 font-medium">Purpose</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/70 text-zinc-300 font-mono text-xs">
                <tr><td className="px-4 py-2.5 text-emerald-400">GET</td><td className="px-4 py-2.5">/api/projects</td><td className="px-4 py-2.5 font-sans text-zinc-400">List projects &amp; usage</td></tr>
                <tr><td className="px-4 py-2.5 text-amber-400">POST</td><td className="px-4 py-2.5">/api/projects</td><td className="px-4 py-2.5 font-sans text-zinc-400">Create project &amp; trigger initial deploy</td></tr>
                <tr><td className="px-4 py-2.5 text-amber-400">POST</td><td className="px-4 py-2.5">/api/projects/:id/deploy</td><td className="px-4 py-2.5 font-sans text-zinc-400">Trigger production or preview deploy</td></tr>
                <tr><td className="px-4 py-2.5 text-amber-400">POST</td><td className="px-4 py-2.5">/api/projects/:id/rollback</td><td className="px-4 py-2.5 font-sans text-zinc-400">Promote any ready deployment</td></tr>
                <tr><td className="px-4 py-2.5 text-emerald-400">GET</td><td className="px-4 py-2.5">/api/deployments/:id</td><td className="px-4 py-2.5 font-sans text-zinc-400">Deployment metadata &amp; live logs</td></tr>
                <tr><td className="px-4 py-2.5 text-emerald-400">GET</td><td className="px-4 py-2.5">/sites/:slug</td><td className="px-4 py-2.5 font-sans text-zinc-400">Live production site</td></tr>
                <tr><td className="px-4 py-2.5 text-emerald-400">GET</td><td className="px-4 py-2.5">/p/:deploymentId</td><td className="px-4 py-2.5 font-sans text-zinc-400">Immutable deployment preview</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5 text-sm text-amber-200/90 leading-relaxed">
          <strong className="text-amber-300">MVP Security Note:</strong> Local Git builds run inside a child process on your host machine with a timeout and filtered environment variables. Before running untrusted multi-tenant builds in production, isolate the build runner using ephemeral Docker containers or Firecracker microVMs (see <code className="text-amber-100">BUSINESS_PLAN.md</code>).
        </section>
      </main>
    </div>
  );
}
