"use client";

import { FormEvent, useEffect, useState } from "react";
import { Check, Copy, KeyRound, Plus, Trash2 } from "lucide-react";
import { DashboardShell, DashboardUser } from "@/components/DashboardShell";
import { getPlan } from "@/lib/brand";
import { timeAgo } from "@/lib/format";

interface TokenItem {
  id: string;
  name: string;
  prefix: string;
  created_at: string;
  last_used_at: string | null;
}

function SettingsContent({ user }: { user: DashboardUser }) {
  const plan = getPlan(user.plan);
  const [tokens, setTokens] = useState<TokenItem[]>([]);
  const [name, setName] = useState("");
  const [newSecret, setNewSecret] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function loadTokens() {
    const res = await fetch("/api/tokens");
    if (res.ok) {
      const data = await res.json();
      setTokens(data.tokens);
    }
  }

  useEffect(() => {
    void loadTokens();
  }, []);

  async function createToken(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/tokens", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    const data = await res.json();
    if (res.ok) {
      setNewSecret(data.secret);
      setName("");
      void loadTokens();
    }
  }

  async function revokeToken(id: string) {
    await fetch(`/api/tokens?id=${id}`, { method: "DELETE" });
    void loadTokens();
  }

  function copySecret(value: string) {
    void navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-white">Workspace Settings</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Manage your flat plan and personal API tokens for the CLI.
        </p>
      </div>

      {/* Plan Card */}
      <div className="rounded-2xl border border-zinc-800 bg-[#111114] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-emerald-400">Current Plan</p>
          <h2 className="mt-1 text-2xl font-semibold text-white">
            {plan.name} — <span className="font-mono">${plan.price}</span>
            <span className="text-sm font-normal text-zinc-500"> / {plan.cadence}</span>
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            {plan.limits.projects} projects · {plan.limits.bandwidthGb} GB bandwidth ·{" "}
            {plan.limits.buildMinutes.toLocaleString()} build min/mo
          </p>
        </div>
        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
          Hard cap active
        </span>
      </div>

      {/* Tokens */}
      <div className="rounded-2xl border border-zinc-800 bg-[#111114] p-6 space-y-5">
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-emerald-400" />
          <h2 className="text-base font-semibold text-white">API Access Tokens</h2>
        </div>

        <form onSubmit={createToken} className="flex gap-2.5">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. MacBook CLI or GitHub Actions"
            className="flex-1 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Create token
          </button>
        </form>

        {newSecret && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 space-y-2">
            <p className="text-xs font-medium text-emerald-300">
              Copy this token now — it won&apos;t be shown again.
            </p>
            <div className="flex items-center gap-2">
              <code className="flex-1 rounded-lg bg-zinc-950 px-3 py-2 font-mono text-xs text-white overflow-x-auto">
                {newSecret}
              </code>
              <button
                onClick={() => copySecret(newSecret)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs text-zinc-200 hover:bg-zinc-800 cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
        )}

        <div className="divide-y divide-zinc-800/80 border border-zinc-800/80 rounded-xl overflow-hidden">
          {tokens.length === 0 ? (
            <div className="p-6 text-center text-sm text-zinc-500">
              No API tokens yet. Create one to deploy via the Slipway CLI.
            </div>
          ) : (
            tokens.map((t) => (
              <div key={t.id} className="px-4 py-3 flex items-center justify-between gap-4 text-sm">
                <div>
                  <div className="font-medium text-white">{t.name}</div>
                  <div className="font-mono text-xs text-zinc-500">
                    {t.prefix}•••••••• · Created {timeAgo(t.created_at)}
                    {t.last_used_at ? ` · Last used ${timeAgo(t.last_used_at)}` : ""}
                  </div>
                </div>
                <button
                  onClick={() => revokeToken(t.id)}
                  className="text-zinc-500 hover:text-rose-400 cursor-pointer"
                  title="Revoke token"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
          <p className="text-xs text-zinc-400 mb-2">Deploy from your terminal:</p>
          <pre className="font-mono text-xs text-emerald-300 overflow-x-auto">
{`export SLIPWAY_TOKEN=swp_...
node ./bin/slipway.mjs deploy ./dist --project acme-launch`}
          </pre>
        </div>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return <DashboardShell>{(user) => <SettingsContent user={user} />}</DashboardShell>;
}
