"use client";

import * as React from "react";
import Image from "next/image";
import {
  Eye,
  Heart,
  UserPlus,
  ChartLineUp,
  DownloadSimple,
  Printer,
  ImageSquare,
  X,
  Check,
} from "@phosphor-icons/react";
import { AreaChartMini } from "@/components/dashboard/area-chart";
import { PlatformLogo, type PlatformKey } from "@/components/brand/platform-logos";
import { formatCompact, trNumber } from "@/lib/utils";
import type { PostView } from "@/lib/queries";
import { PageHeader, PageBody } from "@/components/ds/page";
import { Card, CardHeader } from "@/components/ds/card";
import { StatRow, StatTile } from "@/components/ds/stat";
import { Segmented } from "@/components/ds/segmented";
import { Badge } from "@/components/ds/badge";
import { DsButton } from "@/components/ds/button";
import { DataTable, type Column } from "@/components/ds/table";
import { EmptyState } from "@/components/ds/empty";

const pk = (s: string) => s as PlatformKey;
const TODAY = new Date("2026-06-19");

const RANGE_OPTS = [
  { value: "7", label: "7 gün" },
  { value: "28", label: "28 gün" },
  { value: "90", label: "90 gün" },
];

type MetricKey = "reach" | "engagement" | "followers" | "posts";
const METRICS: { key: MetricKey; label: string }[] = [
  { key: "reach", label: "Erişim" },
  { key: "engagement", label: "Etkileşim" },
  { key: "followers", label: "Takipçi" },
  { key: "posts", label: "Gönderi sayısı" },
];

interface Account {
  id: string;
  platform: string;
  handle: string;
  displayName: string | null;
  followers: number;
}

interface Stats {
  followers: number;
  totalReach: number;
}

interface AccountRow {
  id: string;
  platform: string;
  handle: string;
  followers: number;
  posts: number;
  reach: number;
  engagement: number;
}

