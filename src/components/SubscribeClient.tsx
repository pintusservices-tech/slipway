"use client";

import { FormEvent, Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Check, CheckCircle2, CreditCard, Lock, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/format";

function SubscribeInner({ lang = "en" }: { lang?: "en" | "es" }) {
  const isEs = lang === "es";
  const params = useSearchParams();
  const initial = params.get("plan") === "team" ? "team" : "indie";
  const success = params.get("success") === "1";
  const canceled = params.get("canceled") === "1";

  const [planId, setPlanId] = useState<"indie" | "team">(initial);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const selected = BRAND.plans.find((p) => p.id === planId) ?? BRAND.plans[1];

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setNotice(null);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId, email: email.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: "err", text: data.error ?? (isEs ? "No se pudo iniciar el pago." : "Could not start checkout.") });
        return;
      }
      if (data.configured && data.url) {
        window.location.assign(data.url);
        return;
      }
      setNotice({
        type: "ok",
        text:
          isEs
            ? data.reserved
              ? `¡Reserva guardada para el plan ${selected.name} ($${selected.price}/mes)! Te enviaremos el enlace de pago en cuanto Stripe esté activo.`
              : `El pago con tarjeta por Stripe se activará muy pronto. Deja tu email para reservar precio fundador o escribe a ${BRAND.supportEmail}.`
            : data.message,
      });
    } catch {
      setNotice({ type: "err", text: isEs ? "Error de conexión." : "Network error." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#09090b] grid-bg text-zinc-50 flex flex-col">
      <header className="border-b border-zinc-800/70 bg-[#09090b]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <BrandLogo href={isEs ? "/es" : "/"} />
          <div className="flex items-center gap-4 text-sm">
            <Link
              href={isEs ? `/subscribe?plan=${planId}` : `/es/subscribe?plan=${planId}`}
              className="font-mono text-xs rounded-md border border-zinc-700 px-2 py-0.5 text-zinc-300 hover:text-white"
            >
              {isEs ? "EN" : "ES"}
            </Link>
            <Link
              href={isEs ? "/es" : "/"}
              className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {isEs ? "Volver" : "Back"}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl w-full flex-1 px-6 py-14 space-y-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            <CreditCard className="h-3.5 w-3.5" />
            {isEs ? "Suscripción mensual · Cancela cuando quieras" : "Monthly subscription · Cancel anytime"}
          </span>
          <h1 className="mt-4 text-3xl sm:text-4xl font-semibold tracking-tight text-white">
            {isEs ? `Suscríbete a ${BRAND.name}` : `Subscribe to ${BRAND.name}`}
          </h1>
          <p className="mt-2 text-zinc-400 text-sm sm:text-base">
            {isEs
              ? "Tarifa plana mensual con tope de gasto real. Sin cobros por usuario ni facturas sorpresa."
              : "Flat monthly billing with hard spending caps. Zero per-seat taxes or surprise overages."}
          </p>
        </div>

        {success && (
          <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-5 text-center text-emerald-300 text-sm flex items-center justify-center gap-2">
            <CheckCircle2 className="h-5 w-5" />
            {isEs
              ? "¡Pago recibido! Gracias por suscribirte a Slipway. Te escribiremos enseguida a tu email."
              : "Payment received! Thanks for subscribing to Slipway — we'll follow up at your email right away."}
          </div>
        )}
        {canceled && (
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-center text-amber-300 text-sm">
            {isEs ? "Pago cancelado — no se ha realizado ningún cargo." : "Checkout canceled — no charge was made."}
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-4">
          {(["indie", "team"] as const).map((id) => {
            const p = BRAND.plans.find((x) => x.id === id)!;
            const active = planId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setPlanId(id);
                  setNotice(null);
                }}
                className={cn(
                  "rounded-2xl border p-6 text-left transition-all cursor-pointer",
                  active
                    ? "border-emerald-500 bg-emerald-500/[0.08]"
                    : "border-zinc-800 bg-[#111114] hover:border-zinc-700"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg font-semibold text-white">{p.name}</span>
                  {id === "indie" && (
                    <span className="rounded-full bg-emerald-500 px-2.5 py-0.5 text-[10px] font-bold text-zinc-950">
                      {isEs ? "POPULAR" : "POPULAR"}
                    </span>
                  )}
                </div>
                <div className="mt-3 font-mono text-3xl font-bold text-white">
                  ${p.price}
                  <span className="text-sm font-normal text-zinc-400">
                    {isEs ? " / mes" : " / month"}
                  </span>
                </div>
                <ul className="mt-5 space-y-2 text-xs text-zinc-300">
                  {p.features.slice(0, 4).map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </button>
            );
          })}
        </div>

        <form onSubmit={onSubmit} className="rounded-2xl border border-zinc-800 bg-[#111114] p-6 sm:p-7 space-y-4">
          <div className="flex items-center justify-between text-sm border-b border-zinc-800 pb-4">
            <span className="text-zinc-400">{isEs ? "Plan seleccionado" : "Selected plan"}</span>
            <span className="font-mono font-semibold text-white">
              {selected.name} — ${selected.price}{isEs ? "/mes" : "/mo"}
            </span>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              {isEs ? "Email para tu factura y acceso" : "Email for receipt & workspace access"}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={isEs ? "tu@empresa.es" : "founder@company.com"}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>

          {notice && (
            <div
              className={cn(
                "rounded-xl border px-4 py-3 text-xs leading-relaxed",
                notice.type === "ok"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  : "border-rose-500/30 bg-rose-500/10 text-rose-300"
              )}
            >
              {notice.text}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 transition-colors cursor-pointer disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {loading
              ? isEs ? "Preparando..." : "Starting checkout..."
              : isEs
                ? `Suscribirme y pagar $${selected.price}/mes`
                : `Subscribe & pay $${selected.price}/mo`}
          </button>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 pt-2 text-[11px] text-zinc-500">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              {isEs ? "Pagos seguros con Stripe" : "Secure checkout via Stripe"}
            </span>
            <span>{isEs ? "Cancela en 1 clic" : "Cancel anytime"}</span>
            <span>{isEs ? "Sin facturas sorpresa" : "Zero surprise bills"}</span>
          </div>
        </form>
      </main>
    </div>
  );
}

export function SubscribeClient({ lang = "en" }: { lang?: "en" | "es" }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#09090b] flex items-center justify-center text-sm text-zinc-500">Loading...</div>}>
      <SubscribeInner lang={lang} />
    </Suspense>
  );
}
