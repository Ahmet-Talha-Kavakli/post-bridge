"use client";

import * as React from "react";
import {
  Robot,
  Lightning,
  ShieldCheck,
  Gauge,
  Stack,
  Repeat,
  Sparkle,
  CheckCircle,
  PaperPlaneRight,
  WarningCircle,
  Image as ImageIcon,
} from "@phosphor-icons/react";
import { Reveal } from "@/components/util/scroll-reveal";
import { SectionHead } from "./kit";
import { PlatformLogo } from "@/components/brand/platform-logos";
import { HealthRing } from "@/components/dashboard/primitives";
import { cn } from "@/lib/utils";

/* ---- Real mini-UI mockups (sharp, light) ---- */

function AiCommandMock() {
  return (
    <div className="space-y-2">
      <div className="ml-auto w-fit max-w-[85%] rounded-[12px] rounded-tr-[3px] bg-[var(--color-accent)] px-3 py-2 text-[12px] leading-snug text-white">
        En iyi 3 Reels&apos;i Salı 19:00&apos;a planla
      </div>
      <div className="flex items-start gap-2">
        <div className="grid h-6 w-6 shrink-0 place-items-center rounded-[7px] bg-[var(--color-ink)]">
          <Sparkle size={12} weight="fill" className="text-[#5aa9f5]" />
        </div>
        <div className="rounded-[12px] rounded-tl-[3px] bg-[var(--color-fill)] px-3 py-2 text-[12px] leading-snug text-[var(--color-ink-2)]">
          3 içerik seçildi, sıraya eklendi ✓
        </div>
      </div>
    </div>
  );
}

