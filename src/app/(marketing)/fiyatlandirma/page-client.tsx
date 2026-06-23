"use client";

import * as React from "react";
import { CheckCircle, Minus, Plus, ShieldCheck, DeviceMobile, ArrowsClockwise, Globe } from "@phosphor-icons/react";
import { Reveal } from "@/components/util/scroll-reveal";
import { Pricing } from "@/components/marketing/pricing";
import { CtaBlock } from "@/components/marketing/cta";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------
   Comparison table data
------------------------------------------------------------------ */

type Cell = boolean | string;

interface Row {
  feature: string;
  starter: Cell;
  creator: Cell;
  team: Cell;
}

interface Group {
  title: string;
  rows: Row[];
}

const GROUPS: Group[] = [
  {
    title: "Yayınlama",
    rows: [
      { feature: "Sosyal hesap", starter: "3", creator: "15", team: "Sınırsız" },
      { feature: "Aylık gönderi", starter: "30", creator: "Sınırsız", team: "Sınırsız" },
      { feature: "İçerik takvimi", starter: true, creator: true, team: true },
      { feature: "Atomizasyon", starter: false, creator: true, team: true },
      { feature: "Link-in-bio", starter: false, creator: true, team: true },
    ],
  },
  {
    title: "AI",
    rows: [
      { feature: "AI metin asistanı", starter: true, creator: true, team: true },
      { feature: "AI görsel stüdyo", starter: false, creator: true, team: true },
      { feature: "İçerik sağlık skoru", starter: false, creator: true, team: true },
      { feature: "AI ön-denetim", starter: false, creator: true, team: true },
    ],
  },
  {
    title: "Analitik",
    rows: [
      { feature: "Birleşik metrikler", starter: true, creator: true, team: true },
      { feature: "Analitik geçmişi", starter: "30 gün", creator: "Sınırsız", team: "Sınırsız" },
      { feature: "Rakip analizi", starter: false, creator: false, team: true },
      { feature: "Markalı PDF rapor", starter: false, creator: false, team: true },
    ],
  },
  {
    title: "Ekip",
    rows: [
      { feature: "Birleşik gelen kutusu", starter: false, creator: true, team: true },
      { feature: "Ekip üyesi", starter: "1", creator: "3", team: "Sınırsız" },
      { feature: "İki katmanlı onay", starter: false, creator: false, team: true },
      { feature: "Otonom kurallar", starter: false, creator: false, team: true },
    ],
  },
  {
    title: "Destek",
    rows: [
      { feature: "E-posta desteği", starter: true, creator: true, team: true },
      { feature: "Öncelikli destek", starter: false, creator: false, team: true },
      { feature: "API & MCP", starter: false, creator: true, team: true },
    ],
  },
];

function CellView({ value }: { value: Cell }) {
  if (value === true)
    return (
      <span className="inline-flex">
        <CheckCircle size={22} weight="fill" className="text-[var(--color-green)]" />
      </span>
    );
  if (value === false)
    return (
      <span className="inline-flex">
        <Minus size={20} weight="bold" className="text-[var(--color-line-2)]" />
      </span>
    );
  return <span className="text-[14.5px] font-semibold text-[var(--color-ink-2)]">{value}</span>;
}

const COLS = [
  { key: "starter" as const, name: "Başlangıç" },
  { key: "creator" as const, name: "Yaratıcı", highlight: true },
  { key: "team" as const, name: "Ekip" },
];

const ALL_PLANS = [
  { icon: Globe, label: "9 platform desteği" },
  { icon: ShieldCheck, label: "Güvenli OAuth bağlantısı" },
  { icon: DeviceMobile, label: "Mobil erişim" },
  { icon: ArrowsClockwise, label: "Ücretsiz güncellemeler" },
];

/* ------------------------------------------------------------------
   Pricing-specific mini FAQ
------------------------------------------------------------------ */

const QA = [
  {
    q: "Deneme süresi nasıl işliyor?",
    a: "Ücretli planlarda 14 gün boyunca her özellik açık. Kredi kartı gerekmez; süre sonunda otomatik ücretlendirme olmaz.",
  },
  {
    q: "Plan değiştirebilir miyim?",
    a: "İstediğin an yükselt veya düşür. Yükseltmede fark anında hesaplanır, düşürmede sonraki döneme yansır.",
  },
  {
    q: "Yıllık ödemede gerçekten tasarruf var mı?",
    a: "Evet. Yıllık ödemede aylık fiyata göre %20 indirim uygulanır; toplam bedel tek seferde tahsil edilir.",
  },
  {
    q: "Hesap başına gizli ücret var mı?",
    a: "Hayır. Planındaki hesap limitine kadar ek ücret yoktur. Fiyatlandırma sayfada gördüğünden ibarettir.",
  },
  {
    q: "İptal edersem ne olur?",
    a: "Dilediğin an tek tıkla iptal edersin. Dönem sonuna kadar erişimin sürer, verilerini dışa aktarabilirsin.",
  },
];

