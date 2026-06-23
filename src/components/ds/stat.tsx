"use client";

import * as React from "react";
import { TrendUp, TrendDown } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/** StatTile — KPI cell. Tight, tabular number, optional delta + sparkline slot.
 *  Designed to sit in a hairline-divided grid (StatRow) like Vercel's metric strip. */
export function StatTile({
  label,
  value,
  delta,
  hint,
  icon: Icon,
  className,
}: {
  label: string;
  value: React.ReactNode;
  delta?: number;
  hint?: string;
  icon?: React.ElementType;
  className?: string;
}) {
  const up = (delta ?? 0) >= 0;
  return (
    <div className={cn("min-w-0 p-4", className)}>
      <div className="flex items-center gap-1.5">
        {Icon && <Icon size={14} className="text-[var(--ds-text-4)]" />}
        <span className="truncate text-[var(--ds-text-sm)] font-medium text-[var(--ds-text-3)]">{label}</span>
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-[26px] font-semibold tracking-[-0.02em] text-[var(--ds-text)] tnum">{value}</span>
        {delta !== undefined && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 text-[var(--ds-text-sm)] font-semibold",
              up ? "text-[#1a7431]" : "text-[var(--color-red)]",
            )}
          >
            {up ? <TrendUp size={12} weight="bold" /> : <TrendDown size={12} weight="bold" />}
            {Math.abs(delta)}%
          </span>
        )}
      </div>
      {hint && <div className="mt-0.5 text-[var(--ds-text-xs)] text-[var(--ds-text-4)]">{hint}</div>}
    </div>
  );
}

/** StatRow — the divided KPI strip. Children are StatTile; dividers are hairlines. */
export function StatRow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 divide-x divide-y divide-[var(--ds-border-faint)] overflow-hidden rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)] bg-[var(--ds-panel)] shadow-[var(--ds-shadow-card)] sm:grid-cols-4 sm:divide-y-0",
        className,
      )}
    >
      {children}
    </div>
  );
}
