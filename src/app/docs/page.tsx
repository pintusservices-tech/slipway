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
            <Link href="/privacy" className="text-zinc-400 hover:text-white">
              Privacy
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
            Documentation &amp; Architecture
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-white">
            How {BRAND.name} Works
          </h1>
          <p className="mt-3 text-zinc-400 leading-relaxed">
            {BRAND.name} is an MIT-licensed deployment platform designed for predictable flat
            pricing and hard spending caps. It pairs a lightweight SQLite control plane with
            immutable static deployments under <code className="text-zinc-200">/sites/&lt;slug&gt;</code>,
            instant previews under <code className="text-zinc-200">/p/&lt;deploymentId&gt;</code>,
            AES-256-GCM encrypted env vars, and a zero-dependency CLI.
          </p>
        </div>

        <section className="space-y-4 rounded-2xl border border-zinc-800 bg-[#111114] p-6">
          <h2 className="text-xl font-semibold text-white">Infrastructure &amp; Hosting Transparency</h2>
          <ul className="list-disc pl-6 space-y-2 text-sm text-zinc-300 leading-relaxed">
            <li>
              <strong className="text-white">Cloud Control Plane:</strong> Hosted on{" "}
              <strong className="text-emerald-300">Fly.io (Frankfurt, Germany — EU)</strong> with
              TLS termination, persistent volumes, and isolated deployments.
            </li>
            <li>
              <strong className="text-white">Global Edge:</strong> Public marketing &amp; zero-cookie
              edge routing run on <strong className="text-emerald-300">Cloudflare Workers + D1</strong>.
            </li>
            <li>
              <strong className="text-white">Encryption:</strong> Project secrets are encrypted at
              rest with <code className="text-zinc-200">AES-256-GCM</code> and passwords use
              salted <code className="text-zinc-200">scrypt</code> hashes.
            </li>
            <li>
              <strong className="text-white">Self-Hostable (MIT):</strong> Want to run Slipway on
              your own VPS? Clone{" "}
              <a
                href="https://github.com/pintusservices-tech/slipway"
                target="_blank"
                rel="noreferrer"
                className="text-emerald-400 underline"
              >
                github.com/pintusservices-tech/slipway
              </a>{" "}
              and run <code className="text-zinc-200">docker compose up</code>.
            </li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-white">1. Deploy via the Dashboard</h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Open <Link href="/dashboard" className="text-emerald-400 underline">/dashboard</Link>, click{" "}
            <strong className="text-zinc-200">New Project</strong>, and choose your workflow:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-sm text-zinc-300">
            <li><strong className="text-white">Starter Template:</strong> Instant deploy from 4 built-in templates.</li>
            <li><strong className="text-white">File Upload / CLI Bundle:</strong> Upload pre-built static HTML/CSS/JS/assets directly from your browser or CI pipeline.</li>
            <li><strong className="text-white">Git Repository (Self-Hosted):</strong> Clones any public HTTPS repo, auto-detects framework, and builds with your encrypted env vars.</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-white">2. Deploy with the Zero-Dependency CLI</h2>
          <p className="text-sm text-zinc-400">
            Create an API token in{" "}
            <Link href="/dashboard/settings" className="text-emerald-400 underline">
              Workspace Settings
            </Link>
            , then run the Slipway CLI directly from GitHub (no global install needed):
          </p>
          <pre className="rounded-xl border border-zinc-800 bg-[#111114] p-5 text-sm font-mono text-emerald-300 overflow-x-auto">
{`export SLIPWAY_URL=https://slipway-dashboard.fly.dev
export SLIPWAY_TOKEN=swp_your_token_here

npx github:pintusservices-tech/slipway projects
npx github:pintusservices-tech/slipway deploy ./dist --project acme-launch
npx github:pintusservices-tech/slipway deploy ./dist --project acme-launch --env preview
npx github:pintusservices-tech/slipway logs dep_xxxxxxxx`}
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

        <section className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5 text-sm text-zinc-300 leading-relaxed">
          <strong className="text-emerald-300">Security &amp; Multi-Tenant Build Policy:</strong> On
          our managed cloud, untrusted remote Git builds are disabled by default (
          <code className="text-zinc-200">SLIPWAY_ALLOW_GIT_BUILDS=false</code>) until ephemeral
          container/Firecracker sandboxing is rolled out. Use CLI/browser uploads or CI builds on
          hosted cloud, or enable Git builds safely when self-hosting on your own server.
        </section>
      </main>
    </div>
  );
}
