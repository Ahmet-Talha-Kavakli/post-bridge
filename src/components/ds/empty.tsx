"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/** EmptyState — consistent empty/zero state with icon, copy, optional action. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ElementType;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center px-6 py-12 text-center", className)}>
      {Icon && (
        <div className="mb-3 grid h-11 w-11 place-items-center rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] text-[var(--ds-text-4)]">
          <Icon size={20} />
        </div>
      )}
      <div className="text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)]">{title}</div>
      {description && (
        <p className="mt-1 max-w-sm text-[var(--ds-text-base)] text-[var(--ds-text-3)]">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** Skeleton — shimmer placeholder for loading states. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-[var(--ds-radius-sm)] bg-[var(--ds-panel-2)]",
        className,
      )}
    />
  );
}
