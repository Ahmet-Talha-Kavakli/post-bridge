"use client";

import * as React from "react";

/* ============================================================
   POSTLY developer docs — on-page "Bu sayfada" right rail.
   Highlights the section currently in view (Stripe-style).
   ============================================================ */

export type TocItem = { id: string; label: string };

export function DocsToc({ items }: { items: TocItem[] }) {
  const [active, setActive] = React.useState<string>(items[0]?.id ?? "");

  React.useEffect(() => {
    const headings = items
      .map((i) => document.getElementById(i.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-96px 0px -70% 0px", threshold: 0 },
    );

    headings.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  return (
    <aside className="hidden xl:block xl:w-[200px] shrink-0">
      <div className="sticky top-[104px] pb-12">
        <div className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--color-ink-4)]">
          Bu sayfada
        </div>
        <ul className="mt-3 space-y-0.5 border-l border-[var(--color-line-2)]">
          {items.map((i) => (
            <li key={i.id}>
              <a
                href={`#${i.id}`}
                className={
                  "-ml-px block border-l-2 py-1 pl-3 text-[13px] leading-snug transition-colors " +
                  (active === i.id
                    ? "border-[var(--color-accent)] font-medium text-[var(--color-accent-ink)]"
                    : "border-transparent text-[var(--color-ink-3)] hover:text-[var(--color-ink)]")
                }
              >
                {i.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
