import crypto from "node:crypto";
import { getDb } from "@/lib/db";
import { BrandLogo } from "@/components/BrandLogo";

export const dynamic = "force-dynamic";

interface AdminUserRow {
  id: string;
  email: string;
  name: string;
  plan: string;
  created_at: string;
  project_count: number;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ key?: string }>;
}) {
  const params = await searchParams;
  const expectedKey = process.env.ADMIN_KEY?.trim() || "";
  const providedKey = params.key?.trim() || "";

  if (!expectedKey || !providedKey || !safeEqual(providedKey, expectedKey)) {
    return (
      <div className="min-h-screen bg-[#09090b] text-zinc-200 flex items-center justify-center p-6">
        <div className="max-w-sm w-full rounded-2xl border border-zinc-800 bg-[#111114] p-6 text-center">
          <p className="text-sm font-semibold text-white">Unauthorized</p>
          <p className="mt-1 text-xs text-zinc-400">
            Valid admin key required to view registered users.
          </p>
        </div>
      </div>
    );
  }

  const db = getDb();
  const users = db
    .prepare(
      `SELECT u.id, u.email, u.name, u.plan, u.created_at,
              COUNT(p.id) AS project_count
       FROM users u
       LEFT JOIN projects p ON p.user_id = u.id
       WHERE u.email != 'demo@slipway.dev'
       GROUP BY u.id
       ORDER BY u.created_at DESC`
    )
    .all() as unknown as AdminUserRow[];

  const totalProjects = users.reduce((sum, u) => sum + Number(u.project_count || 0), 0);

  return (
    <div className="min-h-screen bg-[#09090b] grid-bg text-zinc-100 px-6 py-10">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <BrandLogo />
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
              Founder Admin
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <a
              href={`https://slipway.slipway-cloud.workers.dev/analytics?key=${encodeURIComponent(expectedKey)}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-zinc-300 hover:border-emerald-500/40 hover:text-white transition-colors"
            >
              Traffic Analytics →
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="rounded-2xl border border-zinc-800 bg-[#111114] p-5">
            <p className="text-xs uppercase tracking-wider text-zinc-500">Real Registered Users</p>
            <p className="mt-2 text-3xl font-semibold text-emerald-400">{users.length}</p>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-[#111114] p-5">
            <p className="text-xs uppercase tracking-wider text-zinc-500">User Projects Created</p>
            <p className="mt-2 text-3xl font-semibold text-white">{totalProjects}</p>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-[#111114] p-5">
            <p className="text-xs uppercase tracking-wider text-zinc-500">Paid Plan Users</p>
            <p className="mt-2 text-3xl font-semibold text-white">
              {users.filter((u) => u.plan !== "hobby").length}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-[#111114] overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
            <h1 className="text-base font-semibold text-white">Registered Users (Live SQLite)</h1>
            <span className="text-xs text-zinc-500">Excludes demo@slipway.dev</span>
          </div>

          {users.length === 0 ? (
            <div className="p-8 text-center text-sm text-zinc-400">
              No real users signed up yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-900/60 text-xs uppercase tracking-wider text-zinc-500">
                  <tr>
                    <th className="px-6 py-3 font-medium">User</th>
                    <th className="px-6 py-3 font-medium">Email</th>
                    <th className="px-6 py-3 font-medium">Plan</th>
                    <th className="px-6 py-3 font-medium">Projects</th>
                    <th className="px-6 py-3 font-medium">Signed Up (UTC)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/80">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-zinc-900/40">
                      <td className="px-6 py-3.5 font-medium text-white">{u.name}</td>
                      <td className="px-6 py-3.5 text-emerald-300 font-mono text-xs">{u.email}</td>
                      <td className="px-6 py-3.5">
                        <span className="rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-0.5 text-xs text-zinc-200">
                          {u.plan}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-zinc-300">{u.project_count}</td>
                      <td className="px-6 py-3.5 text-xs text-zinc-400 font-mono">
                        {u.created_at.replace("T", " ").slice(0, 19)}Z
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
