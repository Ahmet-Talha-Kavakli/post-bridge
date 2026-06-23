"use client";

import * as React from "react";
import { Check, Copy } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ============================================================
   POSTLY developer docs — code surface primitives
   Dark code surface even on light pages (real dev-docs feel).
   ============================================================ */

/** Small copy-to-clipboard button. Sits on a dark code surface by default. */
export function CopyButton({
  text,
  label = "Kopyala",
  className,
}: {
  text: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = React.useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      aria-label={copied ? "Kopyalandı" : label}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[8px] border border-white/10 bg-white/[0.06] px-2.5 py-1.5 text-[12px] font-medium text-white/70 transition-colors hover:bg-white/[0.12] hover:text-white",
        className,
      )}
    >
      {copied ? (
        <>
          <Check size={13} weight="bold" /> Kopyalandı
        </>
      ) : (
        <>
          <Copy size={13} weight="bold" /> {label}
        </>
      )}
    </button>
  );
}

/** A dark code block with an optional title bar, language label, and copy button. */
export function CodeBlock({
  code,
  title,
  lang,
  className,
}: {
  code: string;
  title?: string;
  lang?: string;
  className?: string;
}) {
  const trimmed = code.replace(/^\n/, "").replace(/\n$/, "");
  return (
    <div
      className={cn(
        "overflow-hidden rounded-[14px] border border-black/40 bg-[#15151a] shadow-[var(--shadow-md)]",
        className,
      )}
    >
      <div className="flex items-center justify-between border-b border-white/[0.07] bg-white/[0.02] px-3.5 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex gap-1.5">
            <span className="h-[10px] w-[10px] rounded-full bg-[#ff5f57]" />
            <span className="h-[10px] w-[10px] rounded-full bg-[#febc2e]" />
            <span className="h-[10px] w-[10px] rounded-full bg-[#28c840]" />
          </div>
          {title && (
            <span className="ml-1.5 truncate text-[12px] font-medium text-white/45">
              {title}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {lang && (
            <span className="hidden rounded-[6px] bg-white/[0.06] px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-white/35 sm:inline">
              {lang}
            </span>
          )}
          <CopyButton text={trimmed} />
        </div>
      </div>
      <pre className="overflow-x-auto px-4 py-3.5 text-[13px] leading-[1.65]">
        <code className="font-mono text-[#e4e4e9] [font-variant-ligatures:none]">
          {trimmed}
        </code>
      </pre>
    </div>
  );
}

/** Inline monospace token for paths / values inside prose. */
export function Code({ children }: { children: React.ReactNode }) {
  return (
    <code className="rounded-[5px] border border-[var(--color-line-2)] bg-[var(--color-fill)] px-1.5 py-0.5 font-mono text-[0.85em] text-[var(--color-ink)]">
      {children}
    </code>
  );
}
