"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ListNumbers,
  Sparkle,
  ArrowClockwise,
  Copy,
  Check,
  Minus,
  Plus,
  Stack,
  WarningCircle,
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
  Skeleton,
  useToast,
} from "@/components/ds";
import {
  PlatformLogo,
  PLATFORM_META,
  type PlatformKey,
} from "@/components/brand/platform-logos";
import { type ThreadPost } from "@/lib/mock";
import { cn } from "@/lib/utils";

// X, Threads, LinkedIn, Instagram-carousel
const PLATFORMS: { value: PlatformKey; label: React.ReactNode }[] = [
  { value: "x", label: "X" },
  { value: "threads", label: "Threads" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "instagram", label: "Carousel" },
];

const TONES = [
  { value: "egitici", label: "Eğitici" },
  { value: "hikaye", label: "Hikaye" },
  { value: "liste", label: "Liste" },
];

// per-platform character limit (0 = no hard limit)
const CHAR_LIMIT: Record<string, number> = {
  x: 280,
  threads: 500,
  linkedin: 0,
  instagram: 0,
};

const LIMIT_NOTE: Record<string, string> = {
  x: "X 280 karakter",
  threads: "Threads 500 karakter",
  linkedin: "LinkedIn uzun biçim",
  instagram: "Carousel: slayt başına kısa",
};

