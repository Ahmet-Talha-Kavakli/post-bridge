"use client";

import * as React from "react";
import {
  Hash,
  Sparkle,
  Copy,
  Check,
  ArrowClockwise,
  Minus,
  Plus,
  TrendUp,
  ArrowSquareOut,
} from "@phosphor-icons/react";
import {
  PageHeader,
  PageBody,
  Card,
  Textarea,
  FieldLabel,
  Segmented,
  DsButton,
  Badge,
  EmptyState,
  useToast,
} from "@/components/ds";
import { cn } from "@/lib/utils";

const PLATFORMS = [
  { value: "instagram", label: "Instagram" },
  { value: "tiktok", label: "TikTok" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "x", label: "X" },
];

interface Bucket {
  key: string;
  label: string;
  volume: string;
  tags: string[];
}

const TIER_META: Record<string, { key: string; label: string; volume: string }> = {
  yüksek: { key: "high", label: "Yüksek hacim", volume: "Geniş erişim" },
  orta: { key: "mid", label: "Orta hacim (önerilen)", volume: "Dengeli" },
  niş: { key: "niche", label: "Niş (düşük rekabet)", volume: "Hedefli" },
};

// AI'dan gelen {tag,tier} öğelerini tier'a göre 3 gruba ayır
function groupByTier(items: { tag?: string; tier?: string }[]): Bucket[] {
  const order = ["yüksek", "orta", "niş"];
  const map: Record<string, string[]> = { yüksek: [], orta: [], niş: [] };
  for (const it of items) {
    if (!it.tag) continue;
    const tag = it.tag.startsWith("#") ? it.tag : `#${it.tag}`;
    const tier = order.includes(it.tier ?? "") ? (it.tier as string) : "orta";
    if (!map[tier].includes(tag)) map[tier].push(tag);
  }
  return order
    .filter((t) => map[t].length)
    .map((t) => ({ ...TIER_META[t], tags: map[t] }));
}

const BUCKET_TONE: Record<string, { dot: string }> = {
  high: { dot: "var(--color-orange)" },
  mid: { dot: "var(--color-accent)" },
  niche: { dot: "var(--color-green)" },
};

