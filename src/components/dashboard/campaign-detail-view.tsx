"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarBlank,
  Eye,
  PaperPlaneTilt,
  Clock,
  Plus,
  Trash,
} from "@phosphor-icons/react";
import { StatusPill } from "@/components/dashboard/primitives";
import { PlatformLogo, type PlatformKey } from "@/components/brand/platform-logos";
import { type PostStatus } from "@/lib/mock";
import { formatCompact, trNumber } from "@/lib/utils";
import {
  PageHeader,
  PageBody,
  Card,
  CardHeader,
  StatRow,
  StatTile,
  ListRow,
  EmptyState,
  Badge,
  DsButton,
} from "@/components/ds";
import { deleteCampaign } from "@/lib/actions/manage";
import { type CampaignV } from "@/components/dashboard/campaigns-view";

const pk = (s: string) => s as PlatformKey;
const ps = (s: string) => s as PostStatus;

const TODAY = new Date("2026-06-19");

type CampaignStatus = "active" | "scheduled" | "done";

const STATUS_BADGE: Record<CampaignStatus, { tone: "green" | "accent" | "neutral"; label: string }> = {
  active: { tone: "green", label: "Aktif" },
  scheduled: { tone: "accent", label: "Planlı" },
  done: { tone: "neutral", label: "Tamamlandı" },
};

function deriveStatus(c: CampaignV): CampaignStatus {
  const start = new Date(c.startAt);
  const end = new Date(c.endAt);
  if (start > TODAY) return "scheduled";
  if (end < TODAY) return "done";
  return "active";
}

function daysLeft(endDate: string): number {
  const end = new Date(endDate);
  const diff = Math.ceil((end.getTime() - TODAY.getTime()) / 86_400_000);
  return Math.max(0, diff);
}

function formatRange(start: string, end: string): string {
  const fmt = (d: string) =>
    new Date(d).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
  return `${fmt(start)} – ${fmt(end)}`;
}

export function CampaignDetailView({ campaign }: { campaign: CampaignV }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);

  const status = deriveStatus(campaign);
  const badge = STATUS_BADGE[status];
  const progress =
    campaign.total > 0 ? (campaign.published / campaign.total) * 100 : 0;

  async function onDelete() {
    if (busy) return;
    setBusy(true);
    await deleteCampaign(campaign.id);
    router.push("/dashboard/campaigns");
  }

  return (
    <>
      <PageHeader
        title={campaign.name}
        description="Kampanya detayı"
        actions={
          <>
            <Link href="/dashboard/composer">
              <DsButton size="sm" variant="secondary">
                <Plus size={16} weight="bold" /> Gönderi ekle
              </DsButton>
            </Link>
            <DsButton size="sm" variant="secondary" disabled={busy} onClick={onDelete}>
              <Trash size={16} /> Kampanyayı sil
            </DsButton>
          </>
        }
      />

      <PageBody width="default" className="max-w-[980px] space-y-6">
        {/* özet kartı */}
        <Card padded={false} className="overflow-hidden">
          <div
            className="h-24 w-full"
            style={{
              background: `linear-gradient(135deg, ${campaign.color}, color-mix(in srgb, ${campaign.color} 55%, #000))`,
            }}
          />
          <div className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-[20px] font-semibold tracking-[-0.01em] text-[var(--ds-text)]">
                    {campaign.name}
                  </h2>
                  <Badge tone={badge.tone}>{badge.label}</Badge>
                </div>
                <div className="mt-1.5 flex items-center gap-2 text-[13px] text-[var(--ds-text-3)]">
                  <CalendarBlank size={14} />
                  {formatRange(campaign.startAt, campaign.endAt)}
                </div>
                {campaign.goal && (
                  <div className="mt-1 text-[13px] text-[var(--ds-text-2)]">
                    Hedef: {campaign.goal}
                  </div>
                )}
              </div>
              <div className="shrink-0 text-right">
                <div className="text-[24px] font-semibold tracking-[-0.02em] text-[var(--ds-text)] tnum">
                  {daysLeft(campaign.endAt)}
                </div>
                <div className="text-[12px] text-[var(--ds-text-3)]">gün kaldı</div>
              </div>
            </div>

            {/* ilerleme */}
            <div className="mt-5">
              <div className="mb-1.5 flex items-center justify-between text-[13px]">
                <span className="font-medium text-[var(--ds-text-2)]">
                  Yayın ilerlemesi
                </span>
                <span className="font-semibold tnum text-[var(--ds-text)]">
                  {campaign.published} / {campaign.total} gönderi
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-[var(--ds-panel-2)]">
                <div
                  className="h-full rounded-full bg-[var(--color-accent)]"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </Card>

        {/* özet KPI şeridi */}
        <StatRow className="!grid-cols-2 sm:!grid-cols-2">
          <StatTile label="Toplam erişim" value={trNumber(campaign.reach)} icon={Eye} />
          <StatTile label="Gönderi" value={campaign.total} icon={PaperPlaneTilt} />
        </StatRow>

        {/* gönderiler */}
        <Card padded={false}>
          <div className="p-5 pb-0">
            <CardHeader title="Gönderiler" />
          </div>

          {campaign.posts.length === 0 ? (
            <EmptyState
              icon={PaperPlaneTilt}
              title="Bu kampanyada henüz gönderi yok"
              action={
                <Link href="/dashboard/composer">
                  <DsButton size="sm">
                    <Plus size={16} weight="bold" /> Gönderi ekle
                  </DsButton>
                </Link>
              }
            />
          ) : (
            <div className="mt-2 divide-y divide-[var(--ds-border-faint)]">
              {campaign.posts.map((p) => {
                const date = p.scheduledAt ?? p.publishedAt;
                const dateLabel = date
                  ? new Date(date).toLocaleString("tr-TR", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "Tarih yok";
                return (
                  <ListRow
                    key={p.id}
                    leading={
                      p.media ? (
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-[10px]">
                          <Image src={p.media} alt="" fill className="object-cover" sizes="48px" />
                        </div>
                      ) : (
                        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-[10px] bg-[var(--ds-panel-2)] text-[var(--ds-text-3)]">
                          <PaperPlaneTilt size={18} />
                        </div>
                      )
                    }
                    title={p.caption}
                    subtitle={
                      <span className="flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <Clock size={12} />
                          {dateLabel}
                        </span>
                        {p.reach > 0 && (
                          <span className="flex items-center gap-1 tnum">
                            <Eye size={12} />
                            {formatCompact(p.reach)}
                          </span>
                        )}
                      </span>
                    }
                    trailing={
                      <div className="flex items-center gap-3">
                        <div className="flex -space-x-1">
                          {p.platforms.map((pf) => (
                            <PlatformLogo
                              key={pf}
                              platform={pk(pf)}
                              size={20}
                              className="rounded-full ring-1.5 ring-white"
                            />
                          ))}
                        </div>
                        <StatusPill status={ps(p.status)} />
                      </div>
                    }
                  />
                );
              })}
            </div>
          )}
        </Card>
      </PageBody>
    </>
  );
}
