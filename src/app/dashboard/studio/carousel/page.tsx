"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  SquaresFour,
  Sparkle,
  ArrowClockwise,
  DownloadSimple,
  PaperPlaneTilt,
  Minus,
  Plus,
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
import { cn } from "@/lib/utils";

const STYLES = [
  { value: "minimal", label: "Minimal" },
  { value: "cesur", label: "Cesur" },
  { value: "egitici", label: "Eğitici" },
];

const PLATFORMS: PlatformKey[] = ["instagram", "linkedin"];

// tasteful, restrained gradients (single-hue, soft) — rotated across slides
const GRADIENTS = [
  "linear-gradient(160deg, #1d1d1f 0%, #3a3a3c 100%)",
  "linear-gradient(160deg, #0071e3 0%, #0a4da0 100%)",
  "linear-gradient(160deg, #f5f5f7 0%, #e3e3e8 100%)",
  "linear-gradient(160deg, #2b2640 0%, #4a3f6b 100%)",
  "linear-gradient(160deg, #0e4f4a 0%, #1c726a 100%)",
];

interface Slide {
  n: number;
  headline: string;
  body: string;
  gradient: string;
  light: boolean; // light bg → dark text
}

// AI'dan gelen {n,title,body} öğelerini görsel slayt modeline çevir (gradient/ton korunur)
function toSlides(items: { n?: number; title?: string; body?: string }[]): Slide[] {
  return items.map((it, i) => {
    const g = GRADIENTS[i % GRADIENTS.length];
    const light = g.includes("#f5f5f7");
    return {
      n: it.n ?? i + 1,
      headline: it.title ?? "",
      body: it.body ?? "",
      gradient: g,
      light,
    };
  });
}

function SlideCard({ slide, index }: { slide: Slide; index: number }) {
  return (
    <div
      className="relative flex aspect-[4/5] w-[230px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[var(--ds-radius-lg)] p-5 shadow-[var(--ds-shadow-card)] animate-fade-up"
      style={{ background: slide.gradient, animationDelay: `${index * 60}ms` }}
    >
      <div className="flex items-center justify-between">
        <span
          className={cn(
            "grid h-7 w-7 place-items-center rounded-full text-[var(--ds-text-sm)] font-semibold",
            slide.light ? "bg-[var(--color-ink)]/8 text-[var(--color-ink)]" : "bg-white/15 text-white",
          )}
        >
          {slide.n}
        </span>
        <Sparkle
          size={16}
          weight="fill"
          className={slide.light ? "text-[var(--ds-text-4)]" : "text-white/50"}
        />
      </div>
      <div>
        <h3
          className={cn(
            "whitespace-pre-line text-[19px] font-semibold leading-[1.18] tracking-[-0.01em]",
            slide.light ? "text-[var(--color-ink)]" : "text-white",
          )}
        >
          {slide.headline}
        </h3>
        {slide.body && (
          <p
            className={cn(
              "mt-2.5 text-[var(--ds-text-base)] leading-[1.5]",
              slide.light ? "text-[var(--ds-text-3)]" : "text-white/75",
            )}
          >
            {slide.body}
          </p>
        )}
      </div>
    </div>
  );
}

