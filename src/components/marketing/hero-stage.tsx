"use client";

import * as React from "react";
import Image from "next/image";
import {
  CheckCircle,
  Clock,
  Sparkle,
  TrendUp,
  Heart,
  ChatCircle,
} from "@phosphor-icons/react";
import {
  PlatformLogo,
  ALL_PLATFORMS,
} from "@/components/brand/platform-logos";

/** Hero stage: central phone (creator store) + floating panels (Stan-style),
 *  built from real generated images + exact platform logos. */
export function HeroStage() {
  return (
    <div className="relative mx-auto h-[560px] w-full max-w-[940px] select-none sm:h-[600px]">
      {/* glow */}
      <div className="absolute left-1/2 top-1/2 -z-10 h-[460px] w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse,color-mix(in_srgb,var(--color-accent)_16%,transparent),transparent_62%)] blur-3xl" />

      {/* ===== Center phone ===== */}
      <div className="absolute left-1/2 top-1/2 z-20 w-[280px] -translate-x-1/2 -translate-y-1/2">
        <div className="overflow-hidden rounded-[44px] border-[11px] border-[#1d1d1f] bg-white shadow-[var(--shadow-xl)]">
          {/* status bar */}
          <div className="flex items-center justify-between px-7 pt-3.5 text-[11px] font-semibold text-[var(--color-ink)]">
            <span>9:41</span>
            <span className="text-[9px] tracking-tight">●●●●  ◗</span>
          </div>
          {/* profile */}
          <div className="px-5 pb-6 pt-4">
            <div className="flex flex-col items-center">
              <div className="relative h-[72px] w-[72px] overflow-hidden rounded-full ring-[3px] ring-white shadow-[var(--shadow-md)]">
                <Image src="/gen/creator-1.png" alt="Mira Studyo" fill className="object-cover" sizes="72px" />
              </div>
              <div className="mt-2.5 text-[17px] font-bold tracking-[-0.02em] text-[var(--color-ink)]">
                Mira Studyo
              </div>
              <div className="mt-2 flex gap-2">
                {ALL_PLATFORMS.slice(0, 5).map((p) => (
                  <PlatformLogo key={p} platform={p} size={19} />
                ))}
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <div className="rounded-[15px] bg-[var(--color-fill)] p-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-[10px]">
                    <Image src="/gen/shot-skincare.png" alt="" fill className="object-cover" sizes="44px" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-semibold text-[var(--color-ink)]">Cilt bakımı serisi</div>
                    <div className="text-[11px] text-[var(--color-ink-4)]">3 platforma planlandı</div>
                  </div>
                </div>
              </div>
              <button className="flex w-full items-center justify-between rounded-[14px] bg-[var(--color-accent)] px-4 py-3 text-[14px] font-semibold text-white">
                Yayını planla
                <Clock size={16} weight="fill" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ===== Floating: cross-post panel (top-left) ===== */}
      <div className="absolute left-0 top-6 z-30 hidden w-[260px] animate-float rounded-[20px] border border-black/[0.06] bg-white p-4 shadow-[var(--shadow-lg)] md:block [animation-delay:0.2s]">
        <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--color-ink-4)]">
          <Sparkle size={12} weight="fill" className="text-[var(--color-accent)]" /> 9 platforma aynı anda
        </div>
        <div className="grid grid-cols-5 gap-2">
          {ALL_PLATFORMS.map((p) => (
            <div key={p} className="relative">
              <PlatformLogo platform={p} size={36} />
              <CheckCircle size={13} weight="fill" className="absolute -right-1 -top-1 text-[var(--color-green)]" />
            </div>
          ))}
        </div>
      </div>

      {/* ===== Floating: reach stat (top-right) ===== */}
      <div className="absolute right-2 top-2 z-30 hidden animate-float rounded-[18px] border border-black/[0.06] bg-white p-3.5 shadow-[var(--shadow-lg)] sm:block [animation-delay:0.9s]">
        <div className="flex items-center gap-2.5">
          <div className="grid h-9 w-9 place-items-center rounded-[10px] bg-[color-mix(in_srgb,var(--color-green)_14%,white)]">
            <TrendUp size={18} weight="bold" className="text-[#1a7431]" />
          </div>
          <div>
            <div className="text-[19px] font-bold leading-none text-[var(--color-ink)]">+%34</div>
            <div className="mt-0.5 text-[11px] text-[var(--color-ink-4)]">bu hafta erişim</div>
          </div>
        </div>
      </div>

      {/* ===== Floating: content reel card (bottom-left) ===== */}
      <div className="absolute bottom-4 left-6 z-30 hidden w-[210px] animate-float overflow-hidden rounded-[18px] border border-black/[0.06] bg-white shadow-[var(--shadow-lg)] lg:block [animation-delay:1.5s]">
        <div className="relative h-28">
          <Image src="/gen/shot-fashion2.png" alt="" fill className="object-cover" sizes="210px" />
          <div className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 backdrop-blur">
            <PlatformLogo platform="instagram" size={14} />
            <span className="text-[10px] font-semibold text-[var(--color-ink)]">Reels</span>
          </div>
        </div>
        <div className="flex items-center gap-3 px-3 py-2 text-[11px] text-[var(--color-ink-3)]">
          <span className="flex items-center gap-1"><Heart size={12} weight="fill" /> 8,9B</span>
          <span className="flex items-center gap-1"><ChatCircle size={12} weight="fill" /> 312</span>
        </div>
      </div>

      {/* ===== Floating: AI suggestion (bottom-right) ===== */}
      <div className="absolute bottom-10 right-0 z-30 hidden w-[250px] animate-float rounded-[18px] border border-black/[0.06] bg-[var(--color-ink)] p-4 shadow-[var(--shadow-lg)] md:block [animation-delay:0.6s]">
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-[9px] bg-white/10">
            <Sparkle size={15} weight="fill" className="text-[#5aa9f5]" />
          </div>
          <span className="text-[12px] font-semibold text-white">AI Komuta</span>
        </div>
        <p className="mt-2.5 text-[12.5px] leading-[1.5] text-white/65">
          &ldquo;En iyi 3 Reels&apos;i Salı 19:00&apos;a planla&rdquo; — hazırladım, onaylar mısın?
        </p>
      </div>
    </div>
  );
}
