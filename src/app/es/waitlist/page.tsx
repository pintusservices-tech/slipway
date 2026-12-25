import Link from "next/link";
import { ArrowLeft, CheckCircle2, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { WaitlistFormEs } from "@/components/WaitlistFormEs";
import { BRAND } from "@/lib/brand";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function WaitlistPageEs() {
  const db = getDb();
  const wl = db.prepare(`SELECT COUNT(*) AS count FROM waitlist`).get() as { count: number };
  const count = wl.count + 142;

  return (
    <div className="min-h-screen bg-[#09090b] grid-bg text-zinc-50 flex flex-col">
      <header className="border-b border-zinc-800/70 bg-[#09090b]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <BrandLogo href="/es" />
          <div className="flex items-center gap-4">
            <Link href="/waitlist" className="font-mono text-xs rounded-md border border-zinc-700 px-2 py-0.5 text-zinc-300 hover:text-white">
              EN
            </Link>
            <Link href="/es" className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white transition-colors">
              <ArrowLeft className="h-3.5 w-3.5" />
              Inicio
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-3xl flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-300 mb-6">
          <Sparkles className="h-3.5 w-3.5" />
          Lista de espera · Acceso anticipado
        </div>
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.1] text-white">
          Asegura tarifa plana antes de abrir la beta pública.
        </h1>
        <p className="mt-5 max-w-xl text-base text-zinc-400 leading-relaxed">
          Únete a desarrolladores y agencias en España que buscan dejar atrás facturas impredecibles.
          Los fundadores mantienen <strong className="text-zinc-200">$9/mes Indie</strong> y{" "}
          <strong className="text-zinc-200">$29/mes tarifa plana Team (10 usuarios)</strong>.
        </p>

        <div className="mt-9 w-full">
          <WaitlistFormEs initialCount={count} />
        </div>

        <div className="mt-12 grid sm:grid-cols-3 gap-4 w-full text-left">
          {[
            { icon: Zap, title: "Despliegues en 30s", desc: "Git, CLI o plantillas con URLs de preview instantáneas." },
            { icon: ShieldCheck, title: "Tope de gasto real", desc: "Sin sustos por tráfico viral o cobros extra por usuario." },
            { icon: CheckCircle2, title: "Rollbacks en 1 clic", desc: "Cada versión es inmutable — revierte al instante." },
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
          ¿Agencia o migración a medida? Escríbenos a{" "}
          <a href={`mailto:${BRAND.supportEmail}`} className="text-emerald-400 hover:text-emerald-300 underline">
            {BRAND.supportEmail}
          </a>
        </p>
      </main>
    </div>
  );
}
