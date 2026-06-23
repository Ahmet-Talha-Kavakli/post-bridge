"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Eye,
  Heart,
  UserPlus,
  PaperPlaneTilt,
  Sparkle,
  ArrowRight,
  WarningCircle,
  CheckCircle,
  Clock,
  Circle,
  X,
  PlugsConnected,
  CalendarPlus,
  UsersThree,
  Key,
} from "@phosphor-icons/react";
import { Topbar } from "@/components/dashboard/topbar";
import { StatusPill } from "@/components/dashboard/primitives";
import { PlatformLogo, type PlatformKey } from "@/components/brand/platform-logos";
import { AreaChartMini } from "@/components/dashboard/area-chart";
import type { PostView } from "@/lib/queries";
import type { PostStatus } from "@/lib/mock";
import { Card, CardHeader } from "@/components/ds/card";
import { StatTile, StatRow } from "@/components/ds/stat";
import { EmptyState } from "@/components/ds/empty";
import { DsButton } from "@/components/ds/button";
import { cn } from "@/lib/utils";

const pk = (s: string) => s as PlatformKey;
const ps = (s: string) => s as PostStatus;

interface InboxView {
  id: string;
  platform: string;
  author: string;
  text: string;
  unread: boolean;
  receivedAt: string;
}
interface AccountView {
  id: string;
  platform: string;
  handle: string;
  status: string;
}
interface Stats {
  followers: number;
  totalReach: number;
  engagementRate: number;
  scheduled: number;
  needsApproval: number;
  failed: number;
  accounts: number;
}

function fmt(n: number) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(".", ",") + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1).replace(".", ",") + "B";
  return n.toLocaleString("tr-TR");
}

const AVATAR_COLORS = ["#ff6b6b", "#4dabf7", "#9775fa", "#20c997", "#ff922b", "#f06595"];

/* ---------- Başlangıç checklist'i — gerçek veriden hesaplanır ---------- */
const ONBOARDING_KEY = "postly:onboarding-dismissed";

