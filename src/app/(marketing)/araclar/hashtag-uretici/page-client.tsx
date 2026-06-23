"use client";

import * as React from "react";
import { Sparkle, Hash, Minus, Plus, Check } from "@phosphor-icons/react";
import { ToolShell, ToolResult } from "@/components/tools/tool-shell";
import { Segmented } from "@/components/ui/segmented";
import { getTool } from "@/lib/tools";
import { cn } from "@/lib/utils";

const PLATFORMS = [
  { value: "instagram", label: "Instagram" },
  { value: "tiktok", label: "TikTok" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "x", label: "X" },
];

type Bucket = { key: string; label: string; volume: string; tags: string[] };

function turkify(s: string) {
  return s
    .toLocaleLowerCase("tr")
    .replace(/[ıİ]/g, "i")
    .replace(/ş/g, "s")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9\s]/g, " ")
    .trim();
}

// Topic'ten anlamlı kelimeler çıkar
function keywords(topicRaw: string): string[] {
  const stop = new Set([
    "ve", "ile", "için", "bir", "bu", "da", "de", "mi", "the", "and", "for", "a", "of",
  ]);
  return turkify(topicRaw)
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stop.has(w))
    .slice(0, 4);
}

function cap(w: string) {
  return w.charAt(0).toUpperCase() + w.slice(1);
}

function buildBuckets(topicRaw: string, platform: string, count: number): Bucket[] {
  const kw = keywords(topicRaw);
  const root = kw[0] ?? "icerik";
  const root2 = kw[1] ?? "sosyalmedya";

  // Platform-bazlı yüksek hacimli genel etiketler
  const highByPlatform: Record<string, string[]> = {
    instagram: ["keşfet", "explore", "instagood", "reels", "trend", "viral", "photooftheday"],
    tiktok: ["fyp", "foryou", "keşfet", "viral", "tiktoktrend", "öğren", "trending"],
    linkedin: ["pazarlama", "girişimcilik", "kariyer", "liderlik", "marketing", "business", "networking"],
    x: ["gündem", "trend", "viral", "thread", "tech", "haber"],
  };

  const nicheByPlatform: Record<string, string[]> = {
    instagram: ["smallbusinesstr", "içeriküretici", "creatorlife", "behindthescenes"],
    tiktok: ["nichetiktok", "öğrendim", "minivlog", "günlükrutin"],
    linkedin: ["b2bpazarlama", "thoughtleadership", "sektörözel", "kobimarketing"],
    x: ["buildinpublic", "indiehacker", "mikroblog", "nişgündem"],
  };

  const high = [
    `#${root}`,
    `#${root}tr`,
    ...highByPlatform[platform].map((h) => `#${h}`),
  ];

  const mid = [
    `#${root}${root2}`,
    `#${root}ipuçları`,
    `#${root}rehberi`,
    `#${cap(root).toLowerCase()}fikirleri`,
    `#günlük${root}`,
    `#${root2}stratejisi`,
    `#${root}2026`,
  ];

  const niche = [
    `#${root}severler`,
    `#${root}günlüğü`,
    ...nicheByPlatform[platform].map((n) => `#${n}`),
    `#${root}${root2}tr`,
  ];

  const dedupe = (arr: string[]) => Array.from(new Set(arr));

  // Toplam count'a göre dağıt: ~%35 yüksek, ~%40 orta, ~%25 niş
  const nHigh = Math.max(3, Math.round(count * 0.35));
  const nMid = Math.max(4, Math.round(count * 0.4));
  const nNiche = Math.max(3, count - nHigh - nMid);

  return [
    {
      key: "high",
      label: "Yüksek hacim",
      volume: "1M+ gönderi · geniş erişim",
      tags: dedupe(high).slice(0, nHigh),
    },
    {
      key: "mid",
      label: "Orta (önerilen)",
      volume: "100B–1M gönderi · dengeli",
      tags: dedupe(mid).slice(0, nMid),
    },
    {
      key: "niche",
      label: "Niş",
      volume: "<100B gönderi · hedefli kitle",
      tags: dedupe(niche).slice(0, nNiche),
    },
  ];
}

