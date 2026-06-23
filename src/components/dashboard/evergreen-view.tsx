"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowsClockwise,
  Eye,
  Heart,
  RepeatOnce,
  Clock,
  Dna,
  VideoCamera,
  CalendarCheck,
  SquaresFour,
  TextAa,
  Sparkle,
  ArrowRight,
  Timer,
  CalendarX,
  X,
} from "@phosphor-icons/react";
import { Switch } from "@/components/ui/switch";
import { PlatformLogo, type PlatformKey } from "@/components/brand/platform-logos";
import { type PostView } from "@/lib/queries";
import { toggleEvergreen } from "@/lib/actions/posts";
import { setEvergreenExpiry } from "@/lib/actions/queue";
import { cn, formatCompact } from "@/lib/utils";
import {
  PageHeader,
  PageBody,
  Card,
  CardHeader,
  SectionLabel,
  ListRow,
  EmptyState,
  Badge,
  DsButton,
  Segmented,
  Popover,
  useToast,
} from "@/components/ds";

const pk = (s: string) => s as PlatformKey;

type Freq = "weekly" | "monthly";

type PoolItem = {
  post: PostView;
  enabled: boolean;
  freq: Freq;
  recycledCount: number;
  nextDate: string; // ISO
  expiresAt: string | null; // YYYY-MM-DD veya null
  maxShares: number | null;
};

function buildInitialPool(pool: PostView[]): PoolItem[] {
  return pool.map((post, i) => {
    const next = new Date("2026-06-22T19:00:00");
    next.setDate(next.getDate() + i * 7);
    return {
      post,
      enabled: post.evergreen, // DB'den başlat
      freq: i % 2 === 0 ? "weekly" : "monthly",
      // Deterministik "kaç kez paylaşıldı" — erişimden türetilir.
      recycledCount: Math.max(1, Math.round(post.reach / 5000)),
      nextDate: next.toISOString(),
      expiresAt: null,
      maxShares: null,
    };
  });
}

export function EvergreenView({ pool }: { pool: PostView[] }) {
  const [tab, setTab] = React.useState("cycle");

  return (
    <>
      <PageHeader
        title="Evergreen Döngü"
        description="En iyi içeriklerini otomatik tekrar sıraya sok"
        actions={
          <Segmented
            value={tab}
            onChange={setTab}
            options={[
              {
                value: "cycle",
                label: (
                  <span className="inline-flex items-center gap-1.5">
                    <ArrowsClockwise size={14} /> Döngü
                  </span>
                ),
              },
              {
                value: "dna",
                label: (
                  <span className="inline-flex items-center gap-1.5">
                    <Dna size={14} /> İçerik DNA’sı
                  </span>
                ),
              },
            ]}
          />
        }
      />

      <PageBody className="space-y-6">
        {tab === "cycle" ? <CycleSection pool={pool} /> : <DnaSection pool={pool} />}
      </PageBody>
    </>
  );
}

/* ============================ SECTION A — Evergreen Döngü ============================ */

