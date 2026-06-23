"use client";

import * as React from "react";
import { Plus } from "@phosphor-icons/react";
import { Reveal } from "@/components/util/scroll-reveal";
import { cn } from "@/lib/utils";

const QA = [
  {
    q: "Hangi platformları destekliyorsunuz?",
    a: "Instagram, TikTok, YouTube, X, LinkedIn, Facebook, Pinterest, Threads ve Bluesky. Tümüne tek panelden, her biri için ayrı metin ve görselle yayın yapabilirsin.",
  },
  {
    q: "İçeriği bir kez yazıp hepsine mi gönderiyorum?",
    a: "Evet. İçeriği bir kez hazırlarsın, ardından her platform için metni, görseli ve saati ayrı ayrı özelleştirebilirsin. Hepsi tek akışta.",
  },
  {
    q: "AI gerçekten görsel üretiyor mu?",
    a: "Evet. Composer'ın içinde prompt yazarsın, Postly markana uygun görseller ve Reels kapakları üretir. Üretilenler doğrudan medya kütüphanene düşer.",
  },
  {
    q: "Hesaplarımı bağlamak güvenli mi?",
    a: "Bağlantılar her platformun resmi API'si üzerinden, güvenli OAuth ile yapılır. Şifreleri asla saklamayız; izinleri dilediğin an geri alabilirsin.",
  },
  {
    q: "Ekipçe kullanabilir miyiz?",
    a: "Ekip planında sınırsız üye, rol bazlı erişim ve iki katmanlı onay akışı var. İçerik müşteriye gitmeden önce AI ön-denetimden geçer.",
  },
  {
    q: "Ücretsiz deneme var mı?",
    a: "Başlangıç planı tamamen ücretsizdir. Ücretli planlarda 14 gün deneme sunarız, kredi kartı gerekmez.",
  },
];

export function Faq() {
  const [open, setOpen] = React.useState<number | null>(0);
  return (
    <section className="py-24 sm:py-28">
      <div className="mx-auto max-w-3xl px-4">
        <Reveal className="text-center">
          <h2 className="h-display text-[34px] text-[var(--color-ink)] sm:text-[44px]">
            Sıkça sorulanlar
          </h2>
        </Reveal>
        <div className="mt-12 divide-y divide-[var(--color-line-2)] overflow-hidden rounded-[20px] border border-[var(--color-line-2)] bg-white">
          {QA.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={i}>
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-[var(--color-fill-2)]"
                >
                  <span className="text-[16.5px] font-semibold text-[var(--color-ink)]">
                    {item.q}
                  </span>
                  <Plus
                    size={20}
                    weight="bold"
                    className={cn(
                      "shrink-0 text-[var(--color-ink-4)] transition-transform duration-300 [transition-timing-function:var(--ease-apple)]",
                      isOpen && "rotate-45",
                    )}
                  />
                </button>
                <div
                  className={cn(
                    "grid overflow-hidden transition-all duration-300 [transition-timing-function:var(--ease-apple)]",
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                  )}
                >
                  <div className="overflow-hidden">
                    <p className="px-6 pb-5 text-[15.5px] leading-[1.65] text-[var(--color-ink-3)]">
                      {item.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
