"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Sparkle } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { Reveal } from "@/components/util/scroll-reveal";
import { cn } from "@/lib/utils";

const PLANS = [
  {
    name: "Başlangıç",
    monthly: 0,
    yearly: 0,
    tagline: "Tek kişi, ilk adım",
    cta: "Ücretsiz başla",
    highlight: false,
    features: [
      "3 sosyal hesap",
      "Aylık 30 planlı gönderi",
      "İçerik takvimi",
      "Temel analitik (30 gün)",
      "AI metin asistanı",
    ],
  },
  {
    name: "Yaratıcı",
    monthly: 290,
    yearly: 230,
    tagline: "Büyüyen markalar için",
    cta: "14 gün dene",
    highlight: true,
    features: [
      "15 sosyal hesap",
      "Sınırsız gönderi",
      "AI görsel stüdyo + atomizasyon",
      "Birleşik gelen kutusu",
      "İçerik sağlık skoru",
      "Sınırsız analitik geçmişi",
      "Link-in-bio",
    ],
  },
  {
    name: "Ekip",
    monthly: 690,
    yearly: 550,
    tagline: "Ajanslar ve ekipler",
    cta: "Satışla görüş",
    highlight: false,
    features: [
      "Sınırsız hesap",
      "Sınırsız ekip üyesi",
      "İki katmanlı akıllı onay",
      "Otonom kurallar",
      "Markalı PDF rapor + white-label",
      "Rakip analizi",
      "Öncelikli destek",
    ],
  },
];

export function Pricing() {
  const [cycle, setCycle] = React.useState("yearly");
  const yearly = cycle === "yearly";

  return (
    <section id="fiyatlandirma" className="py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="h-display text-[34px] text-[var(--color-ink)] sm:text-[46px]">
            Şeffaf, sade fiyatlandırma
          </h2>
          <p className="mt-4 text-[18px] leading-[1.6] text-[var(--color-ink-3)]">
            Hesap başına gizli ücret yok. İhtiyacın kadar öde, dilediğin zaman
            yükselt.
          </p>
          <div className="mt-7 flex items-center justify-center gap-3">
            <Segmented
              value={cycle}
              onChange={setCycle}
              options={[
                { value: "monthly", label: "Aylık" },
                { value: "yearly", label: "Yıllık" },
              ]}
            />
            <span className="rounded-full bg-[color-mix(in_srgb,var(--color-green)_14%,white)] px-2.5 py-1 text-[12px] font-semibold text-[#1a7431]">
              %20 tasarruf
            </span>
          </div>
        </Reveal>

        <div className="mt-14 grid gap-5 lg:grid-cols-3">
          {PLANS.map((p, i) => (
            <Reveal key={p.name} delay={i * 80}>
              <div
                className={cn(
                  "relative flex h-full flex-col rounded-[24px] border p-7 transition-shadow",
                  p.highlight
                    ? "border-[var(--color-ink)] bg-white shadow-[var(--shadow-lg)]"
                    : "border-[var(--color-line-2)] bg-white shadow-[var(--shadow-xs)]",
                )}
              >
                {p.highlight && (
                  <div className="absolute -top-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-[var(--color-ink)] px-3 py-1 text-[12px] font-semibold text-white">
                    <Sparkle size={12} weight="fill" /> En popüler
                  </div>
                )}
                <div className="text-[18px] font-bold text-[var(--color-ink)]">{p.name}</div>
                <div className="mt-1 text-[14px] text-[var(--color-ink-4)]">{p.tagline}</div>
                <div className="mt-5 flex items-end gap-1">
                  <span className="h-display text-[42px] font-bold text-[var(--color-ink)]">
                    {(yearly ? p.yearly : p.monthly) === 0 ? "₺0" : `₺${yearly ? p.yearly : p.monthly}`}
                  </span>
                  <span className="mb-2 text-[14px] text-[var(--color-ink-4)]">/ ay</span>
                </div>
                <Link href="/dashboard" className="mt-6">
                  <Button
                    variant={p.highlight ? "dark" : "secondary"}
                    className="w-full"
                  >
                    {p.cta}
                  </Button>
                </Link>
                <div className="mt-7 space-y-3">
                  {p.features.map((f) => (
                    <div key={f} className="flex items-start gap-2.5">
                      <Check size={18} weight="bold" className="mt-0.5 shrink-0 text-[var(--color-green)]" />
                      <span className="text-[14.5px] text-[var(--color-ink-2)]">{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