function OnboardingChecklist({
  accounts,
  posts,
}: {
  accounts: AccountView[];
  posts: PostView[];
}) {
  const [dismissed, setDismissed] = React.useState(true);
  const [mounted, setMounted] = React.useState(false);

  // localStorage'dan oku — hydration güvenli (önce mounted bekle)
  React.useEffect(() => {
    setMounted(true);
    try {
      setDismissed(window.localStorage.getItem(ONBOARDING_KEY) === "1");
    } catch {
      setDismissed(false);
    }
  }, []);

  function dismiss() {
    setDismissed(true);
    try {
      window.localStorage.setItem(ONBOARDING_KEY, "1");
    } catch {
      // sessizce yok say
    }
  }

  const hasAccount = accounts.length > 0;
  const hasPost = posts.some(
    (p) =>
      p.status === "scheduled" ||
      p.status === "published" ||
      p.status === "needs_approval",
  );

  // Tamamlanma sinyali olmayan adımlar "yapılacak bağlantısı" olarak kalır.
  const steps: {
    key: string;
    label: string;
    href: string;
    icon: React.ElementType;
    done: boolean;
    trackable: boolean;
  }[] = [
    {
      key: "account",
      label: "Hesap bağla",
      href: "/dashboard/settings",
      icon: PlugsConnected,
      done: hasAccount,
      trackable: true,
    },
    {
      key: "post",
      label: "İlk gönderini planla",
      href: "/dashboard/composer",
      icon: PaperPlaneTilt,
      done: hasPost,
      trackable: true,
    },
    {
      key: "queue",
      label: "Yayın saati ekle",
      href: "/dashboard/queue",
      icon: CalendarPlus,
      done: false,
      trackable: false,
    },
    {
      key: "team",
      label: "Ekip üyesi davet et",
      href: "/dashboard/team",
      icon: UsersThree,
      done: false,
      trackable: false,
    },
    {
      key: "apikey",
      label: "API anahtarı oluştur",
      href: "/dashboard/settings",
      icon: Key,
      done: false,
      trackable: false,
    },
  ];

  const total = steps.length;
  const completed = steps.filter((s) => s.done).length;
  const pct = Math.round((completed / total) * 100);

  // Tamamlanmamışsa, dismiss edilmemişse ve mount olmuşsa göster.
  if (!mounted || dismissed || completed >= total) return null;

  // ring geometrisi
  const r = 18;
  const c = 2 * Math.PI * r;
  const dash = (pct / 100) * c;

  return (
    <Card padded={false}>
      <div className="flex items-center gap-4 p-5 pb-4">
        {/* progress ring */}
        <div className="relative grid h-12 w-12 shrink-0 place-items-center">
          <svg width="48" height="48" viewBox="0 0 48 48" className="-rotate-90">
            <circle
              cx="24"
              cy="24"
              r={r}
              fill="none"
              stroke="var(--ds-border)"
              strokeWidth="4"
            />
            <circle
              cx="24"
              cy="24"
              r={r}
              fill="none"
              stroke="var(--color-accent)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${dash} ${c}`}
              className="transition-[stroke-dasharray] duration-500 [transition-timing-function:var(--ease-out-apple)]"
            />
          </svg>
          <span className="absolute text-[11px] font-bold text-[var(--ds-text)] tnum">
            {completed}/{total}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <CardHeader
            title="Başlangıç"
            description="Postly'den en iyi şekilde yararlanmak için bu adımları tamamla."
          />
        </div>
        <button
          onClick={dismiss}
          aria-label="Başlangıç listesini gizle"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[var(--ds-text-3)] transition-colors hover:bg-[var(--ds-bg-subtle)]"
        >
          <X size={16} weight="bold" />
        </button>
      </div>
      <div className="divide-y divide-[var(--ds-border-faint)] border-t border-[var(--ds-border-faint)]">
        {steps.map((s) => (
          <Link
            key={s.key}
            href={s.href}
            className="group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-[var(--color-fill)]"
          >
            {s.done ? (
              <CheckCircle
                size={22}
                weight="fill"
                className="shrink-0 text-[var(--color-green)]"
              />
            ) : (
              <Circle size={22} className="shrink-0 text-[var(--ds-text-4)]" />
            )}
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[var(--ds-radius-sm)] bg-[var(--ds-bg-subtle)] text-[var(--ds-text-3)]">
              <s.icon size={16} weight="bold" />
            </span>
            <span
              className={cn(
                "min-w-0 flex-1 text-[14px] font-medium",
                s.done
                  ? "text-[var(--ds-text-4)] line-through"
                  : "text-[var(--ds-text)]",
              )}
            >
              {s.label}
            </span>
            {!s.done && (
              <ArrowRight
                size={16}
                className="shrink-0 text-[var(--ds-text-4)] transition-transform group-hover:translate-x-0.5"
              />
            )}
          </Link>
        ))}
      </div>
    </Card>
  );
}

