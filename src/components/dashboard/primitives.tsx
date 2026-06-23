"use client";

import * as React from "react";
import { TrendUp, TrendDown } from "@phosphor-icons/react";
import {
  PlatformLogo,
  type PlatformKey,
} from "@/components/brand/platform-logos";
import { STATUS_LABEL, type PostStatus } from "@/lib/mock";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  delta,
  icon: Icon,
}: {
  label: string;
  value: string;
  delta?: number;
  icon?: React.ElementType;
}) {
  const up = (delta ?? 0) >= 0;
  return (
    <div className="rounded-[16px] border border-[var(--color-line-2)] bg-white p-4">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-medium text-[var(--color-ink-4)]">{label}</span>
        {Icon && <Icon size={18} className="text-[var(--color-ink-4)]" />}
      </div>
      <div className="mt-2 flex items-end justify-between">
        <span className="text-[27px] font-bold tracking-[-0.02em] text-[var(--color-ink)]">
          {value}
        </span>
        {delta !== undefined && (
          <span
            className={cn(
              "mb-1 inline-flex items-center gap-0.5 text-[13px] font-semibold",
              up ? "text-[#1a7431]" : "text-[var(--color-red)]",
            )}
          >
            {up ? <TrendUp size={14} weight="bold" /> : <TrendDown size={14} weight="bold" />}
            {Math.abs(delta)}%
          </span>
        )}
      </div>
    </div>
  );
}

export function PlatformAvatar({
  platform,
  name,
  size = 36,
}: {
  platform: PlatformKey;
  name?: string;
  size?: number;
}) {
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <div
        className="grid h-full w-full place-items-center rounded-full bg-[var(--color-fill)] text-[13px] font-bold text-[var(--color-ink-3)]"
      >
        {name?.[0]?.toUpperCase() ?? ""}
      </div>
      <PlatformLogo
        platform={platform}
        size={size * 0.46}
        className="absolute -bottom-0.5 -right-0.5 rounded-full ring-2 ring-white"
      />
    </div>
  );
}

const STATUS_TONE: Record<PostStatus, string> = {
  scheduled: "bg-[color-mix(in_srgb,var(--color-accent)_12%,white)] text-[var(--color-accent-ink)]",
  published: "bg-[color-mix(in_srgb,var(--color-green)_15%,white)] text-[#1a7431]",
  draft: "bg-[var(--color-fill)] text-[var(--color-ink-3)]",
  needs_approval: "bg-[color-mix(in_srgb,var(--color-orange)_16%,white)] text-[#b25e00]",
  failed: "bg-[color-mix(in_srgb,var(--color-red)_14%,white)] text-[#c0271f]",
};

export function StatusPill({ status }: { status: PostStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold",
        STATUS_TONE[status],
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {STATUS_LABEL[status]}
    </span>
  );
}

export function HealthRing({ score, size = 44 }: { score: number; size?: number }) {
  const r = (size - 6) / 2;
  const c = 2 * Math.PI * r;
  const off = c - (score / 100) * c;
  const color = score >= 80 ? "#34c759" : score >= 60 ? "#ff9500" : "#ff3b30";
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-line-2)" strokeWidth="3" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={off}
        />
      </svg>
      <span className="absolute text-[12px] font-bold text-[var(--color-ink)]">{score}</span>
    </div>
  );
}

/** Section header used across dashboard pages */
export function SectionTitle({
  title,
  action,
}: {
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-[16px] font-bold tracking-[-0.01em] text-[var(--color-ink)]">{title}</h2>
      {action}
    </div>
  );
}
