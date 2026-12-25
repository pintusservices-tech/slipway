"use client";

import { useState } from "react";
import { BRAND } from "@/lib/brand";

export function SavingsCalculator() {
  const [seats, setSeats] = useState(4);
  const [bandwidthGb, setBandwidthGb] = useState(800);

  // Typical seat-based platform math (illustrative benchmark: $20/seat + $0.15/GB over 1TB)
  const legacySeatCost = seats * 20;
  const legacyOverage = Math.max(0, bandwidthGb - 1000) * 0.15;
  const legacyTotal = Math.round(legacySeatCost + legacyOverage);

  const slipwayPlan =
    seats <= 1 && bandwidthGb <= 50
      ? BRAND.plans[0]
      : seats <= 1 && bandwidthGb <= 500
        ? BRAND.plans[1]
        : BRAND.plans[2];

  const slipwayTotal = slipwayPlan.price;
  const savings = Math.max(0, legacyTotal - slipwayTotal);
  const annualSavings = savings * 12;

  return (
    <div className="rounded-2xl border border-zinc-800 bg-[#111114] p-6 sm:p-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-zinc-800/80">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-emerald-400">
            Predictable Cost Estimator
          </p>
          <h3 className="mt-1.5 text-xl sm:text-2xl font-semibold tracking-tight text-white">
            Compare flat pricing vs. per-seat cloud bills
          </h3>
        </div>
        <p className="text-xs text-zinc-500">
          Illustrative benchmark: $20/seat + $0.15/GB overage over 1 TB
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 pt-6">
        <div className="space-y-6">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-zinc-300">Team members</span>
              <span className="font-mono text-white">{seats} {seats === 1 ? "seat" : "seats"}</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              value={seats}
              onChange={(e) => setSeats(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-zinc-300">Monthly bandwidth</span>
              <span className="font-mono text-white">
                {bandwidthGb >= 1000 ? `${(bandwidthGb / 1000).toFixed(1)} TB` : `${bandwidthGb} GB`}
              </span>
            </div>
            <input
              type="range"
              min={50}
              max={2000}
              step={50}
              value={bandwidthGb}
              onChange={(e) => setBandwidthGb(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 flex flex-col justify-between">
            <span className="text-xs text-zinc-400">Usage-based host</span>
            <div>
              <div className="text-3xl font-bold text-zinc-200 font-mono">
                ${legacyTotal}
                <span className="text-sm font-normal text-zinc-500">/mo</span>
              </div>
              <p className="mt-1 text-xs text-zinc-500">
                ${legacySeatCost} seats{legacyOverage > 0 ? ` + $${Math.round(legacyOverage)} egress` : ""}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-4 flex flex-col justify-between">
            <span className="text-xs text-emerald-300 font-medium">
              {BRAND.name} {slipwayPlan.name}
            </span>
            <div>
              <div className="text-3xl font-bold text-white font-mono">
                ${slipwayTotal}
                <span className="text-sm font-normal text-zinc-400">/mo</span>
              </div>
              <p className="mt-1 text-xs text-emerald-400 font-medium">
                {savings > 0 ? `Save $${annualSavings.toLocaleString()}/yr` : "Free forever tier"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
