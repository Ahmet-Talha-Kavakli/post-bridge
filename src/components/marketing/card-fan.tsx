"use client";

import * as React from "react";
import Image from "next/image";
import { Star, CaretLeft, CaretRight } from "@phosphor-icons/react";
import { PlatformLogo, type PlatformKey } from "@/components/brand/platform-logos";
import { cn } from "@/lib/utils";

export interface FanCard {
  img: string;
  name: string;
  role: string;
  quote: string;
  platform: PlatformKey;
}

/** Card-fan carousel — cards spread in a fan; the centered one is upright,
 *  neighbors rotate/translate away. Click arrows or cards to rotate.
 *  Adapted from the 21st.dev "card fan carousel" idea, Postly-themed. */
export function CardFan({ cards }: { cards: FanCard[] }) {
  const [active, setActive] = React.useState(Math.floor(cards.length / 2));

  const go = (dir: number) =>
    setActive((a) => (a + dir + cards.length) % cards.length);

  return (
    <div className="relative mx-auto w-full max-w-3xl select-none">
      <div className="relative mx-auto h-[420px]" style={{ perspective: "1400px" }}>
        {cards.map((c, i) => {
          const offset = i - active;
          const abs = Math.abs(offset);
          const isActive = offset === 0;
          return (
            <button
              key={i}
              onClick={() => setActive(i)}
              className="absolute left-1/2 top-1/2 w-[300px] origin-bottom"
              style={{
                transform: `translate(-50%, -50%) translateX(${offset * 64}px) rotate(${offset * 7}deg) translateY(${abs * 14}px) scale(${isActive ? 1 : 0.92})`,
                zIndex: 100 - abs,
                opacity: abs > 2 ? 0 : 1,
                transition: "transform 0.6s var(--ease-apple), opacity 0.4s ease",
                pointerEvents: abs > 2 ? "none" : "auto",
              }}
            >
              <figure
                className={cn(
                  "flex h-[380px] flex-col rounded-[24px] border bg-white p-7 text-left transition-shadow",
                  isActive ? "border-[var(--color-line)] shadow-[var(--shadow-xl)]" : "border-[var(--color-line-2)] shadow-[var(--shadow-md)]",
                )}
              >
                <div className="flex items-center gap-0.5 text-[var(--color-orange)]">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} size={15} weight="fill" />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-[16px] leading-[1.55] text-[var(--color-ink-2)]">
                  &ldquo;{c.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <div className="relative h-11 w-11 overflow-hidden rounded-full">
                    <Image src={c.img} alt={c.name} fill className="object-cover" sizes="44px" />
                    <PlatformLogo platform={c.platform} size={16} className="absolute -bottom-0.5 -right-0.5 rounded-full ring-2 ring-white" />
                  </div>
                  <div>
                    <div className="text-[14.5px] font-semibold text-[var(--color-ink)]">{c.name}</div>
                    <div className="text-[13px] text-[var(--color-ink-4)]">{c.role}</div>
                  </div>
                </figcaption>
              </figure>
            </button>
          );
        })}
      </div>

      {/* controls */}
      <div className="mt-2 flex items-center justify-center gap-3">
        <button onClick={() => go(-1)} className="grid h-10 w-10 place-items-center rounded-full border border-[var(--color-line-2)] bg-white text-[var(--color-ink-2)] transition-colors hover:bg-[var(--color-fill)]">
          <CaretLeft size={18} weight="bold" />
        </button>
        <div className="flex gap-1.5">
          {cards.map((_, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={cn("h-1.5 rounded-full transition-all", i === active ? "w-5 bg-[var(--color-ink)]" : "w-1.5 bg-[var(--color-line)]")}
            />
          ))}
        </div>
        <button onClick={() => go(1)} className="grid h-10 w-10 place-items-center rounded-full border border-[var(--color-line-2)] bg-white text-[var(--color-ink-2)] transition-colors hover:bg-[var(--color-fill)]">
          <CaretRight size={18} weight="bold" />
        </button>
      </div>
    </div>
  );
}