export default function HashtagsPage() {
  const { toast } = useToast();
  const [topic, setTopic] = React.useState("");
  const [platform, setPlatform] = React.useState("instagram");
  const [count, setCount] = React.useState(15);
  const [buckets, setBuckets] = React.useState<Bucket[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);
  const [source, setSource] = React.useState<string | null>(null);

  async function generate() {
    if (!topic.trim() || loading) return;
    setLoading(true);
    setBuckets([]);
    setSelected(new Set());
    setSource(null);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "hashtags", topic, platform, count }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Üretim başarısız oldu.", "error");
        setLoading(false);
        return;
      }
      setBuckets(groupByTier(data.items ?? []));
      setSource(data.source ?? null);
    } catch {
      toast("Bağlantı hatası — tekrar dene.", "error");
    } finally {
      setLoading(false);
    }
  }

  function toggle(tag: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(tag)) next.delete(tag);
      else next.add(tag);
      return next;
    });
  }

  const allTags = buckets.flatMap((b) => b.tags);
  const selectedList = allTags.filter((t) => selected.has(t));

  function copy(text: string, key: string, msg: string) {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    toast(msg);
    setTimeout(() => setCopiedKey(null), 1500);
  }

  return (
    <>
      <PageHeader
        title="Hashtag Üretici"
        description="Platform-başına trend + ilgili etiketler"
        breadcrumb={[{ label: "AI Stüdyo", href: "/dashboard/studio" }, { label: "Hashtag" }]}
      />
      <PageBody width="narrow" className="space-y-5">
        {/* input panel */}
        <Card>
          <FieldLabel>Konu veya caption</FieldLabel>
          <Textarea
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="ör. üçüncü dalga kahve, evde demleme rehberi"
            rows={3}
          />
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <FieldLabel>Platform</FieldLabel>
              <Segmented options={PLATFORMS} value={platform} onChange={setPlatform} size="sm" />
            </div>
            <div>
              <FieldLabel>Etiket sayısı</FieldLabel>
              <div className="inline-flex items-center gap-1 rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] p-[3px]">
                <button
                  onClick={() => setCount((c) => Math.max(6, c - 3))}
                  className="grid h-7 w-7 place-items-center rounded-[var(--ds-radius-sm)] text-[var(--ds-text-3)] transition-colors hover:bg-[var(--ds-panel)]"
                  aria-label="Azalt"
                >
                  <Minus size={14} weight="bold" />
                </button>
                <span className="w-7 text-center text-[var(--ds-text-md)] font-semibold tabular-nums text-[var(--ds-text)]">{count}</span>
                <button
                  onClick={() => setCount((c) => Math.min(30, c + 3))}
                  className="grid h-7 w-7 place-items-center rounded-[var(--ds-radius-sm)] text-[var(--ds-text-3)] transition-colors hover:bg-[var(--ds-panel)]"
                  aria-label="Artır"
                >
                  <Plus size={14} weight="bold" />
                </button>
              </div>
            </div>
            <DsButton variant="dark" onClick={generate} disabled={!topic.trim() || loading}>
              <Sparkle size={16} weight="fill" />
              {loading ? "Üretiliyor…" : buckets.length ? "Yeniden üret" : "Üret"}
            </DsButton>
          </div>
        </Card>

        {/* loading skeleton */}
        {loading && (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} padded={false} className="p-4">
                <div className="h-4 w-32 animate-pulse rounded bg-[var(--ds-panel-2)]" />
                <div className="mt-3 flex flex-wrap gap-2">
                  {Array.from({ length: 6 }).map((_, j) => (
                    <div
                      key={j}
                      className="h-8 animate-pulse rounded-full bg-[var(--ds-panel-2)]"
                      style={{ width: `${60 + ((i + j) % 4) * 22}px`, animationDelay: `${j * 60}ms` }}
                    />
                  ))}
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* results */}
        {!loading && buckets.length > 0 && (
          <>
            {/* selection toolbar */}
            <Card padded={false} className="flex flex-wrap items-center justify-between gap-3 bg-[var(--ds-bg-subtle)] px-4 py-3">
              <div className="flex items-center gap-2 text-[var(--ds-text-base)] font-semibold text-[var(--ds-text-3)]">
                <span><span className="text-[var(--color-accent-ink)]">{selectedList.length}</span> seçildi</span>
                {source && source !== "ai" && <Badge tone="neutral">Örnek</Badge>}
              </div>
              <div className="flex items-center gap-2">
                <DsButton
                  variant="secondary"
                  size="sm"
                  onClick={() => copy(allTags.join(" "), "all", "Tümü kopyalandı")}
                >
                  {copiedKey === "all" ? <Check size={14} /> : <Copy size={14} />} Tümünü kopyala
                </DsButton>
                <DsButton
                  variant="primary"
                  size="sm"
                  onClick={() => copy(selectedList.join(" "), "sel", "Seçilenler kopyalandı")}
                  disabled={selectedList.length === 0}
                >
                  {copiedKey === "sel" ? <Check size={14} /> : <Copy size={14} />} Seçilenleri kopyala
                </DsButton>
              </div>
            </Card>

            {buckets.map((b, bi) => (
              <div key={b.key} className="animate-fade-up" style={{ animationDelay: `${bi * 80}ms` }}>
                <Card padded={false} className="p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full" style={{ background: BUCKET_TONE[b.key].dot }} />
                      <span className="text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)]">{b.label}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[var(--ds-text-sm)] font-medium text-[var(--ds-text-4)]">
                      <TrendUp size={13} weight="bold" /> {b.volume}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {b.tags.map((tag) => {
                      const on = selected.has(tag);
                      return (
                        <button
                          key={tag}
                          onClick={() => toggle(tag)}
                          className={cn(
                            "rounded-full px-3 py-1.5 text-[var(--ds-text-base)] font-medium transition-all duration-150 active:scale-[0.96]",
                            on
                              ? "bg-[var(--color-accent)] text-white shadow-[0_1px_2px_rgba(0,0,0,0.12)]"
                              : "bg-[var(--ds-bg-subtle)] text-[var(--ds-text-2)] hover:bg-[var(--ds-panel-2)]",
                          )}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </Card>
              </div>
            ))}

            <div className="flex items-center justify-between">
              <DsButton variant="ghost" size="sm" onClick={generate}>
                <ArrowClockwise size={14} /> Yeni set üret
              </DsButton>
              <DsButton
                variant="primary"
                size="sm"
                onClick={() => copy((selectedList.length ? selectedList : allTags).join(" "), "composer", "Composer'a kopyalandı")}
              >
                {copiedKey === "composer" ? <Check size={14} /> : <ArrowSquareOut size={14} weight="bold" />} Composer&apos;a ekle
              </DsButton>
            </div>
          </>
        )}

        {/* empty state */}
        {!loading && buckets.length === 0 && (
          <Card padded={false}>
            <EmptyState
              icon={Hash}
              title="Konunu yaz, etiketleri gruplayalım"
              description="Yüksek hacim, önerilen ve niş etiketleri platforma göre dengeleriz."
            />
          </Card>
        )}
      </PageBody>
    </>
  );
}
