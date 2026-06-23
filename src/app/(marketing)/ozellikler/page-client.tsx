"use client";

import Image from "next/image";
import {
  CalendarBlank,
  MagicWand,
  ChartBar,
  ChatCircleDots,
  Lightning,
  LinkSimple,
  UsersThree,
  CheckCircle,
  type Icon,
} from "@phosphor-icons/react";
import { Reveal } from "@/components/util/scroll-reveal";
import { SectionHead, Glow } from "@/components/marketing/kit";
import {
  PlatformLogo,
  ALL_PLATFORMS,
  PLATFORM_META,
} from "@/components/brand/platform-logos";
import { CtaBlock } from "@/components/marketing/cta";

/* ------------------------------------------------------------------
   Alternating feature blocks
------------------------------------------------------------------ */

interface Feat {
  id: string;
  eyebrow: string;
  icon: Icon;
  title: string;
  desc: string;
  points: string[];
  flip?: boolean;
  visual: React.ReactNode;
}

/* Small composed mini-UIs / image cards for each feature */

function FrameCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-[24px] border border-[var(--color-line-2)] bg-white shadow-[var(--shadow-lg)]">
      <div className="flex items-center gap-1.5 border-b border-[var(--color-line-2)] bg-[var(--color-fill-2)] px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
      </div>
      {children}
    </div>
  );
}

function CalendarVisual() {
  const filled = [2, 4, 8, 11, 15, 17, 20];
  const accent = [4, 11, 17];
  return (
    <FrameCard>
      <div className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-[14px] font-semibold text-[var(--color-ink)]">Haziran</span>
          <span className="rounded-full bg-[color-mix(in_srgb,var(--color-accent)_12%,white)] px-2.5 py-1 text-[11.5px] font-semibold text-[var(--color-accent-ink)]">
            3 boşluk
          </span>
        </div>
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 21 }).map((_, i) => (
            <div
              key={i}
              className="aspect-square rounded-[8px]"
              style={{
                background: accent.includes(i)
                  ? "var(--color-accent)"
                  : filled.includes(i)
                    ? "color-mix(in srgb, var(--color-accent) 22%, white)"
                    : "var(--color-fill)",
              }}
            />
          ))}
        </div>
        <div className="mt-5 space-y-2">
          {[
            { p: "instagram" as const, t: "Pzt 09:00 · Reels" },
            { p: "tiktok" as const, t: "Sal 18:30 · Video" },
          ].map((r) => (
            <div key={r.p} className="flex items-center gap-2.5 rounded-[12px] bg-[var(--color-fill)] p-2.5">
              <PlatformLogo platform={r.p} size={26} />
              <span className="text-[13px] font-medium text-[var(--color-ink-2)]">{r.t}</span>
            </div>
          ))}
        </div>
      </div>
    </FrameCard>
  );
}

function StudioVisual() {
  return (
    <FrameCard>
      <div className="p-5">
        <div className="mb-3 flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-[10px] bg-[var(--color-fill)]">
            <MagicWand size={16} weight="fill" className="text-[var(--color-accent)]" />
          </div>
          <div className="h-2.5 flex-1 rounded-full bg-[var(--color-fill)]" />
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          {["shot-skincare", "shot-matcha", "shot-candle"].map((s) => (
            <div key={s} className="relative overflow-hidden rounded-[14px]">
              <Image src={`/gen/${s}.png`} alt="" width={220} height={300} className="h-full w-full object-cover" />
            </div>
          ))}
        </div>
        <div className="mt-3 rounded-[12px] bg-[var(--color-fill)] p-3">
          <div className="mb-1.5 h-2 w-3/4 rounded-full bg-[var(--color-line-2)]" />
          <div className="h-2 w-1/2 rounded-full bg-[var(--color-line-2)]" />
        </div>
      </div>
    </FrameCard>
  );
}

function AnalyticsVisual() {
  const bars = [40, 62, 48, 78, 58, 92, 70];
  return (
    <FrameCard>
      <div className="p-6">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <div className="text-[12.5px] font-medium text-[var(--color-ink-4)]">Toplam erişim</div>
            <div className="h-display text-[30px] font-bold text-[var(--color-ink)]">1,82M</div>
          </div>
          <span className="rounded-full bg-[color-mix(in_srgb,var(--color-green)_14%,white)] px-2.5 py-1 text-[12px] font-semibold text-[#1a7431]">
            +24%
          </span>
        </div>
        <div className="flex h-32 items-end gap-2.5">
          {bars.map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-t-[6px]"
              style={{
                height: `${h}%`,
                background: i === 5 ? "var(--color-accent)" : "color-mix(in srgb, var(--color-accent) 28%, white)",
              }}
            />
          ))}
        </div>
      </div>
    </FrameCard>
  );
}

