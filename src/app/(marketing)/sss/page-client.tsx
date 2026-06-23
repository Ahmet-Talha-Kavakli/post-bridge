"use client";

import * as React from "react";
import Link from "next/link";
import { Plus, MagnifyingGlass, ArrowRight } from "@phosphor-icons/react";
import { Reveal } from "@/components/util/scroll-reveal";
import { CtaBlock } from "@/components/marketing/cta";
import { cn } from "@/lib/utils";

interface QA {
  q: string;
  a: string;
}

const GROUPS: { title: string; items: QA[] }[] = [
  {
    title: "Genel",
    items: [
      {
        q: "Postly tam olarak ne işe yarar?",
        a: "Postly, dokuz sosyal platformu tek panelde toplayan bir içerik aracıdır. İçeriği bir kez hazırlar, her platform için ayrı metin ve görselle planlar, yorumları tek gelen kutusunda yönetir ve performansı tek ekranda ölçersin.",
      },
      {
        q: "Hangi platformları destekliyorsunuz?",
        a: "Instagram, TikTok, YouTube, X, LinkedIn, Facebook, Pinterest, Threads ve Bluesky. Her platformun kendi formatına otomatik uyum sağlanır.",
      },
      {
        q: "İçeriği bir kez yazıp hepsine mi gönderiyorum?",
        a: "Evet. İçeriği bir kez hazırlarsın, ardından her platform için metni, görseli ve yayın saatini ayrı ayrı özelleştirebilirsin. Hepsi tek akışta yönetilir.",
      },
      {
        q: "AI gerçekten görsel üretiyor mu?",
        a: "Evet. Composer'ın içinde prompt yazarsın; Postly markana uygun görseller ve Reels kapakları üretir. Üretilenler doğrudan medya kütüphanene düşer.",
      },
      {
        q: "Ücretsiz deneme var mı?",
        a: "Başlangıç planı tamamen ücretsizdir. Ücretli planlarda 14 gün deneme sunarız ve kredi kartı gerektirmez.",
      },
    ],
  },
  {
    title: "Platformlar",
    items: [
      {
        q: "Hesaplarımı nasıl bağlarım?",
        a: "Her platformun resmi API'si üzerinden güvenli OAuth ile bağlanırsın. Birkaç tıkla yetkilendirirsin; izinleri dilediğin an geri alabilirsin.",
      },
      {
        q: "Reels, Shorts ve Stories yayınlayabilir miyim?",
        a: "Evet. Reels, Shorts, Stories, carousel, pin ve thread gibi formatların tamamı desteklenir. Tek üretimden her formata otomatik uyarlama yapılır.",
      },
      {
        q: "Bir videoyu birden çok formata bölebilir miyim?",
        a: "Evet. Atomizasyon özelliğiyle uzun bir videoyu yükler, Postly onu Reels, Shorts, Story ve thread'lere böler; otomatik altyazı ve kapak ekler.",
      },
      {
        q: "En iyi yayın saatini nasıl biliyorum?",
        a: "Postly hesabının geçmiş performansına bakarak her platform için en iyi saat önerir. İstersen kendi sabit yayın kuyruğunu da tanımlayabilirsin.",
      },
    ],
  },
  {
    title: "Faturalandırma",
    items: [
      {
        q: "Planlar nasıl fiyatlanıyor?",
        a: "Aylık veya yıllık ödeyebilirsin; yıllık planlarda indirim vardır. Ücretsiz başlangıç planı, küçük hesaplar için sürekli ücretsizdir.",
      },
      {
        q: "İstediğim zaman iptal edebilir miyim?",
        a: "Evet. Aboneliğini dilediğin an iptal edebilirsin; dönem sonuna kadar erişimin devam eder ve otomatik yenileme durur.",
      },
      {
        q: "Plan değiştirirsem ne olur?",
        a: "Daha yüksek bir plana geçtiğinde fark anında hesaplanır; düşürdüğünde değişiklik bir sonraki fatura döneminde geçerli olur.",
      },
      {
        q: "Fatura alabilir miyim?",
        a: "Evet. Her ödeme için otomatik fatura oluşturulur ve hesap ayarlarından kurumsal bilgilerini ekleyerek indirebilirsin.",
      },
    ],
  },
  {
    title: "Ekip & Onay",
    items: [
      {
        q: "Ekipçe kullanabilir miyiz?",
        a: "Ekip planında birden fazla üye, rol bazlı erişim ve ayrı çalışma alanları vardır. Her üye yalnızca yetkili olduğu hesapları görür.",
      },
      {
        q: "Onay akışı nasıl çalışıyor?",
        a: "İki katmanlı onay vardır: içerik üreticisi taslağı hazırlar, editör ve marka sahibi onaylar. Hiçbir içerik onaysız yayına çıkmaz.",
      },
      {
        q: "AI ön-denetim nedir?",
        a: "İçerik yayına gitmeden önce AI, marka kurallarına ve olası risklere göre içeriği denetler; ihlalleri yayından önce işaretler.",
      },
      {
        q: "Müşteri hesaplarını ayırabilir miyim?",
        a: "Evet. Her müşteri için ayrı çalışma alanı oluşturur, ekibe rol bazlı erişim verir ve raporları markalı PDF olarak paylaşırsın.",
      },
    ],
  },
  {
    title: "Güvenlik",
    items: [
      {
        q: "Hesaplarımı bağlamak güvenli mi?",
        a: "Bağlantılar her platformun resmi API'si üzerinden güvenli OAuth ile yapılır. Şifrelerini asla saklamayız; yalnızca yayın için gereken izinleri kullanırız.",
      },
      {
        q: "Verilerim nerede saklanıyor?",
        a: "Veriler şifreli olarak saklanır ve aktarımda TLS ile korunur. İçeriğine yalnızca senin yetkilendirdiğin ekip üyeleri erişebilir.",
      },
      {
        q: "İzinleri geri alabilir miyim?",
        a: "Evet. Bir hesabın bağlantısını dilediğin an kaldırabilirsin; bağlantı kalktığı anda Postly o hesaba erişimini tamamen kaybeder.",
      },
      {
        q: "İki adımlı doğrulama var mı?",
        a: "Evet. Hesabını iki adımlı doğrulama ile koruyabilir, ekip için zorunlu hale getirebilirsin.",
      },
    ],
  },
];

