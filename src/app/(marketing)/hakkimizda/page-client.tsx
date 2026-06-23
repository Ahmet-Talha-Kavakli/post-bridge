"use client";

import Image from "next/image";
import {
  Sparkle,
  Lightning,
  Handshake,
  Heart,
  Flag,
  Rocket,
  Star,
  type Icon,
} from "@phosphor-icons/react";
import { Reveal } from "@/components/util/scroll-reveal";
import { SectionHead, StatBig, Glow } from "@/components/marketing/kit";
import { CtaBlock } from "@/components/marketing/cta";

/* ------------------------------------------------------------------
   Values
------------------------------------------------------------------ */

const VALUES: { icon: Icon; title: string; desc: string }[] = [
  {
    icon: Sparkle,
    title: "Sadelik",
    desc: "Gereksiz her şeyi atarız. Bir ekran, net bir iş — fazlası gürültü.",
  },
  {
    icon: Lightning,
    title: "Hız",
    desc: "Saniyeler önemli. Üretimden yayına kadar her adımı kısaltırız.",
  },
  {
    icon: Handshake,
    title: "Dürüstlük",
    desc: "Abartmadan anlatırız. Rakamlar gerçek, sözler tutulur.",
  },
  {
    icon: Heart,
    title: "Yaratıcı-önceliği",
    desc: "Her karar tek soruyla başlar: yaratıcıya zaman kazandırıyor mu?",
  },
];

/* ------------------------------------------------------------------
   Team
------------------------------------------------------------------ */

const TEAM = [
  { img: "/gen/creator-1.png", name: "Deniz Aydın", role: "Kurucu & CEO" },
  { img: "/gen/creator-2.png", name: "Selin Korkmaz", role: "CTO" },
  { img: "/gen/creator-3.png", name: "Emre Yıldız", role: "Ürün Tasarımı" },
  { img: "/gen/creator-4.png", name: "Ayça Demir", role: "Mühendislik" },
  { img: "/gen/creator-5.png", name: "Kaan Şahin", role: "Büyüme" },
  { img: "/gen/creator-6.png", name: "Melis Arslan", role: "Destek & Topluluk" },
];

/* ------------------------------------------------------------------
   Timeline
------------------------------------------------------------------ */

const TIMELINE = [
  {
    icon: Flag,
    year: "2024",
    title: "Kuruluş",
    desc: "Üç yaratıcı, araç değiştirmekten yorulup ilk satırı yazdı.",
  },
  {
    icon: Rocket,
    year: "2025",
    title: "Lansman",
    desc: "9 platform, tek panel. İlk binlerce yaratıcı Postly'ye geçti.",
  },
  {
    icon: Star,
    year: "2026",
    title: "Bugün",
    desc: "24 ülkede 2.400+ yaratıcı, milyonlarca gönderi tek yerden.",
  },
];

