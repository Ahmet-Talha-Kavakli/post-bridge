"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Eye,
  Heart,
  UserPlus,
  ChartLineUp,
  TrendUp,
  TrendDown,
  FilePdf,
  PlayCircle,
  ChatCircle,
  FileText,
} from "@phosphor-icons/react";
import { AreaChartMini } from "@/components/dashboard/area-chart";
import { PlatformLogo, PLATFORM_META, type PlatformKey } from "@/components/brand/platform-logos";
import { formatCompact, trNumber } from "@/lib/utils";
import type { PostView } from "@/lib/queries";
import { bestTimesForPlatforms, WEEKDAY_LABELS } from "@/lib/best-time";
import { PageHeader, PageBody, PageTab } from "@/components/ds/page";
import { Card, CardHeader } from "@/components/ds/card";
import { StatRow, StatTile } from "@/components/ds/stat";
import { Segmented } from "@/components/ds/segmented";
import { Badge } from "@/components/ds/badge";
import { DsButton } from "@/components/ds/button";
import { EmptyState } from "@/components/ds/empty";
import { DataTable, type Column } from "@/components/ds/table";

const pk = (s: string) => s as PlatformKey;

const RANGE_OPTS = [
  { value: "7", label: "7 gün" },
  { value: "28", label: "28 gün" },
  { value: "90", label: "3 ay" },
];

const TODAY = new Date("2026-06-19");

// Örnek kıyas verisi — açıkça "örnek" olarak etiketlendi (gerçek API değil)
const COMPETITORS = [
  { name: "atolye.no9", platform: "instagram" as const, followers: 61200, growth: 5.2 },
  { name: "minimal.co", platform: "instagram" as const, followers: 44800, growth: -1.4 },
  { name: "studio.kahve", platform: "tiktok" as const, followers: 88300, growth: 9.7 },
];

interface Stats {
  followers: number;
  totalReach: number;
  totalLikes: number;
  totalComments: number;
  engagementRate: number;
  publishedCount: number;
}

const TABS = [
  { value: "overview", label: "Genel" },
  { value: "platforms", label: "Platform kırılımı" },
  { value: "timing", label: "En iyi saat" },
  { value: "growth", label: "Takipçi büyümesi" },
] as const;
type TabKey = (typeof TABS)[number]["value"];

interface PlatformRow {
  platform: string;
  posts: number;
  reach: number;
  avgEngagement: number;
}

