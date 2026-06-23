"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ImageSquare,
  Sparkle,
  DownloadSimple,
  FloppyDisk,
  PaperPlaneTilt,
  Minus,
  Plus,
} from "@phosphor-icons/react";
import {
  PageHeader,
  PageBody,
  Card,
  CardHeader,
  Textarea,
  FieldLabel,
  Segmented,
  DsButton,
  Badge,
  EmptyState,
  Skeleton,
  useToast,
} from "@/components/ds";
import { addMediaItem } from "@/lib/actions/manage";
import { cn } from "@/lib/utils";

const RATIOS = [
  { value: "1:1", label: "1:1" },
  { value: "9:16", label: "9:16" },
  { value: "16:9", label: "16:9" },
  { value: "4:5", label: "4:5" },
];

const STYLES = [
  { value: "foto", label: "Fotoğrafik" },
  { value: "minimal", label: "Minimal" },
  { value: "canli", label: "Canlı" },
  { value: "editoryal", label: "Editöryel" },
];

const RATIO_ASPECT: Record<string, string> = {
  "1:1": "aspect-square",
  "9:16": "aspect-[9/16]",
  "16:9": "aspect-video",
  "4:5": "aspect-[4/5]",
};

// reuse existing /gen images as "generated" results
const HISTORY = [
  "/gen/v-bakery.png",
  "/gen/shot-plant.png",
  "/gen/v-interior.png",
  "/gen/shot-fashion2.png",
  "/gen/content-food.png",
  "/gen/v-tech.png",
];

interface ResultImage {
  src: string;
  demo: boolean;
}