export function OverviewView({
  brandName,
  posts,
  inbox,
  accounts,
  stats,
  series,
}: {
  brandName: string;
  posts: PostView[];
  inbox: InboxView[];
  accounts: AccountView[];
  stats: Stats;
  series: { day: string; value: number }[];
}) {
  const upcoming = posts
    .filter((p) => p.status === "scheduled" || p.status === "needs_approval")
    .slice(0, 4);
  const warnAccounts = accounts.filter((a) => a.status !== "ok");
  const failed = posts.filter((p) => p.status === "failed");
  const unread = inbox.filter((i) => i.unread).slice(0, 4);

  // dürüst, hesaplanmış komut satırı cümlesi
  const today = new Date("2026-06-19").toISOString().slice(0, 10);
  const liveToday = posts.filter(
    (p) => p.status === "published" && p.publishedAt?.slice(0, 10) === today,
  ).length;

  return (
    <>
      <Topbar title="Komuta Merkezi" subtitle="Perşembe, 19 Haziran 2026" />
      <div className="mx-auto w-full max-w-6xl space-y-5 p-6">
        {/* Başlangıç checklist'i — tamamlanınca/gizlenince kendini kaldırır */}
        <OnboardingChecklist accounts={accounts} posts={posts} />

        {/* AI greeting / command strip — gerçek sayılarla */}
        <Link
          href="/dashboard/copilot"
          className="group flex items-center gap-4 rounded-[18px] border border-[var(--color-line-2)] bg-[var(--color-ink)] p-4 transition-transform hover:scale-[1.005]"
        >
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-[12px] bg-white/10">
            <Sparkle size={22} weight="fill" className="text-[#5aa9f5]" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[15px] font-semibold text-white">
              {stats.scheduled} planlı gönderi
              {stats.needsApproval > 0 && `, ${stats.needsApproval}'i onay bekliyor`}
              {failed.length > 0 && ` · ${failed.length} başarısız`}.
            </div>
            <div className="mt-0.5 text-[13.5px] text-white/55">
              AI Komuta&apos;ya yaz: &ldquo;Bu haftanın en iyi içeriğini yeniden paylaş&rdquo;
            </div>
          </div>
          <ArrowRight size={20} className="text-white/40 transition-transform group-hover:translate-x-1" />
        </Link>

        {/* dikkat gerekenler — başarısız gönderiler öne çıkar */}
        {failed.length > 0 && (
          <div className="rounded-[18px] border border-[var(--color-red)]/25 bg-[var(--color-red)]/5 p-4">
            <div className="flex items-center gap-2 text-[14px] font-semibold text-[var(--color-red)]">
              <WarningCircle size={18} weight="fill" />
              Dikkat gerekenler
            </div>
            <div className="mt-2.5 space-y-2">
              {failed.map((p) => (
                <Link
                  key={p.id}
                  href={`/dashboard/composer?post=${p.id}`}
                  className="flex items-center gap-3 rounded-[12px] bg-white px-3 py-2.5 text-[13.5px] transition-colors hover:bg-[var(--color-fill)]"
                >
                  <span className="min-w-0 flex-1 truncate text-[var(--color-ink-2)]">
                    {p.caption}
                  </span>
                  <span className="shrink-0 text-[12px] text-[var(--color-red)]">
                    {p.failureReason ?? "Yayın başarısız"}
                  </span>
                  <ArrowRight size={15} className="shrink-0 text-[var(--color-ink-4)]" />
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* stats — DB'den hesaplanmış, hairline-bölünmüş strip (Vercel-grade) */}
        <StatRow>
          <StatTile label="Toplam erişim" value={fmt(stats.totalReach)} icon={Eye} />
          <StatTile
            label="Etkileşim oranı"
            value={`%${stats.engagementRate.toFixed(1).replace(".", ",")}`}
            icon={Heart}
          />
          <StatTile label="Toplam takipçi" value={fmt(stats.followers)} icon={UserPlus} />
          <StatTile label="Planlı gönderi" value={String(stats.scheduled)} icon={PaperPlaneTilt} />
        </StatRow>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader
              title="Etkileşim · Son 14 gün"
              action={<span className="text-[var(--ds-text-sm)] font-medium text-[var(--ds-text-4)]">Tüm platformlar</span>}
            />
            <div className="mt-3">
              <AreaChartMini data={series} height={200} />
            </div>
          </Card>

          <Card>
            <CardHeader title="Hesap durumu" className="mb-3" />
            <div className="space-y-2.5">
              {warnAccounts.length === 0 ? (
                <div className="flex items-center gap-2 text-[14px] text-[#1a7431]">
                  <CheckCircle size={18} weight="fill" /> Tüm hesaplar sağlıklı
                </div>
              ) : (
                warnAccounts.map((a) => (
                  <Link
                    key={a.id}
                    href="/dashboard/settings"
                    className="flex items-center gap-3 rounded-[10px] px-1 py-1 transition-colors hover:bg-[var(--color-fill)]"
                  >
                    <PlatformLogo platform={pk(a.platform)} size={28} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13.5px] font-semibold text-[var(--color-ink)]">{a.handle}</div>
                      <div className="text-[12px] text-[var(--color-ink-4)]">
                        {a.status === "down" ? "Bağlantı koptu" : "Yeniden yetkilendir"}
                      </div>
                    </div>
                    <WarningCircle
                      size={18}
                      weight="fill"
                      className={a.status === "down" ? "text-[var(--color-red)]" : "text-[var(--color-orange)]"}
                    />
                  </Link>
                ))
              )}
              <div className="border-t border-[var(--ds-border)] pt-2.5 text-[var(--ds-text-base)]">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--ds-text-3)]">Bağlı hesap</span>
                  <span className="font-semibold text-[var(--ds-text)] tnum">{stats.accounts}</span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card padded={false} className="lg:col-span-2">
            <div className="flex items-center justify-between p-5 pb-3">
              <CardHeader title="Yaklaşan gönderiler" />
              <Link href="/dashboard/calendar">
                <DsButton variant="ghost" size="sm">Takvimi aç</DsButton>
              </Link>
            </div>
            <div className="divide-y divide-[var(--ds-border-faint)]">
              {upcoming.length === 0 ? (
                <EmptyState
                  title="Planlı gönderi yok"
                  action={
                    <Link href="/dashboard/composer">
                      <DsButton size="sm">İlk gönderini oluştur</DsButton>
                    </Link>
                  }
                />
              ) : (
                  upcoming.map((p) => (
                    <Link
                      key={p.id}
                      href={`/dashboard/composer?post=${p.id}`}
                      className="flex items-center gap-3.5 px-5 py-3.5 transition-colors hover:bg-[var(--color-fill)]"
                    >
                      {p.media ? (
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-[10px]">
                          <Image src={p.media} alt="" fill className="object-cover" sizes="48px" />
                        </div>
                      ) : (
                        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-[10px] bg-[var(--color-fill)] text-[var(--color-ink-4)]">
                          <PaperPlaneTilt size={18} />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[14px] font-medium text-[var(--color-ink)]">{p.caption}</div>
                        <div className="mt-1 flex items-center gap-2">
                          <div className="flex -space-x-1">
                            {p.platforms.map((pf) => (
                              <PlatformLogo key={pf} platform={pk(pf)} size={16} className="rounded-full ring-1.5 ring-white" />
                            ))}
                          </div>
                          {p.scheduledAt && (
                            <span className="flex items-center gap-1 text-[12px] text-[var(--color-ink-4)]">
                              <Clock size={12} />
                              {new Date(p.scheduledAt).toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                            </span>
                          )}
                        </div>
                      </div>
                    <StatusPill status={ps(p.status)} />
                  </Link>
                ))
              )}
            </div>
          </Card>

          <Card padded={false}>
            <div className="flex items-center justify-between p-5 pb-3">
              <CardHeader title="Bekleyen yanıtlar" />
              <Link href="/dashboard/inbox">
                <DsButton variant="ghost" size="sm">Tümü</DsButton>
              </Link>
            </div>
            <div className="divide-y divide-[var(--ds-border-faint)]">
              {unread.length === 0 ? (
                <EmptyState title="Bekleyen yanıt yok" description="Tüm mesajlara yanıt verildi." />
              ) : (
                unread.map((t, idx) => (
                  <Link
                    key={t.id}
                    href="/dashboard/inbox"
                    className="flex items-start gap-3 px-5 py-3 transition-colors hover:bg-[var(--color-fill)]"
                  >
                    <div className="relative shrink-0">
                      <div
                        className="grid h-8 w-8 place-items-center rounded-full text-[12px] font-bold text-white"
                        style={{ background: AVATAR_COLORS[idx % AVATAR_COLORS.length] }}
                      >
                        {t.author[0].toUpperCase()}
                      </div>
                      <PlatformLogo platform={pk(t.platform)} size={14} className="absolute -bottom-0.5 -right-0.5 rounded-full ring-2 ring-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="truncate text-[13px] font-semibold text-[var(--color-ink)]">{t.author}</span>
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-[12.5px] text-[var(--color-ink-3)]">{t.text}</p>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
