"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "dark" | "danger";
type Size = "sm" | "md" | "lg";

const VARIANT: Record<Variant, string> = {
  primary:
    "bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-press)] shadow-[var(--ds-shadow-raise)]",
  secondary:
    "bg-[var(--ds-panel)] text-[var(--ds-text)] border border-[var(--ds-border-strong)] hover:bg-[var(--ds-bg-subtle)] shadow-[var(--ds-shadow-card)]",
  ghost:
    "bg-transparent text-[var(--ds-text-2)] hover:bg-[var(--ds-bg-subtle)] hover:text-[var(--ds-text)]",
  dark:
    "bg-[var(--color-ink)] text-white hover:bg-black shadow-[var(--ds-shadow-raise)]",
  danger:
    "bg-[var(--color-red)] text-white hover:opacity-90 shadow-[var(--ds-shadow-raise)]",
};

const SIZE: Record<Size, string> = {
  sm: "h-8 px-3 text-[var(--ds-text-base)] gap-1.5 rounded-[var(--ds-radius-sm)]",
  md: "h-9 px-3.5 text-[var(--ds-text-md)] gap-2 rounded-[var(--ds-radius)]",
  lg: "h-11 px-5 text-[var(--ds-text-lg)] gap-2 rounded-[var(--ds-radius)]",
};

// Disabled: temiz, nötr bir "pasif" görünüm — soluk/ölü değil, kasıtlı "şu an kapalı".
// opacity yerine düz gri zemin + soluk metin kullanır; gölge/hover/scale iptal.
const DISABLED =
  "disabled:cursor-not-allowed disabled:bg-[var(--ds-panel-2)] disabled:text-[var(--ds-text-4)] disabled:border-transparent disabled:shadow-none disabled:hover:bg-[var(--ds-panel-2)] disabled:active:scale-100";

export const DsButton = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: Variant;
    size?: Size;
  }
>(({ variant = "primary", size = "md", className, children, ...props }, ref) => {
  return (
    <button
      ref={ref}
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center font-medium transition-all ds-focus active:scale-[0.98]",
        VARIANT[variant],
        SIZE[size],
        DISABLED,
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
});
DsButton.displayName = "DsButton";

/** IconButton — square, for toolbar/icon-only actions. */
export const IconButton = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & { size?: Size }
>(({ size = "md", className, children, ...props }, ref) => {
  const dim = size === "sm" ? "h-8 w-8" : size === "lg" ? "h-11 w-11" : "h-9 w-9";
  return (
    <button
      ref={ref}
      className={cn(
        "inline-grid shrink-0 place-items-center rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-panel)] text-[var(--ds-text-2)] transition-colors ds-focus hover:bg-[var(--ds-bg-subtle)] hover:text-[var(--ds-text)] disabled:cursor-not-allowed disabled:bg-[var(--ds-bg-subtle)] disabled:text-[var(--ds-text-4)] disabled:hover:bg-[var(--ds-bg-subtle)]",
        dim,
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
});
IconButton.displayName = "IconButton";