function CycleSection({ pool }: { pool: PostView[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [items, setItems] = React.useState<PoolItem[]>(() => buildInitialPool(pool));

  function update(id: string, patch: Partial<PoolItem>) {
    setItems((prev) =>
      prev.map((it) => (it.post.id === id ? { ...it, ...patch } : it)),
    );
  }

  async function onToggle(id: string, on: boolean) {
    // optimistik
    update(id, { enabled: on });
    await toggleEvergreen(id, on);
    toast("Evergreen güncellendi");
    router.refresh();
  }

  async function onSetExpiry(
    id: string,
    next: { expiresAt: string | null; maxShares: number | null },
  ) {
    // optimistik
    update(id, next);
    await setEvergreenExpiry(id, {
      expiresAt: next.expiresAt ? `${next.expiresAt}T00:00:00` : null,
      maxShares: next.maxShares,
    });
    toast(
      next.expiresAt || next.maxShares
        ? "Süre dolumu kaydedildi"
        : "Süre dolumu kaldırıldı",
    );
    router.refresh();
  }

  const active = items.filter((p) => p.enabled);
  const upcoming = [...active].sort(
    (a, b) => +new Date(a.nextDate) - +new Date(b.nextDate),
  );

  if (pool.length === 0) {
    return (
      <Card padded={false}>
        <EmptyState
          icon={ArrowsClockwise}
          title="Henüz yayınlanmış gönderi yok."
          description="Evergreen havuzu yayınlanan içeriklerinden oluşur."
        />
      </Card>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      {/* pool list */}
      <div className="space-y-4">
        <Card className="flex items-start gap-3">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] text-[var(--color-accent-ink)]">
            <ArrowsClockwise size={18} />
          </div>
          <p className="text-[var(--ds-text-base)] leading-relaxed text-[var(--ds-text-2)]">
            Evergreen havuzuna eklediğin gönderiler, takvimde boşluk oluştuğunda
            seçtiğin sıklıkla otomatik yeniden paylaşılır. Sürekli yeni içerik
            üretmeden en iyi parçalarından erişim toplamaya devam et.
          </p>
        </Card>

        <div className="flex items-center justify-between gap-3">
          <SectionLabel>Evergreen havuzu</SectionLabel>
          <p className="text-right text-[var(--ds-text-sm)] leading-snug text-[var(--ds-text-3)]">
            Havuz, en iyi yayınlanmış gönderilerinden otomatik oluşur.
          </p>
        </div>

        <Card padded={false} className="divide-y divide-[var(--ds-border-faint)]">
          {items.map((it) => (
            <PoolRow
              key={it.post.id}
              item={it}
              onUpdate={update}
              onToggle={onToggle}
              onSetExpiry={onSetExpiry}
            />
          ))}
        </Card>
      </div>

      {/* timeline */}
      <div className="lg:sticky lg:top-[88px] lg:self-start">
        <Card>
          <CardHeader title="Sıradaki tekrarlar" className="mb-4" />
          {upcoming.length === 0 ? (
            <p className="rounded-[var(--ds-radius)] bg-[var(--ds-bg-subtle)] px-3 py-4 text-center text-[var(--ds-text-base)] text-[var(--ds-text-3)]">
              Henüz aktif döngü yok. Bir gönderinin tekrarını aç.
            </p>
          ) : (
            <ol className="relative space-y-4 pl-1">
              {upcoming.map((it, i) => {
                const dt = new Date(it.nextDate);
                return (
                  <li key={it.post.id} className="relative flex gap-3">
                    {/* connector */}
                    <div className="flex flex-col items-center">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,var(--color-accent)_12%,white)] text-[var(--color-accent-ink)]">
                        <RepeatOnce size={14} weight="bold" />
                      </span>
                      {i < upcoming.length - 1 && (
                        <span className="mt-1 w-px flex-1 bg-[var(--ds-border)]" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 pb-1">
                      <div className="text-[var(--ds-text-base)] font-semibold text-[var(--ds-text)]">
                        <span className="tnum">
                          {dt.toLocaleDateString("tr-TR", {
                            day: "numeric",
                            month: "long",
                          })}
                        </span>
                        <span className="ml-1 font-normal text-[var(--ds-text-3)] tnum">
                          {dt.toLocaleTimeString("tr-TR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <p className="mt-0.5 line-clamp-1 text-[var(--ds-text-sm)] text-[var(--ds-text-2)]">
                        {it.post.caption}
                      </p>
                      <div className="mt-1 flex items-center gap-1.5">
                        <div className="flex -space-x-1">
                          {it.post.platforms.map((pf) => (
                            <PlatformLogo
                              key={pf}
                              platform={pk(pf)}
                              size={14}
                              className="rounded-full ring-1.5 ring-white"
                            />
                          ))}
                        </div>
                        <Badge tone={it.freq === "weekly" ? "accent" : "neutral"}>
                          {it.freq === "weekly" ? "Haftalık" : "Aylık"}
                        </Badge>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </Card>
      </div>
    </div>
  );
}

function PoolRow({
  item,
  onUpdate,
  onToggle,
  onSetExpiry,
}: {
  item: PoolItem;
  onUpdate: (id: string, patch: Partial<PoolItem>) => void;
  onToggle: (id: string, on: boolean) => void;
  onSetExpiry: (
    id: string,
    next: { expiresAt: string | null; maxShares: number | null },
  ) => void;
}) {
  const { post, enabled, freq, recycledCount, expiresAt, maxShares } = item;
  const hasExpiry = !!expiresAt || maxShares != null;
  const expiryLabel = (() => {
    const parts: string[] = [];
    if (maxShares != null)
      parts.push(`${maxShares} paylaşımda durur`);
    if (expiresAt)
      parts.push(
        new Date(`${expiresAt}T00:00:00`).toLocaleDateString("tr-TR", {
          day: "numeric",
          month: "short",
        }),
      );
    return parts.join(" · ");
  })();

  return (
    <ListRow
      className={cn(
        "transition-colors",
        enabled && "bg-[color-mix(in_srgb,var(--color-accent)_4%,transparent)]",
      )}
      leading={
        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-[var(--ds-radius)] border border-[var(--ds-border)]">
          {post.media && (
            <Image
              src={post.media}
              alt=""
              fill
              className="object-cover"
              sizes="48px"
            />
          )}
        </div>
      }
      title={post.caption}
      subtitle={
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="flex items-center gap-1">
            <Eye size={14} /> <span className="tnum">{formatCompact(post.reach)}</span>
          </span>
          <span className="flex items-center gap-1">
            <Heart size={14} /> <span className="tnum">{formatCompact(post.likes)}</span>
          </span>
          <span className="flex items-center gap-1">
            <RepeatOnce size={14} /> <span className="tnum">{recycledCount}</span> kez paylaşıldı
          </span>
          {hasExpiry && (
            <Badge tone="orange">
              <Timer size={11} weight="fill" /> {expiryLabel}
            </Badge>
          )}
        </span>
      }
      trailing={
        <div className="flex items-center gap-3">
          {/* expiry popover */}
          <ExpiryControl item={item} onSetExpiry={onSetExpiry} />
          {/* frequency selector */}
          <Segmented
            size="sm"
            value={freq}
            onChange={(v) => onUpdate(post.id, { freq: v as Freq })}
            options={[
              { value: "weekly", label: "Haftalık" },
              { value: "monthly", label: "Aylık" },
            ]}
          />
          <Switch checked={enabled} onChange={(v) => onToggle(post.id, v)} />
        </div>
      }
    />
  );
}

function ExpiryControl({
  item,
  onSetExpiry,
}: {
  item: PoolItem;
  onSetExpiry: (
    id: string,
    next: { expiresAt: string | null; maxShares: number | null },
  ) => void;
}) {
  const hasExpiry = !!item.expiresAt || item.maxShares != null;
  const [draftShares, setDraftShares] = React.useState<string>(
    item.maxShares != null ? String(item.maxShares) : "",
  );
  const [draftDate, setDraftDate] = React.useState<string>(item.expiresAt ?? "");

  // dış değişiklikle senkronla
  React.useEffect(() => {
    setDraftShares(item.maxShares != null ? String(item.maxShares) : "");
    setDraftDate(item.expiresAt ?? "");
  }, [item.maxShares, item.expiresAt]);

  return (
    <Popover
      align="end"
      trigger={({ toggle, open }) => (
        <button
          type="button"
          onClick={toggle}
          title="Süre dolumu ayarla"
          className={cn(
            "grid h-8 w-8 place-items-center rounded-[var(--ds-radius)] border transition-colors",
            hasExpiry || open
              ? "border-[color-mix(in_srgb,var(--color-orange)_30%,white)] bg-[color-mix(in_srgb,var(--color-orange)_12%,white)] text-[#b25e00]"
              : "border-[var(--ds-border)] bg-[var(--ds-panel)] text-[var(--ds-text-3)] hover:bg-[var(--ds-bg-subtle)]",
          )}
        >
          <Timer size={16} weight={hasExpiry ? "fill" : "regular"} />
        </button>
      )}
      panelClassName="w-[260px] p-3"
    >
      {({ close }) => (
        <div className="space-y-3">
          <div className="ds-eyebrow">Döngüyü ne zaman durdur?</div>

          <div>
            <label className="mb-1 flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--ds-text-2)]">
              <RepeatOnce size={13} /> X paylaşımdan sonra
            </label>
            <input
              type="number"
              min={1}
              value={draftShares}
              onChange={(e) => setDraftShares(e.target.value)}
              placeholder="örn. 10"
              className="w-full rounded-[var(--ds-radius)] border border-[var(--ds-border-strong)] bg-[var(--ds-panel)] px-2.5 py-1.5 text-[13px] text-[var(--ds-text)] outline-none ds-focus tnum"
            />
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--ds-text-2)]">
              <CalendarX size={13} /> Şu tarihte dur
            </label>
            <input
              type="date"
              value={draftDate}
              onChange={(e) => setDraftDate(e.target.value)}
              className="w-full rounded-[var(--ds-radius)] border border-[var(--ds-border-strong)] bg-[var(--ds-panel)] px-2.5 py-1.5 text-[13px] text-[var(--ds-text)] outline-none ds-focus"
            />
          </div>

          <div className="flex items-center gap-2 pt-0.5">
            <DsButton
              size="sm"
              className="flex-1"
              onClick={() => {
                const shares = draftShares.trim()
                  ? Math.max(1, Math.round(Number(draftShares)))
                  : null;
                onSetExpiry(item.post.id, {
                  expiresAt: draftDate || null,
                  maxShares: Number.isFinite(shares as number) ? shares : null,
                });
                close();
              }}
            >
              Kaydet
            </DsButton>
            {hasExpiry && (
              <button
                type="button"
                onClick={() => {
                  onSetExpiry(item.post.id, { expiresAt: null, maxShares: null });
                  close();
                }}
                className="inline-flex h-8 items-center gap-1 rounded-[var(--ds-radius-sm)] px-2.5 text-[12.5px] font-medium text-[var(--color-red)] transition-colors hover:bg-[var(--ds-bg-subtle)]"
              >
                <X size={13} weight="bold" /> Kaldır
              </button>
            )}
          </div>
        </div>
      )}
    </Popover>
  );
}

/* ============================ SECTION B — İçerik DNA'sı ============================ */

type Insight = {
  icon: React.ElementType;
  text: string;
  stat: string;
  confidence: number;
};

const WEEKDAYS = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];

function engagementRate(p: PostView) {
  return p.reach > 0 ? (p.likes + p.comments) / p.reach : 0;
}

/** Yayınlanmış gönderilerden gerçek içerik DNA'sı çıkarır. */
function computeDna(pool: PostView[]): {
  insights: Insight[];
  suggestion: { icon: React.ElementType; label: string }[];
} {
  const withDate = pool.filter((p) => p.publishedAt);
  const insights: Insight[] = [];
  const suggestion: { icon: React.ElementType; label: string }[] = [];

  // güven = örneklem büyüklüğüne göre (daha çok gönderi → daha yüksek güven)
  const conf = (n: number) => Math.min(95, 45 + Math.round((n / Math.max(1, pool.length)) * 50));

  // 1) En çok erişim getiren format (carousel = çoklu medya, tekil = görsel)
  const carousel = pool.filter((p) => p.mediaUrls.length > 1);
  const single = pool.filter((p) => p.mediaUrls.length === 1);
  if (carousel.length && single.length) {
    const avg = (arr: PostView[]) => arr.reduce((s, p) => s + p.reach, 0) / arr.length;
    const cAvg = avg(carousel);
    const sAvg = avg(single);
    const carouselWins = cAvg >= sAvg;
    const ratio = sAvg > 0 ? cAvg / sAvg : 1;
    insights.push({
      icon: SquaresFour,
      text: carouselWins
        ? `Carousel gönderilerin tekil görsellere göre ortalama ${ratio.toFixed(1).replace(".", ",")}× daha fazla erişiyor`
        : `Tekil görsel gönderilerin carousel'lerden daha geniş erişiyor`,
      stat: carouselWins ? "Carousel önde" : "Tekil görsel önde",
      confidence: conf(carousel.length + single.length),
    });
    suggestion.push({ icon: SquaresFour, label: carouselWins ? "Carousel formatı" : "Tekil güçlü görsel" });
  } else if (pool.length) {
    // tek format hakim
    const dominant = carousel.length >= single.length ? "carousel" : "tekil görsel";
    insights.push({
      icon: SquaresFour,
      text: `Yayınlarının çoğu ${dominant} formatında — çeşitlilik denemeye değer`,
      stat: dominant === "carousel" ? "Carousel ağırlıklı" : "Tekil görsel ağırlıklı",
      confidence: conf(pool.length),
    });
  }

  // 2) En iyi performans gösteren saat (yayın saatleri, etkileşim ağırlıklı)
  if (withDate.length) {
    const hourBuckets = new Map<number, { eng: number; n: number; day: number }>();
    const dayCount = new Map<number, number>();
    for (const p of withDate) {
      const d = new Date(p.publishedAt!);
      const h = d.getHours();
      const day = d.getDay();
      const b = hourBuckets.get(h) ?? { eng: 0, n: 0, day };
      b.eng += engagementRate(p);
      b.n += 1;
      hourBuckets.set(h, b);
      dayCount.set(day, (dayCount.get(day) ?? 0) + 1);
    }
    let bestHour = -1;
    let bestAvg = -1;
    for (const [h, b] of hourBuckets) {
      const a = b.eng / b.n;
      if (a > bestAvg) {
        bestAvg = a;
        bestHour = h;
      }
    }
    const topDay = [...dayCount.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
    if (bestHour >= 0) {
      const hh = `${String(bestHour).padStart(2, "0")}:00`;
      const dayLabel = topDay !== undefined ? WEEKDAYS[topDay] : "";
      insights.push({
        icon: CalendarCheck,
        text: `${dayLabel ? dayLabel + " ve " : ""}${hh} civarı en yüksek etkileşimi getiren yayın saatin`,
        stat: `${dayLabel ? dayLabel + " · " : ""}${hh}`,
        confidence: conf(withDate.length),
      });
      suggestion.push({ icon: CalendarCheck, label: `${dayLabel ? dayLabel + " " : ""}${hh}` });
    }
  }

  // 3) Caption uzunluğu performansı (kısa <80 vs uzun)
  if (pool.length >= 2) {
    const short = pool.filter((p) => p.caption.length < 80);
    const long = pool.filter((p) => p.caption.length >= 80);
    if (short.length && long.length) {
      const avgEng = (arr: PostView[]) => arr.reduce((s, p) => s + engagementRate(p), 0) / arr.length;
      const shortWins = avgEng(short) >= avgEng(long);
      insights.push({
        icon: TextAa,
        text: shortWins
          ? "Kısa caption’lar (80 karakter altı) daha yüksek etkileşim oranı getiriyor"
          : "Daha uzun caption’lar (80+ karakter) etkileşimi artırıyor",
        stat: shortWins ? "<80 karakter" : "80+ karakter",
        confidence: conf(pool.length),
      });
      suggestion.push({ icon: TextAa, label: shortWins ? "Kısa caption (<80)" : "Detaylı caption (80+)" });
    }
  }

  // 4) Ortalama etkileşim oranı — özet metrik
  if (pool.length) {
    const avg = pool.reduce((s, p) => s + engagementRate(p), 0) / pool.length;
    insights.push({
      icon: Heart,
      text: `Yayınlanan içeriklerinin ortalama etkileşim oranı %${(avg * 100).toFixed(1).replace(".", ",")}`,
      stat: `%${(avg * 100).toFixed(1).replace(".", ",")} ort.`,
      confidence: conf(pool.length),
    });
  }

  // 5) En çok yeniden kullanılan medya (aynı görsel birden çok gönderide)
  const mediaUse = new Map<string, number>();
  for (const p of pool) {
    for (const m of p.mediaUrls) mediaUse.set(m, (mediaUse.get(m) ?? 0) + 1);
  }
  const reused = [...mediaUse.entries()].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1])[0];
  if (reused) {
    insights.push({
      icon: VideoCamera,
      text: `Bir görseli ${reused[1]} farklı gönderide yeniden kullandın — en çok dönen varlığın`,
      stat: `${reused[1]}× yeniden kullanım`,
      confidence: conf(pool.length),
    });
  }

  return { insights, suggestion };
}

function DnaSection({ pool }: { pool: PostView[] }) {
  const router = useRouter();
  const { insights, suggestion } = React.useMemo(() => computeDna(pool), [pool]);

  if (pool.length === 0) {
    return (
      <Card padded={false}>
        <EmptyState
          icon={Dna}
          title="Henüz analiz edecek içerik yok"
          description="Yayınlanmış gönderilerin biriktikçe içerik DNA'n gerçek verilerden hesaplanır."
        />
      </Card>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      {/* analysis card */}
      <Card>
        <div className="mb-4 flex items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-[var(--ds-radius)] bg-[var(--color-ink)] text-[#5aa9f5]">
            <Dna size={20} weight="fill" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="text-[var(--ds-text-title)] font-semibold tracking-[-0.01em] text-[var(--ds-text)]">
                Tutan içeriklerinin ortak özellikleri
              </h2>
              <Badge tone="green">Gerçek veri</Badge>
            </div>
            <p className="text-[var(--ds-text-sm)] text-[var(--ds-text-3)]">
              <span className="tnum">{pool.length}</span> yayınlanmış gönderiden hesaplandı
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          {insights.map((it, i) => (
            <div
              key={i}
              className="flex items-center gap-3.5 rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] p-3.5"
            >
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-panel)] text-[var(--ds-text-2)]">
                <it.icon size={19} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[var(--ds-text-md)] leading-snug text-[var(--ds-text-2)]">
                  {it.text}
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <Badge tone="neutral">{it.stat}</Badge>
                  <div className="flex items-center gap-1.5">
                    <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[var(--ds-border)]">
                      <div
                        className="h-full rounded-full bg-[var(--color-green)]"
                        style={{ width: `${it.confidence}%` }}
                      />
                    </div>
                    <span className="text-[var(--ds-text-xs)] font-medium text-[var(--ds-text-3)]">
                      <span className="tnum">%{it.confidence}</span> güven
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* suggestion box */}
      <div className="lg:sticky lg:top-[88px] lg:self-start">
        <div className="overflow-hidden rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)] bg-[var(--color-ink)] p-5 shadow-[var(--ds-shadow-card)]">
          <div className="flex items-center gap-2 text-[#5aa9f5]">
            <Sparkle size={18} weight="fill" />
            <span className="text-[var(--ds-text-sm)] font-semibold uppercase tracking-[0.04em]">
              Öneri
            </span>
          </div>
          <p className="mt-3 text-[var(--ds-text-title)] font-semibold leading-snug text-white">
            Bir sonraki içeriğin için:
          </p>
          <div className="mt-3 space-y-2">
            {(suggestion.length
              ? suggestion
              : [{ icon: SquaresFour, label: "Daha fazla yayınla, öneri belirginleşsin" }]
            ).map((r) => (
              <div
                key={r.label}
                className="flex items-center gap-2.5 rounded-[var(--ds-radius)] bg-white/[0.07] px-3 py-2.5"
              >
                <r.icon size={17} className="text-white/70" />
                <span className="text-[var(--ds-text-md)] font-medium text-white">
                  {r.label}
                </span>
              </div>
            ))}
          </div>
          <DsButton
            variant="secondary"
            className="mt-4 w-full"
            onClick={() => router.push("/dashboard/composer")}
          >
            <Sparkle size={16} weight="fill" /> Bu şablonla oluştur
            <ArrowRight size={15} className="ml-auto" />
          </DsButton>
          <p className="mt-3 text-center text-[var(--ds-text-sm)] text-white/45">
            Öneriler gerçek yayın verilerinden türetilir
          </p>
        </div>

        <Card className="mt-4 flex items-center gap-3">
          <Clock size={18} className="shrink-0 text-[var(--ds-text-3)]" />
          <p className="text-[var(--ds-text-sm)] leading-relaxed text-[var(--ds-text-2)]">
            İçgörüler{" "}
            <span className="tnum">{pool.length}</span> yayınlanmış gönderinin erişim, etkileşim ve
            yayın saati verisinden hesaplandı. Yeni içerik yayınladıkça güncellenir.
          </p>
        </Card>
      </div>
    </div>
  );
}
