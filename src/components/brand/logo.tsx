import * as React from "react";
import { cn } from "@/lib/utils";

/** Postly wordmark — clean Apple-grade mark.
 *  The glyph is a "paper-plane / bridge" abstraction in a single accent. */
export function PostlyMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="9" fill="var(--color-ink)" />
      <path
        d="M9 16.4c0-.5.27-.93.73-1.1l11.4-4.3c.86-.32 1.7.5 1.42 1.38l-3.5 10.9c-.27.85-1.42.97-1.86.2l-2.05-3.57a.6.6 0 0 0-.36-.28l-4.96-1.3c-.83-.22-1.0-1.34-.27-1.8l-.09-.23Z"
        fill="#fff"
      />
      <path d="m14.7 18.7 5.6-5.1-3.9 6.3-1.7-1.2Z" fill="var(--color-accent)" />
    </svg>
  );
}

export function PostlyLogo({
  className,
  dark = false,
  size = 28,
}: {
  className?: string;
  dark?: boolean;
  size?: number;
}) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <PostlyMark size={size} />
      <span
        className={cn(
          "h-display text-[20px] font-bold tracking-[-0.03em]",
          dark ? "text-white" : "text-[var(--color-ink)]",
        )}
      >
        Postly
      </span>
    </div>
  );
}