function AtomizeMock() {
  return (
    <div className="flex items-center gap-2">
      <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-[10px] bg-[var(--color-fill)] text-[var(--color-ink-3)]">
        <ImageIcon size={18} />
        <span className="mt-0.5 text-[9px]">4:32</span>
      </div>
      <PaperPlaneRight size={14} className="shrink-0 text-[var(--color-ink-4)]" />
      <div className="grid flex-1 grid-cols-3 gap-1.5">
        {(["tiktok", "instagram", "youtube", "x", "linkedin", "pinterest"] as const).map((p) => (
          <div key={p} className="flex items-center gap-1 rounded-[7px] bg-[var(--color-fill)] px-1.5 py-1.5">
            <PlatformLogo platform={p} size={14} />
            <span className="text-[9px] font-medium text-[var(--color-ink-3)]">0:28</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function RulesMock() {
  return (
    <div className="space-y-1.5 text-[11.5px]">
      <div className="flex items-center gap-1.5 rounded-[9px] bg-[var(--color-fill)] px-2.5 py-2">
        <span className="font-semibold text-[var(--color-ink-2)]">EĞER</span>
        <PlatformLogo platform="instagram" size={14} />
        <span className="text-[var(--color-ink-3)]">Reel &gt; 10B erişim</span>
      </div>
      <div className="flex items-center gap-1.5 rounded-[9px] bg-[color-mix(in_srgb,var(--color-accent)_8%,white)] px-2.5 py-2">
        <span className="font-semibold text-[var(--color-accent-ink)]">İSE</span>
        <PlatformLogo platform="x" size={14} />
        <PlatformLogo platform="linkedin" size={14} />
        <span className="text-[var(--color-accent-ink)]">otomatik uyarla &amp; paylaş</span>
      </div>
    </div>
  );
}

function ApproveMock() {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2 rounded-[9px] border border-[var(--color-line-2)] px-2.5 py-2">
        <CheckCircle size={15} weight="fill" className="text-[var(--color-green)]" />
        <span className="text-[11.5px] text-[var(--color-ink-2)]">Marka tonu uygun</span>
      </div>
      <div className="flex items-center gap-2 rounded-[9px] bg-[color-mix(in_srgb,var(--color-orange)_12%,white)] px-2.5 py-2">
        <WarningCircle size={15} weight="fill" className="text-[var(--color-orange)]" />
        <span className="text-[11.5px] font-medium text-[#b25e00]">AI ön-denetim: alt-text eksik</span>
      </div>
    </div>
  );
}

function HealthMock() {
  return (
    <div className="flex items-center gap-3">
      <HealthRing score={92} size={52} />
      <div className="space-y-1 text-[11px]">
        <div className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[var(--color-green)]" /> Erişim tahmini: İyi</div>
        <div className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[var(--color-green)]" /> Saat uyumu: Mükemmel</div>
        <div className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[var(--color-orange)]" /> Hashtag: Orta</div>
      </div>
    </div>
  );
}

function MediaMock() {
  const imgs = ["shot-skincare", "content-coffee", "shot-matcha", "content-food", "shot-candle", "v-jewelry"];
  return (
    <div className="grid grid-cols-3 gap-1.5">
      {imgs.map((s, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <div key={s} className="relative aspect-square overflow-hidden rounded-[8px]">
          <img src={`/gen/${s}.png`} alt="" className="h-full w-full object-cover" />
          {i === 0 && (
            <span className="absolute right-1 top-1 grid h-4 w-4 place-items-center rounded-full bg-[var(--color-ink)]">
              <Sparkle size={9} weight="fill" className="text-white" />
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

const GOLD = [
  { icon: Robot, title: "AI Komuta Merkezi", desc: "“En iyi 3 TikTok'u yeniden paylaş, Salı 19:00'a koy” yaz — Postly analiz eder, hazırlar, planlar. Sadece veri değil, aksiyon.", mock: <AiCommandMock /> },
  { icon: Repeat, title: "İçerik Atomizasyonu", desc: "Tek uzun videodan ya da blogdan; 9 platforma uygun klip, kapak, metin ve hashtag setini otomatik çıkarır.", mock: <AtomizeMock /> },
  { icon: Lightning, title: "Otonom Kurallar", desc: "“Bu Reel 24 saatte 10B erişimi geçerse, X ve LinkedIn'e de uyarlayıp paylaş.” Çapraz-platform otonom büyüme.", mock: <RulesMock /> },
  { icon: ShieldCheck, title: "Akıllı Onay", desc: "İki katmanlı onay + AI ön-denetim: marka tonu, yasaklı kelime, eksik alt-text ve yanlış oran müşteriye gitmeden yakalanır.", mock: <ApproveMock /> },
  { icon: Gauge, title: "İçerik Sağlık Skoru", desc: "Yayından önce 0–100 skor: tahmini erişim, saat uyumu, hashtag kalitesi, görsel netliği — ve nasıl iyileştirileceği.", mock: <HealthMock /> },
  { icon: Stack, title: "Tek Medya Kütüphanesi", desc: "AI üretilenler, yüklemeler ve stok tek yerde. Otomatik etiketleme ve “bu görseli 3 kez kullandın” uyarısı.", mock: <MediaMock /> },
];

export function Golden() {
  return (
    <section className="relative overflow-hidden bg-[var(--color-fill-2)] py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4">
        <Reveal>
          <SectionHead
            eyebrow="Rakiplerde olmayan"
            title="Adımızı altın harflerle kazıyan özellikler"
            desc="Sektörün en iyilerinin toplamından öğrendik, sonra üzerine koyduk. İşte Postly'yi farklı kılan altı çekirdek."
          />
        </Reveal>

        <div className="mt-16 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {GOLD.map((g, i) => (
            <Reveal key={g.title} delay={i * 70}>
              <div className="group flex h-full flex-col rounded-[22px] border border-[var(--color-line-2)] bg-white p-6 transition-shadow duration-300 hover:shadow-[var(--shadow-md)]">
                <div className="flex items-center gap-2.5">
                  <div className="grid h-10 w-10 place-items-center rounded-[12px] bg-[color-mix(in_srgb,var(--color-accent)_10%,white)]">
                    <g.icon size={20} weight="fill" className="text-[var(--color-accent)]" />
                  </div>
                  <h3 className="text-[18px] font-bold tracking-[-0.01em] text-[var(--color-ink)]">{g.title}</h3>
                </div>
                <p className="mt-3 text-[14px] leading-[1.55] text-[var(--color-ink-3)]">{g.desc}</p>
                {/* real mini-UI mockup */}
                <div className="mt-5 rounded-[14px] border border-[var(--color-line-2)] bg-[var(--color-fill-2)] p-3">
                  {g.mock}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
