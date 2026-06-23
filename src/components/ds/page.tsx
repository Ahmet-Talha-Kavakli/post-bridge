"use client";

import * as React from "react";
import Link from "next/link";
import { CaretRight } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/** PageHeader — Vercel-grade page top: breadcrumb + title + description + actions.
 *  Sticky, hairline bottom, tight type. The signature "this is a serious tool" header. */
export function PageHeader({
  title,
  description,
  breadcrumb,
  actions,
  tabs,
  sticky = true,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  breadcrumb?: { label: string; href?: string }[];
  actions?: React.ReactNode;
  tabs?: React.ReactNode;
  sticky?: boolean;
}) {
  return (
    <header
      className={cn(
        "z-30 border-b border-[var(--ds-border)] bg-[var(--ds-bg)]/85 backdrop-blur-xl",
        sticky && "sticky top-0",
      )}
    >
      <div className="mx-auto w-full max-w-[1180px] px-6">
        {breadcrumb && breadcrumb.length > 0 && (
          <nav className="flex items-center gap-1.5 pt-3.5 text-[var(--ds-text-sm)] text-[var(--ds-text-3)]">
            {breadcrumb.map((b, i) => (
              <React.Fragment key={i}>
                {b.href ? (
                  <Link href={b.href} className="transition-colors hover:text-[var(--ds-text)]">
                    {b.label}
                  </Link>
                ) : (
                  <span className="text-[var(--ds-text-2)]">{b.label}</span>
                )}
                {i < breadcrumb.length - 1 && (
                  <CaretRight size={11} weight="bold" className="text-[var(--ds-text-4)]" />
                )}
              </React.Fragment>
            ))}
          </nav>
        )}
        <div className={cn("flex items-start gap-4 pb-4", breadcrumb?.length ? "pt-2" : "pt-5")}>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[22px] font-semibold tracking-[-0.02em] text-[var(--ds-text)]">
              {title}
            </h1>
            {description && (
              <p className="mt-0.5 text-[var(--ds-text-base)] text-[var(--ds-text-3)]">
                {description}
              </p>
            )}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </div>
        {tabs && <div className="-mb-px flex items-center gap-1">{tabs}</div>}
      </div>
    </header>
  );
}

/** PageBody — consistent max-width + padding container for page content. */
export function PageBody({
  children,
  className,
  width = "default",
}: {
  children: React.ReactNode;
  className?: string;
  width?: "default" | "wide" | "narrow";
}) {
  const max =
    width === "wide" ? "max-w-[1320px]" : width === "narrow" ? "max-w-[760px]" : "max-w-[1180px]";
  return (
    <div className={cn("mx-auto w-full px-6 py-6", max, className)}>{children}</div>
  );
}

/** Page tab (used in PageHeader tabs slot) — underline style like Vercel/Linear. */
export function PageTab({
  active,
  children,
  onClick,
  href,
}: {
  active?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
}) {
  const cls = cn(
    "relative px-3 py-2.5 text-[var(--ds-text-md)] font-medium transition-colors",
    active
      ? "text-[var(--ds-text)] after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:rounded-full after:bg-[var(--color-accent)]"
      : "text-[var(--ds-text-3)] hover:text-[var(--ds-text)]",
  );
  if (href) return <Link href={href} className={cls}>{children}</Link>;
  return <button onClick={onClick} className={cls}>{children}</button>;
}
