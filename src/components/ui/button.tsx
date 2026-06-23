"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "dark" | "tinted";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    "bg-[var(--color-accent)] text-white shadow-[0_1px_2px_rgba(0,0,0,0.12)] hover:bg-[var(--color-accent-press)] active:scale-[0.97]",
  secondary:
    "bg-[var(--color-fill)] text-[var(--color-ink)] hover:bg-[#ececef] active:scale-[0.97]",
  tinted:
    "bg-[color-mix(in_srgb,var(--color-accent)_12%,white)] text-[var(--color-accent-ink)] hover:bg-[color-mix(in_srgb,var(--color-accent)_18%,white)] active:scale-[0.97]",
  ghost:
    "bg-transparent text-[var(--color-ink-2)] hover:bg-[var(--color-fill)] active:scale-[0.97]",
  dark:
    "bg-[var(--color-ink)] text-white hover:bg-black active:scale-[0.97]",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-[14px] rounded-[10px] gap-1.5",
  md: "h-11 px-5 text-[15px] rounded-[12px] gap-2",
  lg: "h-[52px] px-7 text-[17px] rounded-[14px] gap-2",
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "ring-apple inline-flex select-none items-center justify-center font-medium tracking-[-0.01em] transition-all duration-200 [transition-timing-function:var(--ease-apple)] disabled:pointer-events-none disabled:bg-[var(--ds-panel-2)] disabled:text-[var(--ds-text-4)] disabled:border-transparent disabled:shadow-none",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  ),
);
Button.displayName = "Button";
