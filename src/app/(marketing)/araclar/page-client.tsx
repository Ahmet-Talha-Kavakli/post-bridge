"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Sparkle, MagnifyingGlass } from "@phosphor-icons/react";
import { TOOLS, TOOL_CATEGORIES } from "@/lib/tools";
import { Reveal } from "@/components/util/scroll-reveal";
import { Segmented } from "@/components/ui/segmented";

export default function ToolsHubPage() {
  const [cat, setCat] = React.useState("Tümü");
  const [q, setQ] = React.useState("");

  const filtered = TOOLS.filter(
    (t) =>
      (cat === "Tümü" || t.category === cat) &&
      (t.title + " " + t.desc).toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <main className="overflow-x-hidden">
      {/* hero */}
      <section className="relative pt-32 pb-10">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#fbfbfd,#ffffff)]" />
          <div className="absolute inset-0 bg-dot opacity-[0.4] [mask-image:radial-gradient(ellipse_at_top,black,transparent_62%)]" />
        </div>
        <div className="mx-auto max-w-3xl px-4 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--color-line-2)] bg-white/70 px-3.5 py-1.5 text-[13px] font-medium text-[var(--color-ink-2)] shadow-[var(--shadow-xs)] backdrop-blur">
            <Sparkle size={14} weight="fill" className="text-[var(--color-accent)]" />
            {TOOLS.length} ücretsiz araç · giriş gerekmez
          </div>
          <h1 className="h-display mt-6 text-[40px] text-[var(--color-ink)] sm:text-[56px]">
            Ücretsiz sosyal medya
            <br />
            <span className="text-grad">araç merkezi</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-[18px] leading-[1.6] text-[var(--color-ink-3)]">
            Caption&apos;dan hashtag&apos;e, en iyi paylaşım saatinden Reels senaryosuna —
            işini hızlandıran araçlar. Hepsi ücretsiz ve anında.
          </p>

          {/* search */}
          <div className="mx-auto mt-8 flex h-12 max-w-md items-center gap-2.5 rounded-[14px] border border-[var(--color-line-2)] bg-white px-4 shadow-[var(--shadow-xs)]">
            <MagnifyingGlass size={18} className="text-[var(--color-ink-4)]" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Araç ara…"
              className="flex-1 bg-transparent text-[15px] text-[var(--color-ink)] outline-none placeholder:text-[var(--color-ink-4)]"
            />
          </div>
        </div>
      </section>

      {/* filter */}
      <section className="mx-auto max-w-5xl px-4 pb-3">
        <div className="flex justify-center">
          <Segmented
            value={cat}
            onChange={setCat}
            options={[{ value: "Tümü", label: "Tümü" }, ...TOOL_CATEGORIES.map((c) => ({ value: c, label: c }))]}
          />
        </div>
      </section>

      {/* grid */}
      <section className="mx-auto max-w-5xl px-4 pb-24">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((t, i) => (
            <Reveal key={t.slug} delay={(i % 3) * 60}>
              <Link
                href={`/araclar/${t.slug}`}
                className="group relative flex h-full flex-col rounded-[20px] border border-[var(--color-line-2)] bg-white p-6 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)]"
              >
                {t.badge && (
                  <span className="absolute right-5 top-5 rounded-full bg-[color-mix(in_srgb,var(--color-orange)_14%,white)] px-2.5 py-1 text-[11px] font-semibold text-[#b25e00]">
                    {t.badge}
                  </span>
                )}
                <div
                  className="grid h-12 w-12 place-items-center rounded-[14px]"
                  style={{ background: `color-mix(in srgb, ${t.color} 14%, white)` }}
                >
                  <t.icon size={24} weight="fill" style={{ color: t.color }} />
                </div>
                <h3 className="mt-4 text-[17px] font-bold text-[var(--color-ink)]">{t.title}</h3>
                <p className="mt-1.5 flex-1 text-[14px] leading-[1.5] text-[var(--color-ink-3)]">{t.desc}</p>
                <div className="mt-4 inline-flex items-center gap-1 text-[13.5px] font-semibold text-[var(--color-accent-ink)]">
                  Aracı aç
                  <ArrowRight size={14} weight="bold" className="transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="py-16 text-center text-[15px] text-[var(--color-ink-4)]">Araç bulunamadı.</div>
        )}
      </section>
    </main>
  );
}
