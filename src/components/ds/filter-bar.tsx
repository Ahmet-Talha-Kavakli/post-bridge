"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/** FilterBar — Vercel's signature horizontal control row above a list.
 *  Holds search + filter selects + actions, on a single tidy line. */
export function FilterBar({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>{children}</div>
  );
}

/** Pushes following items to the right edge of a FilterBar. */
export function FilterSpacer() {
  return <div className="flex-1" />;
}
