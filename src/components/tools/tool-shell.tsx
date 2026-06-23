"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Sparkle, CaretRight } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { TOOLS, type ToolMeta } from "@/lib/tools";
import { cn } from "@/lib/utils";

/** Shared wrapper for every free tool page — hero, the tool UI (children),
 *  a Postly conversion CTA, and related tools. Lives in the marketing layout. */
export function ToolShell({
  tool,
  children,
}: {
  tool: ToolMeta;
  children: React.ReactNode;
}) {
  const related = TOOLS.filter((t) => t.slug !== tool.slug).slice(0, 4);
  const Icon = tool.icon;

  return (
    <main className="pt-28">
      {/* breadcrumb */}
      <div className="mx-auto max-w-3xl px-4">
        <nav className="flex items-center gap-1.5 text-[13px] text-[var(--color-ink-4)]">
          <Link href="/araclar" className="transition-colors hover:text-[var(--color-ink-2)]">Araçlar</Link>
          <CaretRight size={11} />
          <span className="text-[var(--color-ink-2)]">{tool.title}</span>
        </nav>
      </div>

      {/* hero */}
      <section className="mx-auto max-w-3xl px-4 pt-6 text-center">
        <div
          className="mx-auto grid h-14 w-14 place-items-center rounded-[16px]"
          style={{ background: `color-mix(in srgb, ${tool.color} 14%, white)` }}
        >
          <Icon size={28} weight="fill" style={{ color: tool.color }} />
        </div>
        <h1 className="h-display mt-5 text-[34px] text-[var(--color-ink)] sm:text-[42px]">
          {tool.title}
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-[17px] leading-[1.55] text-[var(--color-ink-3)]">
          {tool.long ?? tool.desc}
        </p>
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-fill)] px-3 py-1 text-[12.5px] font-medium text-[var(--color-ink-3)]">
          <Sparkle size={13} weight="fill" className="text-[var(--color-accent)]" />
          Ücretsiz · giriş gerekmez
        </div>
      </section>

      {/* the tool */}
      <section className="mx-auto max-w-3xl px-4 py-10">{children}</section>

      {/* Postly conversion CTA */}
      <section className="mx-auto max-w-3xl px-4 pb-12">
        <div className="relative overflow-hidden rounded-[24px] bg-[var(--color-ink)] p-8 text-center sm:p-10">
          <div className="pointer-events-none absolute left-1/2 top-0 h-[220px] w-[440px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(0,113,227,0.35),transparent_60%)] blur-3xl" />
          <div className="relative">
            <h2 className="h-display text-[24px] text-white sm:text-[30px]">
              Bunu otomatik yapmak ister misin?
            </h2>
            <p className="mx-auto mt-3 max-w-md text-[15px] text-white/55">
              Postly; {tool.title.toLowerCase()} ve onlarca AI aracını marka sesine göre
              üretir, planlar ve dokuz platforma yayınlar.
            </p>
            <Link href="/dashboard" className="mt-6 inline-block">
              <Button size="lg" className="group">
                Postly&apos;yi ücretsiz dene
                <ArrowRight size={18} weight="bold" className="transition-transform group-hover:translate-x-0.5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* related tools */}
      <section className="mx-auto max-w-5xl px-4 pb-20">
        <h3 className="mb-4 text-[15px] font-bold text-[var(--color-ink)]">Diğer ücretsiz araçlar</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((t) => (
            <Link
              key={t.slug}
              href={`/araclar/${t.slug}`}
              className="group flex items-center gap-3 rounded-[14px] border border-[var(--color-line-2)] bg-white p-3.5 transition-all hover:border-[var(--color-line)] hover:shadow-[var(--shadow-sm)]"
            >
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px]" style={{ background: `color-mix(in srgb, ${t.color} 13%, white)` }}>
                <t.icon size={18} weight="fill" style={{ color: t.color }} />
              </div>
              <span className="text-[13.5px] font-semibold text-[var(--color-ink)]">{t.title}</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

/** Reusable result-card scaffold used inside tools */
export function ToolResult({
  loading,
  empty,
  emptyIcon: EmptyIcon,
  emptyText,
  children,
}: {
  loading: boolean;
  empty: boolean;
  emptyIcon: React.ElementType;
  emptyText: string;
  children: React.ReactNode;
}) {
  if (loading) {
    return (
      <div className="space-y-2.5">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-[60px] animate-pulse rounded-[14px] bg-[var(--color-fill)]" style={{ animationDelay: `${i * 80}ms` }} />
        ))}
      </div>
    );
  }
  if (empty) {
    return (
      <div className="grid place-items-center rounded-[18px] border border-dashed border-[var(--color-line)] bg-[var(--color-fill-2)] py-14 text-center">
        <EmptyIcon size={30} className="text-[var(--color-ink-4)]" />
        <div className="mt-3 max-w-xs text-[14px] text-[var(--color-ink-4)]">{emptyText}</div>
      </div>
    );
  }
  return <>{children}</>;
}

/** Copy-on-click pill used by many tools */
export function CopyButton({ text, className }: { text: string; className?: string }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <button
      onClick={() => { navigator.clipboard?.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1400); }}
      className={cn("text-[12.5px] font-medium text-[var(--color-accent-ink)] transition-colors", className)}
    >
      {copied ? "Kopyalandı ✓" : "Kopyala"}
    </button>
  );
}
