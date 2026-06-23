"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  header: React.ReactNode;
  /** cell renderer */
  cell: (row: T) => React.ReactNode;
  width?: string;
  align?: "left" | "right" | "center";
  className?: string;
}

/** DataTable — dense, aligned, hairline-ruled rows. The Vercel/Linear list.
 *  Tabular numbers, hover rows, optional row click, sticky header. */
export function DataTable<T>({
  columns,
  rows,
  getKey,
  onRowClick,
  empty,
  className,
  dense = false,
}: {
  columns: Column<T>[];
  rows: T[];
  getKey: (row: T, i: number) => string;
  onRowClick?: (row: T) => void;
  empty?: React.ReactNode;
  className?: string;
  dense?: boolean;
}) {
  if (rows.length === 0 && empty) {
    return <div className="py-14">{empty}</div>;
  }
  const pad = dense ? "px-3.5 py-2.5" : "px-4 py-3";
  return (
    <div className={cn("overflow-hidden rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)] bg-[var(--ds-panel)]", className)}>
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-[var(--ds-border)]">
            {columns.map((c) => (
              <th
                key={c.key}
                style={{ width: c.width, textAlign: c.align }}
                className={cn(
                  "ds-eyebrow whitespace-nowrap bg-[var(--ds-bg-subtle)] px-4 py-2.5",
                  c.align === "right" && "text-right",
                  c.align === "center" && "text-center",
                )}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={getKey(row, i)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn(
                "border-b border-[var(--ds-border-faint)] last:border-0",
                onRowClick && "ds-row cursor-pointer",
              )}
            >
              {columns.map((c) => (
                <td
                  key={c.key}
                  style={{ textAlign: c.align }}
                  className={cn(
                    pad,
                    "text-[var(--ds-text-base)] text-[var(--ds-text-2)] tnum",
                    c.align === "right" && "text-right",
                    c.align === "center" && "text-center",
                    c.className,
                  )}
                >
                  {c.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** ListRow — a single aligned row outside a table (for cards/feeds). */
export function ListRow({
  leading,
  title,
  subtitle,
  trailing,
  onClick,
  href,
  className,
}: {
  leading?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  trailing?: React.ReactNode;
  onClick?: () => void;
  href?: string;
  className?: string;
}) {
  const inner = (
    <>
      {leading && <div className="shrink-0">{leading}</div>}
      <div className="min-w-0 flex-1">
        <div className="truncate text-[var(--ds-text-md)] font-medium text-[var(--ds-text)]">{title}</div>
        {subtitle && <div className="mt-0.5 truncate text-[var(--ds-text-sm)] text-[var(--ds-text-3)]">{subtitle}</div>}
      </div>
      {trailing && <div className="shrink-0">{trailing}</div>}
    </>
  );
  const cls = cn(
    "flex items-center gap-3 px-4 py-3",
    (onClick || href) && "ds-row cursor-pointer",
    className,
  );
  if (href) {
    return (
      <a href={href} className={cls}>
        {inner}
      </a>
    );
  }
  return (
    <div onClick={onClick} className={cls}>
      {inner}
    </div>
  );
}
