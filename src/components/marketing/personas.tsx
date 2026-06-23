"use client";

import Image from "next/image";
import { ArrowRight } from "@phosphor-icons/react";
import Link from "next/link";
import { Reveal } from "@/components/util/scroll-reveal";
import { SectionHead, StatBig, Glow } from "./kit";

const PERSONAS = [
  {
    img: "/gen/creator-4.png",
    tag: "Yaratıcılar",
    title: "İçeriğe odaklan, gerisini Postly halletsin",
    desc: "Tek panelden üret, planla, büyü. Haftada 12 saat kazan.",
  },
  {
    img: "/gen/creator-6.png",
    tag: "Ajanslar",
    title: "Tüm müşterilerini tek yerden yönet",
    desc: "Çalışma alanları, roller ve iki katmanlı onay akışı.",
  },
  {
    img: "/gen/creator-5.png",
    tag: "Küçük işletmeler",
    title: "Mağazanı sosyalde canlı tut",
    desc: "Düzenli paylaş, yorumları kaçırma, satışa dönüştür.",
  },
];

export function Personas() {
  return (
    <>
      {/* Stats band */}
      <section className="relative overflow-hidden bg-[var(--color-ink)] py-20">
        <Glow className="right-[8%] top-[-20%] h-[360px] w-[360px]" opacity={0.3} />
        <div className="relative mx-auto max-w-6xl px-4">
          <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
            <Reveal><StatBig value="2.400+" label="Aktif yaratıcı" dark /></Reveal>
            <Reveal delay={80}><StatBig value="1,8M+" label="Yayınlanan gönderi" dark /></Reveal>
            <Reveal delay={160}><StatBig value="9" label="Desteklenen platform" dark /></Reveal>
            <Reveal delay={240}><StatBig value="12 sa" label="Haftalık kazanılan zaman" dark /></Reveal>
          </div>
        </div>
      </section>

      {/* Personas */}
      <section className="py-24 sm:py-28">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal>
            <SectionHead
              eyebrow="Herkes için"
              title="Kim olursan ol, akışın elinde"
              desc="Postly; tek kişilik yaratıcıdan büyük ajansa kadar herkesin iş akışına uyum sağlar."
            />
          </Reveal>
          <div className="mt-14 grid gap-5 lg:grid-cols-3">
            {PERSONAS.map((p, i) => (
              <Reveal key={p.tag} delay={i * 80}>
                <Link
                  href="/ozellikler"
                  className="group block overflow-hidden rounded-[24px] border border-[var(--color-line-2)] bg-white transition-shadow hover:shadow-[var(--shadow-lg)]"
                >
                  <div className="relative h-56 overflow-hidden">
                    <Image
                      src={p.img}
                      alt={p.tag}
                      fill
                      className="object-cover transition-transform duration-700 [transition-timing-function:var(--ease-apple)] group-hover:scale-[1.04]"
                      sizes="(max-width:1024px) 100vw, 380px"
                    />
                    <div className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[12.5px] font-semibold text-[var(--color-ink)] backdrop-blur">
                      {p.tag}
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-[19px] font-bold leading-snug text-[var(--color-ink)]">{p.title}</h3>
                    <p className="mt-2 text-[14.5px] leading-[1.55] text-[var(--color-ink-3)]">{p.desc}</p>
                    <div className="mt-4 inline-flex items-center gap-1 text-[14px] font-semibold text-[var(--color-accent-ink)]">
                      Daha fazlası
                      <ArrowRight size={15} weight="bold" className="transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
