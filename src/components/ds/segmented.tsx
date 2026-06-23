"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface SegmentOption {
  value: string;
  label: React.ReactNode;
}

/** Segmented — Apple-style segmented control with a sliding indicator. */
export function Segmented({
  options,
  value,
  onChange,
  size = "md",
  className,
}: {
  options: SegmentOption[];
  value: string;
  onChange: (v: string) => void;
  size?: "sm" | "md";
  className?: string;
}) {
  const h = size === "sm" ? "h-8" : "h-9";
  const txt = size === "sm" ? "text-[var(--ds-text-sm)]" : "text-[var(--ds-text-base)]";
  return (
    <div
      className={cn(
        "inline-flex items-center gap-0.5 rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] p-0.5",
        h,
        className,
      )}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            onClick={() => onChange(o.value)}
            className={cn(
              "inline-flex h-full items-center rounded-[var(--ds-radius-sm)] px-3 font-medium transition-all",
              txt,
              active
                ? "bg-[var(--ds-panel)] text-[var(--ds-text)] shadow-[var(--ds-shadow-card)]"
                : "text-[var(--ds-text-3)] hover:text-[var(--ds-text)]",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
