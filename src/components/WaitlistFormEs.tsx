"use client";

import { FormEvent, useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";

export function WaitlistFormEs({ initialCount = 142 }: { initialCount?: number }) {
  const [email, setEmail] = useState("");
  const [currentHost, setCurrentHost] = useState("Vercel");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const [count, setCount] = useState(initialCount);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, currentHost }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error ?? "No se pudo completar el registro.");
        return;
      }
      setStatus("done");
      setMessage(
        data.alreadyJoined
          ? "¡Ya estás en la lista de espera!"
          : "¡Apuntado! Te avisaremos con las novedades del acceso anticipado."
      );
      if (typeof data.count === "number") setCount(data.count);
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Error de conexión. Inténtalo de nuevo.");
    }
  }

  return (
    <div className="w-full max-w-xl mx-auto">
      <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tu@empresa.es"
          className="flex-1 rounded-xl border border-zinc-800 bg-zinc-900/90 px-4 py-3 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-emerald-500 transition-colors"
        />
        <select
          value={currentHost}
          onChange={(e) => setCurrentHost(e.target.value)}
          aria-label="Hosting actual"
          className="rounded-xl border border-zinc-800 bg-zinc-900/90 px-3 py-3 text-sm text-zinc-300 outline-none focus:border-emerald-500"
        >
          <option value="Vercel">Desde Vercel</option>
          <option value="Netlify">Desde Netlify</option>
          <option value="Render">Desde Render</option>
          <option value="Fly.io">Desde Fly.io</option>
          <option value="VPS">VPS propio</option>
        </select>
        <button
          type="submit"
          disabled={status === "loading"}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
        >
          {status === "loading" ? "Enviando..." : "Unirme a la lista"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
      <div className="mt-3 flex items-center justify-center gap-2 text-xs text-zinc-500 min-h-[20px]">
        {status === "done" ? (
          <span className="inline-flex items-center gap-1.5 text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {message}
          </span>
        ) : status === "error" ? (
          <span className="text-rose-400">{message}</span>
        ) : (
          <span>{count.toLocaleString()} desarrolladores y equipos en la lista de espera</span>
        )}
      </div>
    </div>
  );
}
