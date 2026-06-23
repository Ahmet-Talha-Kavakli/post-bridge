"use client";

import Image from "next/image";
import {
  CalendarBlank,
  MagicWand,
  ChatCircleDots,
  Lightning,
  Gauge,
  CheckCircle,
} from "@phosphor-icons/react";
import { Reveal } from "@/components/util/scroll-reveal";
import { SectionHead, Bento } from "./kit";
import { PlatformLogo, ALL_PLATFORMS } from "@/components/brand/platform-logos";

export function BentoFeatures() {
  return (
    <section id="bento" className="py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-4">
        <Reveal>
          <SectionHead
            eyebrow="Tek panelde her şey"
            title="Dağınık sekmelerle vedalaş"
            desc="Planlamadan analitiğe, üretimden etkileşime — sosyal medya işinin tamamı tek akıcı yüzeyde."
          />
        </Reveal>

        <div className="mt-16 grid auto-rows-[minmax(0,1fr)] gap-4 md:grid-cols-3">
          {/* Big tile — AI studio */}
          <Reveal className="md:col-span-2 md:row-span-2">
            <Bento className="flex h-full flex-col p-7">
              <div className="flex items-center gap-2">
                <div className="grid h-9 w-9 place-items-center rounded-[10px] bg-[var(--color-fill)]">
                  <MagicWand size={18} weight="fill" className="text-[var(--color-accent)]" />
                </div>
                <span className="text-[13px] font-semibold text-[var(--color-ink-3)]">AI Stüdyo</span>
              </div>
              <h3 className="h-tight mt-4 max-w-md text-[26px] font-bold text-[var(--color-ink)] sm:text-[30px]">
                Görseli de, metni de saniyeler içinde üret
              </h3>
              <p className="mt-2.5 max-w-md text-[15.5px] leading-[1.6] text-[var(--color-ink-3)]">
                Prompt yaz, markana uygun görsel ve kapak çıksın. Rakiplerin çoğunda
                görsel üretimi yok — Postly&apos;de var.
              </p>
              <div className="mt-6 grid flex-1 grid-cols-3 gap-3">
                {["shot-skincare", "shot-matcha", "shot-candle"].map((s, i) => (
                  <div
                    key={s}
                    className="relative overflow-hidden rounded-[14px] transition-transform duration-500 group-hover:scale-[1.02]"
                    style={{ transitionDelay: `${i * 60}ms` }}
                  >
                    <Image src={`/gen/${s}.png`} alt="" width={200} height={260} className="h-full w-full object-cover" />
                  </div>
                ))}
              </div>
            </Bento>
          </Reveal>

          {/* Calendar */}
          <Reveal delay={80}>
            <Bento className="flex h-full flex-col p-6">
              <CalendarBlank size={22} weight="fill" className="text-[var(--color-accent)]" />
              <h3 className="mt-4 text-[19px] font-bold text-[var(--color-ink)]">Akıllı takvim</h3>
              <p className="mt-2 text-[14px] leading-[1.55] text-[var(--color-ink-3)]">
                Sürükle-bırak planla. Boşlukları AI doldursun.
              </p>
              <div className="mt-auto grid grid-cols-7 gap-1 pt-5">
                {Array.from({ length: 21 }).map((_, i) => (
                  <div
                    key={i}
                    className="aspect-square rounded-[4px]"
                    style={{
                      background:
                        [3, 5, 9, 12, 16, 18].includes(i)
                          ? "var(--color-accent)"
                          : "var(--color-fill)",
                      opacity: [3, 5, 9, 12, 16, 18].includes(i) ? 0.85 : 1,
                    }}
                  />
                ))}
              </div>
            </Bento>
          </Reveal>

          {/* Inbox */}
          <Reveal delay={120}>
            <Bento className="flex h-full flex-col p-6">
              <ChatCircleDots size={22} weight="fill" className="text-[var(--color-accent)]" />
              <h3 className="mt-4 text-[19px] font-bold text-[var(--color-ink)]">Birleşik kutu</h3>
              <p className="mt-2 text-[14px] leading-[1.55] text-[var(--color-ink-3)]">
                Yorum, DM ve bahsetmeler tek akışta.
              </p>
              <div className="mt-auto space-y-1.5 pt-5">
                {[
                  { p: "instagram" as const, c: "#ff6b6b" },
                  { p: "tiktok" as const, c: "#4dabf7" },
                ].map((r, i) => (
                  <div key={i} className="flex items-center gap-2 rounded-[10px] bg-[var(--color-fill)] p-2">
                    <div className="relative">
                      <div className="h-6 w-6 rounded-full" style={{ background: r.c }} />
                      <PlatformLogo platform={r.p} size={12} className="absolute -bottom-0.5 -right-0.5 rounded-full ring-1 ring-white" />
                    </div>
                    <div className="h-1.5 flex-1 rounded-full bg-[var(--color-line-2)]" />
                  </div>
                ))}
              </div>
            </Bento>
          </Reveal>

          {/* Cross-post — wide */}
          <Reveal delay={80} className="md:col-span-2">
            <Bento className="flex h-full items-center gap-6 p-6">
              <div className="flex-1">
                <Lightning size={22} weight="fill" className="text-[var(--color-accent)]" />
                <h3 className="mt-4 text-[19px] font-bold text-[var(--color-ink)]">
                  Bir içerik, dokuz platform
                </h3>
                <p className="mt-2 max-w-sm text-[14px] leading-[1.55] text-[var(--color-ink-3)]">
                  Her platform için ayrı metin, ayrı saat. Tek tıkla hepsine.
                </p>
              </div>
              <div className="hidden grid-cols-3 gap-2.5 sm:grid">
                {ALL_PLATFORMS.map((p) => (
                  <div key={p} className="relative">
                    <PlatformLogo platform={p} size={42} />
                    <CheckCircle size={14} weight="fill" className="absolute -right-1 -top-1 text-[var(--color-green)]" />
                  </div>
                ))}
              </div>
            </Bento>
          </Reveal>

          {/* Health score */}
          <Reveal delay={120}>
            <Bento className="flex h-full flex-col p-6">
              <Gauge size={22} weight="fill" className="text-[var(--color-accent)]" />
              <h3 className="mt-4 text-[19px] font-bold text-[var(--color-ink)]">Sağlık skoru</h3>
              <p className="mt-2 text-[14px] leading-[1.55] text-[var(--color-ink-3)]">
                Yayından önce 0–100 puan ve öneri.
              </p>
              <div className="mt-auto flex items-end gap-2 pt-5">
                <span className="h-display text-[44px] font-bold text-[var(--color-ink)]">92</span>
                <span className="mb-2 text-[13px] font-semibold text-[#1a7431]">Mükemmel</span>
              </div>
            </Bento>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
