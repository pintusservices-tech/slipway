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
import { SavingsCalculatorEs } from "@/components/SavingsCalculatorEs";
import { WaitlistFormEs } from "@/components/WaitlistFormEs";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function LandingPageEs() {
  const db = getDb();
  const wl = db.prepare(`SELECT COUNT(*) AS count FROM waitlist`).get() as { count: number };
  const waitlistCount = wl.count + 142;

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-50">
      <header className="sticky top-0 z-40 border-b border-zinc-800/70 bg-[#09090b]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <BrandLogo href="/es" />
          <nav className="hidden md:flex items-center gap-7 text-sm text-zinc-400">
            <a href="#funciones" className="hover:text-white transition-colors">
              Funciones
            </a>
            <a href="#calculadora" className="hover:text-white transition-colors">
              Comparar coste
            </a>
            <a href="#precios" className="hover:text-white transition-colors">
              Precios
            </a>
            <Link href="/es/waitlist" className="hover:text-white transition-colors">
              Lista de espera
            </Link>
            <Link href="/" className="font-mono text-xs rounded-md border border-zinc-700 px-2 py-0.5 text-zinc-300 hover:text-white">
              EN
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm text-zinc-300 hover:text-white transition-colors px-3 py-1.5"
            >
              Entrar
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 transition-colors"
            >
              Abrir consola
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden grid-bg border-b border-zinc-800/70">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-emerald-500/10 via-transparent to-transparent" />
        <div className="relative mx-auto max-w-6xl px-6 pt-20 pb-24 sm:pt-28 sm:pb-28 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-300 mb-7">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Acceso anticipado abierto — Precio fundador disponible
          </div>
          <h1 className="mx-auto max-w-4xl text-4xl sm:text-6xl font-semibold tracking-tight leading-[1.08] text-white">
            Despliega apps web en segundos.
            <br />
            <span className="text-zinc-400">Sin facturas sorpresa.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base sm:text-lg text-zinc-400 leading-relaxed">
            {BRAND.name} ofrece a desarrolladores independientes, startups y agencias en España
            la misma rapidez de despliegue que ya conoces — con tarifa plana mensual, límite de gasto
            duro, variables cifradas y rollbacks en un clic.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/es/waitlist"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/15"
            >
              Unirme a la lista de espera
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#calculadora"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900/70 px-6 py-3 text-sm font-medium text-zinc-200 hover:bg-zinc-800 hover:text-white transition-colors"
            >
              Calcular ahorro
            </a>
          </div>
        </div>
      </section>

      <section id="funciones" className="mx-auto max-w-6xl px-6 py-20 border-b border-zinc-800/70">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-mono uppercase tracking-wider text-emerald-400">
            Hecho para lanzar rápido
          </p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-white">
            Todo lo que necesitas, sin complicaciones
          </h2>
          <p className="mt-3 text-zinc-400">
            Centrado en el 90% de los flujos de despliegue que realmente usan founders y agencias cada día.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            { icon: GitBranch, title: "Despliegues Git y plantillas", desc: "Importa un repositorio con detección automática de framework o despliega desde plantillas." },
            { icon: History, title: "Rollback instantáneo en 1 clic", desc: "Cada despliegue es inmutable. Vuelve a cualquier versión anterior al instante." },
            { icon: Lock, title: "Variables cifradas", desc: "Secretos cifrados en reposo con AES-256-GCM y separados por entorno." },
            { icon: Terminal, title: "CLI sin dependencias", desc: "Publica directamente desde tu terminal o CI con tokens de acceso personales." },
            { icon: ShieldCheck, title: "Límite de gasto real", desc: "Tarifas planas mensuales para que un pico viral nunca dispare tu factura." },
            { icon: Clock, title: "Logs de build en vivo", desc: "Inspecciona cada paso de instalación, compilación y publicación en tiempo real." },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="rounded-2xl border border-zinc-800/90 bg-[#111114] p-6">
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

      <section id="calculadora" className="mx-auto max-w-6xl px-6 py-20 border-b border-zinc-800/70">
        <SavingsCalculatorEs />
      </section>

      <section id="precios" className="mx-auto max-w-6xl px-6 py-20 border-b border-zinc-800/70">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-xs font-mono uppercase tracking-wider text-emerald-400">
            Precios simples
          </p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-white">
            Tarifa plana mensual. Sin impuestos por usuario.
          </h2>
          <p className="mt-3 text-zinc-400">
            Sabe exactamente cuánto pagarás el día 1 de cada mes.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              name: "Hobby",
              price: "$0",
              cadence: "para siempre",
              desc: "Proyectos personales, portfolios y prototipos sin tarjeta.",
              highlight: false,
              features: ["3 proyectos activos", "50 GB de tráfico incluido", "150 min de build / mes", "URLs de preview y rollbacks"],
            },
            {
              name: "Indie",
              price: "$9",
              cadence: "al mes",
              desc: "Todo lo que necesita un founder para lanzar en producción sin estrés.",
              highlight: true,
              features: ["25 proyectos activos", "500 GB de tráfico (tope real)", "1.000 min de build / mes", "Dominios propios y env cifradas"],
            },
            {
              name: "Team",
              price: "$29",
              cadence: "al mes tarifa plana",
              desc: "Deja de pagar $20 por cada miembro de tu equipo o agencia.",
              highlight: false,
              features: ["Hasta 10 usuarios incluidos", "100 proyectos activos", "2 TB de tráfico incluido", "4.000 min de build y tokens API"],
            },
          ].map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-2xl border p-7 flex flex-col ${
                plan.highlight
                  ? "border-emerald-500/60 bg-gradient-to-b from-emerald-500/[0.07] to-[#111114]"
                  : "border-zinc-800 bg-[#111114]"
              }`}
            >
              {plan.highlight && (
                <span className="absolute -top-3 left-6 rounded-full bg-emerald-500 px-3 py-0.5 text-xs font-semibold text-zinc-950">
                  Más popular
                </span>
              )}
              <h3 className="text-lg font-semibold text-white">{plan.name}</h3>
              <p className="mt-1.5 text-sm text-zinc-400 min-h-[40px]">{plan.desc}</p>
              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="text-4xl font-bold tracking-tight text-white font-mono">
                  {plan.price}
                </span>
                <span className="text-sm text-zinc-500">/ {plan.cadence}</span>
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
                href={plan.name === "Hobby" ? "/signup" : `/es/subscribe?plan=${plan.name.toLowerCase()}`}
                className={`mt-8 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                  plan.highlight
                    ? "bg-emerald-500 text-zinc-950 hover:bg-emerald-400"
                    : "border border-zinc-700 bg-zinc-900 text-white hover:bg-zinc-800"
                }`}
              >
                {plan.name === "Hobby" ? "Empezar gratis" : `Suscribirme — ${plan.price}/mes`}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-24 text-center">
        <div className="rounded-3xl border border-zinc-800 bg-gradient-to-b from-zinc-900/70 to-[#0d0d10] px-6 py-16">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 mb-5">
            <Zap className="h-5 w-5" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">
            ¿Listo para un hosting predecible?
          </h2>
          <p className="mt-3 max-w-xl mx-auto text-zinc-400 mb-8">
            Únete a la lista de espera para reservar precio fundador en nuestro lanzamiento en la nube.
          </p>
          <WaitlistFormEs initialCount={waitlistCount} />
        </div>
      </section>

      <footer className="border-t border-zinc-800/70 py-10">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-6 text-sm text-zinc-500">
          <div className="flex items-center gap-4">
            <BrandLogo href="/es" size="sm" />
            <span>© {new Date().getFullYear()} {BRAND.name}</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/" className="hover:text-zinc-200">English</Link>
            <Link href="/es/waitlist" className="hover:text-zinc-200">Lista de espera</Link>
            <a href={`mailto:${BRAND.supportEmail}`} className="hover:text-zinc-200">{BRAND.supportEmail}</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
