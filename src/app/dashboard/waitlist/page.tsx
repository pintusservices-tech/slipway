"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Download, Users } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { timeAgo } from "@/lib/format";

interface WaitlistEntry {
  id: string;
  email: string;
  current_host: string | null;
  monthly_spend: string | null;
  created_at: string;
}

function WaitlistAdmin() {
  const [entries, setEntries] = useState<WaitlistEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/api/waitlist?view=all", { credentials: "include", cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { entries: [] }))
      .then((d) => setEntries(d.entries ?? []))
      .finally(() => setLoading(false));
  }, []);

  function copyEmails() {
    const list = entries.map((e) => e.email).join(", ");
    void navigator.clipboard.writeText(list);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            Waitlist Signups
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Real signups captured from <code className="text-zinc-200">/</code> and{" "}
            <code className="text-zinc-200">/waitlist</code>.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={copyEmails}
            disabled={entries.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-800 cursor-pointer disabled:opacity-50"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied" : "Copy emails"}
          </button>
          <a
            href="/api/waitlist?format=csv"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-emerald-400"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </a>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-[#111114] overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-zinc-500">Loading waitlist...</div>
        ) : entries.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="mx-auto h-8 w-8 text-zinc-600" />
            <p className="mt-3 text-sm text-zinc-300">No waitlist signups yet.</p>
            <p className="mt-1 text-xs text-zinc-500">
              Share your public <code className="text-zinc-300">/waitlist</code> URL to start collecting leads.
            </p>
          </div>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="border-b border-zinc-800 bg-zinc-900/60 text-xs text-zinc-400">
              <tr>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Current Host</th>
                <th className="px-5 py-3 font-medium">Monthly Spend</th>
                <th className="px-5 py-3 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {entries.map((e) => (
                <tr key={e.id} className="hover:bg-zinc-900/30">
                  <td className="px-5 py-3 font-mono text-xs text-white">{e.email}</td>
                  <td className="px-5 py-3 text-zinc-300">{e.current_host ?? "—"}</td>
                  <td className="px-5 py-3 text-zinc-300">{e.monthly_spend ?? "—"}</td>
                  <td className="px-5 py-3 text-zinc-500">{timeAgo(e.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default function WaitlistDashboardPage() {
  return <DashboardShell>{() => <WaitlistAdmin />}</DashboardShell>;
}
