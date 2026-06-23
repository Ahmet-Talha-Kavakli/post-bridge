"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function Switch({
  checked,
  onChange,
  className,
}: {
  checked: boolean;
  onChange?: (v: boolean) => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange?.(!checked)}
      className={cn(
        "relative inline-flex h-[31px] w-[51px] shrink-0 items-center rounded-full transition-colors duration-300 [transition-timing-function:var(--ease-apple)]",
        checked ? "bg-[var(--color-green)]" : "bg-[#e9e9ea]",
        className,
      )}
    >
      <span
        className={cn(
          "absolute h-[27px] w-[27px] rounded-full bg-white shadow-[0_2px_4px_rgba(0,0,0,0.2),0_1px_1px_rgba(0,0,0,0.1)] transition-transform duration-300 [transition-timing-function:var(--ease-apple)]",
          checked ? "translate-x-[22px]" : "translate-x-[2px]",
        )}
      />
    </button>
  );
}