export function AnalyticsView({ stats, posts }: { stats: Stats; posts: PostView[] }) {
  const [range, setRange] = React.useState("28");
  const [tab, setTab] = React.useState<TabKey>("overview");
  const days = Number(range);

  // Yayınlanan gönderiler — seçili dönem içinde olanlar.
  const published = React.useMemo(
    () => posts.filter((p) => p.status === "published" && p.publishedAt),
    [posts],
  );

  const inRange = React.useMemo(() => {
    const cutoff = new Date(TODAY);
    cutoff.setDate(cutoff.getDate() - days);
    return published.filter((p) => {
      const d = new Date(p.publishedAt!);
      return d >= cutoff && d <= TODAY;
    });
  }, [published, days]);

  // Dönem içi toplamlar — stat kartları gerçek veriden.
  const rangeReach = inRange.reduce((s, p) => s + p.reach, 0);
  const rangeLikes = inRange.reduce((s, p) => s + p.likes, 0);
  const rangeComments = inRange.reduce((s, p) => s + p.comments, 0);
  const rangeEngagement = rangeReach > 0 ? ((rangeLikes + rangeComments) / rangeReach) * 100 : 0;
  const avgEngagementPerPost =
    inRange.length > 0 ? Math.round((rangeLikes + rangeComments) / inRange.length) : 0;
  const postCount = inRange.length;

  // Zaman serisi — dönem içindeki gönderilerin erişimini güne göre topla.
  const series = React.useMemo(() => buildSeries(inRange, days), [inRange, days]);

  // Platforma göre erişim — yayınlanan gönderilerin reach'ini platforma göre topla.
  const reachByPlatform = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const p of inRange) {
      // Her gönderinin reach'i platformlarına bölünür (kaba dağıtım).
      const per = p.platforms.length ? p.reach / p.platforms.length : 0;
      for (const pf of p.platforms) {
        map.set(pf, (map.get(pf) ?? 0) + per);
      }
    }
    return Array.from(map.entries())
      .map(([platform, reach]) => ({ platform, reach: Math.round(reach) }))
      .sort((a, b) => b.reach - a.reach);
  }, [inRange]);
  const maxReach = Math.max(1, ...reachByPlatform.map((r) => r.reach));

  // En iyi içerik — gerçek erişim + beğeniye göre sırala.
  const topContent = React.useMemo(
    () =>
      [...inRange].sort((a, b) => b.reach - a.reach || b.likes - a.likes).slice(0, 6),
    [inRange],
  );

  // Platform kırılımı — yayınlanan gönderilerin metriklerini hedef platforma göre grupla.
  // Bir gönderi birden çok platformu hedefliyorsa, her platform o gönderiyi sayar ve
  // erişimi platform sayısına bölünür (kaba ama tutarlı dağıtım).
  const platformRows = React.useMemo<PlatformRow[]>(() => {
    const map = new Map<string, { posts: number; reach: number; eng: number }>();
    for (const p of inRange) {
      const n = p.platforms.length || 1;
      const perReach = p.reach / n;
      const perEng = (p.likes + p.comments) / n;
      for (const pf of p.platforms.length ? p.platforms : ["instagram"]) {
        const e = map.get(pf) ?? { posts: 0, reach: 0, eng: 0 };
        e.posts += 1;
        e.reach += perReach;
        e.eng += perEng;
        map.set(pf, e);
      }
    }
    return Array.from(map.entries())
      .map(([platform, v]) => ({
        platform,
        posts: v.posts,
        reach: Math.round(v.reach),
        avgEngagement: v.posts > 0 ? Math.round(v.eng / v.posts) : 0,
      }))
      .sort((a, b) => b.reach - a.reach);
  }, [inRange]);

  // En iyi saat ısı haritası — yayınlanan gönderilerin gerçek platformlarından öneri.
  const activePlatforms = React.useMemo(() => {
    const set = new Set<string>();
    for (const p of published) for (const pf of p.platforms) set.add(pf);
    return set.size ? Array.from(set) : ["instagram"];
  }, [published]);
  const heat = React.useMemo(() => buildHeat(activePlatforms), [activePlatforms]);

  // Takipçi büyümesi — gerçek toplam takipçiye dönemde bir örnek eğri uydurur.
  // "Örnek" olarak etiketli: gerçek günlük takipçi geçmişi henüz biriktirilmiyor.
  const followerSeries = React.useMemo(
    () => buildFollowerSeries(stats.followers, days),
    [stats.followers, days],
  );
  const followerDelta =
    followerSeries.length > 1
      ? followerSeries[followerSeries.length - 1].value - followerSeries[0].value
      : 0;

  const rangeLabel = `Son ${days} gün`;

  return (
    <>
      <PageHeader
        title="Analiz"
        description="Erişim, etkileşim ve içerik performansı"
        actions={
          <>
            <Link href="/dashboard/reports">
              <DsButton size="sm" variant="secondary">
                <FileText size={15} weight="bold" /> Rapor oluştur
              </DsButton>
            </Link>
            <Segmented options={RANGE_OPTS} value={range} onChange={setRange} size="sm" />
          </>
        }
        tabs={TABS.map((t) => (
          <PageTab key={t.value} active={tab === t.value} onClick={() => setTab(t.value)}>
            {t.label}
          </PageTab>
        ))}
      />

      <PageBody className="space-y-5">
        {/* stat cards — seçili dönemden hesaplanmış (her sekmede görünür) */}
        <StatRow>
          <StatTile label={`Toplam erişim · ${rangeLabel}`} value={formatCompact(rangeReach)} icon={Eye} />
          <StatTile
            label="Etkileşim oranı"
            value={`%${rangeEngagement.toFixed(1).replace(".", ",")}`}
            icon={Heart}
          />
          <StatTile label="Toplam takipçi" value={formatCompact(stats.followers)} icon={UserPlus} />
          <StatTile
            label="Ort. etkileşim / gönderi"
            value={trNumber(avgEngagementPerPost)}
            icon={ChartLineUp}
          />
        </StatRow>

        {tab === "overview" && (
          <>
        {/* engagement area chart */}
        <Card>
          <CardHeader
            title={`Erişim · ${rangeLabel}`}
            action={
              <span className="text-[var(--ds-text-sm)] font-medium text-[var(--ds-text-4)] tnum">
                {postCount} yayınlanan gönderi
              </span>
            }
          />
          <div className="mt-3 w-full">
            {series.some((s) => s.value > 0) ? (
              <AreaChartMini data={series} height={256} />
            ) : (
              <div className="grid h-[256px] place-items-center text-[var(--ds-text-md)] text-[var(--ds-text-4)]">
                Bu dönemde yayınlanmış gönderi yok.
              </div>
            )}
          </div>
        </Card>

        <div className="grid gap-4 lg:grid-cols-2">
          {/* reach by platform */}
          <Card>
            <CardHeader title="Platforma göre erişim" className="mb-4" />
            {reachByPlatform.length === 0 ? (
              <div className="py-8 text-center text-[var(--ds-text-base)] text-[var(--ds-text-4)]">
                Bu dönemde veri yok.
              </div>
            ) : (
              <div className="space-y-4">
                {reachByPlatform.map((r) => (
                  <div key={r.platform} className="flex items-center gap-3">
                    <PlatformLogo platform={pk(r.platform)} size={22} />
                    <span className="w-20 shrink-0 text-[var(--ds-text-base)] font-medium text-[var(--ds-text-2)]">
                      {PLATFORM_META[pk(r.platform)]?.name ?? r.platform}
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--ds-panel-2)]">
                      <div
                        className="h-full rounded-full bg-[var(--color-accent)]"
                        style={{ width: `${(r.reach / maxReach) * 100}%` }}
                      />
                    </div>
                    <span className="w-14 shrink-0 text-right text-[var(--ds-text-base)] font-semibold text-[var(--ds-text)] tnum">
                      {trNumber(r.reach)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* competitor benchmark */}
          <Card>
            <CardHeader
              title="Rakip kıyaslama"
              action={<Badge tone="neutral">Örnek</Badge>}
              className="mb-2"
            />
            <div className="divide-y divide-[var(--ds-border-faint)]">
              {COMPETITORS.map((c) => {
                const up = c.growth >= 0;
                return (
                  <div key={c.name} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="relative shrink-0">
                      <div className="grid h-9 w-9 place-items-center rounded-full bg-[var(--ds-panel-2)] text-[13px] font-semibold text-[var(--ds-text-3)]">
                        {c.name[0].toUpperCase()}
                      </div>
                      <PlatformLogo
                        platform={c.platform}
                        size={15}
                        className="absolute -bottom-0.5 -right-0.5 rounded-full ring-2 ring-white"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)]">
                        @{c.name}
                      </div>
                      <div className="text-[var(--ds-text-sm)] text-[var(--ds-text-4)] tnum">
                        {trNumber(c.followers)} takipçi
                      </div>
                    </div>
                    <span
                      className={
                        "inline-flex items-center gap-0.5 text-[var(--ds-text-base)] font-semibold tnum " +
                        (up ? "text-[#1a7431]" : "text-[var(--color-red)]")
                      }
                    >
                      {up ? <TrendUp size={14} weight="bold" /> : <TrendDown size={14} weight="bold" />}
                      {Math.abs(c.growth).toLocaleString("tr-TR")}%
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="mt-3 text-[var(--ds-text-xs)] leading-snug text-[var(--ds-text-4)]">
              Kıyas verileri örnektir; gerçek hesap bağlandığında güncellenir.
            </p>
          </Card>
        </div>

        {/* top content */}
        <Card padded={false}>
          <div className="p-5 pb-3">
            <CardHeader title="En iyi içerikler" />
          </div>
          {topContent.length === 0 ? (
            <EmptyState
              icon={ChartLineUp}
              title="Bu dönemde yayınlanmış içerik yok"
            />
          ) : (
            <div className="divide-y divide-[var(--ds-border-faint)]">
              {topContent.map((p, i) => (
                <div key={p.id} className="flex items-center gap-4 px-5 py-3.5">
                  <span className="w-4 shrink-0 text-center text-[var(--ds-text-base)] font-semibold text-[var(--ds-text-4)] tnum">
                    {i + 1}
                  </span>
                  {p.media ? (
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-[var(--ds-radius)]">
                      <Image src={p.media} alt="" fill className="object-cover" sizes="48px" />
                    </div>
                  ) : (
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-[var(--ds-radius)] bg-[var(--ds-panel-2)] text-[var(--ds-text-4)]">
                      <ChartLineUp size={18} />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[var(--ds-text-md)] font-medium text-[var(--ds-text)]">
                      {p.caption}
                    </div>
                    <div className="mt-1 flex -space-x-1">
                      {p.platforms.map((pf) => (
                        <PlatformLogo
                          key={pf}
                          platform={pk(pf)}
                          size={15}
                          className="rounded-full ring-1.5 ring-white"
                        />
                      ))}
                    </div>
                  </div>
                  <div className="hidden items-center gap-5 sm:flex">
                    <Metric icon={PlayCircle} value={p.reach} />
                    <Metric icon={Heart} value={p.likes} />
                    <Metric icon={ChatCircle} value={p.comments} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* report export */}
        <Card className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-[var(--ds-radius)] bg-[var(--ds-panel-2)] text-[var(--ds-text-2)]">
              <FilePdf size={22} />
            </div>
            <div>
              <div className="text-[var(--ds-text-lg)] font-semibold text-[var(--ds-text)]">
                Markalı PDF rapor
              </div>
              <div className="text-[var(--ds-text-base)] text-[var(--ds-text-4)]">
                Seçili dönemin özetini logolu bir rapora dönüştür.
              </div>
            </div>
          </div>
          <DsButton size="sm" variant="dark" onClick={() => window.print()}>
            <FilePdf size={16} weight="bold" /> Rapor oluştur
          </DsButton>
        </Card>
          </>
        )}

        {/* ---------- PLATFORM KIRILIMI ---------- */}
        {tab === "platforms" && (
          <Card padded={false}>
            <div className="p-5 pb-3">
              <CardHeader
                title="Platforma göre performans"
                description={`Yayınlanan gönderilerin metrikleri hedef platforma göre · ${rangeLabel}`}
              />
            </div>
            <div className="px-5 pb-5">
              <DataTable<PlatformRow>
                columns={PLATFORM_COLUMNS}
                rows={platformRows}
                getKey={(r) => r.platform}
                empty={
                  <EmptyState
                    icon={ChartLineUp}
                    title="Bu dönemde yayınlanmış gönderi yok"
                    description="Seçili dönem aralığını genişletmeyi deneyin."
                  />
                }
              />
            </div>
          </Card>
        )}

        {/* ---------- EN İYİ SAAT ISI HARİTASI ---------- */}
        {tab === "timing" && (
          <Card>
            <CardHeader
              title="En iyi yayın saatleri"
              description="Bağlı platformlara göre önerilen pencereler — gün × saat"
              action={<Badge tone="neutral">Öneri</Badge>}
              className="mb-4"
            />
            <Heatmap heat={heat} />
            <p className="mt-4 text-[var(--ds-text-xs)] leading-snug text-[var(--ds-text-4)]">
              Renk koyulaştıkça etkileşim olasılığı artar. Öneriler platform kitle
              eğilimlerine dayanır; gerçek yayın geçmişiniz biriktikçe kişiselleşir.
            </p>
          </Card>
        )}

        {/* ---------- TAKİPÇİ BÜYÜMESİ ---------- */}
        {tab === "growth" && (
          <Card>
            <CardHeader
              title="Takipçi büyümesi"
              description={`Toplam takipçi eğilimi · ${rangeLabel}`}
              action={
                <span className="inline-flex items-center gap-2">
                  <span
                    className={
                      "inline-flex items-center gap-0.5 text-[var(--ds-text-base)] font-semibold tnum " +
                      (followerDelta >= 0 ? "text-[#1a7431]" : "text-[var(--color-red)]")
                    }
                  >
                    {followerDelta >= 0 ? (
                      <TrendUp size={14} weight="bold" />
                    ) : (
                      <TrendDown size={14} weight="bold" />
                    )}
                    {followerDelta >= 0 ? "+" : "−"}
                    {trNumber(Math.abs(followerDelta))}
                  </span>
                  <Badge tone="neutral">Örnek</Badge>
                </span>
              }
            />
            <div className="mt-3 w-full">
              <AreaChartMini data={followerSeries} height={256} />
            </div>
            <p className="mt-3 text-[var(--ds-text-xs)] leading-snug text-[var(--ds-text-4)]">
              Eğri örnektir — bugünkü {trNumber(stats.followers)} takipçiden geriye doğru
              modellenmiştir. Günlük takipçi geçmişi biriktikçe gerçek veriyle değişir.
            </p>
          </Card>
        )}
      </PageBody>
    </>
  );
}

const PLATFORM_COLUMNS: Column<PlatformRow>[] = [
  {
    key: "platform",
    header: "Platform",
    cell: (r) => (
      <span className="inline-flex items-center gap-2.5">
        <PlatformLogo platform={pk(r.platform)} size={20} />
        <span className="font-medium text-[var(--ds-text)]">
          {PLATFORM_META[pk(r.platform)]?.name ?? r.platform}
        </span>
      </span>
    ),
  },
  {
    key: "posts",
    header: "Gönderi",
    align: "right",
    width: "120px",
    cell: (r) => <span className="font-semibold text-[var(--ds-text)] tnum">{trNumber(r.posts)}</span>,
  },
  {
    key: "reach",
    header: "Toplam erişim",
    align: "right",
    width: "160px",
    cell: (r) => <span className="font-semibold text-[var(--ds-text)] tnum">{trNumber(r.reach)}</span>,
  },
  {
    key: "avg",
    header: "Ort. etkileşim",
    align: "right",
    width: "160px",
    cell: (r) => <span className="tnum">{trNumber(r.avgEngagement)}</span>,
  },
];

/** Isı haritası — 7 gün × benzersiz tepe saatler, skora göre renk yoğunluğu. */
function Heatmap({ heat }: { heat: HeatData }) {
  const { hours, grid } = heat;
  return (
    <div className="overflow-x-auto scroll-clean">
      <div className="min-w-[420px]">
        {/* saat başlıkları */}
        <div className="flex items-center gap-1.5 pl-10">
          {hours.map((h) => (
            <div
              key={h}
              className="ds-eyebrow flex-1 text-center tnum"
              style={{ textTransform: "none" }}
            >
              {String(h).padStart(2, "0")}
            </div>
          ))}
        </div>
        <div className="mt-1.5 space-y-1.5">
          {WEEKDAY_LABELS.map((label, wd) => (
            <div key={wd} className="flex items-center gap-1.5">
              <div className="w-9 shrink-0 text-[var(--ds-text-sm)] font-medium text-[var(--ds-text-3)]">
                {label}
              </div>
              {hours.map((h) => {
                const score = grid[wd]?.[h] ?? 0;
                return (
                  <div
                    key={h}
                    className="flex-1"
                    title={score > 0 ? `${label} ${String(h).padStart(2, "0")}:00 · skor ${score}` : undefined}
                  >
                    <div
                      className="grid h-9 place-items-center rounded-[var(--ds-radius-sm)] text-[11px] font-semibold tnum transition-colors"
                      style={{
                        backgroundColor:
                          score > 0
                            ? `color-mix(in srgb, var(--color-accent) ${Math.round(
                                14 + (score / 100) * 72,
                              )}%, transparent)`
                            : "var(--ds-bg-subtle)",
                        color: score >= 70 ? "white" : "var(--ds-text-3)",
                      }}
                    >
                      {score > 0 ? score : ""}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface HeatData {
  hours: number[];
  grid: Record<number, Record<number, number>>;
}

/** En iyi-saat önerilerini 7×N ısı haritası ızgarasına dönüştürür. */
function buildHeat(platforms: string[]): HeatData {
  const slots = bestTimesForPlatforms(platforms, 60);
  const hourSet = new Set<number>();
  const grid: Record<number, Record<number, number>> = {};
  for (const s of slots) {
    hourSet.add(s.hour);
    (grid[s.weekday] ??= {})[s.hour] = Math.max(grid[s.weekday]?.[s.hour] ?? 0, s.score);
  }
  const hours = Array.from(hourSet).sort((a, b) => a - b);
  return { hours, grid };
}

/** Bugünkü toplam takipçiden geriye doğru örnek bir büyüme eğrisi modelle. */
function buildFollowerSeries(followers: number, days: number) {
  const buckets = days <= 7 ? days : days <= 28 ? 14 : 12;
  const bucketDays = days / buckets;
  // Dönem boyunca ~%6 örnek büyüme varsay; deterministik küçük dalgalanma ekle.
  const start = Math.round(followers / 1.06);
  const points: { day: string; value: number }[] = [];
  for (let i = buckets - 1; i >= 0; i--) {
    const end = new Date(TODAY);
    end.setDate(end.getDate() - Math.round(i * bucketDays));
    const t = (buckets - 1 - i) / Math.max(1, buckets - 1);
    const wobble = Math.round(Math.sin(i * 1.3) * (followers * 0.004));
    const value = Math.max(0, Math.round(start + (followers - start) * t + wobble));
    points.push({
      day: end.toLocaleDateString("tr-TR", { day: "numeric", month: "short" }),
      value,
    });
  }
  return points;
}

// Dönem içindeki gönderilerin erişimini güne göre toplayıp bir seri üretir.
// Aralık daraldıkça nokta sayısı azalır — kontrol görünür biçimde değişir.
function buildSeries(posts: PostView[], days: number) {
  const buckets = days <= 7 ? days : days <= 28 ? 14 : 12;
  const bucketDays = days / buckets;
  const points: { day: string; value: number }[] = [];
  for (let i = buckets - 1; i >= 0; i--) {
    const end = new Date(TODAY);
    end.setDate(end.getDate() - Math.round(i * bucketDays));
    const start = new Date(end);
    start.setDate(start.getDate() - Math.ceil(bucketDays));
    let value = 0;
    for (const p of posts) {
      const d = new Date(p.publishedAt!);
      if (d > start && d <= end) value += p.reach;
    }
    points.push({
      day: end.toLocaleDateString("tr-TR", { day: "numeric", month: "short" }),
      value,
    });
  }
  return points;
}

function Metric({ icon: Icon, value }: { icon: React.ElementType; value: number }) {
  return (
    <span className="inline-flex w-16 items-center gap-1.5 text-[var(--ds-text-base)] font-semibold text-[var(--ds-text-2)] tnum">
      <Icon size={15} className="text-[var(--ds-text-4)]" />
      {formatCompact(value)}
    </span>
  );
}