export default function CarouselPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [topic, setTopic] = React.useState("");
  const [count, setCount] = React.useState(5);
  const [style, setStyle] = React.useState("minimal");
  const [platform, setPlatform] = React.useState<PlatformKey>("instagram");
  const [slides, setSlides] = React.useState<Slide[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [source, setSource] = React.useState<string | null>(null);

  async function generate() {
    if (!topic.trim() || loading) return;
    setLoading(true);
    setSlides([]);
    setSource(null);
    const styleLabel = STYLES.find((s) => s.value === style)?.label ?? style;
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "carousel",
          topic: `${topic} (stil: ${styleLabel})`,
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
      setSlides(toSlides(data.items ?? []).filter((s) => s.headline || s.body));
      setSource(data.source ?? null);
    } catch {
      toast("Bağlantı hatası — tekrar dene.", "error");
    } finally {
      setLoading(false);
    }
  }

  function downloadAll() {
    if (!slides.length) return;
    const text = slides
      .map((s) => `Slayt ${s.n}\n${s.headline}${s.body ? `\n${s.body}` : ""}`)
      .join("\n\n");
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `carousel-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast("Carousel metni indirildi");
  }

  function sendToComposer() {
    if (!slides.length) return;
    const caption = slides
      .map((s) => `${s.headline}${s.body ? `\n${s.body}` : ""}`)
      .join("\n\n");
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
        title="Carousel Üretici"
        description="Tek fikirden çok-slaytlı tasarım"
        breadcrumb={[{ label: "AI Stüdyo", href: "/dashboard/studio" }, { label: "Carousel" }]}
      />
      <PageBody className="space-y-5">
        {/* input panel */}
        <Card className="mx-auto max-w-3xl">
          <FieldLabel>Konu</FieldLabel>
          <Textarea
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="ör. küçük markaların organik büyüme rehberi"
            rows={2}
          />

          <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-4">
            <div>
              <FieldLabel>Slayt sayısı</FieldLabel>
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
              <FieldLabel>Stil</FieldLabel>
              <Segmented options={STYLES} value={style} onChange={setStyle} size="sm" />
            </div>

            <div>
              <FieldLabel>Platform</FieldLabel>
              <div className="flex gap-2">
                {PLATFORMS.map((p) => {
                  const active = p === platform;
                  return (
                    <button
                      key={p}
                      onClick={() => setPlatform(p)}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-[var(--ds-radius)] border px-3 py-1.5 text-[var(--ds-text-base)] font-medium transition-colors",
                        active
                          ? "border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_8%,white)] text-[var(--ds-text)]"
                          : "border-[var(--ds-border)] bg-[var(--ds-panel)] text-[var(--ds-text-3)] hover:border-[var(--ds-border-strong)]",
                      )}
                    >
                      <PlatformLogo platform={p} size={16} />
                      {PLATFORM_META[p].name}
                    </button>
                  );
                })}
              </div>
            </div>

            <DsButton variant="dark" className="ml-auto" onClick={generate} disabled={!topic.trim() || loading}>
              <Sparkle size={16} weight="fill" />
              {loading ? "Üretiliyor…" : slides.length ? "Yeniden üret" : "Üret"}
            </DsButton>
          </div>
        </Card>

        {/* results */}
        {loading && (
          <div className="flex gap-4 overflow-hidden pb-2">
            {Array.from({ length: count }).map((_, i) => (
              <Skeleton key={i} className="aspect-[4/5] w-[230px] shrink-0 rounded-[var(--ds-radius-lg)]" />
            ))}
          </div>
        )}

        {!loading && slides.length > 0 && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[var(--ds-text-base)] font-semibold text-[var(--ds-text-3)]">
                <SquaresFour size={15} weight="fill" className="text-[var(--color-accent)]" />
                {slides.length} slaytlı carousel hazır
                {source && source !== "ai" && <Badge tone="neutral">Örnek</Badge>}
              </div>
              <span className="text-[var(--ds-text-sm)] text-[var(--ds-text-4)]">Kaydırarak gez →</span>
            </div>

            {/* horizontal slide row */}
            <div className="scroll-clean flex snap-x gap-4 overflow-x-auto pb-2">
              {slides.map((s, i) => (
                <SlideCard key={s.n} slide={s} index={i} />
              ))}
            </div>

            {/* actions */}
            <div className="flex flex-wrap items-center gap-2">
              <DsButton variant="dark" onClick={downloadAll}>
                <DownloadSimple size={16} weight="bold" /> Tümünü indir
              </DsButton>
              <DsButton variant="secondary" onClick={sendToComposer}>
                <PaperPlaneTilt size={16} weight="fill" /> Composer&apos;a gönder
              </DsButton>
              <DsButton variant="secondary" onClick={generate}>
                <ArrowClockwise size={16} /> Yeniden üret
              </DsButton>
            </div>

            {/* thumbnail strip — slide order */}
            <div>
              <FieldLabel>Slayt sırası</FieldLabel>
              <div className="scroll-clean flex gap-2 overflow-x-auto pb-1">
                {slides.map((s) => (
                  <div
                    key={`thumb-${s.n}`}
                    className="grid aspect-[4/5] w-12 shrink-0 place-items-center rounded-[var(--ds-radius-sm)] text-[var(--ds-text-sm)] font-semibold text-white shadow-[var(--ds-shadow-card)] tnum"
                    style={{ background: s.gradient, color: s.light ? "var(--color-ink)" : "#fff" }}
                  >
                    {s.n}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {!loading && slides.length === 0 && (
          <Card padded={false} className="mx-auto max-w-3xl">
            <EmptyState
              icon={SquaresFour}
              title="Bir fikir yaz, çok-slaytlı carousel üretelim"
              description="İlk slayt dikkat çeker, son slayt harekete geçirir. Aradakiler değer katar."
            />
          </Card>
        )}
      </PageBody>
    </>
  );
}
