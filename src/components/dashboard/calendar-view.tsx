"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { CaretLeft, CaretRight, Plus } from "@phosphor-icons/react";
import { StatusPill } from "@/components/dashboard/primitives";
import { PlatformLogo, type PlatformKey } from "@/components/brand/platform-logos";
import { CalendarFiller } from "@/components/dashboard/calendar-filler";
import { reschedulePost } from "@/lib/actions/posts";
import type { PostView } from "@/lib/queries";
import type { PostStatus } from "@/lib/mock";
import { cn } from "@/lib/utils";
import { PageHeader, PageBody } from "@/components/ds/page";
import { Card, CardHeader } from "@/components/ds/card";
import { Segmented } from "@/components/ds/segmented";
import { IconButton, DsButton } from "@/components/ds/button";
import { EmptyState } from "@/components/ds/empty";
import { useToast } from "@/components/ds/toast";

type View = "month" | "week" | "list";

const pk = (s: string) => s as PlatformKey;
const ps = (s: string) => s as PostStatus;

const WEEKDAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const MONTHS = [
  "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
  "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık",
];

const TODAY_ISO = "2026-06-19";

const STATUS_CHIP: Record<PostStatus, string> = {
  scheduled:
    "bg-[color-mix(in_srgb,var(--color-accent)_12%,white)] text-[var(--color-accent-ink)] border-[color-mix(in_srgb,var(--color-accent)_22%,white)]",
  published:
    "bg-[color-mix(in_srgb,var(--color-green)_14%,white)] text-[#1a7431] border-[color-mix(in_srgb,var(--color-green)_24%,white)]",
  draft:
    "bg-[var(--color-fill)] text-[var(--color-ink-3)] border-[var(--color-line-2)]",
  needs_approval:
    "bg-[color-mix(in_srgb,var(--color-orange)_15%,white)] text-[#b25e00] border-[color-mix(in_srgb,var(--color-orange)_26%,white)]",
  failed:
    "bg-[color-mix(in_srgb,var(--color-red)_13%,white)] text-[#c0271f] border-[color-mix(in_srgb,var(--color-red)_24%,white)]",
};

// Bir gönderinin takvimde durduğu zaman: planlı ise scheduledAt, değilse publishedAt.
function postDate(p: PostView): Date | null {
  const iso = p.scheduledAt ?? p.publishedAt;
  return iso ? new Date(iso) : null;
}

// Mon=0 … Sun=6 (JS getDay: Sun=0)
function isoDay(date: Date) {
  return (date.getDay() + 6) % 7;
}

