"use client";

import Image from "next/image";
import { Reveal } from "@/components/util/scroll-reveal";
import { SectionHead, Parallax, TiltCard, Glow } from "./kit";
import { PlatformLogo, ALL_PLATFORMS } from "@/components/brand/platform-logos";

/** Big visual product showcase — device mockups + floating panels, parallax + tilt. */
export function ProductShowcase() {
  return (
    <section className="relative overflow-hidden py-24 sm:py-28">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,#fbfbfd,#ffffff)]" />
      <Glow className="left-1/2 top-1/3 h-[520px] w-[760px] -translate-x-1/2" opacity={0.1} />

      <div className="mx-auto max-w-6xl px-4">
        <Reveal>
          <SectionHead
            eyebrow="Tek bakışta"
            title="Masaüstünde, mobilde — her yerde"
            desc="Postly tarayıcıda tam panel, telefonda hızlı erişim. İçeriğini nerede olursan ol yönet."
          />
        </Reveal>

        {/* main device scene */}
        <Reveal delay={100}>
          <div className="relative mx-auto mt-14 max-w-4xl">
            <TiltCard max={5}>
              <div className="overflow-hidden rounded-[24px] border border-[var(--color-line-2)] bg-white shadow-[var(--shadow-xl)]">
                <Image
                  src="/gen/device-laptop.png"
                  alt="Postly masaüstü"
                  width={1280}
                  height={720}
                  className="w-full object-cover"
                  priority
                />
              </div>
            </TiltCard>

            {/* floating phone (parallax) */}
            <Parallax speed={0.18} className="absolute -bottom-10 -right-4 hidden w-[180px] sm:block">
              <div className="overflow-hidden rounded-[26px] border border-[var(--color-line-2)] bg-white shadow-[var(--shadow-lg)]">
                <Image src="/gen/device-phone.png" alt="" width={360} height={640} className="w-full object-cover" />
              </div>
            </Parallax>

            {/* floating platform chip cluster (parallax other way) */}
            <Parallax speed={-0.12} className="absolute -left-6 -top-8 hidden rounded-[18px] border border-[var(--color-line-2)] bg-white/90 p-3 shadow-[var(--shadow-lg)] backdrop-blur md:block">
              <div className="grid grid-cols-3 gap-2">
                {ALL_PLATFORMS.slice(0, 9).map((p) => (
                  <PlatformLogo key={p} platform={p} size={30} />
                ))}
              </div>
            </Parallax>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
