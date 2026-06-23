"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/** Card — the base panel. Hairline + ultra-subtle elevation (Vercel-like). */
export function Card({
  children,
  className,
  padded = true,
  as: Tag = "div",
}: {
  children: React.ReactNode;
  className?: string;
  padded?: boolean;
  as?: React.ElementType;
}) {
  return (
    <Tag
      className={cn(
        "rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)] bg-[var(--ds-panel)] shadow-[var(--ds-shadow-card)]",
        padded && "p-5",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

/** CardHeader — title + optional description + action, with a hairline under it. */
export function CardHeader({
  title,
  description,
  action,
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-3", className)}>
      <div className="min-w-0">
        <h3 className="text-[var(--ds-text-title)] font-semibold tracking-[-0.01em] text-[var(--ds-text)]">
          {title}
        </h3>
        {description && (
          <p className="mt-0.5 text-[var(--ds-text-base)] text-[var(--ds-text-3)]">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/** SectionLabel — small eyebrow used above grouped content. */
export function SectionLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("ds-eyebrow", className)}>{children}</div>;
}
