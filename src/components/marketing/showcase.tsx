"use client";

import Image from "next/image";
import {
  InstagramLogo,
  TikTokLogo,
  YouTubeLogo,
  XLogo,
  LinkedInLogo,
} from "@/components/brand/platform-logos";
import { Reveal } from "@/components/util/scroll-reveal";

/** Creator profile card mockup — Stan.store-style, with real portrait. */
export function Showcase() {
  return (
    <section className="relative overflow-hidden py-24 sm:py-32">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,#ffffff,#fbfbfd)]" />
      <div className="mx-auto max-w-6xl px-4">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <div className="text-[14px] font-semibold text-[var(--color-accent-ink)]">
              Kod gerekmez
            </div>
            <h2 className="h-display mt-3 text-[34px] text-[var(--color-ink)] sm:text-[44px]">
              Dakikalar içinde yayında
            </h2>
            <p className="mt-4 max-w-md text-[18px] leading-[1.6] text-[var(--color-ink-3)]">
              Hesaplarını bağla, ilk içeriğini hazırla, planla. Postly en hızlı ve
              en sade başlangıç deneyimini sunar — öğrenme eğrisi yok.
            </p>
            <div className="mt-8 space-y-5">
              {[
                { n: "1", t: "Hesaplarını bağla", d: "Dokuz platform, güvenli OAuth ile saniyeler içinde." },
                { n: "2", t: "İçeriğini hazırla", d: "AI stüdyo ile metni ve görseli tek yerde üret." },
                { n: "3", t: "Planla ve unut", d: "En iyi saate koy, Postly senin için yayınlasın." },
              ].map((s) => (
                <div key={s.n} className="flex gap-4">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--color-ink)] text-[15px] font-bold text-white">
                    {s.n}
                  </div>
                  <div>
                    <div className="text-[16px] font-semibold text-[var(--color-ink)]">{s.t}</div>
                    <div className="mt-0.5 text-[14.5px] text-[var(--color-ink-3)]">{s.d}</div>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="relative mx-auto max-w-[380px]">
              {/* phone frame */}
              <div className="relative overflow-hidden rounded-[42px] border-[10px] border-[#1d1d1f] bg-white shadow-[var(--shadow-xl)]">
                {/* status bar */}
                <div className="flex items-center justify-between px-7 pt-4 text-[12px] font-semibold text-[var(--color-ink)]">
                  <span>9:41</span>
                  <div className="flex items-center gap-1 text-[10px]">●●● ◗</div>
                </div>
                <div className="px-6 pb-7 pt-5">
                  <div className="flex flex-col items-center">
                    <div className="relative h-20 w-20 overflow-hidden rounded-full ring-2 ring-white shadow-[var(--shadow-md)]">
                      <Image src="/gen/creator-1.png" alt="Mira" fill className="object-cover" sizes="80px" />
                    </div>
                    <div className="mt-3 text-[19px] font-bold text-[var(--color-ink)]">Mira Studyo</div>
                    <div className="mt-2 flex gap-2.5">
                      {[InstagramLogo, TikTokLogo, YouTubeLogo, XLogo, LinkedInLogo].map((L, i) => (
                        <L key={i} size={20} />
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 space-y-2.5">
                    <div className="rounded-[16px] bg-[var(--color-fill)] p-3">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 shrink-0 rounded-[10px] bg-gradient-to-br from-[#e9d8c4] to-[#cbb89e]" />
                        <div className="min-w-0">
                          <div className="text-[14px] font-semibold text-[var(--color-ink)]">Yeni sezon koleksiyonu</div>
                          <div className="text-[12px] text-[var(--color-ink-4)]">3 platforma planlandı · 19:00</div>
                        </div>
                      </div>
                    </div>
                    <div className="rounded-[16px] bg-[var(--color-fill)] p-3">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 shrink-0 rounded-[10px] bg-gradient-to-br from-[#cdd9e6] to-[#a9bccf]" />
                        <div className="min-w-0">
                          <div className="text-[14px] font-semibold text-[var(--color-ink)]">Kahve molası Reels</div>
                          <div className="text-[12px] text-[var(--color-ink-4)]">TikTok · IG · YouTube</div>
                        </div>
                      </div>
                    </div>
                    <button className="w-full rounded-[14px] bg-[var(--color-accent)] py-3 text-[15px] font-semibold text-white">
                      Yayını planla
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
