"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  CalendarBlank,
  Eye,
  PaperPlaneTilt,
  ArrowRight,
  Rocket,
  Timer,
  Tag,
  Clock,
  X,
} from "@phosphor-icons/react";
import { StatusPill } from "@/components/dashboard/primitives";
import { PlatformLogo, type PlatformKey } from "@/components/brand/platform-logos";
import { type PostStatus } from "@/lib/mock";
import { formatCompact } from "@/lib/utils";
import {
  PageHeader,
  PageBody,
  Card,
  CardHeader,
  SectionLabel,
  EmptyState,
  Badge,
  DsButton,
  Segmented,
  Input,
  FieldLabel,
  IconButton,
  useToast,
} from "@/components/ds";
import { createCampaign } from "@/lib/actions/manage";

const pk = (s: string) => s as PlatformKey;
const ps = (s: string) => s as PostStatus;

const TODAY = new Date("2026-06-19");

type CampaignStatus = "active" | "scheduled" | "done";

interface PostV {
  id: string;
  caption: string;
  media: string | null;
  mediaUrls: string[];
  status: string;
  scheduledAt: string | null;
  publishedAt: string | null;
  platforms: string[];
  campaignId: string | null;
  likes: number;
  comments: number;
  reach: number;
  evergreen: boolean;
  overrides: Record<string, unknown>;
}

export interface CampaignV {
  id: string;
  name: string;
  goal: string | null;
  startAt: string;
  endAt: string;
  color: string;
  posts: PostV[];
  published: number;
  total: number;
  reach: number;
}

const FILTER_OPTS = [
  { value: "all", label: "Tümü" },
  { value: "active", label: "Aktif" },
  { value: "scheduled", label: "Planlı" },
  { value: "done", label: "Tamamlandı" },
];

const STATUS_BADGE: Record<CampaignStatus, { tone: "green" | "accent" | "neutral"; label: string }> = {
  active: { tone: "green", label: "Aktif" },
  scheduled: { tone: "accent", label: "Planlı" },
  done: { tone: "neutral", label: "Tamamlandı" },
};

const TEMPLATES = [
  { name: "Ürün Lansmanı", desc: "Geri sayım, teaser ve lansman günü akışı", icon: Rocket },
  { name: "Etkinlik Geri Sayımı", desc: "Tarihe kadar günlük hatırlatma serisi", icon: Timer },
  { name: "İndirim Dönemi", desc: "Duyuru, son gün ve kapanış gönderileri", icon: Tag },
];

function deriveStatus(c: CampaignV): CampaignStatus {
  const start = new Date(c.startAt);
  const end = new Date(c.endAt);
  if (start > TODAY) return "scheduled";
  if (end < TODAY) return "done";
  return "active";
}

function derivePlatforms(c: CampaignV): string[] {
  const set = new Set<string>();
  for (const p of c.posts) for (const pf of p.platforms) set.add(pf);
  return [...set];
}

function daysLeft(endDate: string): number {
  const end = new Date(endDate);
  const diff = Math.ceil((end.getTime() - TODAY.getTime()) / 86_400_000);
  return Math.max(0, diff);
}

function formatRange(start: string, end: string): string {
  const fmt = (d: string) =>
    new Date(d).toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
  return `${fmt(start)} – ${fmt(end)}`;
}