export default function HakkimizdaPage() {
  return (
    <main>
      {/* ---- Page hero ---- */}
      <section className="relative overflow-hidden pb-12 pt-28 sm:pt-32">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#fbfbfd_0%,#ffffff_55%)]" />
          <div className="absolute inset-0 bg-dot opacity-[0.4] [mask-image:radial-gradient(ellipse_at_top,black,transparent_65%)]" />
        </div>
        <div className="mx-auto max-w-6xl px-4">
          <Reveal className="mx-auto max-w-3xl text-center">
            <div className="text-[14px] font-semibold text-[var(--color-accent-ink)]">Hakkımızda</div>
            <h1 className="h-display mt-3 text-[40px] text-[var(--color-ink)] sm:text-[60px]">
              Yaratıcıların zamanını geri veriyoruz
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-[18px] leading-[1.6] text-[var(--color-ink-3)] sm:text-[20px]">
              Postly, sosyal medya işinin tamamını tek panele toplar. Amacımız
              basit: araç değiştirmeyi bitirip yaratıcıyı tekrar yaratmaya
              döndürmek.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ---- Mission two-column ---- */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <Reveal>
              <div className="text-[14px] font-semibold text-[var(--color-accent-ink)]">Misyonumuz</div>
              <h2 className="h-tight mt-5 text-[30px] font-bold text-[var(--color-ink)] sm:text-[38px]">
                Bir araç, tüm iş — gerisi sana kalsın
              </h2>
              <p className="mt-5 text-[17px] leading-[1.65] text-[var(--color-ink-3)]">
                Sosyal medyada büyümek için on ayrı araç arasında gezinmek
                zorunda olmamalısın. Postly planlama, üretim, ölçüm ve etkileşimi
                tek panelde birleştirir.
              </p>
              <p className="mt-4 text-[17px] leading-[1.65] text-[var(--color-ink-3)]">
                Her özelliği tek bir ölçüyle değerlendiriyoruz: yaratıcıya zaman
                kazandırıyor mu? Cevap hayırsa, eklemiyoruz. Sade kalmak en zor
                ama en değerli işimiz.
              </p>
            </Reveal>
            <Reveal delay={120}>
              <div className="overflow-hidden rounded-[28px] border border-[var(--color-line-2)] bg-white shadow-[var(--shadow-xl)]">
                <Image
                  src="/gen/team-1.png"
                  alt="Postly ekibi"
                  width={1000}
                  height={760}
                  className="h-full w-full object-cover"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---- Stats band ---- */}
      <section className="relative overflow-hidden bg-[var(--color-ink)] py-20">
        <Glow className="right-[8%] top-[-20%] h-[360px] w-[360px]" opacity={0.3} />
        <div className="relative mx-auto max-w-6xl px-4">
          <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
            <Reveal>
              <StatBig value="2.400+" label="Aktif yaratıcı" dark />
            </Reveal>
            <Reveal delay={80}>
              <StatBig value="1,8M+" label="Yayınlanan gönderi" dark />
            </Reveal>
            <Reveal delay={160}>
              <StatBig value="9" label="Desteklenen platform" dark />
            </Reveal>
            <Reveal delay={240}>
              <StatBig value="24" label="Ülke" dark />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---- Values ---- */}
      <section className="py-24 sm:py-28">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal>
            <SectionHead
              eyebrow="Değerlerimiz"
              title="Bizi biz yapan dört şey"
              desc="Karar verirken döndüğümüz pusula. Hızlı büyürken de aynı kalan ilkeler."
            />
          </Reveal>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v, i) => (
              <Reveal key={v.title} delay={(i % 4) * 80}>
                <div className="flex h-full flex-col rounded-[24px] border border-[var(--color-line-2)] bg-white p-7">
                  <span className="grid h-12 w-12 place-items-center rounded-[14px] bg-[var(--color-fill)]">
                    <v.icon size={22} weight="fill" className="text-[var(--color-accent)]" />
                  </span>
                  <h3 className="mt-5 text-[18px] font-bold text-[var(--color-ink)]">{v.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-[1.55] text-[var(--color-ink-3)]">{v.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---- Team ---- */}
      <section className="bg-[var(--color-fill-2)] py-24 sm:py-28">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal>
            <SectionHead
              eyebrow="Ekip"
              title="Postly'nin arkasındaki insanlar"
              desc="Küçük, odaklı bir ekip. Hepsi bir zamanlar içerik üretmenin telaşını yaşadı."
            />
          </Reveal>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {TEAM.map((m, i) => (
              <Reveal key={m.name} delay={(i % 3) * 80}>
                <div className="flex items-center gap-4 rounded-[20px] border border-[var(--color-line-2)] bg-white p-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full">
                    <Image src={m.img} alt={m.name} fill className="object-cover" sizes="64px" />
                  </div>
                  <div>
                    <div className="text-[16px] font-bold text-[var(--color-ink)]">{m.name}</div>
                    <div className="mt-0.5 text-[13.5px] text-[var(--color-ink-4)]">{m.role}</div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---- Story timeline ---- */}
      <section className="py-24 sm:py-28">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal>
            <SectionHead
              eyebrow="Hikayemiz"
              title="Bir fikirden bugüne"
              desc="Üç yaratıcının kendi sorununa çözüm aramasıyla başladı."
            />
          </Reveal>
          <div className="mt-14 grid gap-5 lg:grid-cols-3">
            {TIMELINE.map((t, i) => (
              <Reveal key={t.year} delay={i * 100}>
                <div className="relative h-full rounded-[24px] border border-[var(--color-line-2)] bg-white p-7">
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-[13px] bg-[var(--color-fill)]">
                      <t.icon size={20} weight="fill" className="text-[var(--color-accent)]" />
                    </span>
                    <span className="h-display text-[28px] font-bold text-[var(--color-ink)]">{t.year}</span>
                  </div>
                  <h3 className="mt-5 text-[18px] font-bold text-[var(--color-ink)]">{t.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-[1.55] text-[var(--color-ink-3)]">{t.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBlock title="Ekibimize katıl ya da hemen başla" />
    </main>
  );
}
