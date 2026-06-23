"use client";

import Link from "next/link";
import {
  Megaphone,
  Terminal,
  ArrowRight,
  Sparkle,
  Robot,
  Lightning,
} from "@phosphor-icons/react";
import { Reveal } from "@/components/util/scroll-reveal";
import { SectionHead, Bento, Glow } from "@/components/marketing/kit";
import { CtaBlock } from "@/components/marketing/cta";
import {
  IntegrationLogo,
  type IntegrationKey,
} from "@/components/brand/integration-logos";

/* ------------------------------------------------------------------
   Integration data
------------------------------------------------------------------ */

interface Integration {
  name: string;
  desc: string;
  brand: IntegrationKey;
}

interface Category {
  id: string;
  label: string;
  items: Integration[];
}

const CATEGORIES: Category[] = [
  {
    id: "otomasyon",
    label: "Otomasyon",
    items: [
      { name: "Zapier", desc: "6.000+ uygulamayı Postly'ye bağla", brand: "zapier" },
      { name: "Make", desc: "Görsel senaryolarla iş akışı kur", brand: "make" },
      { name: "Slack", desc: "Onay ve uyarıları kanala düşür", brand: "slack" },
    ],
  },
  {
    id: "tasarim",
    label: "Tasarım",
    items: [
      { name: "Canva", desc: "Tasarımları doğrudan içe aktar", brand: "canva" },
      { name: "Figma", desc: "Frame'leri görsel olarak çek", brand: "figma" },
      { name: "Unsplash", desc: "Telifsiz görsel kütüphanesi", brand: "unsplash" },
    ],
  },
  {
    id: "depolama",
    label: "Depolama",
    items: [
      { name: "Google Drive", desc: "Medyanı tek tıkla içe aktar", brand: "googledrive" },
      { name: "Dropbox", desc: "Klasörleri medya kütüphanesine bağla", brand: "dropbox" },
      { name: "Notion", desc: "İçerik takvimini senkronla", brand: "notion" },
      { name: "Airtable", desc: "Tablodan toplu içerik üret", brand: "airtable" },
    ],
  },
  {
    id: "ai",
    label: "AI",
    items: [
      { name: "OpenAI", desc: "Metin ve fikir üretimi", brand: "openai" },
      { name: "Claude (MCP)", desc: "Doğrudan Postly'ye bağlanan ajan", brand: "anthropic" },
      { name: "Gemini", desc: "Görsel ve içerik üretimi", brand: "gemini" },
    ],
  },
  {
    id: "yayin",
    label: "Yayın",
    items: [
      { name: "WordPress", desc: "Blog yazılarını otomatik paylaş", brand: "wordpress" },
      { name: "Shopify", desc: "Ürünleri shoppable içeriğe bağla", brand: "shopify" },
      { name: "Bitly", desc: "Kısa link ve tık takibi", brand: "bitly" },
    ],
  },
  {
    id: "topluluk",
    label: "Topluluk & Diğer",
    items: [
      { name: "Discord", desc: "Topluluk bildirimleri gönder", brand: "discord" },
      { name: "Giphy", desc: "GIF kütüphanesine eriş", brand: "giphy" },
    ],
  },
];

function IntegrationCard({ item }: { item: Integration }) {
  return (
    <div className="group flex h-full items-start gap-4 rounded-[20px] border border-[var(--color-line-2)] bg-white p-5 transition-shadow duration-300 hover:shadow-[var(--shadow-md)]">
      <IntegrationLogo brand={item.brand} size={48} className="shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="text-[15.5px] font-bold text-[var(--color-ink)]">{item.name}</div>
        <p className="mt-1 text-[13.5px] leading-[1.5] text-[var(--color-ink-3)]">{item.desc}</p>
        <span className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--color-accent-ink)]">
          Bağlan
          <ArrowRight size={14} weight="bold" className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </div>
  );
}

