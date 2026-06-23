"use client";

import { Reveal } from "@/components/util/scroll-reveal";
import { InkReveal } from "./ink-reveal";
import { CardFan, type FanCard } from "./card-fan";

const ITEMS: FanCard[] = [
  {
    img: "/gen/creator-3.png",
    name: "Deniz Kaya",
    role: "Sosyal medya yöneticisi",
    quote: "Ajansta 8 müşteriyi tek panelden yönetiyoruz. Onay akışı ve AI ön-denetim hata payını ciddi düşürdü.",
    platform: "linkedin",
  },
  {
    img: "/gen/creator-5.png",
    name: "Elif Demir",
    role: "Butik sahibi",
    quote: "Analitik sayesinde hangi içeriğin sattığını net görüyorum. Gelen kutusu da hiçbir mesajı kaçırmamı engelliyor.",
    platform: "tiktok",
  },
  {
    img: "/gen/creator-1.png",
    name: "Mira Yılmaz",
    role: "İçerik üreticisi",
    quote: "Eskiden her platforma tek tek paylaşmak günümü alıyordu. Şimdi içeriği bir kez hazırlıyorum, gerisini Postly yapıyor.",
    platform: "instagram",
  },
  {
    img: "/gen/creator-6.png",
    name: "Burak Şahin",
    role: "Ajans kurucusu",
    quote: "AI Stüdyo ile içerik üretim süremiz yarıya indi. Müşteri raporlarını da tek tıkla çıkarıyoruz.",
    platform: "x",
  },
  {
    img: "/gen/creator-4.png",
    name: "Selin Aksoy",
    role: "Marka danışmanı",
    quote: "Marka sesi özelliği gerçekten fark yaratıyor — her çıktı bizim tonumuzda. Trend radarı da hep bir adım önde tutuyor.",
    platform: "youtube",
  },
];

export function Testimonials() {
  return (
    <section className="overflow-hidden bg-[var(--color-fill-2)] py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-4">
        <Reveal className="mx-auto max-w-2xl text-center">
          <div className="text-[14px] font-semibold text-[var(--color-accent-ink)]">
            Sevilerek kullanılıyor
          </div>
          <InkReveal
            text="2.400+ yaratıcının tercihi"
            className="h-display mt-3 text-[34px] text-[var(--color-ink)] sm:text-[46px]"
          />
        </Reveal>

        <div className="mt-16">
          <CardFan cards={ITEMS} />
        </div>
      </div>
    </section>
  );
}
