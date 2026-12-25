import Link from "next/link";
import { ArrowLeft, CheckCircle2, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { WaitlistForm } from "@/components/WaitlistForm";
import { BRAND } from "@/lib/brand";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function WaitlistPage() {
  const db = getDb();
  const wl = db.prepare(`SELECT COUNT(*) AS count FROM waitlist`).get() as { count: number };
  const count = wl.count + 142;

  return (
    <div className="min-h-screen bg-[#09090b] grid-bg text-zinc-50 flex flex-col">
      <header className="border-b border-zinc-800/70 bg-[#09090b]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <BrandLogo />
          <div className="flex items-center gap-4">
            <Link
              href="/es/waitlist"
              className="font-mono text-xs rounded-md border border-zinc-700 px-2 py-0.5 text-zinc-300 hover:text-white transition-colors"
            >
              ES
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to home
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-3xl flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-300 mb-6">
          <Sparkles className="h-3.5 w-3.5" />
          Early Access Waitlist
        </div>
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.1] text-white">
          Lock in flat-rate hosting before our cloud beta opens.
        </h1>
        <p className="mt-5 max-w-xl text-base text-zinc-400 leading-relaxed">
          Join developers and agencies moving off unpredictable per-seat and bandwidth bills.
          Early-access founders keep founding pricing: <strong className="text-zinc-200">$9/mo Indie</strong> and{" "}
          <strong className="text-zinc-200">$29/mo flat Team (10 seats)</strong>.
        </p>

        <div className="mt-9 w-full">
          <WaitlistForm initialCount={count} />
        </div>

        <div className="mt-12 grid sm:grid-cols-3 gap-4 w-full text-left">
          {[
            {
              icon: Zap,
              title: "30-second deploys",
              desc: "Git push, CLI upload, or starter template with instant preview URLs.",
            },
            {
              icon: ShieldCheck,
              title: "Hard spending caps",
              desc: "Never wake up to a surprise bandwidth or seat overage invoice.",
            },
            {
              icon: CheckCircle2,
              title: "Instant rollbacks",
              desc: "Every build is immutable — roll back production in one click.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="rounded-xl border border-zinc-800 bg-[#111114] p-4">
                <Icon className="h-4 w-4 text-emerald-400" />
                <h2 className="mt-2.5 text-sm font-semibold text-white">{item.title}</h2>
                <p className="mt-1 text-xs text-zinc-400 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <p className="mt-10 text-xs text-zinc-500">
          Questions or agency migrations? Email{" "}
          <a
            href={`mailto:${BRAND.supportEmail}`}
            className="text-emerald-400 hover:text-emerald-300 underline"
          >
            {BRAND.supportEmail}
          </a>
        </p>
      </main>
    </div>
  );
}
