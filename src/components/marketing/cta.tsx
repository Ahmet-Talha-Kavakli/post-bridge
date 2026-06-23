"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/util/scroll-reveal";

export function CtaBlock({
  title = "Sosyal medyanı tek panele taşı",
  desc = "Bugün başla, ilk içeriğini 2 dakikada planla. Kredi kartı gerekmez.",
}: {
  title?: string;
  desc?: string;
}) {
  return (
    <section className="px-4 py-12">
      <Reveal>
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[32px] bg-[var(--color-ink)] px-8 py-20 text-center sm:py-28">
          <Image
            src="/gen/scene-cta.png"
            alt=""
            fill
            className="object-cover opacity-55"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(18,18,22,0.45),rgba(18,18,22,0.82))]" />
          <div className="relative">
            <h2 className="h-display mx-auto max-w-2xl text-[36px] text-white sm:text-[54px]">
              {title}
            </h2>
            <p className="mx-auto mt-4 max-w-md text-[18px] text-white/70">{desc}</p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/dashboard">
                <Button size="lg" className="group w-full sm:w-auto">
                  Ücretsiz başla
                  <ArrowRight size={18} weight="bold" className="transition-transform group-hover:translate-x-0.5" />
                </Button>
              </Link>
              <Link href="/fiyatlandirma">
                <Button size="lg" className="w-full bg-white/10 text-white hover:bg-white/20 sm:w-auto">
                  Planları gör
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
