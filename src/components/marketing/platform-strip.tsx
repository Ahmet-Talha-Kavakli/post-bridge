"use client";

import {
  InstagramLogo,
  TikTokLogo,
  YouTubeLogo,
  XLogo,
  LinkedInLogo,
  FacebookLogo,
  PinterestLogo,
  ThreadsLogo,
  BlueskyLogo,
} from "@/components/brand/platform-logos";

const ROW = [
  { L: InstagramLogo, name: "Instagram" },
  { L: TikTokLogo, name: "TikTok" },
  { L: YouTubeLogo, name: "YouTube" },
  { L: XLogo, name: "X" },
  { L: LinkedInLogo, name: "LinkedIn" },
  { L: FacebookLogo, name: "Facebook" },
  { L: PinterestLogo, name: "Pinterest" },
  { L: ThreadsLogo, name: "Threads" },
  { L: BlueskyLogo, name: "Bluesky" },
];

export function PlatformStrip() {
  return (
    <section className="border-y border-[var(--color-line-2)] bg-[var(--color-fill-2)] py-10">
      <div className="mx-auto max-w-6xl px-4">
        <p className="mb-7 text-center text-[13px] font-medium uppercase tracking-[0.08em] text-[var(--color-ink-4)]">
          Dokuz platform, tek akış
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-5 sm:gap-x-12">
          {ROW.map(({ L, name }) => (
            <div
              key={name}
              className="flex items-center gap-2.5 opacity-80 transition-opacity hover:opacity-100"
            >
              <L size={28} />
              <span className="text-[15px] font-semibold text-[var(--color-ink-2)]">
                {name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
