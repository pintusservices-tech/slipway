import Link from "next/link";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { BRAND } from "@/lib/brand";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      <header className="border-b border-zinc-800/70 bg-[#09090b]/90 backdrop-blur-md sticky top-0 z-20">
        <div className="mx-auto max-w-4xl px-6 py-4 flex items-center justify-between">
          <BrandLogo />
          <div className="flex items-center gap-4 text-sm">
            <Link href="/" className="text-zinc-400 hover:text-white inline-flex items-center gap-1.5">
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </Link>
            <Link
              href="/signup"
              className="rounded-lg bg-emerald-500 px-3.5 py-1.5 font-semibold text-zinc-950 hover:bg-emerald-400 inline-flex items-center gap-1.5"
            >
              Start Free
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-14 space-y-10">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300 mb-3">
            <ShieldCheck className="h-3.5 w-3.5" />
            Privacy-First · Zero Tracking Cookies
          </div>
          <h1 className="text-4xl font-semibold tracking-tight text-white">
            Privacy, Cookies &amp; Legal Notice
          </h1>
          <p className="mt-3 text-sm text-zinc-400">
            Last updated: December 30, 2026
          </p>
        </div>

        <section className="space-y-3 rounded-2xl border border-zinc-800 bg-[#111114] p-6">
          <h2 className="text-lg font-semibold text-white">1. Who operates {BRAND.name}</h2>
          <p className="text-sm text-zinc-300 leading-relaxed">
            {BRAND.name} is an independent, bootstrapped open-source cloud platform operated by{" "}
            <strong className="text-white">Isaac Pintu (Pintu&apos;s Services)</strong>, based in
            Vic (Barcelona), Spain, serving developers and teams globally.
          </p>
          <p className="text-sm text-zinc-400">
            Contact &amp; GDPR inquiries:{" "}
            <a href={`mailto:${BRAND.supportEmail}`} className="text-emerald-400 underline">
              {BRAND.supportEmail}
            </a>
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-white">2. Data we collect &amp; why</h2>
          <ul className="list-disc pl-6 space-y-2 text-sm text-zinc-300 leading-relaxed">
            <li>
              <strong className="text-white">Account information:</strong> Email address, display
              name, and (if you sign up with password) a scrypt-salted password hash. If you sign
              in with Google or GitHub, we only request your basic profile name and email address.
            </li>
            <li>
              <strong className="text-white">Deployment data:</strong> Project metadata, static
              build artifacts, build logs, and environment variables (encrypted at rest using
              AES-256-GCM).
            </li>
            <li>
              <strong className="text-white">Billing:</strong> Paid subscriptions are processed
              entirely by <strong className="text-white">Stripe</strong>. {BRAND.name} never sees,
              handles, or stores your credit card details.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-white">3. Infrastructure &amp; Sub-processors</h2>
          <div className="overflow-x-auto rounded-xl border border-zinc-800">
            <table className="w-full text-sm text-left">
              <thead className="bg-zinc-900/70 text-zinc-400 border-b border-zinc-800">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Provider</th>
                  <th className="px-4 py-2.5 font-medium">Purpose</th>
                  <th className="px-4 py-2.5 font-medium">Region</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/70 text-zinc-300 text-xs">
                <tr>
                  <td className="px-4 py-3 font-semibold text-white">Fly.io</td>
                  <td className="px-4 py-3">Dashboard runtime, SQLite database &amp; deployment storage</td>
                  <td className="px-4 py-3 font-mono text-emerald-300">Frankfurt (fra, EU)</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-white">Cloudflare</td>
                  <td className="px-4 py-3">Public edge network, D1 waitlist &amp; zero-cookie analytics</td>
                  <td className="px-4 py-3 font-mono text-emerald-300">Global Edge / weur (EU)</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-semibold text-white">Stripe</td>
                  <td className="px-4 py-3">Subscription billing, invoices &amp; customer portal</td>
                  <td className="px-4 py-3 font-mono text-zinc-400">US / EU (GDPR DPA)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-white">4. Cookie Policy</h2>
          <p className="text-sm text-zinc-300 leading-relaxed">
            We do <strong className="text-white">not</strong> use advertising, retargeting, or
            third-party analytics cookies (no Google Analytics, no Meta Pixel). We only set strictly
            necessary <code className="text-zinc-200">HttpOnly</code> security cookies (
            <code className="text-zinc-200">slipway_session</code> and temporary OAuth CSRF state
            cookies) when you sign in to the dashboard.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-white">5. Your Rights (GDPR)</h2>
          <p className="text-sm text-zinc-300 leading-relaxed">
            You can request a full export or permanent deletion of your account, projects, and
            associated data at any time by emailing{" "}
            <a href={`mailto:${BRAND.supportEmail}`} className="text-emerald-400 underline">
              {BRAND.supportEmail}
            </a>
            . We never sell or share user data with third parties.
          </p>
        </section>
      </main>
    </div>
  );
}