function AccordionGroup({ group }: { group: { title: string; items: QA[] } }) {
  const [open, setOpen] = React.useState<number | null>(null);
  return (
    <div>
      <h2 className="h-tight text-[22px] font-bold text-[var(--color-ink)] sm:text-[26px]">
        {group.title}
      </h2>
      <div className="mt-5 divide-y divide-[var(--color-line-2)] overflow-hidden rounded-[20px] border border-[var(--color-line-2)] bg-white">
        {group.items.map((item, i) => {
          const isOpen = open === i;
          return (
            <div key={i}>
              <button
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-[var(--color-fill-2)]"
              >
                <span className="text-[16px] font-semibold text-[var(--color-ink)]">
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
  );
}

export default function SssPage() {
  const [query, setQuery] = React.useState("");

  const q = query.trim().toLocaleLowerCase("tr");
  const filteredGroups = q
    ? GROUPS.map((g) => ({
        ...g,
        items: g.items.filter(
          (it) =>
            it.q.toLocaleLowerCase("tr").includes(q) ||
            it.a.toLocaleLowerCase("tr").includes(q),
        ),
      })).filter((g) => g.items.length > 0)
    : GROUPS;

  const totalMatches = filteredGroups.reduce((n, g) => n + g.items.length, 0);

  return (
    <main>
      {/* ---- hero ---- */}
      <section className="relative overflow-hidden pb-8 pt-28 sm:pt-32">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#fbfbfd_0%,#ffffff_55%)]" />
          <div className="absolute inset-0 bg-dot opacity-[0.4] [mask-image:radial-gradient(ellipse_at_top,black,transparent_65%)]" />
        </div>
        <div className="mx-auto max-w-6xl px-4">
          <Reveal className="mx-auto max-w-3xl text-center">
            <div className="text-[14px] font-semibold text-[var(--color-accent-ink)]">SSS</div>
            <h1 className="h-display mt-3 text-[40px] text-[var(--color-ink)] sm:text-[58px]">
              Sıkça sorulan sorular
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-[18px] leading-[1.6] text-[var(--color-ink-3)] sm:text-[20px]">
              Aklındaki sorunun yanıtı büyük ihtimalle burada. Bulamazsan bize yazman yeterli.
            </p>

            <div className="mx-auto mt-8 flex max-w-md items-center gap-2.5 rounded-[14px] border border-[var(--color-line-2)] bg-white px-4 py-3 focus-within:border-[var(--color-accent)]">
              <MagnifyingGlass size={18} weight="bold" className="shrink-0 text-[var(--color-ink-4)]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Soru ara…"
                className="w-full bg-transparent text-[15px] text-[var(--color-ink)] outline-none placeholder:text-[var(--color-ink-4)]"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---- groups ---- */}
      <section className="px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-3xl space-y-14">
          {filteredGroups.map((g, i) => (
            <Reveal key={g.title} delay={i === 0 ? 0 : 60}>
              <AccordionGroup group={g} />
            </Reveal>
          ))}

          {q && totalMatches === 0 && (
            <div className="rounded-[20px] border border-[var(--color-line-2)] bg-white px-6 py-14 text-center">
              <p className="text-[16px] font-semibold text-[var(--color-ink)]">
                &ldquo;{query}&rdquo; için sonuç bulunamadı
              </p>
              <p className="mt-2 text-[14.5px] text-[var(--color-ink-3)]">
                Farklı bir kelime dene ya da aşağıdan bize yaz.
              </p>
            </div>
          )}

          {/* still stuck */}
          <Reveal>
            <Link
              href="/iletisim"
              className="group flex items-center justify-between gap-4 rounded-[20px] border border-[var(--color-line-2)] bg-[var(--color-fill-2)] p-7 transition-colors hover:bg-[var(--color-fill)]"
            >
              <div>
                <div className="text-[18px] font-bold text-[var(--color-ink)]">
                  Hâlâ sorun mu var?
                </div>
                <p className="mt-1 text-[15px] text-[var(--color-ink-3)]">
                  Aradığını bulamadıysan ekibimize yaz, aynı gün içinde döneriz.
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 text-[15px] font-semibold text-[var(--color-accent-ink)] transition-transform group-hover:translate-x-0.5">
                İletişime geç
                <ArrowRight size={16} weight="bold" />
              </span>
            </Link>
          </Reveal>
        </div>
      </section>

      <CtaBlock />
    </main>
  );
}
