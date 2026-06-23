"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  PenNib,
  Sparkle,
  Copy,
  Check,
  ArrowClockwise,
  Heart,
  PaperPlaneTilt,
  WaveSine,
  ArrowRight,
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

const PLATFORMS: PlatformKey[] = ["instagram", "linkedin", "x", "tiktok"];

const TONES = [
  { value: "samimi", label: "Samimi" },
  { value: "profesyonel", label: "Profesyonel" },
  { value: "eglenceli", label: "Eğlenceli" },
  { value: "ilham", label: "İlham veren" },
];

const LENGTHS = [
  { value: "kisa", label: "Kısa" },
  { value: "orta", label: "Orta" },
  { value: "uzun", label: "Uzun" },
];

const TONE_LABEL: Record<string, string> = {
  samimi: "Samimi",
  profesyonel: "Profesyonel",
  eglenceli: "Eğlenceli",
  ilham: "İlham veren",
};

interface Variation {
  platform: PlatformKey;
  tone: string;
  caption: string;
}

function VariationCard({
  v,
  index,
  onSend,
}: {
  v: Variation;
  index: number;
  onSend: (v: Variation) => void;
}) {
  const { toast } = useToast();
  const [copied, setCopied] = React.useState(false);
  const [liked, setLiked] = React.useState(false);
  const meta = PLATFORM_META[v.platform];
  return (
    <div className="animate-fade-up" style={{ animationDelay: `${index * 80}ms` }}>
    <Card className="group flex flex-col">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <PlatformLogo platform={v.platform} size={28} />
          <span className="text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)]">{meta.name}</span>
          <Badge tone="neutral">{TONE_LABEL[v.tone] ?? v.tone}</Badge>
        </div>
        <span className="text-[var(--ds-text-sm)] font-medium text-[var(--ds-text-4)] tnum">
          {v.caption.length} karakter
        </span>
      </div>

      <p className="mt-4 whitespace-pre-line text-[var(--ds-text-md)] leading-[1.6] text-[var(--ds-text)]">
        {v.caption}
      </p>

      <div className="mt-4 flex items-center gap-1 border-t border-[var(--ds-border)] pt-3">
        <DsButton
          variant="ghost"
          size="sm"
          onClick={() => {
            navigator.clipboard?.writeText(v.caption);
            setCopied(true);
            toast("Kopyalandı");
            setTimeout(() => setCopied(false), 1500);
          }}
        >
          {copied ? <Check size={15} className="text-[var(--color-green)]" /> : <Copy size={15} />}
          {copied ? "Kopyalandı" : "Kopyala"}
        </DsButton>
        <DsButton variant="ghost" size="sm" onClick={() => onSend(v)}>
          <PaperPlaneTilt size={15} weight="fill" /> Composer&apos;a gönder
        </DsButton>
        <button
          onClick={() => setLiked((l) => !l)}
          className={cn(
            "ml-auto grid h-8 w-8 place-items-center rounded-[var(--ds-radius-sm)] transition-colors hover:bg-[var(--ds-bg-subtle)]",
            liked ? "text-[var(--color-red)]" : "text-[var(--ds-text-4)] hover:text-[var(--ds-text-2)]",
          )}
          title="Beğen"
        >
          <Heart size={16} weight={liked ? "fill" : "regular"} />
        </button>
      </div>
    </Card>
    </div>
  );
}