export default function EntegrasyonlarPage() {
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
            <div className="text-[14px] font-semibold text-[var(--color-accent-ink)]">Entegrasyonlar</div>
            <h1 className="h-display mt-3 text-[40px] text-[var(--color-ink)] sm:text-[60px]">
              Araçların Postly ile konuşsun
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-[18px] leading-[1.6] text-[var(--color-ink-3)] sm:text-[20px]">
              Kullandığın araçları bağla, içeriği oraya buraya kopyalamayı bırak.
              Otomasyon, tasarım, depolama ve AI tek akışta.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ---- Integration grid by category ---- */}
      <section className="pb-8">
        <div className="mx-auto max-w-6xl px-4">
          <div className="space-y-16">
            {CATEGORIES.map((cat) => (
              <div key={cat.id}>
                <Reveal>
                  <div className="mb-6 flex items-center gap-3">
                    <h2 className="text-[20px] font-bold text-[var(--color-ink)]">{cat.label}</h2>
                    <span className="h-px flex-1 bg-[var(--color-line-2)]" />
                    <span className="text-[13px] font-medium text-[var(--color-ink-4)]">
                      {cat.items.length} entegrasyon
                    </span>
                  </div>
                </Reveal>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {cat.items.map((item, i) => (
                    <Reveal key={item.name} delay={(i % 3) * 80}>
                      <IntegrationCard item={item} />
                    </Reveal>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---- AI-Native (MCP) section ---- */}
      <section className="py-24 sm:py-28">
        <div className="mx-auto max-w-6xl px-4">
          <Reveal>
            <Bento dark className="relative overflow-hidden p-8 sm:p-12">
              <Glow className="right-[-5%] top-[-20%] h-[360px] w-[360px]" opacity={0.32} />
              <div className="relative grid items-center gap-10 lg:grid-cols-2">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[13px] font-semibold text-white/80">
                    <Robot size={15} weight="fill" className="text-[var(--color-accent)]" />
                    AI-Native
                  </div>
                  <h2 className="h-display mt-5 text-[30px] text-white sm:text-[40px]">
                    Claude, ChatGPT ve Cursor doğrudan Postly'ye bağlanır
                  </h2>
                  <p className="mt-4 max-w-md text-[16px] leading-[1.6] text-white/55">
                    MCP sunucumuzu tek komutla ekle; ajanın artık içerik planlasın,
                    taslak yazsın ve yayına alsın. Panel açmadan, sohbetten.
                  </p>
                  <ul className="mt-6 space-y-2.5">
                    {["Tek komutla kurulum", "Araç çağrılarıyla güvenli erişim", "Cursor ve Claude Desktop ile uyumlu"].map((t) => (
                      <li key={t} className="flex items-center gap-2.5 text-[14.5px] text-white/75">
                        <Sparkle size={15} weight="fill" className="text-[var(--color-accent)]" />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-[18px] border border-white/10 bg-black/40 p-5 font-mono text-[13.5px] leading-[1.7]">
                  <div className="mb-3 flex items-center gap-2 text-white/40">
                    <Terminal size={15} weight="bold" />
                    <span className="text-[12px]">terminal</span>
                  </div>
                  <div className="text-white/50">
                    <span className="text-[var(--color-green)]">$</span> npx postly mcp add
                  </div>
                  <div className="mt-2 text-white/40">✓ MCP sunucusu bağlandı</div>
                  <div className="text-white/40">✓ Claude Desktop yapılandırıldı</div>
                  <div className="mt-2 text-white/70">
                    <span className="text-[var(--color-accent)]">→</span> &ldquo;Bu haftaya 5 Reels planla&rdquo;
                  </div>
                </div>
              </div>
            </Bento>
          </Reveal>
        </div>
      </section>

      {/* ---- API section ---- */}
      <section className="pb-24 sm:pb-28">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <Reveal>
              <SectionHead
                align="left"
                eyebrow="Geliştirici dostu API"
                title="Kendi akışını sen kur"
                desc="Net, REST tabanlı bir API. Gönderileri programatik oluştur, zamanla ve analitiği çek. Webhook'larla olayları anında yakala."
              />
              <ul className="mt-6 space-y-3">
                {["REST + JSON, öngörülebilir uç noktalar", "Anahtar bazlı kimlik doğrulama", "Yayın olayları için webhook"].map((t) => (
                  <li key={t} className="flex items-center gap-2.5 text-[15px] text-[var(--color-ink-2)]">
                    <Lightning size={16} weight="fill" className="text-[var(--color-accent)]" />
                    {t}
                  </li>
                ))}
              </ul>
              <Link href="/dashboard" className="mt-6 inline-flex items-center gap-1.5 text-[15px] font-semibold text-[var(--color-accent-ink)]">
                Dokümantasyona git
                <ArrowRight size={15} weight="bold" />
              </Link>
            </Reveal>

            <Reveal delay={120}>
              <div className="overflow-hidden rounded-[20px] border border-[var(--color-line-2)] bg-[var(--color-ink)] shadow-[var(--shadow-lg)]">
                <div className="flex items-center gap-2 border-b border-white/10 px-5 py-3 text-[12px] text-white/40">
                  <Terminal size={14} weight="bold" />
                  api.postly.app
                </div>
                <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-[1.75] text-white/70">
{`GET /v1/posts?status=scheduled

200 OK
{
  "data": [
    {
      "id": "pst_8f2a",
      "platforms": ["instagram", "tiktok"],
      "scheduled_at": "2026-06-21T09:00:00Z",
      "status": "scheduled"
    }
  ],
  "has_more": false
}`}
                </pre>
              </div>
            </Reveal>
          </div>

          <Reveal delay={80}>
            <div className="mt-10 flex items-center justify-center gap-2 text-[13.5px] text-[var(--color-ink-4)]">
              <Megaphone size={15} weight="fill" className="text-[var(--color-accent)]" />
              Aradığın entegrasyon yok mu? İste, sıraya alalım.
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBlock />
    </main>
  );
}
