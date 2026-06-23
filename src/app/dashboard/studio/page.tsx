"use client";

import Link from "next/link";
import {
  FishSimple,
  PenNib,
  SquaresFour,
  ImageSquare,
  Hash,
  Lightbulb,
  FilmSlate,
  ListNumbers,
  ArrowsClockwise,
  Sparkle,
  ArrowRight,
  WaveSine,
} from "@phosphor-icons/react";
import { PageHeader, PageBody } from "@/components/ds/page";
import { Card } from "@/components/ds/card";
import { Badge } from "@/components/ds/badge";
import { DsButton } from "@/components/ds/button";

const TOOLS = [
  { href: "/dashboard/studio/hook", icon: FishSimple, title: "Hook Üretici", desc: "Scroll'u durduran 6 açılış cümlesi varyasyonu", tag: "En popüler", color: "#ff9500" },
  { href: "/dashboard/studio/writer", icon: PenNib, title: "Post Yazarı", desc: "Konudan platforma optimize gönderi, ton varyantları", color: "#0071e3" },
  { href: "/dashboard/studio/thread", icon: ListNumbers, title: "Thread & Seri", desc: "Tek fikirden çok-gönderili thread/seri", color: "#0a84ff" },
  { href: "/dashboard/studio/carousel", icon: SquaresFour, title: "Carousel Üretici", desc: "Tek fikirden çok-slaytlı tasarım", color: "#af52de" },
  { href: "/dashboard/studio/image", icon: ImageSquare, title: "Görsel & Thumbnail", desc: "Marka kitine uygun görsel ve kapak üret", tag: "Yeni", color: "#34c759" },
  { href: "/dashboard/studio/video", icon: FilmSlate, title: "Video & Reel Planlayıcı", desc: "Senaryodan sahne sahne storyboard planı", color: "#ff2d55" },
  { href: "/dashboard/studio/hashtags", icon: Hash, title: "Hashtag Üretici", desc: "Platform-başına trend + ilgili etiketler", color: "#30b0c7" },
  { href: "/dashboard/studio/ideas", icon: Lightbulb, title: "Fikir Üretici", desc: "Nişine özel içerik fikirleri ve takvimi", color: "#ffcc00" },
  { href: "/dashboard/repurpose", icon: ArrowsClockwise, title: "Atomizasyon", desc: "Tek içerikten 9 platforma çıktı", color: "#ff3b30" },
  { href: "/dashboard/brand-voice", icon: WaveSine, title: "Marka Sesi", desc: "Geçmiş gönderilerden öğrenen ton motoru", color: "#5856d6" },
];

export default function StudioHubPage() {
  return (
    <>
      <PageHeader
        title="AI Stüdyo"
        description="Tek yerden tüm AI içerik araçların"
        breadcrumb={[{ label: "Dashboard", href: "/dashboard" }, { label: "AI Stüdyo" }]}
        actions={
          <Link href="/dashboard/studio/writer">
            <DsButton size="sm">
              <PenNib size={15} weight="fill" /> Yazmaya başla
            </DsButton>
          </Link>
        }
      />
      <PageBody className="space-y-4">
        {/* hero prompt strip */}
        <Card padded={false} className="relative overflow-hidden border-0 bg-[var(--color-ink)] p-6">
          <div className="pointer-events-none absolute right-[-5%] top-[-30%] h-[240px] w-[240px] rounded-full bg-[radial-gradient(circle,rgba(0,113,227,0.35),transparent_60%)] blur-3xl" />
          <div className="relative flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-[var(--ds-radius)] bg-white/10">
              <Sparkle size={22} weight="fill" className="text-[#5aa9f5]" />
            </div>
            <div className="flex-1">
              <h2 className="text-[var(--ds-text-h)] font-semibold tracking-[-0.01em] text-white">Ne üretmek istersin?</h2>
              <p className="mt-1 text-[var(--ds-text-md)] text-white/55">
                Marka sesine uygun gönderi, görsel, hook ve fikirleri saniyeler içinde üret.
              </p>
            </div>
            <Link href="/dashboard/studio/writer" className="shrink-0">
              <DsButton variant="secondary">
                <PenNib size={16} weight="fill" /> Yazmaya başla
              </DsButton>
            </Link>
          </div>
        </Card>

        {/* tools grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className="group relative block transition-transform hover:-translate-y-0.5"
            >
              <Card className="flex h-full flex-col">
                {t.tag && (
                  <span className="absolute right-4 top-4">
                    <Badge tone="neutral">{t.tag}</Badge>
                  </span>
                )}
                <div
                  className="grid h-11 w-11 place-items-center rounded-[var(--ds-radius)]"
                  style={{ background: `color-mix(in srgb, ${t.color} 14%, white)` }}
                >
                  <t.icon size={22} weight="fill" style={{ color: t.color }} />
                </div>
                <h3 className="mt-4 text-[var(--ds-text-title)] font-semibold text-[var(--ds-text)]">{t.title}</h3>
                <p className="mt-1.5 flex-1 text-[var(--ds-text-base)] leading-[1.5] text-[var(--ds-text-3)]">{t.desc}</p>
                <div className="mt-4 inline-flex items-center gap-1 text-[var(--ds-text-base)] font-semibold text-[var(--color-accent-ink)]">
                  Aç
                  <ArrowRight size={14} weight="bold" className="transition-transform group-hover:translate-x-0.5" />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </PageBody>
    </>
  );
}
