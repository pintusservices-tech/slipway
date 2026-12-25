"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BookOpen, LayoutGrid, LogOut, Plus, Settings, Sparkles, Users } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/format";

export interface DashboardUser {
  id: string;
  email: string;
  name: string;
  plan: string;
}

export function DashboardShell({
  children,
  onReady,
}: {
  children: (user: DashboardUser) => React.ReactNode;
  onReady?: (user: DashboardUser) => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<DashboardUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [startingDemo, setStartingDemo] = useState(false);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { credentials: "include", cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) return { user: null };
        return r.json();
      })
      .then((data) => {
        if (!active) return;
        if (data?.user) {
          setUser(data.user);
          onReady?.(data.user);
        }
      })
      .catch(() => {
        if (active) setAuthError("Could not reach the Slipway API. Is npm run dev running?");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function enterDemo() {
    setAuthError("");
    setStartingDemo(true);
    try {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        credentials: "include",
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.user) {
        setAuthError(data?.error ?? `Could not start demo session (HTTP ${res.status}).`);
        return;
      }
      setUser(data.user);
      onReady?.(data.user);
    } catch {
      setAuthError("Network error while launching demo workspace.");
    } finally {
      setStartingDemo(false);
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center text-sm text-zinc-500">
        Loading workspace...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#09090b] grid-bg flex flex-col items-center justify-center px-4">
        <div className="mb-8">
          <BrandLogo />
        </div>
        <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#111114] p-8 text-center shadow-2xl">
          <h1 className="text-xl font-semibold text-white">Open your workspace</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Jump straight into the seeded demo workspace or sign in with your {BRAND.name} account.
          </p>
          <button
            onClick={enterDemo}
            disabled={startingDemo}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 transition-colors cursor-pointer disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" />
            {startingDemo ? "Opening demo..." : "Launch Demo Workspace"}
          </button>
          {authError && (
            <p className="mt-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {authError}
            </p>
          )}
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <Link
              href="/login"
              className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-800"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-800"
            >
              Sign up
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems = [
    { href: "/dashboard", label: "Projects", icon: LayoutGrid, active: pathname === "/dashboard" || pathname.startsWith("/dashboard/projects") || pathname.startsWith("/dashboard/deployments") },
    { href: "/dashboard/new", label: "New Project", icon: Plus, active: pathname === "/dashboard/new" },
    { href: "/dashboard/waitlist", label: "Waitlist", icon: Users, active: pathname === "/dashboard/waitlist" },
    { href: "/dashboard/settings", label: "Settings", icon: Settings, active: pathname === "/dashboard/settings" },
    { href: "/docs", label: "Docs", icon: BookOpen, active: false },
  ];

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-50 flex flex-col">
      <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-[#09090b]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5 gap-4">
          <div className="flex items-center gap-6">
            <BrandLogo href="/dashboard" size="sm" />
            <nav className="hidden sm:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm transition-colors",
                      item.active
                        ? "bg-zinc-800 text-white font-medium"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900 px-2.5 py-0.5 text-xs text-zinc-300 capitalize">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {user.plan} plan
            </span>
            <span className="hidden sm:inline text-xs text-zinc-400 truncate max-w-[160px]">
              {user.email}
            </span>
            <button
              onClick={logout}
              title="Sign out"
              className="inline-flex items-center justify-center rounded-lg border border-zinc-800 p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">
        {children(user)}
      </main>
    </div>
  );
}
