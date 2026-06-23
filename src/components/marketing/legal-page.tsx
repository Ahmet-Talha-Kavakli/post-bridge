import * as React from "react";

export interface LegalSection {
  h: string;
  body: React.ReactNode;
}

export function LegalPage({
  eyebrow,
  title,
  updated,
  intro,
  sections,
}: {
  eyebrow: string;
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <main>
      {/* hero */}
      <section className="relative overflow-hidden pb-6 pt-28 sm:pt-32">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#fbfbfd_0%,#ffffff_55%)]" />
          <div className="absolute inset-0 bg-dot opacity-[0.4] [mask-image:radial-gradient(ellipse_at_top,black,transparent_65%)]" />
        </div>
        <div className="mx-auto max-w-3xl px-4">
          <div className="text-[14px] font-semibold text-[var(--color-accent-ink)]">
            {eyebrow}
          </div>
          <h1 className="h-display mt-3 text-[34px] text-[var(--color-ink)] sm:text-[46px]">
            {title}
          </h1>
          <p className="mt-4 text-[14px] text-[var(--color-ink-4)]">
            Son güncelleme: {updated}
          </p>
          <p className="mt-5 text-[17px] leading-[1.65] text-[var(--color-ink-3)]">
            {intro}
          </p>
        </div>
      </section>

      {/* body */}
      <section className="px-4 py-10 sm:py-14">
        <div className="mx-auto max-w-3xl space-y-10">
          {sections.map((s, i) => (
            <div key={i}>
              <h2 className="h-tight text-[20px] font-bold text-[var(--color-ink)] sm:text-[24px]">
                {s.h}
              </h2>
              <div className="legal-prose mt-3 space-y-4 text-[15.5px] leading-[1.7] text-[var(--color-ink-2)]">
                {s.body}
              </div>
            </div>
          ))}

          <div className="rounded-[18px] border border-[var(--color-line-2)] bg-[var(--color-fill-2)] p-6 text-[14.5px] leading-[1.6] text-[var(--color-ink-3)]">
            Bu metinle ilgili soruların için{" "}
            <a
              href="mailto:merhaba@postly.app"
              className="font-semibold text-[var(--color-accent-ink)] hover:underline"
            >
              merhaba@postly.app
            </a>{" "}
            adresinden bize ulaşabilirsin.
          </div>
        </div>
      </section>
    </main>
  );
}

/** Shared bullet list helper for legal bodies. */
export function LegalList({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((it, i) => (
        <li key={i} className="flex items-start gap-3">
          <span className="mt-[10px] h-[5px] w-[5px] shrink-0 rounded-full bg-[var(--color-accent)]" />
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}