function PostCard({
  post,
  index,
  total,
  limit,
}: {
  post: ThreadPost;
  index: number;
  total: number;
  limit: number;
}) {
  const { toast } = useToast();
  const [copied, setCopied] = React.useState(false);
  const len = post.text.length;
  const over = limit > 0 && len > limit;
  const isFirst = index === 0;
  const isLast = index === total - 1;

  return (
    <div
      className="animate-fade-up relative flex gap-3 pb-2"
      style={{ animationDelay: `${index * 70}ms` }}
    >
      {/* connector line + number badge */}
      <div className="relative flex w-7 shrink-0 flex-col items-center">
        {!isFirst && (
          <span className="absolute -top-2 h-3 w-px bg-[var(--ds-border-strong)]" />
        )}
        <div className="z-10 grid h-7 w-7 place-items-center rounded-full bg-[var(--ds-bg-subtle)] text-[var(--ds-text-sm)] font-semibold text-[var(--ds-text-3)] tnum">
          {post.n}
        </div>
        {!isLast && (
          <span className="mt-1 w-px flex-1 bg-[var(--ds-border-strong)]" />
        )}
      </div>

      {/* card */}
      <Card padded={false} className="group min-w-0 flex-1 p-4 transition-colors hover:border-[var(--ds-border-strong)]">
        <p className="whitespace-pre-line text-[var(--ds-text-md)] leading-[1.55] text-[var(--ds-text)]">
          {post.text}
        </p>
        <div className="mt-2.5 flex items-center justify-between">
          <span
            className={cn(
              "inline-flex items-center gap-1 text-[var(--ds-text-sm)] font-medium tnum",
              over ? "text-[var(--color-red)]" : "text-[var(--ds-text-4)]",
            )}
          >
            {over && <WarningCircle size={13} weight="fill" />}
            {len}
            {limit > 0 ? ` / ${limit}` : ""} karakter
          </span>
          <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
            <button
              onClick={() => {
                navigator.clipboard?.writeText(post.text);
                setCopied(true);
                toast("Kopyalandı");
                setTimeout(() => setCopied(false), 1500);
              }}
              className="grid h-8 w-8 place-items-center rounded-[var(--ds-radius-sm)] text-[var(--ds-text-4)] transition-colors hover:bg-[var(--ds-bg-subtle)] hover:text-[var(--ds-text-2)]"
              title="Kopyala"
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default function ThreadPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [topic, setTopic] = React.useState("");
  const [count, setCount] = React.useState(5);
  const [tone, setTone] = React.useState("egitici");
  const [platform, setPlatform] = React.useState<PlatformKey>("x");
  const [posts, setPosts] = React.useState<ThreadPost[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [source, setSource] = React.useState<string | null>(null);

  const limit = CHAR_LIMIT[platform] ?? 0;

  async function generate() {
    if (!topic.trim() || loading) return;
    setLoading(true);
    setPosts([]);
    setSource(null);
    const toneLabel = TONES.find((t) => t.value === tone)?.label ?? tone;
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "thread",
          topic: `${topic} (ton: ${toneLabel})`,
          platform,
          count,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Üretim başarısız oldu.", "error");
        setLoading(false);
        return;
      }
      const items: ThreadPost[] = (data.items ?? [])
        .map((it: { n?: number; text?: string }, i: number) => ({
          n: it.n ?? i + 1,
          text: it.text ?? "",
        }))
        .filter((p: ThreadPost) => p.text);
      setPosts(items);
      setSource(data.source ?? null);
    } catch {
      toast("Bağlantı hatası — tekrar dene.", "error");
    } finally {
      setLoading(false);
    }
  }

  function sendToComposer() {
    if (!posts.length) return;
    const caption = posts.map((p) => p.text).join("\n\n");
    try {
      sessionStorage.setItem("postly:draft", JSON.stringify({ caption, platform }));
    } catch {
      /* yine de yönlendir */
    }
    router.push("/dashboard/composer");
  }

  return (
    <>
      <PageHeader
        title="Thread & Seri Üretici"
        description="Tek fikirden çok-gönderili seri"
        breadcrumb={[{ label: "AI Stüdyo", href: "/dashboard/studio" }, { label: "Thread & Seri" }]}
      />
      <PageBody width="narrow" className="space-y-5">
        {/* input panel */}
        <Card>
          <FieldLabel>Konu</FieldLabel>
          <Textarea
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="ör. küçük markaların sosyal medyada organik büyümesi"
            rows={2}
          />

          <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-4">
            <div>
              <FieldLabel>Platform</FieldLabel>
              <Segmented
                options={PLATFORMS.map((p) => ({
                  value: p.value,
                  label: (
                    <span className="inline-flex items-center gap-1.5">
                      <PlatformLogo platform={p.value} size={14} />
                      {p.label}
                    </span>
                  ),
                }))}
                value={platform}
                onChange={(v) => setPlatform(v as PlatformKey)}
                size="sm"
              />
            </div>

            <div>
              <FieldLabel>Gönderi sayısı</FieldLabel>
              <div className="inline-flex items-center gap-1 rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-panel)] p-1">
                <button
                  onClick={() => setCount((c) => Math.max(3, c - 1))}
                  disabled={count <= 3}
                  className="grid h-7 w-7 place-items-center rounded-[var(--ds-radius-sm)] text-[var(--ds-text-3)] transition-colors hover:bg-[var(--ds-bg-subtle)] disabled:opacity-30"
                >
                  <Minus size={14} weight="bold" />
                </button>
                <span className="w-7 text-center text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)] tnum">{count}</span>
                <button
                  onClick={() => setCount((c) => Math.min(10, c + 1))}
                  disabled={count >= 10}
                  className="grid h-7 w-7 place-items-center rounded-[var(--ds-radius-sm)] text-[var(--ds-text-3)] transition-colors hover:bg-[var(--ds-bg-subtle)] disabled:opacity-30"
                >
                  <Plus size={14} weight="bold" />
                </button>
              </div>
            </div>

            <div>
              <FieldLabel>Ton</FieldLabel>
              <Segmented options={TONES} value={tone} onChange={setTone} size="sm" />
            </div>

            <DsButton variant="dark" className="ml-auto self-end" onClick={generate} disabled={!topic.trim() || loading}>
              <Sparkle size={16} weight="fill" />
              {loading ? "Üretiliyor…" : posts.length ? "Yeniden üret" : "Thread üret"}
            </DsButton>
          </div>

          <p className="mt-3 text-[var(--ds-text-sm)] text-[var(--ds-text-4)]">
            Platforma göre uyarlanır — {LIMIT_NOTE[platform]}.
          </p>
        </Card>

        {/* loading */}
        {loading && (
          <div className="space-y-2.5">
            {Array.from({ length: count }).map((_, i) => (
              <Skeleton key={i} className="ml-10 h-[88px] rounded-[var(--ds-radius-lg)]" />
            ))}
          </div>
        )}

        {/* results */}
        {!loading && posts.length > 0 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[var(--ds-text-base)] font-semibold text-[var(--ds-text-3)]">
                <ListNumbers size={15} weight="fill" className="text-[var(--color-accent)]" />
                {posts.length} gönderilik thread hazır
                <span className="text-[var(--ds-text-4)]">·</span>
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--ds-text-4)]">
                  <PlatformLogo platform={platform} size={14} />
                  {PLATFORM_META[platform].name}
                </span>
                {source && source !== "ai" && <Badge tone="neutral">Örnek</Badge>}
              </div>
              <div className="flex items-center gap-2">
                <DsButton variant="dark" size="sm" onClick={sendToComposer}>
                  <Stack size={15} weight="fill" /> Tümünü kuyruğa ekle
                </DsButton>
                <DsButton variant="secondary" size="sm" onClick={generate}>
                  <ArrowClockwise size={15} /> Yeniden üret
                </DsButton>
              </div>
            </div>

            <div>
              {posts.map((p, i) => (
                <PostCard key={p.n} post={p} index={i} total={posts.length} limit={limit} />
              ))}
            </div>
          </div>
        )}

        {/* empty state */}
        {!loading && posts.length === 0 && (
          <Card padded={false}>
            <EmptyState
              icon={ListNumbers}
              title="Bir fikir yaz, çok-gönderili seri üretelim"
              description="İlk gönderi durdurur, ortadakiler değer katar, son gönderi harekete geçirir."
            />
          </Card>
        )}
      </PageBody>
    </>
  );
}