export default function HashtagUreticiPage() {
  const [topic, setTopic] = React.useState("");
  const [platform, setPlatform] = React.useState("instagram");
  const [count, setCount] = React.useState(15);
  const [buckets, setBuckets] = React.useState<Bucket[]>([]);
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [loading, setLoading] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  function generate() {
    if (!topic.trim()) return;
    setLoading(true);
    setBuckets([]);
    setSelected(new Set());
    setTimeout(() => {
      const b = buildBuckets(topic, platform, count);
      setBuckets(b);
      // Önerilen kovayı varsayılan seçili getir
      const mid = b.find((x) => x.key === "mid");
      setSelected(new Set(mid?.tags ?? []));
      setLoading(false);
    }, 700);
  }

  function toggle(tag: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(tag)) next.delete(tag);
      else next.add(tag);
      return next;
    });
  }

  function copySelected() {
    const text = Array.from(selected).join(" ");
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <ToolShell tool={getTool("hashtag-uretici")!}>
      <div className="space-y-5">
        {/* input panel */}
        <div className="rounded-[18px] border border-[var(--color-line-2)] bg-white p-5">
          <label className="text-[13px] font-semibold text-[var(--color-ink-3)]">
            Konu veya caption
          </label>
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && generate()}
            placeholder="ör. ev yapımı sourdough ekmek tarifi"
            className="mt-1.5 w-full rounded-[12px] border border-[var(--color-line-2)] bg-white px-3.5 py-2.5 text-[15px] text-[var(--color-ink)] outline-none focus:border-[var(--color-accent)]"
          />

          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="mb-1.5 text-[12px] font-medium text-[var(--color-ink-4)]">
                Platform
              </div>
              <Segmented
                options={PLATFORMS}
                value={platform}
                onChange={setPlatform}
                size="sm"
              />
            </div>

            <div>
              <div className="mb-1.5 text-[12px] font-medium text-[var(--color-ink-4)]">
                Etiket sayısı
              </div>
              <div className="inline-flex items-center gap-1 rounded-[11px] border border-[var(--color-line-2)] bg-white p-1">
                <button
                  onClick={() => setCount((c) => Math.max(5, c - 5))}
                  className="grid h-7 w-7 place-items-center rounded-[8px] text-[var(--color-ink-3)] transition-colors hover:bg-[var(--color-fill)]"
                >
                  <Minus size={14} weight="bold" />
                </button>
                <span className="w-8 text-center text-[14px] font-semibold tabular-nums text-[var(--color-ink)]">
                  {count}
                </span>
                <button
                  onClick={() => setCount((c) => Math.min(30, c + 5))}
                  className="grid h-7 w-7 place-items-center rounded-[8px] text-[var(--color-ink-3)] transition-colors hover:bg-[var(--color-fill)]"
                >
                  <Plus size={14} weight="bold" />
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={generate}
            disabled={!topic.trim() || loading}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-[12px] bg-[var(--color-ink)] px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-black disabled:bg-[var(--color-line)]"
          >
            <Sparkle size={17} weight="fill" />
            {loading ? "Üretiliyor…" : buckets.length ? "Yeniden üret" : "Üret"}
          </button>
        </div>

        {/* results */}
        <ToolResult
          loading={loading}
          empty={buckets.length === 0}
          emptyIcon={Hash}
          emptyText="Konunu yaz — yüksek hacimli, orta ve niş hashtag'leri ayrı ayrı üretelim."
        >
          <div className="space-y-4">
            {buckets.map((b, bi) => (
              <div
                key={b.key}
                className="animate-fade-up rounded-[16px] border border-[var(--color-line-2)] bg-white p-4"
                style={{ animationDelay: `${bi * 80}ms` }}
              >
                <div className="mb-3 flex items-baseline justify-between">
                  <span
                    className={cn(
                      "text-[14px] font-bold",
                      b.key === "mid"
                        ? "text-[var(--color-accent-ink)]"
                        : "text-[var(--color-ink)]",
                    )}
                  >
                    {b.label}
                  </span>
                  <span className="text-[12px] text-[var(--color-ink-4)]">
                    {b.volume}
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
                          "rounded-full border px-3 py-1.5 text-[13px] font-medium transition-colors",
                          on
                            ? "border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_10%,white)] text-[var(--color-accent-ink)]"
                            : "border-[var(--color-line-2)] bg-white text-[var(--color-ink-2)] hover:border-[var(--color-line)]",
                        )}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* selection bar */}
            <div className="flex items-center justify-between gap-3 rounded-[14px] border border-[var(--color-line-2)] bg-[var(--color-fill-2)] px-4 py-3">
              <span className="text-[13px] font-medium tabular-nums text-[var(--color-ink-3)]">
                {selected.size} seçildi
              </span>
              <button
                onClick={copySelected}
                disabled={selected.size === 0}
                className="inline-flex items-center gap-1.5 rounded-[10px] bg-[var(--color-ink)] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-black disabled:bg-[var(--color-line)]"
              >
                {copied ? <Check size={15} weight="bold" /> : <Hash size={15} weight="bold" />}
                {copied ? "Kopyalandı" : "Seçilenleri kopyala"}
              </button>
            </div>
          </div>
        </ToolResult>
      </div>
    </ToolShell>
  );
}