export default function WriterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [topic, setTopic] = React.useState("");
  const [platform, setPlatform] = React.useState<PlatformKey>("instagram");
  const [tone, setTone] = React.useState("samimi");
  const [length, setLength] = React.useState("orta");
  const [results, setResults] = React.useState<Variation[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [source, setSource] = React.useState<string | null>(null);

  async function generate() {
    if (!topic.trim() || loading) return;
    setLoading(true);
    setResults([]);
    setSource(null);
    // seçili platform önde, ardından iki tamamlayıcı platform
    const led: PlatformKey[] = [platform, ...PLATFORMS.filter((p) => p !== platform)].slice(0, 3);
    const toneLabel = TONE_LABEL[tone] ?? tone;
    try {
      const res = await fetch("/api/ai/caption", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          platforms: led,
          tone: `${toneLabel} · ${length} uzunluk`,
          count: led.length,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Üretim başarısız oldu.", "error");
        setLoading(false);
        return;
      }
      const byPlatform = new Map<string, string>(
        (data.captions ?? []).map((c: { platform: string; text: string }) => [c.platform, c.text]),
      );
      const next: Variation[] = led.map((p) => ({
        platform: p,
        tone,
        caption: byPlatform.get(p) ?? byPlatform.values().next().value ?? "",
      }));
      setResults(next.filter((v) => v.caption));
      setSource(data.source ?? null);
    } catch {
      toast("Bağlantı hatası — tekrar dene.", "error");
    } finally {
      setLoading(false);
    }
  }

  function sendToComposer(v: Variation) {
    try {
      sessionStorage.setItem(
        "postly:draft",
        JSON.stringify({ caption: v.caption, platform: v.platform }),
      );
    } catch {
      /* sessionStorage erişilemiyorsa yine de yönlendir */
    }
    router.push("/dashboard/composer");
  }

  return (
    <>
      <PageHeader
        title="Post Yazarı"
        description="Konudan platforma optimize gönderi"
        breadcrumb={[{ label: "AI Stüdyo", href: "/dashboard/studio" }, { label: "Post Yazarı" }]}
      />
      <PageBody width="narrow" className="space-y-5">
        {/* input panel */}
        <Card>
          <FieldLabel>Konu / brief</FieldLabel>
          <Textarea
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="ör. yeni el yapımı kahve menümüzü duyurmak; sade ve sıcak bir dil"
            rows={3}
          />

          <div className="mt-4 space-y-4">
            <div>
              <FieldLabel>Platform</FieldLabel>
              <div className="flex flex-wrap gap-2">
                {PLATFORMS.map((p) => {
                  const active = p === platform;
                  return (
                    <button
                      key={p}
                      onClick={() => setPlatform(p)}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-[var(--ds-radius)] border px-3 py-2 text-[var(--ds-text-base)] font-medium transition-colors",
                        active
                          ? "border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_8%,white)] text-[var(--ds-text)]"
                          : "border-[var(--ds-border)] bg-[var(--ds-panel)] text-[var(--ds-text-3)] hover:border-[var(--ds-border-strong)]",
                      )}
                    >
                      <PlatformLogo platform={p} size={18} />
                      {PLATFORM_META[p].name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
              <div>
                <FieldLabel>Ton</FieldLabel>
                <Segmented options={TONES} value={tone} onChange={setTone} size="sm" />
              </div>
              <div>
                <FieldLabel>Uzunluk</FieldLabel>
                <Segmented options={LENGTHS} value={length} onChange={setLength} size="sm" />
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <Link
              href="/dashboard/brand-voice"
              className="inline-flex items-center gap-1.5 text-[var(--ds-text-sm)] font-medium text-[var(--ds-text-4)] transition-colors hover:text-[var(--color-accent-ink)]"
            >
              <WaveSine size={14} /> Marka sesine uygun yazılır
              <ArrowRight size={12} weight="bold" />
            </Link>
            <DsButton variant="dark" onClick={generate} disabled={!topic.trim() || loading}>
              <Sparkle size={16} weight="fill" />
              {loading ? "Üretiliyor…" : results.length ? "Yeniden üret" : "Üret"}
            </DsButton>
          </div>
        </Card>

        {/* results */}
        {loading && (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-[200px] rounded-[var(--ds-radius-lg)]" />
            ))}
          </div>
        )}

        {!loading && results.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[var(--ds-text-base)] font-semibold text-[var(--ds-text-3)]">
                <PenNib size={15} weight="fill" className="text-[var(--color-accent)]" />
                {results.length} varyasyon hazır
                {source && source !== "ai" && <Badge tone="neutral">Örnek</Badge>}
              </div>
              <DsButton variant="ghost" size="sm" onClick={generate}>
                <ArrowClockwise size={14} /> Yeniden üret
              </DsButton>
            </div>
            {results.map((v, i) => (
              <VariationCard key={`${v.platform}-${i}`} v={v} index={i} onSend={sendToComposer} />
            ))}
          </div>
        )}

        {!loading && results.length === 0 && (
          <Card padded={false}>
            <EmptyState
              icon={PenNib}
              title="Konuyu yaz, platforma optimize gönderi üretelim"
              description="Aynı fikirden Instagram, LinkedIn ve X için farklı uzunlukta varyasyonlar."
            />
          </Card>
        )}
      </PageBody>
    </>
  );
}