function InboxVisual() {
  const rows = [
    { p: "instagram" as const, name: "Yorum · @derya", mood: "Olumlu", c: "#1a7431", bg: "color-mix(in srgb, var(--color-green) 14%, white)" },
    { p: "tiktok" as const, name: "DM · @kaan", mood: "Nötr", c: "var(--color-ink-3)", bg: "var(--color-fill)" },
    { p: "x" as const, name: "Bahsetme · @melis", mood: "Acil", c: "#b42318", bg: "color-mix(in srgb, var(--color-red) 12%, white)" },
  ];
  return (
    <FrameCard>
      <div className="space-y-2.5 p-5">
        {rows.map((r) => (
          <div key={r.p + r.name} className="flex items-center gap-3 rounded-[14px] border border-[var(--color-line-2)] p-3">
            <PlatformLogo platform={r.p} size={30} />
            <div className="flex-1">
              <div className="text-[13.5px] font-semibold text-[var(--color-ink)]">{r.name}</div>
              <div className="mt-1 h-1.5 w-2/3 rounded-full bg-[var(--color-line-2)]" />
            </div>
            <span
              className="rounded-full px-2.5 py-1 text-[11.5px] font-semibold"
              style={{ color: r.c, background: r.bg }}
            >
              {r.mood}
            </span>
          </div>
        ))}
      </div>
    </FrameCard>
  );
}

function AtomizeVisual() {
  const outs = ["Reel", "Short", "Story", "Pin", "Tweet", "Carousel", "Thread", "Klip", "Kapak"];
  return (
    <FrameCard>
      <div className="p-6">
        <div className="relative mb-5 overflow-hidden rounded-[16px]">
          <Image src="/gen/content-travel.png" alt="" width={520} height={240} className="h-40 w-full object-cover" />
          <div className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[12px] font-semibold text-[var(--color-ink)] backdrop-blur">
            1 uzun video
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {outs.map((o) => (
            <div
              key={o}
              className="rounded-[10px] bg-[var(--color-fill)] py-2.5 text-center text-[12.5px] font-semibold text-[var(--color-ink-2)]"
            >
              {o}
            </div>
          ))}
        </div>
      </div>
    </FrameCard>
  );
}

