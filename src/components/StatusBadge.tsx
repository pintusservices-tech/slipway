import { cn } from "@/lib/format";

export type DeployStatus = "queued" | "building" | "ready" | "failed" | "canceled";

const CONFIG: Record<DeployStatus, { label: string; dot: string; badge: string }> = {
  queued: {
    label: "Queued",
    dot: "bg-zinc-400",
    badge: "border-zinc-700/80 bg-zinc-800/70 text-zinc-300",
  },
  building: {
    label: "Building",
    dot: "bg-amber-400 animate-pulse",
    badge: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  },
  ready: {
    label: "Ready",
    dot: "bg-emerald-400",
    badge: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  },
  failed: {
    label: "Failed",
    dot: "bg-rose-400",
    badge: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  },
  canceled: {
    label: "Canceled",
    dot: "bg-zinc-500",
    badge: "border-zinc-700 bg-zinc-800/50 text-zinc-400",
  },
};

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const cfg = CONFIG[(status as DeployStatus) in CONFIG ? (status as DeployStatus) : "queued"];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        cfg.badge,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", cfg.dot)} />
      {cfg.label}
    </span>
  );
}