function MiniFaq() {
  const [open, setOpen] = React.useState<number | null>(0);
  return (
    <section className="py-24 sm:py-28">
      <div className="mx-auto max-w-3xl px-4">
        <Reveal className="text-center">
          <h2 className="h-display text-[34px] text-[var(--color-ink)] sm:text-[44px]">
            Fiyatlandırma soruları
          </h2>
        </Reveal>
        <div className="mt-12 divide-y divide-[var(--color-line-2)] overflow-hidden rounded-[20px] border border-[var(--color-line-2)] bg-white">
          {QA.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={i}>
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-[var(--color-fill-2)]"
                >
                  <span className="text-[16.5px] font-semibold text-[var(--color-ink)]">{item.q}</span>
                  <Plus
                    size={20}
                    weight="bold"
                    className={cn(
                      "shrink-0 text-[var(--color-ink-4)] transition-transform duration-300 [transition-timing-function:var(--ease-apple)]",
                      isOpen && "rotate-45",
                    )}
                  />
                </button>
                <div
                  className={cn(
                    "grid overflow-hidden transition-all duration-300 [transition-timing-function:var(--ease-apple)]",
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                  )}
                >
                  <div className="overflow-hidden">
                    <p className="px-6 pb-5 text-[15.5px] leading-[1.65] text-[var(--color-ink-3)]">{item.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default function FiyatlandirmaPage() {
  return (
    <main>
      {/* ---- Page hero ---- */}
      <section className="relative overflow-hidden pb-4 pt-28 sm:pt-32">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#fbfbfd_0%,#ffffff_55%)]" />
          <div className="absolute inset-0 bg-dot opacity-[0.4] [mask-image:radial-gradient(ellipse_at_top,black,transparent_65%)]" />
        </div>
        <div className="mx-auto max-w-6xl px-4">
          <Reveal className="mx-auto max-w-3xl text-center">
            <div className="text-[14px] font-semibold text-[var(--color-accent-ink)]">Fiyatlandırma</div>
            <h1 className="h-display mt-3 text-[40px] text-[var(--color-ink)] sm:text-[60px]">
              Sade, şeffaf fiyatlandırma
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-[18px] leading-[1.6] text-[var(--color-ink-3)] sm:text-[20px]">
              Hesap başına gizli ücret yok.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ---- Existing pricing cards ---- */}
      <Pricing />

      {/* ---- All-plans strip ---- */}
      <section className="px-4">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <div className="rounded-[24px] border border-[var(--color-line-2)] bg-[var(--color-fill-2)] px-6 py-7">
              <div className="text-center text-[13px] font-semibold uppercase tracking-wide text-[var(--color-ink-4)]">
                Tüm planlarda
              </div>
              <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {ALL_PLANS.map((a) => (
                  <div key={a.label} className="flex items-center gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-white">
                      <a.icon size={18} weight="fill" className="text-[var(--color-accent)]" />
                    </span>
                    <span className="text-[14.5px] font-medium text-[var(--color-ink-2)]">{a.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---- Comparison table ---- */}
      <section className="py-24 sm:py-28">
        <div className="mx-auto max-w-5xl px-4">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="h-display text-[32px] text-[var(--color-ink)] sm:text-[44px]">
              Planları karşılaştır
            </h2>
            <p className="mt-4 text-[18px] leading-[1.6] text-[var(--color-ink-3)]">
              Her satır net: neyin var, neyin yok — dolambaçsız.
            </p>
          </Reveal>

          <Reveal delay={120} className="mt-12">
            <div className="overflow-hidden rounded-[24px] border border-[var(--color-line-2)] bg-white shadow-[var(--shadow-xs)]">
              {/* Sticky header */}
              <div className="sticky top-0 z-10 grid grid-cols-[1.4fr_repeat(3,1fr)] border-b border-[var(--color-line-2)] bg-white/85 backdrop-blur">
                <div className="px-5 py-4 text-[14px] font-semibold text-[var(--color-ink-4)]">Özellik</div>
                {COLS.map((c) => (
                  <div
                    key={c.key}
                    className={cn(
                      "px-3 py-4 text-center text-[15px] font-bold text-[var(--color-ink)]",
                      c.highlight && "bg-[color-mix(in_srgb,var(--color-accent)_7%,white)]",
                    )}
                  >
                    {c.name}
                  </div>
                ))}
              </div>

              {GROUPS.map((g) => (
                <div key={g.title}>
                  <div className="grid grid-cols-[1.4fr_repeat(3,1fr)] border-b border-[var(--color-line-2)] bg-[var(--color-fill-2)]">
                    <div className="px-5 py-2.5 text-[12.5px] font-semibold uppercase tracking-wide text-[var(--color-ink-4)]">
                      {g.title}
                    </div>
                    <div className="col-span-3" />
                  </div>
                  {g.rows.map((r) => (
                    <div
                      key={r.feature}
                      className="grid grid-cols-[1.4fr_repeat(3,1fr)] border-b border-[var(--color-line-2)] last:border-0"
                    >
                      <div className="px-5 py-3.5 text-[14.5px] text-[var(--color-ink-2)]">{r.feature}</div>
                      {COLS.map((c) => (
                        <div
                          key={c.key}
                          className={cn(
                            "flex items-center justify-center px-3 py-3.5 text-center",
                            c.highlight && "bg-[color-mix(in_srgb,var(--color-accent)_5%,white)]",
                          )}
                        >
                          <CellView value={r[c.key]} />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <MiniFaq />

      <CtaBlock title="14 gün boyunca her şey ücretsiz" />
    </main>
  );
}
