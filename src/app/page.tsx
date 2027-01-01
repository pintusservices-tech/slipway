import Link from "next/link";
import {
  ArrowRight,
  Check,
  Clock,
  GitBranch,
  History,
  Lock,
  ShieldCheck,
  Terminal,
  Zap,
} from "lucide-react";
import { BRAND } from "@/lib/brand";
import { BrandLogo } from "@/components/BrandLogo";
import { SavingsCalculator } from "@/components/SavingsCalculator";
import { WaitlistForm } from "@/components/WaitlistForm";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function LandingPage() {
  const db = getDb();
  const wl = db.prepare(`SELECT COUNT(*) AS count FROM waitlist`).get() as { count: number };
  const waitlistCount = wl.count + 142;

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-50">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-800/70 bg-[#09090b]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <BrandLogo />
          <nav className="hidden md:flex items-center gap-7 text-sm text-zinc-400">
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#calculator" className="hover:text-white transition-colors">
              Compare Cost
            </a>
            <a href="#pricing" className="hover:text-white transition-colors">
              Pricing
            </a>
            <Link href="/waitlist" className="hover:text-white transition-colors">
              Waitlist
            </Link>
            <Link href="/docs" className="hover:text-white transition-colors">
              Docs
            </Link>
            <Link
              href="/es"
              className="font-mono text-xs rounded-md border border-zinc-700 px-2 py-0.5 text-zinc-300 hover:text-white transition-colors"
              title="Ver en Español"
            >
              ES
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm text-zinc-300 hover:text-white transition-colors px-3 py-1.5"
            >
              Sign in
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 transition-colors"
            >
              Launch Console
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden grid-bg border-b border-zinc-800/70">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-emerald-500/10 via-transparent to-transparent" />
        <div className="relative mx-auto max-w-6xl px-6 pt-20 pb-24 sm:pt-28 sm:pb-28 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-300 mb-7">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            MVP Platform Live — Deploy locally in seconds
          </div>
          <h1 className="mx-auto max-w-4xl text-4xl sm:text-6xl font-semibold tracking-tight leading-[1.08] text-white">
            Deploy web apps fast.
            <br />
            <span className="text-zinc-400">Never fear a surprise cloud bill.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base sm:text-lg text-zinc-400 leading-relaxed">
            {BRAND.name} gives indie devs and startups the instant Git-to-live workflow
            you love — with flat monthly pricing, hard spending caps, encrypted env vars,
            and one-click rollbacks.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/15"
            >
              Start deploying free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/sites/acme-launch"
              target="_blank"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900/70 px-6 py-3 text-sm font-medium text-zinc-200 hover:bg-zinc-800 hover:text-white transition-colors"
            >
              View live demo site
            </Link>
          </div>

          {/* Terminal Preview */}
          <div className="mx-auto mt-14 max-w-3xl overflow-hidden rounded-2xl border border-zinc-800 bg-[#0d0d10] text-left shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800/80 px-4 py-2.5 bg-zinc-900/50">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
              </div>
              <span className="font-mono text-xs text-zinc-500">slipway-cli</span>
              <span className="text-[11px] font-mono text-emerald-400">● ready</span>
            </div>
            <pre className="p-5 font-mono text-xs sm:text-sm leading-relaxed overflow-x-auto text-zinc-300">
              <code>
                <span className="text-zinc-500">$</span>{" "}
                <span className="text-white">npx github:pintusservices-tech/slipway deploy ./dist --project acme-launch</span>
                {"\n"}
                <span className="text-zinc-500">  ▸</span> Uploading 4 static assets (12.4 KB)...
                {"\n"}
                <span className="text-zinc-500">  ▸</span> Verified build checksum &amp; encrypted env scope
                {"\n"}
                <span className="text-emerald-400">  ✓</span> Production live in 0.8s →{" "}
                <span className="text-emerald-300 underline decoration-emerald-500/40">
                  https://acme-launch.{BRAND.previewDomain}
                </span>
                {"\n"}
                <span className="text-zinc-500">  ℹ</span> Immutable preview →{" "}
                <span className="text-zinc-300">/p/dep_8a4f2c10</span> (instant rollback ready)
              </code>
            </pre>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-6 py-20 border-b border-zinc-800/70">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-mono uppercase tracking-wider text-emerald-400">
            Zero-friction workflow
          </p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-white">
            From code to production in three steps
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              step: "01",
              title: "Connect, upload, or pick a starter",
              desc: "Import a Git repository, drag-and-drop static files, push via the CLI, or launch from built-in templates.",
            },
            {
              step: "02",
              title: "Auto-build with live logs",
              desc: "We detect your framework, inject AES-256-GCM encrypted env vars, and stream every build log line in real time.",
            },
            {
              step: "03",
              title: "Ship & roll back instantly",
              desc: "Every deploy gets an immutable preview URL. Promote or roll back your production URL with a single click.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-zinc-800 bg-[#111114] p-6"
            >
              <span className="font-mono text-xs text-emerald-400">{item.step}</span>
              <h3 className="mt-3 text-lg font-semibold text-white">{item.title}</h3>
              <p className="mt-2 text-sm text-zinc-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-6 py-20 border-b border-zinc-800/70">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-mono uppercase tracking-wider text-emerald-400">
            Built for shipping
          </p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-white">
            Everything you need, nothing bloated
          </h2>
          <p className="mt-3 text-zinc-400">
            Focused on the 90% of deployment workflows indie founders and lean teams actually use every day.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              icon: GitBranch,
              title: "Git & Template Deploys",
              desc: "Clone any HTTPS repository branch with automatic framework detection, or deploy templates offline.",
            },
            {
              icon: History,
              title: "One-Click Instant Rollback",
              desc: "Every deployment is immutable. Swap your production alias back to any previous green build immediately.",
            },
            {
              icon: Lock,
              title: "Encrypted Env Variables",
              desc: "Secrets are encrypted at rest with AES-256-GCM and scoped cleanly to Production, Preview, or All.",
            },
            {
              icon: Terminal,
              title: "Zero-Dependency CLI",
              desc: "Push builds directly from your terminal or CI pipeline using scoped personal access tokens.",
            },
            {
              icon: ShieldCheck,
              title: "Hard Spending Caps",
              desc: "Flat monthly tiers mean a viral launch or bot spike won't wake you up to a four-figure invoice.",
            },
            {
              icon: Clock,
              title: "Live Build Streaming",
              desc: "Inspect every install, build, and publish step with duration metrics and artifact sizes.",
            },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="rounded-2xl border border-zinc-800/90 bg-[#111114] p-6 hover:border-zinc-700 transition-colors"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-emerald-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-white">{f.title}</h3>
                <p className="mt-2 text-sm text-zinc-400 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Calculator */}
      <section id="calculator" className="mx-auto max-w-6xl px-6 py-20 border-b border-zinc-800/70">
        <SavingsCalculator />
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-6xl px-6 py-20 border-b border-zinc-800/70">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-xs font-mono uppercase tracking-wider text-emerald-400">
            Simple pricing
          </p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-white">
            Flat monthly plans. Zero seat taxes.
          </h2>
          <p className="mt-3 text-zinc-400">
            Start free, upgrade when you launch, and know your exact invoice on the first of every month.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {BRAND.plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative rounded-2xl border p-7 flex flex-col ${
                plan.highlight
                  ? "border-emerald-500/60 bg-gradient-to-b from-emerald-500/[0.07] to-[#111114]"
                  : "border-zinc-800 bg-[#111114]"
              }`}
            >
              {plan.highlight && (
                <span className="absolute -top-3 left-6 rounded-full bg-emerald-500 px-3 py-0.5 text-xs font-semibold text-zinc-950">
                  Most popular
                </span>
              )}
              <div>
                <h3 className="text-lg font-semibold text-white">{plan.name}</h3>
                <p className="mt-1.5 text-sm text-zinc-400 min-h-[40px]">{plan.description}</p>
                <div className="mt-6 flex items-baseline gap-1.5">
                  <span className="text-4xl font-bold tracking-tight text-white font-mono">
                    ${plan.price}
                  </span>
                  <span className="text-sm text-zinc-500">/ {plan.cadence}</span>
                </div>
              </div>
              <ul className="mt-7 space-y-3 flex-1">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-sm text-zinc-300">
                    <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
              <Link
                href={plan.id === "hobby" ? "/signup" : `/subscribe?plan=${plan.id}`}
                className={`mt-8 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                  plan.highlight
                    ? "bg-emerald-500 text-zinc-950 hover:bg-emerald-400"
                    : "border border-zinc-700 bg-zinc-900 text-white hover:bg-zinc-800"
                }`}
              >
                {plan.id === "hobby" ? plan.cta : `Subscribe — $${plan.price}/mo`}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Waitlist CTA */}
      <section className="mx-auto max-w-6xl px-6 py-24 text-center">
        <div className="rounded-3xl border border-zinc-800 bg-gradient-to-b from-zinc-900/70 to-[#0d0d10] px-6 py-16">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 mb-5">
            <Zap className="h-5 w-5" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">
            Ready to switch to predictable hosting?
          </h2>
          <p className="mt-3 max-w-xl mx-auto text-zinc-400 mb-8">
            Try the working MVP dashboard right now on your machine, or join the waitlist for managed global edge regions.
          </p>
          <WaitlistForm initialCount={waitlistCount} />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800/70 py-10">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-6 text-sm text-zinc-500">
          <div className="flex items-center gap-4">
            <BrandLogo size="sm" />
            <span>© {new Date().getFullYear()} {BRAND.name}</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="hover:text-zinc-200 transition-colors">
              Dashboard
            </Link>
            <Link href="/docs" className="hover:text-zinc-200 transition-colors">
              Docs &amp; Architecture
            </Link>
            <Link href="/privacy" className="hover:text-zinc-200 transition-colors">
              Privacy &amp; Cookies
            </Link>
            <a href="#pricing" className="hover:text-zinc-200 transition-colors">
              Pricing
            </a>
            <Link href="/waitlist" className="hover:text-zinc-200 transition-colors">
              Waitlist
            </Link>
            <a
              href={`mailto:${BRAND.supportEmail}`}
              className="hover:text-zinc-200 transition-colors"
            >
              {BRAND.supportEmail}
            </a>
            <Link href="/login" className="hover:text-zinc-200 transition-colors">
              Sign in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