export function CampaignsView({ campaigns }: { campaigns: CampaignV[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [filter, setFilter] = React.useState("all");
  const [modalOpen, setModalOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  const [fName, setFName] = React.useState("");
  const [fGoal, setFGoal] = React.useState("");
  const [fStart, setFStart] = React.useState("");
  const [fEnd, setFEnd] = React.useState("");

  const featured =
    campaigns.find((c) => deriveStatus(c) === "active") ?? campaigns[0] ?? null;

  const visible =
    filter === "all"
      ? campaigns
      : campaigns.filter((c) => deriveStatus(c) === filter);

  const showFeatured =
    !!featured && (filter === "all" || deriveStatus(featured) === filter);
  const gridCampaigns = visible.filter(
    (c) => !(showFeatured && c.id === featured?.id),
  );

  const timeline = featured
    ? [...featured.posts]
        .sort((a, b) => {
          const da = a.scheduledAt ?? a.publishedAt ?? "";
          const db = b.scheduledAt ?? b.publishedAt ?? "";
          return da.localeCompare(db);
        })
        .slice(0, 4)
    : [];

  async function startTemplate(name: string) {
    if (busy) return;
    setBusy(true);
    const r = await createCampaign({
      name,
      startAt: new Date().toISOString(),
      endAt: new Date(Date.now() + 14 * 86_400_000).toISOString(),
    });
    setBusy(false);
    if (r.id) router.push("/dashboard/campaigns/" + r.id);
  }

  async function submitNew() {
    if (busy || !fName || !fStart || !fEnd) return;
    setBusy(true);
    await createCampaign({
      name: fName,
      goal: fGoal || undefined,
      startAt: new Date(fStart).toISOString(),
      endAt: new Date(fEnd).toISOString(),
    });
    setBusy(false);
    setModalOpen(false);
    setFName("");
    setFGoal("");
    setFStart("");
    setFEnd("");
    router.refresh();
    toast("Kampanya oluşturuldu");
  }

  const featuredProgress =
    featured && featured.total > 0
      ? (featured.published / featured.total) * 100
      : 0;

  return (
    <>
      <PageHeader
        title="Kampanyalar"
        description="Lansmanları tek panelden yönet"
        actions={
          <DsButton size="sm" onClick={() => setModalOpen(true)}>
            <Plus size={16} weight="bold" /> Yeni kampanya
          </DsButton>
        }
      />

      <PageBody className="space-y-6">
        <Segmented options={FILTER_OPTS} value={filter} onChange={setFilter} size="sm" />

        {campaigns.length === 0 && (
          <Card padded={false}>
            <EmptyState
              icon={Rocket}
              title="Henüz kampanya yok"
              description="İlk kampanyanı oluştur ve lansmanlarını planla."
              action={
                <DsButton size="sm" onClick={() => setModalOpen(true)}>
                  <Plus size={16} weight="bold" /> Yeni kampanya
                </DsButton>
              }
            />
          </Card>
        )}

        {/* öne çıkan aktif kampanya */}
        {showFeatured && featured && (
          <Card padded={false} className="overflow-hidden">
            <div className="grid lg:grid-cols-[300px_1fr]">
              {/* kapak — renkli banner */}
              <div className="relative aspect-[4/3] lg:aspect-auto">
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(135deg, ${featured.color}, color-mix(in srgb, ${featured.color} 55%, #000))`,
                  }}
                />
                <div className="absolute left-3 top-3">
                  <Badge tone="green">Aktif kampanya</Badge>
                </div>
              </div>

              {/* içerik */}
              <div className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="text-[19px] font-semibold tracking-[-0.01em] text-[var(--ds-text)]">
                      {featured.name}
                    </h2>
                    <div className="mt-1 flex items-center gap-2 text-[13px] text-[var(--ds-text-3)]">
                      <CalendarBlank size={14} />
                      {formatRange(featured.startAt, featured.endAt)}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--ds-text)] tnum">
                      {daysLeft(featured.endAt)}
                    </div>
                    <div className="text-[12px] text-[var(--ds-text-3)]">gün kaldı</div>
                  </div>
                </div>

                {/* ilerleme */}
                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-[13px]">
                    <span className="font-medium text-[var(--ds-text-2)]">
                      Yayın ilerlemesi
                    </span>
                    <span className="font-semibold tnum text-[var(--ds-text)]">
                      {featured.published} / {featured.total} gönderi
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-[var(--ds-panel-2)]">
                    <div
                      className="h-full rounded-full bg-[var(--color-accent)]"
                      style={{ width: `${featuredProgress}%` }}
                    />
                  </div>
                </div>

                {/* stat satırı */}
                <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <div className="flex items-center gap-2">
                    <Eye size={18} className="text-[var(--ds-text-3)]" />
                    <span className="text-[14px] text-[var(--ds-text-2)]">Erişim</span>
                    <span className="text-[14px] font-semibold tnum text-[var(--ds-text)]">
                      {formatCompact(featured.reach)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <PaperPlaneTilt size={18} className="text-[var(--ds-text-3)]" />
                    <span className="text-[14px] text-[var(--ds-text-2)]">Platform</span>
                    <div className="flex -space-x-1">
                      {derivePlatforms(featured).map((pf) => (
                        <PlatformLogo
                          key={pf}
                          platform={pk(pf)}
                          size={20}
                          className="rounded-full ring-1.5 ring-white"
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* mini timeline */}
                <div className="mt-5 border-t border-[var(--ds-border)] pt-4">
                  <div className="mb-2.5 text-[13px] font-semibold text-[var(--ds-text-2)]">
                    Kampanya içeriği
                  </div>
                  <div className="space-y-2.5">
                    {timeline.map((p) => {
                      const date = p.scheduledAt ?? p.publishedAt;
                      return (
                        <div key={p.id} className="flex items-center gap-3">
                          {p.media ? (
                            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-[8px]">
                              <Image src={p.media} alt="" fill className="object-cover" sizes="36px" />
                            </div>
                          ) : (
                            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-[8px] bg-[var(--ds-panel-2)] text-[var(--ds-text-3)]">
                              <PaperPlaneTilt size={15} />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-[13px] font-medium text-[var(--ds-text)]">
                              {p.caption}
                            </div>
                            <div className="mt-0.5 flex items-center gap-1 text-[11.5px] text-[var(--ds-text-3)]">
                              <Clock size={11} />
                              {date
                                ? new Date(date).toLocaleString("tr-TR", {
                                    day: "numeric",
                                    month: "short",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })
                                : "Tarih yok"}
                            </div>
                          </div>
                          <StatusPill status={ps(p.status)} />
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-5">
                  <Link href={`/dashboard/campaigns/${featured.id}`}>
                    <DsButton size="sm" variant="dark">
                      Kampanyayı aç <ArrowRight size={16} weight="bold" />
                    </DsButton>
                  </Link>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* diğer kampanyalar */}
        {gridCampaigns.length > 0 && (
          <div>
            <SectionLabel>{showFeatured ? "Diğer kampanyalar" : "Kampanyalar"}</SectionLabel>
            <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {gridCampaigns.map((c) => {
                const badge = STATUS_BADGE[deriveStatus(c)];
                return (
                  <Link
                    key={c.id}
                    href={`/dashboard/campaigns/${c.id}`}
                    className="group overflow-hidden rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)] bg-[var(--ds-panel)] text-left shadow-[var(--ds-shadow-card)] transition-transform duration-200 [transition-timing-function:var(--ease-apple)] hover:-translate-y-1 hover:shadow-[var(--ds-shadow-pop)]"
                  >
                    <div className="relative aspect-[16/9]">
                      <div
                        className="absolute inset-0"
                        style={{
                          background: `linear-gradient(135deg, ${c.color}, color-mix(in srgb, ${c.color} 55%, #000))`,
                        }}
                      />
                      <div className="absolute left-3 top-3">
                        <Badge tone={badge.tone}>{badge.label}</Badge>
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="truncate text-[15px] font-semibold text-[var(--ds-text)]">
                        {c.name}
                      </div>
                      <div className="mt-1 flex items-center gap-1.5 text-[12.5px] text-[var(--ds-text-3)]">
                        <CalendarBlank size={13} />
                        {formatRange(c.startAt, c.endAt)}
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-[var(--ds-border)] pt-3 text-[13px]">
                        <span className="text-[var(--ds-text-2)]">
                          <span className="font-semibold tnum text-[var(--ds-text)]">
                            {c.total}
                          </span>{" "}
                          gönderi
                        </span>
                        <span className="text-[var(--ds-text-2)]">
                          Erişim{" "}
                          <span className="font-semibold tnum text-[var(--ds-text)]">
                            {c.reach > 0 ? formatCompact(c.reach) : "—"}
                          </span>
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {campaigns.length > 0 && visible.length === 0 && (
          <Card padded={false}>
            <EmptyState title="Bu filtrede kampanya yok." />
          </Card>
        )}

        {/* kampanya şablonları */}
        <Card>
          <CardHeader title="Kampanya şablonları" />
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {TEMPLATES.map((t) => {
              const Icon = t.icon;
              return (
                <div
                  key={t.name}
                  className="flex flex-col gap-3 rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] p-4"
                >
                  <div className="grid h-10 w-10 place-items-center rounded-[11px] bg-[var(--ds-panel-2)] text-[var(--ds-text-2)]">
                    <Icon size={20} weight="regular" />
                  </div>
                  <div className="flex-1">
                    <div className="text-[14.5px] font-semibold text-[var(--ds-text)]">
                      {t.name}
                    </div>
                    <div className="mt-0.5 text-[12.5px] leading-snug text-[var(--ds-text-3)]">
                      {t.desc}
                    </div>
                  </div>
                  <DsButton
                    size="sm"
                    variant="secondary"
                    className="w-full"
                    disabled={busy}
                    onClick={() => startTemplate(t.name)}
                  >
                    <Plus size={15} weight="bold" /> Başlat
                  </DsButton>
                </div>
              );
            })}
          </div>
        </Card>
      </PageBody>

      {/* yeni kampanya modalı */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/30 p-4">
          <div className="w-full max-w-md rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)] bg-[var(--ds-panel)] p-5 shadow-[var(--ds-shadow-pop)]">
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-semibold tracking-[-0.01em] text-[var(--ds-text)]">
                Yeni kampanya
              </h3>
              <IconButton size="sm" onClick={() => setModalOpen(false)}>
                <X size={18} />
              </IconButton>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <FieldLabel htmlFor="c-name">İsim</FieldLabel>
                <Input
                  id="c-name"
                  value={fName}
                  onChange={(e) => setFName(e.target.value)}
                  placeholder="Kampanya adı"
                />
              </div>
              <div>
                <FieldLabel htmlFor="c-goal">Hedef (opsiyonel)</FieldLabel>
                <Input
                  id="c-goal"
                  value={fGoal}
                  onChange={(e) => setFGoal(e.target.value)}
                  placeholder="ör. 50K erişim"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel htmlFor="c-start">Başlangıç</FieldLabel>
                  <Input
                    id="c-start"
                    type="date"
                    value={fStart}
                    onChange={(e) => setFStart(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel htmlFor="c-end">Bitiş</FieldLabel>
                  <Input
                    id="c-end"
                    type="date"
                    value={fEnd}
                    onChange={(e) => setFEnd(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <DsButton size="sm" variant="secondary" onClick={() => setModalOpen(false)}>
                Vazgeç
              </DsButton>
              <DsButton
                size="sm"
                disabled={busy || !fName || !fStart || !fEnd}
                onClick={submitNew}
              >
                Oluştur
              </DsButton>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
