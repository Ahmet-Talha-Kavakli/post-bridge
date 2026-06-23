"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface SegmentedProps {
  options: { value: string; label: React.ReactNode }[];
  value: string;
  onChange: (v: string) => void;
  size?: "sm" | "md";
  className?: string;
}

/** iOS UISegmentedControl */
export function Segmented({ options, value, onChange, size = "md", className }: SegmentedProps) {
  return (
    <div
      className={cn(
        "relative inline-flex rounded-[11px] bg-[var(--color-fill)] p-[3px]",
        className,
      )}
      role="tablist"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              "relative z-10 inline-flex items-center justify-center gap-1.5 rounded-[9px] font-medium transition-colors duration-200",
              size === "sm" ? "h-7 px-3 text-[13px]" : "h-9 px-4 text-[14px]",
              active
                ? "bg-white text-[var(--color-ink)] shadow-[0_1px_3px_rgba(0,0,0,0.10),0_1px_1px_rgba(0,0,0,0.04)]"
                : "text-[var(--color-ink-3)] hover:text-[var(--color-ink-2)]",
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
