"use client";

import * as React from "react";
import {
  Plus,
  TrendUp,
  TrendDown,
  Users,
  PaperPlaneTilt,
  Heart,
  Info,
  X,
  Trash,
} from "@phosphor-icons/react";
import { AreaChartMini } from "@/components/dashboard/area-chart";
import { COMPETITORS, ENGAGEMENT_SERIES } from "@/lib/mock";
import { trNumber } from "@/lib/utils";
import { PageHeader, PageBody } from "@/components/ds/page";
import { Card, CardHeader } from "@/components/ds/card";
import { StatRow, StatTile } from "@/components/ds/stat";
import { DataTable, type Column } from "@/components/ds/table";
import { DsButton, IconButton } from "@/components/ds/button";
import { Badge } from "@/components/ds/badge";
import { Input, Select, FieldLabel } from "@/components/ds/field";

// Senin hesabın — Mira Studyo (Instagram ana hesap)
const ME = {
  id: "me",
  handle: "@mira.studyo",
  avatarColor: "#0a84ff",
  followers: 48230,
  growth: 6.2,
  postsPerWeek: 8,
  engagement: 5.4,
  topFormat: "Reels",
};

const INSIGHTS = [
  "@studio.kahve haftada 12 gönderiyle en aktif rakip; senden 4 gönderi/hafta önde.",
  "Etkileşimde @studio.kahve önde (%6,8) ve ağırlıklı TikTok kullanıyor — sen %5,4 ile ikincisin.",
  "Rakiplerin 4'ünden 2'si en çok Reels üretiyor; format olarak rekabet burada yoğunlaşıyor.",
  "@minimal.co bu ay takipçi kaybediyor (-%1,4); sıralamada yükselmek için iyi bir fırsat.",
];

function Avatar({ handle, color }: { handle: string; color: string }) {
  return (
    <div
      className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[13px] font-bold text-white"
      style={{ background: color }}
    >
      {handle.replace("@", "")[0].toUpperCase()}
    </div>
  );
}

function GrowthValue({ growth }: { growth: number }) {
  const up = growth >= 0;
  return (
    <span
      className={
        "inline-flex items-center gap-0.5 text-[13.5px] font-semibold tabular-nums " +
        (up ? "text-[#1a7431]" : "text-[var(--color-red)]")
      }
    >
      {up ? <TrendUp size={14} weight="bold" /> : <TrendDown size={14} weight="bold" />}
      {up ? "+" : "−"}
      {Math.abs(growth).toLocaleString("tr-TR")}%
    </span>
  );
}

type Row = typeof ME;

const ADDED_AVATAR_COLORS = ["#ff6b6b", "#4dabf7", "#9775fa", "#20c997", "#ff922b", "#f06595"];
const STORAGE_KEY = "postly:competitors";

type AddedCompetitor = typeof ME & { added: true };