function ymd(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const IG_FEED = [
  "/gen/content-fashion.png",
  "/gen/content-coffee.png",
  "/gen/content-desk.png",
  "/gen/content-travel.png",
  "/gen/content-product.png",
  "/gen/content-food.png",
];

export function CalendarView({ posts }: { posts: PostView[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [view, setView] = React.useState<View>("month");
  // İlk planlanmış gönderinin ayını başlangıç al, yoksa bugünün ayı.
  const initialMonth = React.useMemo(() => {
    const first = posts.map(postDate).find((d): d is Date => d != null);
    const base = first ?? new Date(TODAY_ISO);
    return new Date(base.getFullYear(), base.getMonth(), 1);
  }, [posts]);
  const [viewMonth, setViewMonth] = React.useState<Date>(initialMonth);
  const [pending, setPending] = React.useState(false);

  // Görünür aydaki gönderiler, gün (YYYY-MM-DD) → gönderiler.
  const postsByDate = React.useMemo(() => {
    const map = new Map<string, PostView[]>();
    for (const p of posts) {
      const d = postDate(p);
      if (!d) continue;
      const key = ymd(d);
      const arr = map.get(key) ?? [];
      arr.push(p);
      map.set(key, arr);
    }
    return map;
  }, [posts]);

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const leading = isoDay(new Date(year, month, 1));

  // hücreler: her hücre ya gün için Date ya da null
  const cells: (Date | null)[] = [];
  for (let i = 0; i < leading; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
  while (cells.length % 7 !== 0) cells.push(null);

  function gotoMonth(delta: number) {
    setViewMonth((m) => new Date(m.getFullYear(), m.getMonth() + delta, 1));
  }

  async function handleDropOn(dateKey: string, postId: string) {
    const post = posts.find((p) => p.id === postId);
    if (!post) return;
    const cur = postDate(post);
    // Saat bilgisini koru, sadece günü değiştir.
    const time = cur ? cur.toTimeString().slice(0, 8) : "12:00:00";
    const newISO = `${dateKey}T${time}`;
    setPending(true);
    const res = await reschedulePost(postId, newISO);
    setPending(false);
    if (res.ok) {
      toast("Gönderi yeniden planlandı");
      router.refresh();
    } else {
      toast("Yeniden planlama başarısız", "error");
    }
  }

  function openPost(id: string) {
    router.push(`/dashboard/composer?post=${id}`);
  }

  function newPostOn(dateKey?: string) {
    router.push(dateKey ? `/dashboard/composer?date=${dateKey}` : "/dashboard/composer");
  }

  function gotoToday() {
    setViewMonth(() => {
      const t = new Date(TODAY_ISO);
      return new Date(t.getFullYear(), t.getMonth(), 1);
    });
  }

  return (
    <>
      <PageHeader
        title="Takvim"
        description={`${MONTHS[month]} ${year}`}
        actions={
          <>
            <Segmented
              options={[
                { value: "month", label: "Ay" },
                { value: "week", label: "Hafta" },
                { value: "list", label: "Liste" },
              ]}
              value={view}
              onChange={(v) => setView(v as View)}
              size="sm"
            />
            {view !== "list" && (
              <>
                <DsButton variant="secondary" size="sm" onClick={gotoToday}>
                  Bugüne git
                </DsButton>
                <div className="flex items-center gap-1">
                  <IconButton size="sm" aria-label="Önceki ay" onClick={() => gotoMonth(-1)}>
                    <CaretLeft size={15} weight="bold" />
                  </IconButton>
                  <IconButton size="sm" aria-label="Sonraki ay" onClick={() => gotoMonth(1)}>
                    <CaretRight size={15} weight="bold" />
                  </IconButton>
                </div>
              </>
            )}
          </>
        }
      />

      <PageBody className="space-y-5">
        {/* AI gap filler */}
        <CalendarFiller />

        {view === "list" ? (
          <ListView posts={posts} onOpen={openPost} />
        ) : view === "week" ? (
          <WeekView
            postsByDate={postsByDate}
            onOpen={openPost}
            onDrop={handleDropOn}
            onNew={newPostOn}
          />
        ) : (
          <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
            <MonthGrid
              cells={cells}
              postsByDate={postsByDate}
              onOpen={openPost}
              onDrop={handleDropOn}
              onNew={newPostOn}
              disabled={pending}
            />

            {/* IG feed preview */}
            <Card>
              <CardHeader
                title="Instagram feed önizleme"
                description="Planlananlar yayınlandığında akış böyle görünecek."
                className="mb-3"
              />
              <div className="grid grid-cols-3 gap-1 overflow-hidden rounded-[var(--ds-radius)]">
                {IG_FEED.map((src, i) => (
                  <div key={i} className="relative aspect-square">
                    <Image
                      src={src}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="100px"
                    />
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}
      </PageBody>
    </>
  );
}

/* ---------- chip (draggable) ---------- */

function PostChip({
  post,
  compact,
  onOpen,
}: {
  post: PostView;
  compact?: boolean;
  onOpen: (id: string) => void;
}) {
  const d = postDate(post);
  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", post.id);
        e.dataTransfer.effectAllowed = "move";
      }}
      onClick={() => onOpen(post.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter") onOpen(post.id);
      }}
      className={cn(
        "cursor-pointer rounded-[7px] border px-1.5 py-1 transition-shadow hover:shadow-[var(--shadow-sm)]",
        STATUS_CHIP[ps(post.status)],
        compact ? "" : "p-1.5",
      )}
    >
      {compact ? (
        <div className="flex items-center gap-1 text-[11px] font-medium">
          <PlatformLogo platform={pk(post.platforms[0] ?? "instagram")} size={12} className="shrink-0" />
          <span className="truncate">{post.caption}</span>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-1">
            <PlatformLogo platform={pk(post.platforms[0] ?? "instagram")} size={13} />
            <span className="text-[10.5px] font-semibold">
              {d?.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }) ?? ""}
            </span>
          </div>
          <p className="mt-1 line-clamp-2 text-[11px] font-medium leading-snug">{post.caption}</p>
        </>
      )}
    </div>
  );
}

/* ---------- Month grid ---------- */

function MonthGrid({
  cells,
  postsByDate,
  onOpen,
  onDrop,
  onNew,
  disabled,
}: {
  cells: (Date | null)[];
  postsByDate: Map<string, PostView[]>;
  onOpen: (id: string) => void;
  onDrop: (dateKey: string, postId: string) => void;
  onNew: (dateKey?: string) => void;
  disabled?: boolean;
}) {
  const [overKey, setOverKey] = React.useState<string | null>(null);
  return (
    <Card padded={false} className="overflow-hidden">
      {/* weekday header */}
      <div className="grid grid-cols-7 border-b border-[var(--ds-border)]">
        {WEEKDAYS.map((d) => (
          <div
            key={d}
            className="ds-eyebrow px-3 py-2.5 text-center"
          >
            {d}
          </div>
        ))}
      </div>

      {/* cells */}
      <div className="grid grid-cols-7">
        {cells.map((date, i) => {
          const key = date ? ymd(date) : null;
          const isToday = key === TODAY_ISO;
          const dayPosts = key ? postsByDate.get(key) ?? [] : [];
          const isOver = key != null && key === overKey;
          return (
            <div
              key={i}
              onDragOver={(e) => {
                if (!key || disabled) return;
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
                if (overKey !== key) setOverKey(key);
              }}
              onDragLeave={() => {
                if (key && overKey === key) setOverKey(null);
              }}
              onDrop={(e) => {
                if (!key || disabled) return;
                e.preventDefault();
                const id = e.dataTransfer.getData("text/plain");
                setOverKey(null);
                if (id) onDrop(key, id);
              }}
              className={cn(
                "group min-h-[100px] border-b border-r border-[var(--ds-border-faint)] p-1.5",
                (i + 1) % 7 === 0 && "border-r-0",
                !date && "bg-[var(--ds-bg-subtle)]",
                isOver && "bg-[color-mix(in_srgb,var(--color-accent)_8%,white)] ring-1 ring-inset ring-[var(--color-accent)]",
              )}
            >
              {date && (
                <>
                  <div className="mb-1 flex items-center justify-between">
                    {dayPosts.length === 0 && (
                      <button
                        onClick={() => onNew(key!)}
                        aria-label="Bu güne gönderi ekle"
                        className="grid h-5 w-5 place-items-center rounded-full text-[var(--color-ink-4)] opacity-0 transition-opacity hover:bg-[var(--color-fill)] hover:text-[var(--color-accent)] group-hover:opacity-100"
                      >
                        <Plus size={13} weight="bold" />
                      </button>
                    )}
                    <span
                      className={cn(
                        "ml-auto grid h-6 w-6 place-items-center rounded-full text-[12px] font-semibold tnum",
                        isToday
                          ? "bg-[var(--color-accent)] text-white ring-2 ring-[color-mix(in_srgb,var(--color-accent)_25%,white)]"
                          : "text-[var(--ds-text-3)]",
                      )}
                    >
                      {date.getDate()}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {dayPosts.map((p) => (
                      <PostChip key={p.id} post={p} compact onOpen={onOpen} />
                    ))}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

/* ---------- Week view (week containing the view month's reference / today) ---------- */

function WeekView({
  postsByDate,
  onOpen,
  onDrop,
  onNew,
}: {
  postsByDate: Map<string, PostView[]>;
  onOpen: (id: string) => void;
  onDrop: (dateKey: string, postId: string) => void;
  onNew: (dateKey?: string) => void;
}) {
  const [overKey, setOverKey] = React.useState<string | null>(null);
  const [anchor, setAnchor] = React.useState<Date>(() => new Date(TODAY_ISO));

  // Pazartesi başlangıçlı 7 gün.
  const monday = new Date(anchor);
  monday.setDate(anchor.getDate() - isoDay(anchor));
  const days: Date[] = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-1.5">
        <IconButton
          size="sm"
          aria-label="Önceki hafta"
          onClick={() => setAnchor((a) => { const n = new Date(a); n.setDate(a.getDate() - 7); return n; })}
        >
          <CaretLeft size={15} weight="bold" />
        </IconButton>
        <IconButton
          size="sm"
          aria-label="Sonraki hafta"
          onClick={() => setAnchor((a) => { const n = new Date(a); n.setDate(a.getDate() + 7); return n; })}
        >
          <CaretRight size={15} weight="bold" />
        </IconButton>
        <span className="ml-2 text-[var(--ds-text-md)] font-medium text-[var(--ds-text-3)] tnum">
          {days[0].toLocaleDateString("tr-TR", { day: "numeric", month: "short" })} –{" "}
          {days[6].toLocaleDateString("tr-TR", { day: "numeric", month: "short" })}
        </span>
      </div>

      <Card padded={false} className="overflow-hidden">
        <div className="grid grid-cols-7">
          {days.map((date, i) => {
            const key = ymd(date);
            const dayPosts = postsByDate.get(key) ?? [];
            const isToday = key === TODAY_ISO;
            const isOver = key === overKey;
            return (
              <div
                key={key}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  if (overKey !== key) setOverKey(key);
                }}
                onDragLeave={() => { if (overKey === key) setOverKey(null); }}
                onDrop={(e) => {
                  e.preventDefault();
                  const id = e.dataTransfer.getData("text/plain");
                  setOverKey(null);
                  if (id) onDrop(key, id);
                }}
                className={cn(
                  "group min-h-[280px] border-r border-[var(--ds-border-faint)] p-2",
                  i === 6 && "border-r-0",
                  isOver && "bg-[color-mix(in_srgb,var(--color-accent)_8%,white)] ring-1 ring-inset ring-[var(--color-accent)]",
                )}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="ds-eyebrow">
                    {WEEKDAYS[i]}
                  </span>
                  <span
                    className={cn(
                      "grid h-6 w-6 place-items-center rounded-full text-[12px] font-semibold tnum",
                      isToday ? "bg-[var(--color-accent)] text-white" : "text-[var(--ds-text-3)]",
                    )}
                  >
                    {date.getDate()}
                  </span>
                </div>
                <div className="space-y-1.5">
                  {dayPosts.map((p) => (
                    <PostChip key={p.id} post={p} onOpen={onOpen} />
                  ))}
                  {dayPosts.length === 0 && (
                    <button
                      onClick={() => onNew(key)}
                      className="grid h-9 w-full place-items-center rounded-[var(--ds-radius-sm)] border border-dashed border-[var(--ds-border)] text-[var(--ds-text-4)] opacity-0 transition-opacity hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] group-hover:opacity-100"
                    >
                      <Plus size={15} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

/* ---------- List view ---------- */

function ListView({ posts, onOpen }: { posts: PostView[]; onOpen: (id: string) => void }) {
  const sorted = [...posts].sort((a, b) => {
    const da = postDate(a)?.getTime() ?? 0;
    const db = postDate(b)?.getTime() ?? 0;
    return da - db;
  });
  if (sorted.length === 0) {
    return (
      <Card padded={false}>
        <EmptyState title="Henüz gönderi yok" description="Planladığın gönderiler burada listelenecek." />
      </Card>
    );
  }
  return (
    <Card padded={false} className="overflow-hidden">
      <div className="hidden grid-cols-[140px_120px_1fr_140px] gap-4 border-b border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] px-5 py-2.5 sm:grid">
        <span className="ds-eyebrow">Tarih</span>
        <span className="ds-eyebrow">Platform</span>
        <span className="ds-eyebrow">İçerik</span>
        <span className="ds-eyebrow text-right">Durum</span>
      </div>
      <div className="divide-y divide-[var(--ds-border-faint)]">
        {sorted.map((p) => {
          const d = postDate(p);
          return (
            <button
              key={p.id}
              onClick={() => onOpen(p.id)}
              className="ds-row grid w-full grid-cols-1 gap-2 px-5 py-3.5 text-left sm:grid-cols-[140px_120px_1fr_140px] sm:items-center sm:gap-4"
            >
              <span className="text-[var(--ds-text-base)] font-medium text-[var(--ds-text-2)] tnum">
                {d
                  ? d.toLocaleString("tr-TR", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "Tarihsiz"}
              </span>
              <div className="flex -space-x-1">
                {p.platforms.map((pf) => (
                  <PlatformLogo
                    key={pf}
                    platform={pk(pf)}
                    size={20}
                    className="rounded-full ring-2 ring-white"
                  />
                ))}
              </div>
              <span className="truncate text-[var(--ds-text-md)] text-[var(--ds-text)]">
                {p.caption}
              </span>
              <div className="sm:flex sm:justify-end">
                <StatusPill status={ps(p.status)} />
              </div>
            </button>
          );
        })}
      </div>
    </Card>
  );
}
