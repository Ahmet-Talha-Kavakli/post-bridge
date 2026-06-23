"use client";

import Image from "next/image";
import { Reveal } from "@/components/util/scroll-reveal";
import { SectionHead, Marquee } from "./kit";
import { PlatformLogo, type PlatformKey } from "@/components/brand/platform-logos";

const ROW_A: { src: string; p: PlatformKey }[] = [
  { src: "shot-fashion2", p: "instagram" },
  { src: "shot-matcha", p: "tiktok" },
  { src: "v-cafe", p: "instagram" },
  { src: "shot-sneaker", p: "pinterest" },
  { src: "v-jewelry", p: "instagram" },
  { src: "shot-candle", p: "facebook" },
  { src: "v-makeup", p: "tiktok" },
  { src: "content-travel", p: "instagram" },
];

const ROW_B: { src: string; p: PlatformKey }[] = [
  { src: "content-product", p: "tiktok" },
  { src: "v-bakery", p: "instagram" },
  { src: "content-food", p: "instagram" },
  { src: "v-fitness", p: "youtube" },
  { src: "v-interior", p: "pinterest" },
  { src: "v-tech", p: "linkedin" },
  { src: "v-yoga", p: "instagram" },
  { src: "shot-skincare", p: "instagram" },
];

function Tile({ src, p }: { src: string; p: PlatformKey }) {
  return (
    <div className="relative h-[200px] w-[160px] shrink-0 overflow-hidden rounded-[18px] border border-[var(--color-line-2)] shadow-[var(--shadow-sm)]">
      <Image src={`/gen/${src}.png`} alt="" fill className="object-cover" sizes="160px" />
      <div className="absolute left-2 top-2">
        <PlatformLogo platform={p} size={24} />
      </div>
    </div>
  );
}

export function ContentMarquee() {
  return (
    <section className="overflow-hidden py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-4">
        <Reveal>
          <SectionHead
            eyebrow="Her format, her platform"
            title="İçeriğin en iyi haliyle yayında"
            desc="Reels, Shorts, carousel, pin, thread — Postly her platformun formatına otomatik uyarlar."
          />
        </Reveal>
      </div>

      <div className="mt-14 space-y-4">
        <Marquee>
          {ROW_A.map((t, i) => (
            <Tile key={i} {...t} />
          ))}
        </Marquee>
        <Marquee reverse>
          {ROW_B.map((t, i) => (
            <Tile key={i} {...t} />
          ))}
        </Marquee>
      </div>
    </section>
  );
}