function ImageCard({
  img,
  ratio,
  index,
  prompt,
  onDownload,
  onSave,
  onCompose,
}: {
  img: ResultImage;
  ratio: string;
  index: number;
  prompt: string;
  onDownload: (img: ResultImage) => void;
  onSave: (img: ResultImage) => Promise<void> | void;
  onCompose: (img: ResultImage) => void;
}) {
  const [saved, setSaved] = React.useState(false);
  const [savingState, setSavingState] = React.useState(false);
  // data: URL'leri next/image ile değil düz <img> ile render et
  const isData = img.src.startsWith("data:");
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-[var(--ds-radius-lg)] border border-[var(--ds-border)] bg-[var(--ds-bg-subtle)] animate-fade-up",
        RATIO_ASPECT[ratio],
      )}
      style={{ animationDelay: `${index * 70}ms` }}
    >
      {isData ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={img.src} alt={prompt || "Üretilen görsel"} className="h-full w-full object-cover" />
      ) : (
        <Image src={img.src} alt={prompt || "Görsel"} fill className="object-cover" sizes="(max-width:768px) 50vw, 25vw" />
      )}

      {/* dürüst rozet: gerçek üretim → AI, fallback → Örnek */}
      {img.demo ? (
        <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-[var(--ds-text-sm)] font-semibold text-white backdrop-blur-md">
          Örnek
        </span>
      ) : (
        <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-[var(--ds-text-sm)] font-semibold text-white backdrop-blur-md">
          <Sparkle size={12} weight="fill" className="text-[#5aa9f5]" /> AI
        </span>
      )}

      {/* hover overlay */}
      <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/70 via-black/0 to-transparent p-2.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => onDownload(img)}
            className="inline-flex items-center gap-1 rounded-[var(--ds-radius-sm)] bg-white/95 px-2.5 py-1.5 text-[var(--ds-text-sm)] font-semibold text-[var(--color-ink)] transition-transform hover:scale-[1.03]"
          >
            <DownloadSimple size={13} weight="bold" /> İndir
          </button>
          <button
            onClick={async () => {
              if (saved || savingState) return;
              setSavingState(true);
              await onSave(img);
              setSavingState(false);
              setSaved(true);
            }}
            disabled={savingState}
            className={cn(
              "inline-flex items-center gap-1 rounded-[var(--ds-radius-sm)] px-2.5 py-1.5 text-[var(--ds-text-sm)] font-semibold transition-transform hover:scale-[1.03] disabled:opacity-70",
              saved ? "bg-[var(--color-green)] text-white" : "bg-white/95 text-[var(--color-ink)]",
            )}
          >
            <FloppyDisk size={13} weight={saved ? "fill" : "bold"} />{" "}
            {saved ? "Kaydedildi" : savingState ? "Kaydediliyor…" : "Medyaya kaydet"}
          </button>
          <button
            onClick={() => onCompose(img)}
            className="inline-flex items-center gap-1 rounded-[var(--ds-radius-sm)] bg-white/95 px-2.5 py-1.5 text-[var(--ds-text-sm)] font-semibold text-[var(--color-accent-ink)] transition-transform hover:scale-[1.03]"
          >
            <PaperPlaneTilt size={13} weight="fill" /> Composer&apos;a ekle
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ImagePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [prompt, setPrompt] = React.useState("");
  const [ratio, setRatio] = React.useState("1:1");
  const [style, setStyle] = React.useState("foto");
  const [count, setCount] = React.useState(4);
  const [results, setResults] = React.useState<ResultImage[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [source, setSource] = React.useState<string | null>(null);

  async function generate() {
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setResults([]);
    setSource(null);
    const styleLabel = STYLES.find((s) => s.value === style)?.label ?? style;
    try {
      const res = await fetch("/api/ai/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, ratio, style: styleLabel, count }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Üretim başarısız oldu.", "error");
        setLoading(false);
        return;
      }
      const isDemo = data.source !== "ai";
      const imgs: ResultImage[] = (data.images ?? []).map((src: string) => ({ src, demo: isDemo }));
      setResults(imgs);
      setSource(data.source ?? null);
      if (data.note) toast(data.note);
    } catch {
      toast("Bağlantı hatası — tekrar dene.", "error");
    } finally {
      setLoading(false);
    }
  }

  function downloadImage(img: ResultImage) {
    const a = document.createElement("a");
    a.href = img.src;
    a.download = `gorsel-${Date.now()}.png`;
    a.target = "_blank";
    a.rel = "noopener";
    a.click();
    toast("Görsel indiriliyor");
  }

  async function saveToMedia(img: ResultImage) {
    try {
      const r = await addMediaItem({
        url: img.src,
        name: prompt.trim() ? prompt.trim().slice(0, 60) : "AI görsel",
        type: "image",
        tags: img.demo ? ["örnek"] : ["ai"],
      });
      toast(r.ok ? "Medyaya kaydedildi" : "Kaydedilemedi", r.ok ? "success" : "error");
    } catch {
      toast("Kaydedilemedi", "error");
    }
  }

  function composeWithImage(img: ResultImage) {
    try {
      sessionStorage.setItem(
        "postly:draft",
        JSON.stringify({ caption: prompt, platform: "instagram", mediaUrl: img.src }),
      );
    } catch {
      /* yine de yönlendir */
    }
    router.push("/dashboard/composer");
  }

  return (
    <>
      <PageHeader
        title="Görsel & Thumbnail"
        description="Marka kitine uygun görsel üret"
        breadcrumb={[{ label: "AI Stüdyo", href: "/dashboard/studio" }, { label: "Görsel & Thumbnail" }]}
      />
      <PageBody className="space-y-5">
        {/* input panel */}
        <Card>
          <FieldLabel>Görsel açıklaması</FieldLabel>
          <Textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="ör. minimal kahve dükkanı için sıcak tonlu reels kapağı"
            rows={2}
          />

          <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-4">
            <div>
              <FieldLabel>En-boy oranı</FieldLabel>
              <Segmented options={RATIOS} value={ratio} onChange={setRatio} size="sm" />
            </div>
            <div>
              <FieldLabel>Stil</FieldLabel>
              <Segmented options={STYLES} value={style} onChange={setStyle} size="sm" />
            </div>
            <div>
              <FieldLabel>Adet</FieldLabel>
              <div className="inline-flex items-center gap-1 rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-panel)] p-1">
                <button
                  onClick={() => setCount((c) => Math.max(1, c - 1))}
                  disabled={count <= 1}
                  className="grid h-7 w-7 place-items-center rounded-[var(--ds-radius-sm)] text-[var(--ds-text-3)] transition-colors hover:bg-[var(--ds-bg-subtle)] disabled:opacity-30"
                >
                  <Minus size={14} weight="bold" />
                </button>
                <span className="w-7 text-center text-[var(--ds-text-md)] font-semibold text-[var(--ds-text)] tnum">{count}</span>
                <button
                  onClick={() => setCount((c) => Math.min(8, c + 1))}
                  disabled={count >= 8}
                  className="grid h-7 w-7 place-items-center rounded-[var(--ds-radius-sm)] text-[var(--ds-text-3)] transition-colors hover:bg-[var(--ds-bg-subtle)] disabled:opacity-30"
                >
                  <Plus size={14} weight="bold" />
                </button>
              </div>
            </div>

            <DsButton variant="dark" className="ml-auto" onClick={generate} disabled={!prompt.trim() || loading}>
              <Sparkle size={16} weight="fill" />
              {loading ? "Üretiliyor…" : results.length ? "Yeniden üret" : "Üret"}
            </DsButton>
          </div>

          <div className="mt-3.5 flex items-center gap-1.5 text-[var(--ds-text-sm)] text-[var(--ds-text-4)]">
            <Sparkle size={13} weight="fill" className="text-[var(--ds-text-4)]" />
            {source === "ai"
              ? "Gemini ile üretildi · marka kitine göre renk ve ton ayarlanır"
              : source && source !== "ai"
                ? "AI yapılandırılmadı · örnek görseller gösteriliyor"
                : "Marka kitine uygun görsel ve kapaklar üret"}
          </div>
        </Card>

        {/* results */}
        {loading && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: count }).map((_, i) => (
              <Skeleton key={i} className={cn("rounded-[var(--ds-radius-lg)]", RATIO_ASPECT[ratio])} />
            ))}
          </div>
        )}

        {!loading && results.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[var(--ds-text-base)] font-semibold text-[var(--ds-text-3)]">
                <ImageSquare size={15} weight="fill" className="text-[var(--color-accent)]" />
                {results.length} görsel{" "}
                {source === "ai" ? "üretildi" : "hazır"}
                {source && source !== "ai" && <Badge tone="neutral">Örnek</Badge>}
              </div>
              <DsButton variant="ghost" size="sm" onClick={generate}>
                Yeniden üret
              </DsButton>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {results.map((img, i) => (
                <ImageCard
                  key={`${i}-${img.src.slice(0, 24)}`}
                  img={img}
                  ratio={ratio}
                  index={i}
                  prompt={prompt}
                  onDownload={downloadImage}
                  onSave={saveToMedia}
                  onCompose={composeWithImage}
                />
              ))}
            </div>
          </div>
        )}

        {!loading && results.length === 0 && (
          <Card padded={false}>
            <EmptyState
              icon={ImageSquare}
              title="Bir açıklama yaz, görsel üretelim"
              description="Reels kapağı, thumbnail veya ürün görseli — marka kitine uygun tonda."
            />
          </Card>
        )}

        {/* örnek galeri — ilham için */}
        <Card>
          <CardHeader title="Örnek galeri" action={<span className="text-[var(--ds-text-sm)] text-[var(--ds-text-4)]">İlham için</span>} className="mb-3" />
          <div className="scroll-clean flex gap-3 overflow-x-auto pb-1">
            {HISTORY.map((src) => (
              <div
                key={src}
                className="relative aspect-square w-20 shrink-0 overflow-hidden rounded-[var(--ds-radius)] border border-[var(--ds-border)]"
              >
                <Image src={src} alt="Örnek görsel" fill className="object-cover" sizes="80px" />
              </div>
            ))}
          </div>
        </Card>
      </PageBody>
    </>
  );
}