export function ReportsView({
  brandName,
  posts,
  accounts,
  stats,
}: {
  brandName: string;
  posts: PostView[];
  accounts: Account[];
  stats: Stats;
}) {
  const [range, setRange] = React.useState("28");
  const [selectedAccounts, setSelectedAccounts] = React.useState<string[]>(
    () => accounts.map((a) => a.id),
  );
  const [metrics, setMetrics] = React.useState<Record<MetricKey, boolean>>({
    reach: true,
    engagement: true,
    followers: true,
    posts: true,
  });
  const [logo, setLogo] = React.useState<string | null>(null);
  const fileRef = React.useRef<HTMLInputElement>(null);

  const days = Number(range);
  const rangeLabel = `Son ${days} gün`;

  const accountById = React.useMemo(
    () => new Map(accounts.map((a) => [a.id, a])),
    [accounts],
  );
  // Seçili platformlar — seçili hesapların platform kümesi.
  const selectedPlatforms = React.useMemo(() => {
    const set = new Set<string>();
    for (const id of selectedAccounts) {
      const a = accountById.get(id);
      if (a) set.add(a.platform);
    }
    return set;
  }, [selectedAccounts, accountById]);

  // Yayınlanan + dönem içi + seçili hesapların platformlarına dokunan gönderiler.
  const published = React.useMemo(
    () => posts.filter((p) => p.status === "published" && p.publishedAt),
    [posts],
  );
  const inScope = React.useMemo(() => {
    const cutoff = new Date(TODAY);
    cutoff.setDate(cutoff.getDate() - days);
    return published.filter((p) => {
      const d = new Date(p.publishedAt!);
      if (d < cutoff || d > TODAY) return false;
      // Hiç hesap seçili değilse tümünü göster; yoksa platform kesişimi ara.
      if (selectedPlatforms.size === 0) return true;
      return p.platforms.some((pf) => selectedPlatforms.has(pf));
    });
  }, [published, days, selectedPlatforms]);

  // Özet toplamlar.
  const totalReach = inScope.reduce((s, p) => s + p.reach, 0);
  const totalLikes = inScope.reduce((s, p) => s + p.likes, 0);
  const totalComments = inScope.reduce((s, p) => s + p.comments, 0);
  const totalEngagement = totalLikes + totalComments;
  const engagementRate = totalReach > 0 ? (totalEngagement / totalReach) * 100 : 0;
  const selectedFollowers = selectedAccounts.reduce(
    (s, id) => s + (accountById.get(id)?.followers ?? 0),
    0,
  );

  // Hesap başına metrikler — gönderinin erişimi hedef platform sayısına bölünür.
  const accountRows = React.useMemo<AccountRow[]>(() => {
    return selectedAccounts
      .map((id) => accountById.get(id))
      .filter((a): a is Account => Boolean(a))
      .map((a) => {
        let p = 0;
        let reach = 0;
        let eng = 0;
        for (const post of inScope) {
          if (!post.platforms.includes(a.platform)) continue;
          const n = post.platforms.length || 1;
          p += 1;
          reach += post.reach / n;
          eng += (post.likes + post.comments) / n;
        }
        return {
          id: a.id,
          platform: a.platform,
          handle: a.handle,
          followers: a.followers,
          posts: p,
          reach: Math.round(reach),
          engagement: Math.round(eng),
        };
      })
      .sort((x, y) => y.reach - x.reach);
  }, [selectedAccounts, accountById, inScope]);

  // Zaman serisi (erişim) — preview grafiği.
  const series = React.useMemo(() => buildSeries(inScope, days), [inScope, days]);

  const activeMetrics = METRICS.filter((m) => metrics[m.key]);
  const columns = React.useMemo(
    () => buildColumns(metrics),
    [metrics],
  );

  function toggleAccount(id: string) {
    setSelectedAccounts((cur) =>
      cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id],
    );
  }
  function toggleMetric(k: MetricKey) {
    setMetrics((m) => ({ ...m, [k]: !m[k] }));
  }

  function onLogoPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setLogo(typeof reader.result === "string" ? reader.result : null);
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function exportCsv() {
    const headerCols = [
      { key: "handle", label: "Hesap" },
      { key: "platform", label: "Platform" },
      ...(metrics.followers ? [{ key: "followers", label: "Takipçi" }] : []),
      ...(metrics.posts ? [{ key: "posts", label: "Gönderi" }] : []),
      ...(metrics.reach ? [{ key: "reach", label: "Erişim" }] : []),
      ...(metrics.engagement ? [{ key: "engagement", label: "Etkileşim" }] : []),
    ];
    const rows = accountRows.map((r) =>
      headerCols.map((c) => {
        const v = (r as unknown as Record<string, string | number>)[c.key];
        return c.key === "handle" ? `@${v}` : v;
      }),
    );
    const csv = toCsv([headerCols.map((c) => c.label), ...rows]);
    const stamp = TODAY.toISOString().slice(0, 10);
    downloadBlob(
      `﻿${csv}`,
      `postly-rapor-${stamp}.csv`,
      "text/csv;charset=utf-8;",
    );
  }

  return (
    <>
      <PageHeader
        title="Raporlar"
        description="Özel rapor oluştur, CSV indir veya PDF olarak yazdır"
        actions={
          <div className="no-print flex items-center gap-2">
            <DsButton size="sm" variant="secondary" onClick={exportCsv}>
              <DownloadSimple size={15} weight="bold" /> CSV indir
            </DsButton>
            <DsButton size="sm" variant="dark" onClick={() => window.print()}>
              <Printer size={15} weight="bold" /> PDF indir
            </DsButton>
          </div>
        }
      />

      <PageBody className="space-y-5">
        <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
          {/* ---------- KONFİGÜRASYON ---------- */}
          <div className="no-print space-y-4">
            <Card>
              <CardHeader title="Rapor ayarları" className="mb-4" />
              <div className="space-y-5">
                <div>
                  <div className="ds-eyebrow mb-2">Dönem</div>
                  <Segmented
                    options={RANGE_OPTS}
                    value={range}
                    onChange={setRange}
                    size="sm"
                  />
                </div>

                <div>
                  <div className="ds-eyebrow mb-2">Hesaplar</div>
                  {accounts.length === 0 ? (
                    <p className="text-[var(--ds-text-sm)] text-[var(--ds-text-4)]">
                      Bağlı hesap yok.
                    </p>
                  ) : (
                    <div className="space-y-1">
                      {accounts.map((a) => {
                        const on = selectedAccounts.includes(a.id);
                        return (
                          <button
                            key={a.id}
                            onClick={() => toggleAccount(a.id)}
                            className="flex w-full items-center gap-2.5 rounded-[var(--ds-radius-sm)] px-2 py-1.5 text-left transition-colors hover:bg-[var(--ds-bg-subtle)]"
                          >
                            <CheckBox on={on} />
                            <PlatformLogo platform={pk(a.platform)} size={18} />
                            <span className="min-w-0 flex-1 truncate text-[var(--ds-text-base)] font-medium text-[var(--ds-text)]">
                              @{a.handle}
                            </span>
                            <span className="shrink-0 text-[var(--ds-text-sm)] text-[var(--ds-text-4)] tnum">
                              {formatCompact(a.followers)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div>
                  <div className="ds-eyebrow mb-2">Metrikler</div>
                  <div className="space-y-1">
                    {METRICS.map((m) => (
                      <button
                        key={m.key}
                        onClick={() => toggleMetric(m.key)}
                        className="flex w-full items-center gap-2.5 rounded-[var(--ds-radius-sm)] px-2 py-1.5 text-left transition-colors hover:bg-[var(--ds-bg-subtle)]"
                      >
                        <CheckBox on={metrics[m.key]} />
                        <span className="text-[var(--ds-text-base)] font-medium text-[var(--ds-text)]">
                          {m.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </Card>

            {/* white-label logo */}
            <Card>
              <CardHeader
                title="Ajans logosu"
                description="Rapora kendi logonu ekle"
                className="mb-3"
              />
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={onLogoPick}
                className="hidden"
              />
              {logo ? (
                <div className="flex items-center gap-3">
                  <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-white">
                    <Image src={logo} alt="Logo" fill className="object-contain p-1" sizes="44px" />
                  </div>
                  <DsButton size="sm" variant="ghost" onClick={() => setLogo(null)}>
                    <X size={15} weight="bold" /> Kaldır
                  </DsButton>
                </div>
              ) : (
                <DsButton
                  size="sm"
                  variant="secondary"
                  onClick={() => fileRef.current?.click()}
                  className="w-full"
                >
                  <ImageSquare size={15} weight="bold" /> Logo yükle
                </DsButton>
              )}
            </Card>
          </div>

          {/* ---------- CANLI ÖNİZLEME (yazdırılan alan) ---------- */}
          <div className="print-area space-y-5">
            {/* rapor başlığı */}
            <Card className="print-card flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {logo && (
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-white">
                    <Image src={logo} alt="Logo" fill className="object-contain p-1" sizes="48px" />
                  </div>
                )}
                <div>
                  <div className="text-[var(--ds-text-h)] font-semibold tracking-[-0.01em] text-[var(--ds-text)]">
                    {brandName} · Performans raporu
                  </div>
                  <div className="text-[var(--ds-text-base)] text-[var(--ds-text-3)]">
                    {rangeLabel} ·{" "}
                    {selectedAccounts.length} hesap ·{" "}
                    {TODAY.toLocaleDateString("tr-TR", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </div>
                </div>
              </div>
              <Badge tone="neutral">Postly</Badge>
            </Card>

            {/* özet stat strip */}
            <StatRow className="print-card">
              <StatTile
                label="Toplam erişim"
                value={formatCompact(totalReach)}
                icon={Eye}
              />
              <StatTile
                label="Etkileşim"
                value={formatCompact(totalEngagement)}
                hint={`%${engagementRate.toFixed(1).replace(".", ",")} oran`}
                icon={Heart}
              />
              <StatTile
                label="Takipçi"
                value={formatCompact(selectedFollowers)}
                icon={UserPlus}
              />
              <StatTile
                label="Gönderi sayısı"
                value={trNumber(inScope.length)}
                icon={ChartLineUp}
              />
            </StatRow>

            {/* erişim grafiği */}
            {metrics.reach && (
              <Card className="print-card">
                <CardHeader
                  title={`Erişim · ${rangeLabel}`}
                  action={
                    <span className="text-[var(--ds-text-sm)] font-medium text-[var(--ds-text-4)] tnum">
                      {inScope.length} gönderi
                    </span>
                  }
                />
                <div className="mt-3 w-full">
                  {series.some((s) => s.value > 0) ? (
                    <AreaChartMini data={series} height={220} />
                  ) : (
                    <div className="grid h-[220px] place-items-center text-[var(--ds-text-md)] text-[var(--ds-text-4)]">
                      Bu dönemde veri yok.
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* hesap başına tablo */}
            <Card className="print-card" padded={false}>
              <div className="p-5 pb-3">
                <CardHeader
                  title="Hesap başına metrikler"
                  action={
                    <span className="no-print text-[var(--ds-text-sm)] text-[var(--ds-text-4)]">
                      {activeMetrics.length} metrik
                    </span>
                  }
                />
              </div>
              <div className="px-5 pb-5">
                <DataTable<AccountRow>
                  columns={columns}
                  rows={accountRows}
                  getKey={(r) => r.id}
                  empty={
                    <EmptyState
                      icon={ChartLineUp}
                      title="Veri yok"
                      description="En az bir hesap seçin ve dönem aralığını genişletin."
                    />
                  }
                />
              </div>
            </Card>

            <p className="text-[var(--ds-text-xs)] leading-snug text-[var(--ds-text-4)]">
              Metrikler yayınlanan gönderilerin gerçek verisinden hesaplanır. Birden çok
              platformu hedefleyen gönderilerde erişim ve etkileşim platform sayısına
              bölünür. PDF için &quot;PDF indir&quot; ile tarayıcının yazdır-PDF penceresini açın.
            </p>
          </div>
        </div>
      </PageBody>
    </>
  );
}

/* ---------------- alt bileşenler ---------------- */

function CheckBox({ on }: { on: boolean }) {
  return (
    <span
      className={
        "grid h-4 w-4 shrink-0 place-items-center rounded-[5px] border transition-colors " +
        (on
          ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-white"
          : "border-[var(--ds-border-strong)] bg-[var(--ds-panel)]")
      }
    >
      {on && <Check size={11} weight="bold" />}
    </span>
  );
}

function buildColumns(metrics: Record<MetricKey, boolean>): Column<AccountRow>[] {
  const cols: Column<AccountRow>[] = [
    {
      key: "account",
      header: "Hesap",
      cell: (r) => (
        <span className="inline-flex items-center gap-2.5">
          <PlatformLogo platform={pk(r.platform)} size={18} />
          <span className="font-medium text-[var(--ds-text)]">@{r.handle}</span>
        </span>
      ),
    },
  ];
  if (metrics.followers) {
    cols.push({
      key: "followers",
      header: "Takipçi",
      align: "right",
      width: "130px",
      cell: (r) => <span className="tnum">{trNumber(r.followers)}</span>,
    });
  }
  if (metrics.posts) {
    cols.push({
      key: "posts",
      header: "Gönderi",
      align: "right",
      width: "110px",
      cell: (r) => <span className="tnum">{trNumber(r.posts)}</span>,
    });
  }
  if (metrics.reach) {
    cols.push({
      key: "reach",
      header: "Erişim",
      align: "right",
      width: "140px",
      cell: (r) => (
        <span className="font-semibold text-[var(--ds-text)] tnum">{trNumber(r.reach)}</span>
      ),
    });
  }
  if (metrics.engagement) {
    cols.push({
      key: "engagement",
      header: "Etkileşim",
      align: "right",
      width: "140px",
      cell: (r) => <span className="tnum">{trNumber(r.engagement)}</span>,
    });
  }
  // En az bir metrik kapalıysa tablo yine de hesabı gösterir; tüm metrikler kapalıysa
  // sadece hesap sütunu kalır (kasıtlı — boş tablo yerine isim listesi).
  return cols;
}

/** Dönem içindeki gönderilerin erişimini güne göre toplayıp seri üretir. */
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

/** CSV — değerleri RFC-4180'e göre kaçışlar (tırnak, virgül, satır sonu). */
function toCsv(rows: (string | number)[][]): string {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const s = String(cell ?? "");
          return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(","),
    )
    .join("\r\n");
}

function downloadBlob(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