function LinkBioVisual() {
  return (
    <div className="mx-auto max-w-[280px] overflow-hidden rounded-[28px] border border-[var(--color-line-2)] bg-white shadow-[var(--shadow-xl)]">
      <div className="relative h-28">
        <Image src="/gen/abstract-soft.png" alt="" fill className="object-cover" sizes="280px" />
      </div>
      <div className="px-5 pb-6 pt-0">
        <div className="-mt-8 mb-3 h-16 w-16 overflow-hidden rounded-full border-4 border-white">
          <Image src="/gen/creator-2.png" alt="" width={64} height={64} className="h-full w-full object-cover" />
        </div>
        <div className="text-[15px] font-bold text-[var(--color-ink)]">@studyo.atelier</div>
        <div className="mt-0.5 text-[12.5px] text-[var(--color-ink-3)]">El yapımı seramik &amp; mum</div>
        <div className="mt-4 space-y-2">
          {[
            { src: "shot-candle", t: "Yeni koleksiyon" },
            { src: "shot-skincare", t: "Mağaza" },
          ].map((l) => (
            <div key={l.src} className="flex items-center gap-3 rounded-[14px] border border-[var(--color-line-2)] p-2">
              <Image src={`/gen/${l.src}.png`} alt="" width={36} height={36} className="h-9 w-9 rounded-[10px] object-cover" />
              <span className="text-[13px] font-semibold text-[var(--color-ink-2)]">{l.t}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TeamVisual() {
  const steps = [
    { role: "İçerik üreticisi", state: "Taslak hazır", done: true },
    { role: "Editör onayı", state: "Onaylandı", done: true },
    { role: "Marka sahibi", state: "Son onay bekliyor", done: false },
  ];
  return (
    <FrameCard>
      <div className="p-6">
        <div className="mb-4 flex items-center gap-2 text-[13px] font-semibold text-[var(--color-ink-3)]">
          <MagicWand size={15} weight="fill" className="text-[var(--color-accent)]" />
          AI ön-denetim geçildi · 0 ihlal
        </div>
        <div className="space-y-3">
          {steps.map((s, i) => (
            <div key={s.role} className="flex items-center gap-3">
              <div
                className="grid h-8 w-8 place-items-center rounded-full text-[12px] font-bold"
                style={{
                  background: s.done ? "var(--color-green)" : "var(--color-fill)",
                  color: s.done ? "#fff" : "var(--color-ink-4)",
                }}
              >
                {s.done ? <CheckCircle size={18} weight="fill" /> : i + 1}
              </div>
              <div className="flex-1">
                <div className="text-[13.5px] font-semibold text-[var(--color-ink)]">{s.role}</div>
                <div className="text-[12.5px] text-[var(--color-ink-4)]">{s.state}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </FrameCard>
  );
}

const FEATURES: Feat[] = [
  {
    id: "takvim",
    eyebrow: "İçerik Takvimi",
    icon: CalendarBlank,
    title: "Bir takvim, dokuz platform",
    desc: "Tüm içeriğini sürükle-bırak tek takvimde gör. Her platform için ayrı saat, ayrı metin — hepsi tek yerden planlanır.",
    points: [
      "Sürükle-bırak içerik takvimi",
      "Boşluk dedektörü: takvimdeki açıkları işaretler",
      "Instagram grid önizleme",
      "En iyi saat önerisi ve kuyruk",
    ],
    visual: <CalendarVisual />,
  },
  {
    id: "studyo",
    eyebrow: "AI Stüdyo",
    icon: MagicWand,
    title: "Görseli de, metni de saniyeler içinde üret",
    desc: "Composer'ın içinde prompt yaz, markana uygun görsel ve kapak çıksın. Rakiplerin çoğunda görsel üretimi yok — Postly'de var.",
    points: [
      "Metinden görsel ve Reels kapağı üretimi",
      "Marka tonunu öğrenen metin yazımı",
      "Tek tıkla 9 formata yeniden boyutlandırma",
      "Üretilenler doğrudan medya kütüphanesine",
    ],
    flip: true,
    visual: <StudioVisual />,
  },
  {
    id: "analitik",
    eyebrow: "Analitik",
    icon: ChartBar,
    title: "Net rakamlar, gürültüsüz",
    desc: "Erişim, etkileşim ve büyüme tek ekranda. Hangi içerik tuttu, hangi hesap düşüşte — dolambaçsız gösteririz.",
    points: [
      "Platformlar arası birleşik metrikler",
      "Rakip kıyaslama ve hashtag analizi",
      "Markalı PDF rapor dışa aktarımı",
      "İçerik sağlık skoru ile ön tahmin",
    ],
    visual: <AnalyticsVisual />,
  },
  {
    id: "inbox",
    eyebrow: "Gelen Kutusu",
    icon: ChatCircleDots,
    title: "Tüm yorum ve mesajlar tek kutuda",
    desc: "Instagram yorumu, TikTok mesajı, X bahsetmesi — hepsi tek akışta. Duygu analizi ile önce önemliye yanıt ver.",
    points: [
      "Yorum + DM + bahsetme tek gelen kutusu",
      "Duygu analizi ve öncelik sıralaması",
      "AI yanıt önerileri ve kayıtlı yanıtlar",
      "Yanıttan doğrudan içerik oluştur",
    ],
    flip: true,
    visual: <InboxVisual />,
  },
  {
    id: "atomizasyon",
    eyebrow: "Atomizasyon",
    icon: Lightning,
    title: "Bir video, dokuz hazır çıktı",
    desc: "Tek bir uzun videoyu yükle; Postly onu Reels, Shorts, Story, pin ve thread'lere böler. Tek üretim, dokuz format.",
    points: [
      "Uzun videodan otomatik kısa klipler",
      "Her platforma uygun en/boy oranı",
      "Otomatik altyazı ve kapak",
      "Çıktıları doğrudan takvime gönder",
    ],
    visual: <AtomizeVisual />,
  },
  {
    id: "link-in-bio",
    eyebrow: "Link-in-Bio",
    icon: LinkSimple,
    title: "Tek bağlantı, tıklanır bir vitrin",
    desc: "Profilindeki tek linki canlı bir mağazaya dönüştür. Son içeriklerin, ürünlerin ve bağlantıların tek sayfada.",
    points: [
      "Sürükle-bırak link sayfası düzeni",
      "Shoppable ürün kartları",
      "Son gönderiler otomatik akışta",
      "Tık ve dönüşüm istatistikleri",
    ],
    flip: true,
    visual: <LinkBioVisual />,
  },
  {
    id: "ekip",
    eyebrow: "Ekip & Onay",
    icon: UsersThree,
    title: "Ekip akışın kontrol altında",
    desc: "Roller, izinler ve iki katmanlı onay akışı. Hiçbir içerik onaysız çıkmaz; AI ön-denetim riskleri yayından önce yakalar.",
    points: [
      "Rol bazlı izinler ve çalışma alanları",
      "İki katmanlı onay akışı",
      "AI ön-denetim: ihlalleri önceden yakalar",
      "Yorum ve revizyon geçmişi",
    ],
    visual: <TeamVisual />,
  },
];

/* ------------------------------------------------------------------
   Platform support strip
------------------------------------------------------------------ */

const PLATFORM_CAPS: Partial<Record<string, string[]>> = {
  instagram: ["Reels", "Stories", "Carousel"],
  tiktok: ["Video", "Foto", "Story"],
  youtube: ["Shorts", "Video"],
  x: ["Thread", "Foto", "Video"],
  linkedin: ["Gönderi", "Carousel"],
  facebook: ["Reels", "Story", "Gönderi"],
  pinterest: ["Pin", "Idea Pin"],
  threads: ["Gönderi", "Foto"],
  bluesky: ["Gönderi", "Foto"],
};

export default function OzelliklerPage() {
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
            <div className="text-[14px] font-semibold text-[var(--color-accent-ink)]">Özellikler</div>
            <h1 className="h-display mt-3 text-[40px] text-[var(--color-ink)] sm:text-[60px]">
              Tek araç, tüm iş akışın
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-[18px] leading-[1.6] text-[var(--color-ink-3)] sm:text-[20px]">
              Planlamadan üretime, ölçümden etkileşime — sosyal medya işinin tamamı
              Postly içinde, araç değiştirmeden.
            </p>
          </Reveal>

          <Reveal delay={120} className="mt-12">
            <div className="relative mx-auto max-w-5xl">
              <Glow className="left-1/2 top-[10%] h-[420px] w-[520px] -translate-x-1/2" opacity={0.16} />
              <div className="relative overflow-hidden rounded-[24px] border border-[var(--color-line-2)] bg-white shadow-[var(--shadow-xl)]">
                <div className="flex items-center gap-1.5 border-b border-[var(--color-line-2)] bg-[var(--color-fill-2)] px-4 py-3">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                  <span className="ml-3 h-5 flex-1 rounded-[7px] bg-white/70" />
                </div>
                <Image
                  src="/gen/shot-desk2.png"
                  alt="Postly paneli"
                  width={1280}
                  height={720}
                  className="h-auto w-full object-cover"
                  priority
                />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---- Feature blocks ---- */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4">
          <div className="space-y-28 sm:space-y-32">
            {FEATURES.map((f) => (
              <div
                key={f.id}
                id={f.id}
                className="scroll-mt-24 grid items-center gap-10 lg:grid-cols-2 lg:gap-16"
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
                        <CheckCircle size={20} weight="fill" className="mt-0.5 shrink-0 text-[var(--color-green)]" />
                        <span className="text-[15.5px] text-[var(--color-ink-2)]">{p}</span>
                      </li>
                    ))}
                  </ul>
                </Reveal>

                <Reveal delay={120} className={f.flip ? "lg:order-1" : ""}>
                  {f.visual}
                </Reveal>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---- Platform support strip ---- */}
      <section className="bg-[var(--color-fill-2)] py-24 sm:py-28">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal>
            <SectionHead
              eyebrow="9 platform"
              title="Bağlan, gerisini Postly halletsin"
              desc="Her platformun kendi formatına otomatik uyum. Reels, Shorts, Stories, carousel ve daha fazlası tek üretimden."
            />
          </Reveal>
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ALL_PLATFORMS.map((p, i) => (
              <Reveal key={p} delay={(i % 3) * 80}>
                <div className="flex h-full items-center gap-4 rounded-[20px] border border-[var(--color-line-2)] bg-white p-5">
                  <PlatformLogo platform={p} size={46} />
                  <div>
                    <div className="text-[15.5px] font-bold text-[var(--color-ink)]">{PLATFORM_META[p].name}</div>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {(PLATFORM_CAPS[p] ?? []).map((c) => (
                        <span
                          key={c}
                          className="rounded-full bg-[var(--color-fill)] px-2 py-0.5 text-[11.5px] font-medium text-[var(--color-ink-3)]"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBlock title="Tüm özellikleri ücretsiz dene" />
    </main>
  );
}
