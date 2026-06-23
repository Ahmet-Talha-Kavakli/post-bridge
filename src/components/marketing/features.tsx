"use client";

import {
  CalendarBlank,
  MagicWand,
  ChartBar,
  ChatCircleDots,
  CheckCircle,
} from "@phosphor-icons/react";
import { Reveal } from "@/components/util/scroll-reveal";
import {
  CalendarMockup,
  AiStudioMockup,
  AnalyticsMockup,
  InboxMockup,
} from "./mockups";

interface Feat {
  id: string;
  eyebrow: string;
  title: string;
  desc: string;
  points: string[];
  icon: React.ElementType;
  mockup: React.ReactNode;
  flip?: boolean;
}

const FEATURES: Feat[] = [
  {
    id: "akis",
    eyebrow: "Planlama",
    title: "Bir takvim, dokuz platform",
    desc: "Tüm içeriğini sürükle-bırak tek takvimde gör. Her platform için ayrı saat, ayrı metin, ayrı görsel — hepsi tek yerden.",
    points: [
      "Sürükle-bırak içerik takvimi",
      "Platform başına özelleştirilmiş paylaşım",
      "Boşluk dedektörü: takvimdeki açıkları AI önerir",
      "Kuyruk ve en iyi saat önerisi",
    ],
    icon: CalendarBlank,
    mockup: <CalendarMockup />,
  },
  {
    id: "studyo",
    eyebrow: "AI Stüdyo",
    title: "Görseli de, metni de AI üretsin",
    desc: "Composer'ın içinde prompt yaz, markana uygun görsel ve kapak üret. Rakiplerin çoğunda görsel üretimi yok — Postly'de var.",
    points: [
      "Metinden görsel ve Reels kapağı üretimi",
      "Marka tonunu öğrenen AI metin yazımı",
      "Tek tıkla 9 formata yeniden boyutlandırma",
      "Üretilenler doğrudan medya kütüphanesine",
    ],
    icon: MagicWand,
    mockup: <AiStudioMockup />,
    flip: true,
  },
  {
    id: "analitik",
    eyebrow: "Analitik",
    title: "Net rakamlar, gürültüsüz",
    desc: "Erişim, etkileşim ve büyüme tek ekranda. Hangi içerik tuttu, hangi hesap düşüşte — dolambaçsız gösteririz.",
    points: [
      "Platformlar arası birleşik metrikler",
      "Rakip kıyaslama ve hashtag analizi",
      "Markalı PDF rapor dışa aktarımı",
      "İçerik sağlık skoru ile ön tahmin",
    ],
    icon: ChartBar,
    mockup: <AnalyticsMockup />,
  },
  {
    id: "inbox",
    eyebrow: "Etkileşim",
    title: "Tüm yorum ve mesajlar tek kutuda",
    desc: "Instagram yorumu, TikTok mesajı, X bahsetmesi — hepsi tek akışta. Duygu analizi ile önce önemliye yanıt ver.",
    points: [
      "Yorum + DM + bahsetme tek gelen kutusu",
      "Duygu analizi ve öncelik sıralaması",
      "AI yanıt önerileri ve kayıtlı yanıtlar",
      "Yanıttan doğrudan içerik oluştur",
    ],
    icon: ChatCircleDots,
    mockup: <InboxMockup />,
    flip: true,
  },
];

export function Features() {
  return (
    <section id="ozellikler" className="py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4">
        <Reveal className="mx-auto max-w-2xl text-center">
          <div className="text-[14px] font-semibold text-[var(--color-accent-ink)]">
            Her şey tek panelde
          </div>
          <h2 className="h-display mt-3 text-[34px] text-[var(--color-ink)] sm:text-[46px]">
            Dağınık sekmelerle vedalaş
          </h2>
          <p className="mt-4 text-[18px] leading-[1.6] text-[var(--color-ink-3)]">
            Postly; planlama, üretim, ölçüm ve etkileşimi tek bir akıcı deneyimde
            birleştirir. Araç değiştirmeden işini bitir.
          </p>
        </Reveal>

        <div className="mt-20 space-y-28">
          {FEATURES.map((f, i) => (
            <div
              key={f.id}
              id={f.id}
              className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16"
            >
              <Reveal className={f.flip ? "lg:order-2" : ""}>
                <div className="inline-flex items-center gap-2 rounded-full bg-[var(--color-fill)] px-3 py-1.5 text-[13px] font-semibold text-[var(--color-ink-2)]">
                  <f.icon size={15} weight="fill" className="text-[var(--color-accent)]" />
                  {f.eyebrow}
                </div>
                <h3 className="h-tight mt-5 text-[30px] font-bold text-[var(--color-ink)] sm:text-[38px]">
                  {f.title}
                </h3>
                <p className="mt-4 text-[17px] leading-[1.6] text-[var(--color-ink-3)]">
                  {f.desc}
                </p>
                <ul className="mt-6 space-y-3">
                  {f.points.map((p) => (
                    <li key={p} className="flex items-start gap-3">
                      <CheckCircle
                        size={20}
                        weight="fill"
                        className="mt-0.5 shrink-0 text-[var(--color-green)]"
                      />
                      <span className="text-[15.5px] text-[var(--color-ink-2)]">{p}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>

              <Reveal delay={120} className={f.flip ? "lg:order-1" : ""}>
                {f.mockup}
              </Reveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
