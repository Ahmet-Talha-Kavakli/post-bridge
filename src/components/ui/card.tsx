import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-[18px] border border-[var(--color-line-2)] bg-white",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/** iOS grouped list container */
export function ListGroup({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "divide-y divide-[var(--color-line-2)] overflow-hidden rounded-[16px] border border-[var(--color-line-2)] bg-white",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function ListRow({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[var(--color-fill-2)]",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
