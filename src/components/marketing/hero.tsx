"use client";

import Link from "next/link";
import { ArrowRight, Sparkle, Star, CheckCircle, TrendUp } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { AppPreview } from "./app-preview";
import { PlatformLogo, ALL_PLATFORMS } from "@/components/brand/platform-logos";

export function Hero() {
  return (
    <section className="relative overflow-hidden pb-16 pt-28 sm:pt-32">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#fbfbfd_0%,#ffffff_60%)]" />
        <div className="absolute inset-0 bg-dot opacity-[0.4] [mask-image:radial-gradient(ellipse_at_top,black,transparent_62%)]" />
      </div>

      <div className="mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-3xl text-center">
          <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-[var(--color-line-2)] bg-white/70 px-3.5 py-1.5 text-[13px] font-medium text-[var(--color-ink-2)] shadow-[var(--shadow-xs)] backdrop-blur">
            <span className="flex items-center gap-0.5 text-[var(--color-orange)]">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={12} weight="fill" />
              ))}
            </span>
            <span className="text-[var(--color-ink-3)]">2.400+ yaratıcının tercihi</span>
          </div>

          <h1 className="h-display animate-fade-up d-1 mt-6 text-[44px] text-[var(--color-ink)] sm:text-[66px]">
            Tek panelden
            <br />
            <span className="text-grad">tüm sosyal medyan.</span>
          </h1>

          <p className="animate-fade-up d-2 mx-auto mt-6 max-w-xl text-[18px] leading-[1.6] text-[var(--color-ink-3)] sm:text-[20px]">
            İçeriği bir kez hazırla, dokuz platforma akıcı şekilde yayınla.
            Planlama, AI stüdyo, analitik ve gelen kutusu — hepsi tek bir sade panelde.
          </p>

          <div className="animate-fade-up d-3 mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/dashboard">
              <Button size="lg" className="group w-full sm:w-auto">
                Ücretsiz başla
                <ArrowRight size={18} weight="bold" className="transition-transform duration-300 group-hover:translate-x-0.5" />
              </Button>
            </Link>
            <Link href="/ozellikler">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                <Sparkle size={17} weight="fill" className="text-[var(--color-accent)]" />
                Özellikleri keşfet
              </Button>
            </Link>
          </div>

          <p className="animate-fade-up d-4 mt-4 text-[13px] text-[var(--color-ink-4)]">
            Kredi kartı gerekmez · 14 gün ücretsiz · 2 dakikada kurulum
          </p>
        </div>

        {/* Real product preview */}
        <div className="animate-fade-up d-5 relative mx-auto mt-16 max-w-5xl">
          {/* soft glow behind */}
          <div className="absolute inset-x-10 -top-6 bottom-10 -z-10 rounded-[40px] bg-[radial-gradient(ellipse_at_top,color-mix(in_srgb,var(--color-accent)_14%,transparent),transparent_70%)] blur-2xl" />

          <AppPreview />

          {/* floating accent: cross-post (top-left) */}
          <div className="absolute -left-5 top-16 z-20 hidden animate-float rounded-[16px] border border-black/[0.06] bg-white p-3 shadow-[var(--shadow-lg)] lg:block [animation-delay:0.3s]">
            <div className="mb-2 text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[var(--color-ink-4)]">
              9 platforma aynı anda
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {ALL_PLATFORMS.map((p) => (
                <div key={p} className="relative">
                  <PlatformLogo platform={p} size={26} />
                  <CheckCircle size={10} weight="fill" className="absolute -right-0.5 -top-0.5 text-[var(--color-green)]" />
                </div>
              ))}
            </div>
          </div>

          {/* floating accent: reach (bottom-right) */}
          <div className="absolute -right-4 bottom-12 z-20 hidden animate-float rounded-[16px] border border-black/[0.06] bg-white p-3 shadow-[var(--shadow-lg)] lg:block [animation-delay:1s]">
            <div className="flex items-center gap-2.5">
              <div className="grid h-8 w-8 place-items-center rounded-[9px] bg-[color-mix(in_srgb,var(--color-green)_14%,white)]">
                <TrendUp size={16} weight="bold" className="text-[#1a7431]" />
              </div>
              <div>
                <div className="text-[16px] font-bold leading-none text-[var(--color-ink)]">+%34</div>
                <div className="mt-0.5 text-[10.5px] text-[var(--color-ink-4)]">bu hafta erişim</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
