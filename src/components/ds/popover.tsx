"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/** Popover — anchored, click-outside-to-close floating panel.
 *  Wraps a trigger; the panel renders right below/above it. Robust + simple:
 *  uses a relative wrapper so the panel positions against the trigger, and a
 *  document mousedown listener for outside-click + Escape to close. */
export function Popover({
  trigger,
  children,
  align = "start",
  side = "bottom",
  panelClassName,
  className,
  open: controlledOpen,
  onOpenChange,
}: {
  /** render-prop: receives the toggle + open state for the trigger element */
  trigger: (args: { open: boolean; toggle: () => void }) => React.ReactNode;
  children: React.ReactNode | ((args: { close: () => void }) => React.ReactNode);
  align?: "start" | "end" | "center";
  side?: "bottom" | "top";
  panelClassName?: string;
  className?: string;
  open?: boolean;
  onOpenChange?: (v: boolean) => void;
}) {
  const [uncontrolled, setUncontrolled] = React.useState(false);
  const open = controlledOpen ?? uncontrolled;
  const setOpen = React.useCallback(
    (v: boolean) => {
      if (onOpenChange) onOpenChange(v);
      if (controlledOpen === undefined) setUncontrolled(v);
    },
    [onOpenChange, controlledOpen],
  );

  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  const toggle = React.useCallback(() => setOpen(!open), [open, setOpen]);
  const close = React.useCallback(() => setOpen(false), [setOpen]);

  const alignCls =
    align === "end" ? "right-0" : align === "center" ? "left-1/2 -translate-x-1/2" : "left-0";
  const sideCls = side === "top" ? "bottom-full mb-1.5" : "top-full mt-1.5";

  return (
    <div ref={ref} className={cn("relative inline-block", className)}>
      {trigger({ open, toggle })}
      {open && (
        <div
          className={cn(
            "absolute z-50 min-w-[200px] overflow-hidden rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-panel)] p-1 shadow-[var(--ds-shadow-pop)]",
            alignCls,
            sideCls,
            panelClassName,
          )}
          style={{ animation: "fade-up 0.14s var(--ease-out-apple) both" }}
        >
          {typeof children === "function" ? children({ close }) : children}
        </div>
      )}
    </div>
  );
}

/** PopoverItem — a clickable row inside a popover panel. */
export function PopoverItem({
  children,
  onClick,
  className,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2.5 rounded-[var(--ds-radius-sm)] px-2.5 py-2 text-left text-[var(--ds-text-md)] text-[var(--ds-text-2)] transition-colors hover:bg-[var(--ds-bg-subtle)] hover:text-[var(--ds-text)]",
        className,
      )}
    >
      {children}
    </button>
  );
}

/** PopoverLabel — small eyebrow heading inside a popover. */
export function PopoverLabel({ children }: { children: React.ReactNode }) {
  return <div className="ds-eyebrow px-2.5 pb-1 pt-1.5">{children}</div>;
}