export default function CompetitorsPage() {
  const [added, setAdded] = React.useState<AddedCompetitor[]>([]);
  const [addOpen, setAddOpen] = React.useState(false);
  const [form, setForm] = React.useState({ handle: "", followers: "", topFormat: "Reels" });

  // sessionStorage'dan eklenen rakipleri yükle
  React.useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setAdded(parsed);
      }
    } catch {
      /* yoksay */
    }
  }, []);

  function persist(next: AddedCompetitor[]) {
    setAdded(next);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* yoksay */
    }
  }

  function onAdd(e: React.FormEvent) {
    e.preventDefault();
    let handle = form.handle.trim();
    if (!handle) return;
    if (!handle.startsWith("@")) handle = `@${handle}`;
    const followers = Math.max(0, parseInt(form.followers.replace(/\D/g, ""), 10) || 0);
    const item: AddedCompetitor = {
      id: `added-${Date.now()}`,
      handle,
      avatarColor: ADDED_AVATAR_COLORS[added.length % ADDED_AVATAR_COLORS.length],
      followers,
      // İllüstratif metrikler — gerçek API olmadığı için örnek değerler
      growth: 0,
      postsPerWeek: 0,
      engagement: 0,
      topFormat: form.topFormat,
      added: true,
    };
    persist([...added, item]);
    setForm({ handle: "", followers: "", topFormat: "Reels" });
    setAddOpen(false);
  }

  function onRemove(id: string) {
    persist(added.filter((c) => c.id !== id));
  }

  const competitors = [...COMPETITORS, ...added];
  // Sıralama için takipçi bazlı bar listesi
  const all = [ME, ...competitors];
  const maxFollowers = Math.max(...all.map((c) => c.followers), 1);
  const sortedByFollowers = all.slice().sort((a, b) => b.followers - a.followers);

  const columns: Column<Row>[] = [
    {
      key: "handle",
      header: "Hesap",
      cell: (c) => {
        const isAdded = "added" in c && (c as AddedCompetitor).added;
        return (
          <div className="flex items-center gap-3">
            <Avatar handle={c.handle} color={c.avatarColor} />
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[var(--ds-text)]">{c.handle}</span>
              {c.id === "me" && <Badge tone="accent">Sen</Badge>}
              {isAdded && <Badge tone="neutral">Eklendi</Badge>}
            </div>
          </div>
        );
      },
    },
    {
      key: "followers",
      header: "Takipçi",
      align: "right",
      cell: (c) => <span className="font-semibold text-[var(--ds-text)]">{trNumber(c.followers)}</span>,
    },
    {
      key: "growth",
      header: "Bu ay büyüme",
      align: "right",
      cell: (c) => (
        <div className="flex justify-end">
          <GrowthValue growth={c.growth} />
        </div>
      ),
    },
    { key: "ppw", header: "Gönderi/hafta", align: "right", cell: (c) => c.postsPerWeek },
    {
      key: "eng",
      header: "Etkileşim",
      align: "right",
      cell: (c) => `%${c.engagement.toLocaleString("tr-TR")}`,
    },
    {
      key: "format",
      header: "En iyi format",
      cell: (c) => <Badge tone="neutral">{c.topFormat}</Badge>,
    },
    {
      key: "actions",
      header: "",
      align: "right",
      cell: (c) =>
        "added" in c && (c as AddedCompetitor).added ? (
          <div className="flex justify-end">
            <IconButton aria-label="Rakibi kaldır" title="Kaldır" onClick={() => onRemove(c.id)}>
              <Trash size={15} />
            </IconButton>
          </div>
        ) : null,
    },
  ];

  return (
    <>
      <PageHeader
        title="Rakip İzleme"
        description="Rakiplerini takip et, kıyasla, öğren"
        breadcrumb={[{ label: "Dashboard", href: "/dashboard" }, { label: "Rakip İzleme" }]}
        actions={
          <>
            <Badge tone="neutral" dot>Örnek veri</Badge>
            <DsButton variant="secondary" size="sm" onClick={() => setAddOpen(true)}>
              <Plus size={16} weight="bold" /> Rakip ekle
            </DsButton>
          </>
        }
      />

      <PageBody className="space-y-4">
        {/* dürüstlük şeridi */}
        <Card padded={false} className="flex items-center gap-2.5 bg-[var(--ds-bg-subtle)] px-4 py-3">
          <Info size={17} className="shrink-0 text-[var(--ds-text-4)]" />
          <p className="text-[var(--ds-text-base)] leading-snug text-[var(--ds-text-3)]">
            Bu sayfadaki rakip metrikleri ve içgörüler{" "}
            <span className="font-semibold text-[var(--ds-text-2)]">örnek verilerdir</span>. Gerçek hesaplar
            bağlandığında kıyaslama canlı güncellenir.
          </p>
          <span className="ml-auto shrink-0"><Badge tone="neutral">Örnek veri</Badge></span>
        </Card>

        {/* senin hesabın — vurgulu kart + özet statlar */}
        <Card className="border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_5%,white)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Avatar handle={ME.handle} color={ME.avatarColor} />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[var(--ds-text-title)] font-semibold text-[var(--ds-text)]">
                    {ME.handle}
                  </span>
                  <Badge tone="accent">Sen</Badge>
                </div>
                <div className="text-[var(--ds-text-base)] text-[var(--ds-text-4)]">
                  Mira Studyo · Instagram ana hesap
                </div>
              </div>
            </div>
            <GrowthValue growth={ME.growth} />
          </div>
          <StatRow className="mt-4">
            <StatTile label="Takipçi" value={trNumber(ME.followers)} icon={Users} />
            <StatTile label="Bu ay büyüme" value="+%6,2" delta={6} icon={TrendUp} />
            <StatTile label="Gönderi / hafta" value="8" icon={PaperPlaneTilt} />
            <StatTile label="Etkileşim" value="%5,4" icon={Heart} />
          </StatRow>
        </Card>

        {/* kıyaslama tablosu */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-[var(--ds-text-title)] font-semibold text-[var(--ds-text)]">Kıyaslama</h3>
            <Badge tone="neutral">Örnek veri</Badge>
          </div>
          <DataTable<Row> columns={columns} rows={[ME, ...competitors]} getKey={(c) => c.id} />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {/* büyüme grafiği */}
          <Card>
            <CardHeader
              title="Göreli büyüme · Son 14 gün"
              action={
                <span className="text-[var(--ds-text-base)] font-medium text-[var(--ds-text-4)]">
                  Niş ortalaması
                </span>
              }
            />
            <div className="mt-2">
              <AreaChartMini data={ENGAGEMENT_SERIES} height={200} />
            </div>
            <p className="mt-2 text-[var(--ds-text-sm)] leading-snug text-[var(--ds-text-4)]">
              Senin hesabın ile takip ettiğin rakiplerin ortalama etkileşim eğrisi. Gerçek
              hesaplar bağlandığında güncellenir.
            </p>
          </Card>

          {/* takipçi bar listesi */}
          <Card>
            <CardHeader title="Takipçi sıralaması" className="mb-3" />
            <div className="space-y-4">
              {sortedByFollowers.map((c) => {
                const isMe = c.id === "me";
                return (
                  <div key={c.id} className="flex items-center gap-3">
                    <span
                      className={
                        "w-24 shrink-0 truncate text-[var(--ds-text-base)] " +
                        (isMe
                          ? "font-semibold text-[var(--ds-text)]"
                          : "font-medium text-[var(--ds-text-2)]")
                      }
                    >
                      {c.handle}
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--ds-bg-subtle)]">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(c.followers / maxFollowers) * 100}%`,
                          background: isMe ? "var(--color-accent)" : "var(--ds-text-4)",
                        }}
                      />
                    </div>
                    <span className="w-14 shrink-0 text-right text-[var(--ds-text-base)] font-semibold tnum text-[var(--ds-text)]">
                      {trNumber(c.followers)}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* içgörüler */}
        <Card>
          <CardHeader
            title="İçgörüler"
            action={<Badge tone="neutral">Örnek içgörü</Badge>}
            className="mb-3"
          />
          <ul className="space-y-3">
            {INSIGHTS.map((text, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="mt-1.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,var(--color-accent)_12%,white)] text-[var(--ds-text-xs)] font-bold tnum text-[var(--color-accent-ink)]">
                  {i + 1}
                </span>
                <span className="text-[var(--ds-text-md)] leading-relaxed text-[var(--ds-text-2)]">
                  {text}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </PageBody>

      {/* rakip ekle modalı */}
      {addOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/30 p-4"
          onClick={() => setAddOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={onAdd}
            className="w-full max-w-md space-y-3.5 rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)] bg-[var(--ds-panel)] p-5 shadow-[var(--ds-shadow-pop)]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[var(--ds-text-lg)] font-semibold text-[var(--ds-text)]">Rakip ekle</h3>
              <IconButton type="button" aria-label="Kapat" onClick={() => setAddOpen(false)}>
                <X size={16} weight="bold" />
              </IconButton>
            </div>

            <div className="flex items-start gap-2 rounded-[var(--ds-radius)] bg-[var(--ds-bg-subtle)] px-3 py-2.5 text-[var(--ds-text-sm)] text-[var(--ds-text-3)]">
              <Info size={15} className="mt-0.5 shrink-0 text-[var(--ds-text-4)]" />
              Eklenen rakip kıyaslama tablosunda görünür. Büyüme ve etkileşim metrikleri gerçek
              hesaplar bağlanana kadar örnektir.
            </div>

            <div>
              <FieldLabel>Hesap adı</FieldLabel>
              <Input
                required
                value={form.handle}
                onChange={(e) => setForm((f) => ({ ...f, handle: e.target.value }))}
                placeholder="@rakiphesap"
              />
            </div>
            <div>
              <FieldLabel>Takipçi (isteğe bağlı)</FieldLabel>
              <Input
                inputMode="numeric"
                value={form.followers}
                onChange={(e) => setForm((f) => ({ ...f, followers: e.target.value }))}
                placeholder="50000"
              />
            </div>
            <div>
              <FieldLabel>En iyi format</FieldLabel>
              <Select
                value={form.topFormat}
                onChange={(e) => setForm((f) => ({ ...f, topFormat: e.target.value }))}
              >
                {["Reels", "Carousel", "Story", "TikTok", "Shorts", "Gönderi"].map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </Select>
            </div>

            <div className="flex gap-2 pt-1">
              <DsButton type="submit" variant="primary" size="sm">
                <Plus size={16} weight="bold" /> Ekle
              </DsButton>
              <DsButton type="button" variant="ghost" size="sm" onClick={() => setAddOpen(false)}>
                Vazgeç
              </DsButton>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
