"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "accent" | "green" | "orange" | "red" | "purple";

const TONE: Record<Tone, string> = {
  neutral: "bg-[var(--ds-panel-2)] text-[var(--ds-text-2)] border-[var(--ds-border)]",
  accent: "bg-[color-mix(in_srgb,var(--color-accent)_10%,white)] text-[var(--color-accent-ink)] border-[color-mix(in_srgb,var(--color-accent)_22%,white)]",
  green: "bg-[color-mix(in_srgb,var(--color-green)_13%,white)] text-[#1a7431] border-[color-mix(in_srgb,var(--color-green)_25%,white)]",
  orange: "bg-[color-mix(in_srgb,var(--color-orange)_14%,white)] text-[#b25e00] border-[color-mix(in_srgb,var(--color-orange)_26%,white)]",
  red: "bg-[color-mix(in_srgb,var(--color-red)_12%,white)] text-[#c0271f] border-[color-mix(in_srgb,var(--color-red)_24%,white)]",
  purple: "bg-[color-mix(in_srgb,var(--color-purple)_12%,white)] text-[#7d3bbd] border-[color-mix(in_srgb,var(--color-purple)_24%,white)]",
};

/** Badge — small status/label chip with a hairline border. */
export function Badge({
  children,
  tone = "neutral",
  dot = false,
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[var(--ds-text-sm)] font-medium",
        TONE[tone],
        className,
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />}
      {children}
    </span>
  );
}

/** Kbd — keyboard key hint. */
export function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded-[5px] border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] px-1.5 py-0.5 text-[var(--ds-text-xs)] font-medium text-[var(--ds-text-3)]">
      {children}
    </kbd>
  );
}
