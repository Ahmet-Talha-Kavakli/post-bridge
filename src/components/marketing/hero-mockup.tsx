"use client";

import * as React from "react";
import {
  CalendarBlank,
  ChartLineUp,
  Sparkle,
  CheckCircle,
  Clock,
} from "@phosphor-icons/react";
import {
  InstagramLogo,
  TikTokLogo,
  YouTubeLogo,
  XLogo,
  LinkedInLogo,
} from "@/components/brand/platform-logos";

/** The hero centerpiece: a floating composer panel with cross-post UI,
 *  surrounded by orbiting platform chips and stat cards. Pure UI, Apple-grade. */
export function HeroMockup() {
  return (
    <div className="relative mx-auto w-full max-w-[560px] select-none">
      {/* Main composer card */}
      <div className="relative z-20 rounded-[26px] border border-[var(--color-line-2)] bg-white p-5 shadow-[var(--shadow-xl)]">
        {/* window chrome */}
        <div className="mb-4 flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
            <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
            <span className="h-3 w-3 rounded-full bg-[#28c840]" />
          </div>
          <div className="ml-2 flex h-7 flex-1 items-center rounded-[8px] bg-[var(--color-fill)] px-3 text-[12px] text-[var(--color-ink-4)]">
            postly.app/yeni-gonderi
          </div>
        </div>

        {/* composer */}
        <div className="rounded-[18px] border border-[var(--color-line-2)] bg-[var(--color-fill-2)] p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[13px] font-semibold text-[var(--color-ink-3)]">
              İçeriği bir kez yaz
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--color-accent)_12%,white)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-accent-ink)]">
              <Sparkle size={12} weight="fill" /> AI hazır
            </span>
          </div>
          <p className="text-[15px] leading-[1.5] text-[var(--color-ink)]">
            Yeni sezon koleksiyonundan ilk kareler. Sade, sıcak, zamansız.
            <span className="ml-0.5 inline-block h-[18px] w-[2px] translate-y-[3px] animate-pulse bg-[var(--color-accent)]" />
          </p>

          {/* media strip */}
          <div className="mt-3 flex gap-2">
            <div className="h-16 w-16 rounded-[12px] bg-gradient-to-br from-[#e9d8c4] to-[#cbb89e]" />
            <div className="h-16 w-16 rounded-[12px] bg-gradient-to-br from-[#cdd9e6] to-[#a9bccf]" />
            <div className="flex h-16 w-16 items-center justify-center rounded-[12px] border border-dashed border-[var(--color-line)] text-[var(--color-ink-4)]">
              +3
            </div>
          </div>
        </div>

        {/* platform targets */}
        <div className="mt-4">
          <div className="mb-2.5 text-[12px] font-semibold text-[var(--color-ink-4)]">
            9 PLATFORMA AYNI ANDA
          </div>
          <div className="flex items-center gap-2">
            {[InstagramLogo, TikTokLogo, YouTubeLogo, XLogo, LinkedInLogo].map(
              (L, i) => (
                <div
                  key={i}
                  className="relative grid h-11 w-11 place-items-center rounded-[13px] bg-white shadow-[var(--shadow-sm)] ring-1 ring-[var(--color-line-2)]"
                >
                  <L size={26} />
                  <CheckCircle
                    size={15}
                    weight="fill"
                    className="absolute -right-1 -top-1 text-[var(--color-green)]"
                  />
                </div>
              ),
            )}
            <div className="grid h-11 w-11 place-items-center rounded-[13px] bg-[var(--color-fill)] text-[13px] font-semibold text-[var(--color-ink-3)]">
              +4
            </div>
          </div>
        </div>

        {/* schedule bar */}
        <div className="mt-4 flex items-center justify-between rounded-[14px] bg-[var(--color-ink)] px-4 py-3">
          <span className="flex items-center gap-2 text-[14px] font-medium text-white">
            <Clock size={17} weight="fill" />
            Bugün 19:00&apos;da planlandı
          </span>
          <span className="rounded-full bg-white/15 px-2.5 py-1 text-[12px] font-semibold text-white">
            Sağlık 92
          </span>
        </div>
      </div>

      {/* floating stat card — top right */}
      <div className="absolute -right-6 -top-8 z-30 hidden animate-float rounded-[18px] border border-[var(--color-line-2)] bg-white p-3.5 shadow-[var(--shadow-lg)] sm:block [animation-delay:0.4s]">
        <div className="flex items-center gap-2.5">
          <div className="grid h-9 w-9 place-items-center rounded-[10px] bg-[color-mix(in_srgb,var(--color-green)_14%,white)]">
            <ChartLineUp size={18} weight="bold" className="text-[#1a7431]" />
          </div>
          <div>
            <div className="text-[18px] font-bold leading-none text-[var(--color-ink)]">
              +%34
            </div>
            <div className="mt-0.5 text-[11px] text-[var(--color-ink-4)]">
              bu hafta erişim
            </div>
          </div>
        </div>
      </div>

      {/* floating calendar card — bottom left */}
      <div className="absolute -bottom-10 -left-8 z-30 hidden animate-float rounded-[18px] border border-[var(--color-line-2)] bg-white p-3.5 shadow-[var(--shadow-lg)] sm:block [animation-delay:1.2s]">
        <div className="mb-2 flex items-center gap-2 text-[12px] font-semibold text-[var(--color-ink-3)]">
          <CalendarBlank size={15} weight="fill" className="text-[var(--color-accent)]" />
          Bu hafta planlı
        </div>
        <div className="flex items-end gap-1.5">
          {[8, 14, 6, 18, 11, 16, 9].map((h, i) => (
            <div
              key={i}
              className="w-3 rounded-full bg-[var(--color-accent)]"
              style={{ height: h, opacity: 0.4 + i * 0.08 }}
            />
          ))}
        </div>
        <div className="mt-2 text-[11px] text-[var(--color-ink-4)]">
          18 gönderi sırada
        </div>
      </div>

      {/* soft glow behind */}
      <div className="absolute left-1/2 top-1/2 -z-10 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-accent)_18%,transparent),transparent_62%)] blur-2xl" />
    </div>
  );
}
