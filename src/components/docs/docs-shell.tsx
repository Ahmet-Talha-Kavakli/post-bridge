import * as React from "react";
import Link from "next/link";
import { CaretRight } from "@phosphor-icons/react/dist/ssr";

/** In-content page header used at the top of each docs page (lives inside the
 *  docs shell column — compact, no full-width hero). */
export function DocsPageHeader({
  crumb,
  badge,
  title,
  desc,
}: {
  crumb: string;
  badge?: string;
  title: React.ReactNode;
  desc: React.ReactNode;
}) {
  return (
    <header className="mb-9">
      <nav className="flex items-center gap-1.5 text-[12.5px] text-[var(--color-ink-4)]">
        <Link href="/docs" className="transition-colors hover:text-[var(--color-ink-2)]">
          Geliştirici
        </Link>
        <CaretRight size={10} />
        <span className="text-[var(--color-ink-2)]">{crumb}</span>
      </nav>
      <h1 className="h-display mt-3 text-[30px] leading-[1.1] text-[var(--color-ink)] sm:text-[38px]">
        {title}
      </h1>
      {badge && (
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[var(--color-line-2)] bg-[var(--color-fill)] px-3 py-1 font-mono text-[12px] font-medium text-[var(--color-ink-3)]">
          {badge}
        </div>
      )}
      <p className="mt-4 text-[16.5px] leading-[1.6] text-[var(--color-ink-3)]">
        {desc}
      </p>
    </header>
  );
}

/** Breadcrumb + hero header used at the top of each docs sub-page. */
export function DocsHeader({
  crumb,
  badge,
  title,
  desc,
}: {
  crumb: string;
  badge?: string;
  title: React.ReactNode;
  desc: React.ReactNode;
}) {
  return (
    <section className="relative pt-28 sm:pt-32">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#fbfbfd,#ffffff)]" />
        <div className="absolute inset-0 bg-dot opacity-[0.4] [mask-image:radial-gradient(ellipse_at_top,black,transparent_62%)]" />
      </div>
      <div className="mx-auto max-w-3xl px-4">
        <nav className="flex items-center gap-1.5 text-[13px] text-[var(--color-ink-4)]">
          <Link href="/docs" className="transition-colors hover:text-[var(--color-ink-2)]">
            Geliştirici
          </Link>
          <CaretRight size={11} />
          <span className="text-[var(--color-ink-2)]">{crumb}</span>
        </nav>
        {badge && (
          <div className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-[var(--color-line-2)] bg-white/70 px-3 py-1 text-[12.5px] font-medium text-[var(--color-ink-2)] shadow-[var(--shadow-xs)] backdrop-blur">
            {badge}
          </div>
        )}
        <h1 className="h-display mt-4 text-[34px] text-[var(--color-ink)] sm:text-[46px]">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-[18px] leading-[1.6] text-[var(--color-ink-3)]">
          {desc}
        </p>
      </div>
    </section>
  );
}

/** Closing call-to-action block on docs pages (dark, single-accent). */
export function DocsCta() {
  return (
    <section className="pb-20 pt-14">
      <div className="relative overflow-hidden rounded-[24px] bg-[var(--color-ink)] p-8 text-center sm:p-10">
        <div className="pointer-events-none absolute left-1/2 top-0 h-[220px] w-[440px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(0,113,227,0.32),transparent_60%)] blur-3xl" />
        <div className="relative">
          <h2 className="h-display text-[24px] text-white sm:text-[30px]">
            API anahtarını al, kodlamaya başla
          </h2>
          <p className="mx-auto mt-3 max-w-md text-[15px] leading-[1.6] text-white/55">
            Anahtarı panelden{" "}
            <span className="text-white/80">Ayarlar → Geliştirici</span> bölümünden
            oluşturursun. Ücretsiz planda da çalışır.
          </p>
          <Link
            href="/dashboard"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-[12px] bg-white px-6 text-[15px] font-semibold text-[var(--color-ink)] transition-transform active:scale-[0.97]"
          >
            Panele git
          </Link>
        </div>
      </div>
    </section>
  );
}
