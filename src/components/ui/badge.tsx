import * as React from "react";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "blue" | "green" | "orange" | "red" | "purple" | "ink";

const tones: Record<Tone, string> = {
  neutral: "bg-[var(--color-fill)] text-[var(--color-ink-2)]",
  blue: "bg-[color-mix(in_srgb,var(--color-accent)_12%,white)] text-[var(--color-accent-ink)]",
  green: "bg-[color-mix(in_srgb,var(--color-green)_15%,white)] text-[#1a7431]",
  orange: "bg-[color-mix(in_srgb,var(--color-orange)_16%,white)] text-[#b25e00]",
  red: "bg-[color-mix(in_srgb,var(--color-red)_14%,white)] text-[#c0271f]",
  purple: "bg-[color-mix(in_srgb,var(--color-purple)_14%,white)] text-[#8334b8]",
  ink: "bg-[var(--color-ink)] text-white",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-semibold tracking-[-0.01em]",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
