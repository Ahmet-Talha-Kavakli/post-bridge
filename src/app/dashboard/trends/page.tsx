"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  TrendUp,
  Sparkle,
  ArrowRight,
  Waveform,
  BookmarkSimple,
  MagicWand,
  Play,
  Info,
} from "@phosphor-icons/react";
import { PlatformLogo } from "@/components/brand/platform-logos";
import { PageHeader, PageBody } from "@/components/ds/page";
import { Card, CardHeader } from "@/components/ds/card";
import { Badge } from "@/components/ds/badge";
import { DsButton } from "@/components/ds/button";
import { Segmented } from "@/components/ds/segmented";
import { TRENDS, type Trend } from "@/lib/mock";

const KIND_LABEL: Record<Trend["kind"], string> = {
  format: "Format",
  ses: "Ses",
  hashtag: "Hashtag",
  konu: "Konu",
};

const FILTERS = [
  { value: "all", label: "Tümü" },
  { value: "format", label: "Format" },
  { value: "ses", label: "Ses" },
  { value: "hashtag", label: "Hashtag" },
  { value: "konu", label: "Konu" },
];

export default function TrendsPage() {
  const router = useRouter();
  const [filter, setFilter] = React.useState("all");

  const trends = [...TRENDS]
    .filter((t) => filter === "all" || t.kind === filter)
    .sort((a, b) => b.growth - a.growth);

  const voices = [...TRENDS]
    .filter((t) => t.kind === "ses")
    .sort((a, b) => b.growth - a.growth);

  // Trend başlığını konu olarak Stüdyo'ya taşı ve içerik üretimine yönlendir.
  function produce(title: string) {
    try {
      sessionStorage.setItem("postly:ideaTopic", title);
    } catch {
      /* yok say */
    }
    router.push("/dashboard/studio/hook");
  }

  return (
    <>
      <PageHeader
        title="Trend Radarı"
        description="Nişinde yükselen formatlar ve sesler"
        breadcrumb={[{ label: "Dashboard", href: "/dashboard" }, { label: "Trend Radarı" }]}
        actions={
          <>
            <Badge tone="neutral" dot>Örnek veri</Badge>
            <Segmented options={FILTERS} value={filter} onChange={setFilter} size="sm" />
          </>
        }
      />

      <PageBody className="space-y-4">
        {/* dürüstlük şeridi — veri örnek */}
        <Card padded={false} className="flex items-center gap-2.5 bg-[var(--ds-bg-subtle)] px-4 py-3">
          <Info size={17} className="shrink-0 text-[var(--ds-text-4)]" />
          <p className="text-[var(--ds-text-base)] leading-snug text-[var(--ds-text-3)]">
            Aşağıdaki trendler <span className="font-semibold text-[var(--ds-text-2)]">örnek verilerdir</span>.
            Gerçek trend kaynakları bağlandığında bu radar canlı güncellenecek.
          </p>
          <span className="ml-auto shrink-0"><Badge tone="neutral">Örnek veri</Badge></span>
        </Card>

        {/* AI suggestion strip */}
        <Card padded={false} className="flex items-center gap-4 border-0 bg-[var(--color-ink)] p-4">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-[var(--ds-radius)] bg-white/10">
            <Sparkle size={22} weight="fill" className="text-[#5aa9f5]" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[var(--ds-text-md)] font-semibold text-white">
              Örnek: &lsquo;Sessiz vlog&rsquo; formatı bu hafta yükselişte.
            </div>
            <div className="mt-0.5 text-[var(--ds-text-base)] text-white/55">
              Denemek ister misin? Konuyu Stüdyo&apos;ya taşıyıp bir taslak çıkaralım.
            </div>
          </div>
          <DsButton
            variant="secondary"
            size="sm"
            className="shrink-0 border-white/15 bg-white/10 text-white hover:bg-white/15"
            onClick={() => produce("Sessiz vlog formatı")}
          >
            <MagicWand size={16} /> İçerik üret
          </DsButton>
        </Card>

        {/* trend grid */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {trends.map((t) => (
            <Card key={t.id} className="flex flex-col">
              <div className="flex items-center justify-between">
                <PlatformLogo platform={t.platform} size={32} />
                <Badge tone="neutral">{KIND_LABEL[t.kind]}</Badge>
              </div>

              <h3 className="mt-3 text-[var(--ds-text-title)] font-semibold tracking-[-0.01em] text-[var(--ds-text)]">
                {t.title}
              </h3>

              <div className="mt-2 flex items-baseline gap-2">
                <span className="inline-flex items-center gap-1 text-[var(--ds-text-stat)] font-semibold tracking-[-0.02em] tnum text-[#1a7431]">
                  <TrendUp size={22} weight="bold" />+{t.growth}%
                </span>
                <span className="text-[var(--ds-text-base)] tnum text-[var(--ds-text-4)]">{t.volume}</span>
              </div>

              <p className="mt-2 flex-1 text-[var(--ds-text-base)] leading-snug text-[var(--ds-text-3)]">
                {t.note}
              </p>

              <div className="mt-4 flex items-center gap-2">
                <DsButton
                  variant="secondary"
                  size="sm"
                  className="flex-1"
                  onClick={() => produce(t.title)}
                >
                  <MagicWand size={15} /> İçerik üret
                </DsButton>
                <DsButton variant="ghost" size="sm" disabled title="Yakında">
                  <BookmarkSimple size={15} /> Kaydet
                </DsButton>
              </div>
            </Card>
          ))}
        </div>

        {/* rising voices */}
        <Card>
          <CardHeader
            title="Yükselen sesler"
            action={
              <span className="flex items-center gap-1.5 text-[var(--ds-text-base)] font-medium text-[var(--ds-text-4)]">
                <Waveform size={16} /> Son 7 gün
              </span>
            }
            className="mb-2"
          />
          <div className="divide-y divide-[var(--ds-border-faint)]">
            {voices.map((v) => (
              <button
                key={v.id}
                onClick={() => produce(v.title)}
                className="ds-row flex w-full items-center gap-3.5 py-3 text-left"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--ds-bg-subtle)] text-[var(--ds-text-2)]">
                  <Play size={15} weight="fill" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)]">
                    {v.title}
                  </div>
                  <div className="text-[var(--ds-text-sm)] tnum text-[var(--ds-text-4)]">{v.volume}</div>
                </div>
                <PlatformLogo platform={v.platform} size={20} />
                <span className="inline-flex items-center gap-0.5 text-[var(--ds-text-md)] font-semibold tnum text-[#1a7431]">
                  <TrendUp size={14} weight="bold" />+{v.growth}%
                </span>
                <ArrowRight size={16} className="text-[var(--ds-text-4)]" />
              </button>
            ))}
          </div>
        </Card>
      </PageBody>
    </>
  );
}
