"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  FilmSlate,
  Sparkle,
  ArrowClockwise,
  DownloadSimple,
  PaperPlaneTilt,
  ListChecks,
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
import { Switch } from "@/components/ui/switch";
import {
  PlatformLogo,
  PLATFORM_META,
} from "@/components/brand/platform-logos";
import { VIDEO_PROJECTS } from "@/lib/mock";

const DURATIONS = [
  { value: "15", label: "15sn" },
  { value: "30", label: "30sn" },
  { value: "60", label: "60sn" },
];

const FORMATS = [
  { value: "9:16", label: "9:16 Reels" },
  { value: "1:1", label: "1:1" },
  { value: "16:9", label: "16:9" },
];

const SOUNDS = [
  { value: "ai", label: "AI seslendirme" },
  { value: "muzik", label: "Trend müzik" },
  { value: "sessiz", label: "Sessiz" },
];

interface Scene {
  time: string;
  text: string;
}

// AI'dan gelen fikir/sahne öğelerini zaman damgalı sahne planına çevir
function toScenes(items: { title?: string; angle?: string; text?: string }[], duration: string): Scene[] {
  const total = parseInt(duration, 10);
  const lines = items
    .map((it) => {
      const head = it.title ?? it.text ?? "";
      const detail = it.angle ? ` — ${it.angle}` : "";
      return `${head}${detail}`.trim();
    })
    .filter(Boolean);
  if (!lines.length) return [];
  return lines.map((text, i) => {
    const sec = Math.round((i / Math.max(1, lines.length)) * total);
    return { time: `0:${sec.toString().padStart(2, "0")}`, text };
  });
}

const THUMBS = [
  "/gen/shot-fashion2.png",
  "/gen/v-cafe.png",
  "/gen/content-product.png",
];

export default function VideoPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [prompt, setPrompt] = React.useState("");
  const [duration, setDuration] = React.useState("30");
  const [format, setFormat] = React.useState("9:16");
  const [sound, setSound] = React.useState("ai");
  const [captions, setCaptions] = React.useState(true);
  const [loading, setLoading] = React.useState(false);
  const [scenes, setScenes] = React.useState<Scene[]>([]);
  const [thumb, setThumb] = React.useState(THUMBS[0]);
  const [source, setSource] = React.useState<string | null>(null);

  async function generate() {
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setScenes([]);
    setSource(null);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "ideas",
          topic: `"${prompt}" için ${duration} saniyelik ${format} bir kısa video sahne planı (storyboard). Her sahne tek bir çekimi anlatsın.`,
          platform: format === "9:16" ? "tiktok" : "instagram",
          count: 5,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Plan üretilemedi.", "error");
        setLoading(false);
        return;
      }
      const planned = toScenes(data.items ?? [], duration);
      setThumb(THUMBS[Math.floor(Math.random() * THUMBS.length)]);
      setScenes(planned);
      setSource(data.source ?? null);
      if (!planned.length) toast("Plan üretilemedi, tekrar dene.", "error");
    } catch {
      toast("Bağlantı hatası — tekrar dene.", "error");
    } finally {
      setLoading(false);
    }
  }

  function sendToComposer() {
    if (!scenes.length) return;
    const caption =
      `🎬 ${prompt}\n\nSahne planı (${duration}sn · ${format}):\n` +
      scenes.map((s) => `${s.time} — ${s.text}`).join("\n");
    try {
      sessionStorage.setItem(
        "postly:draft",
        JSON.stringify({ caption, platform: format === "9:16" ? "tiktok" : "instagram" }),
      );
    } catch {
      /* yine de yönlendir */
    }
    router.push("/dashboard/composer");
  }

  function downloadPlan() {
    if (!scenes.length) return;
    const text =
      `${prompt}\nSahne planı · ${duration}sn · ${format}\n\n` +
      scenes.map((s) => `${s.time}  ${s.text}`).join("\n");
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sahne-plani-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast("Sahne planı indirildi");
  }

  return (
    <>
      <PageHeader
        title="Video & Reel Planlayıcı"
        description="Senaryodan sahne sahne storyboard"
        breadcrumb={[{ label: "AI Stüdyo", href: "/dashboard/studio" }, { label: "Video & Reel" }]}
      />
      <PageBody className="space-y-5">
        {/* input panel */}
        <Card className="mx-auto max-w-3xl">
          <FieldLabel>Senaryo</FieldLabel>
          <Textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="ör. yeni kahve menümüzü tanıtan 30 saniyelik enerjik bir reel"
            rows={2}
          />

          <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-4">
            <div>
              <FieldLabel>Süre</FieldLabel>
              <Segmented options={DURATIONS} value={duration} onChange={setDuration} size="sm" />
            </div>
            <div>
              <FieldLabel>Format</FieldLabel>
              <Segmented options={FORMATS} value={format} onChange={setFormat} size="sm" />
            </div>
            <div>
              <FieldLabel>Ses</FieldLabel>
              <Segmented options={SOUNDS} value={sound} onChange={setSound} size="sm" />
            </div>
            <div>
              <FieldLabel>Altyazı</FieldLabel>
              <div className="flex h-7 items-center">
                <Switch checked={captions} onChange={setCaptions} />
              </div>
            </div>

            <DsButton variant="dark" className="ml-auto self-end" onClick={generate} disabled={!prompt.trim() || loading}>
              <Sparkle size={16} weight="fill" />
              {loading ? "Plan hazırlanıyor…" : scenes.length ? "Yeniden üret" : "Sahne planı üret"}
            </DsButton>
          </div>
        </Card>

        {/* loading — plan hazırlanıyor */}
        {loading && (
          <Card className="mx-auto max-w-3xl">
            <div className="mb-4 flex items-center gap-2 text-[var(--ds-text-base)] font-semibold text-[var(--ds-text-3)]">
              <FilmSlate size={15} weight="fill" className="text-[var(--color-accent)]" />
              Sahne planı hazırlanıyor…
            </div>
            <div className="space-y-2.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-[52px] rounded-[var(--ds-radius)]" />
              ))}
            </div>
          </Card>
        )}

        {/* result */}
        {!loading && scenes.length > 0 && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-[var(--ds-text-base)] font-semibold text-[var(--ds-text-3)]">
              <FilmSlate size={15} weight="fill" className="text-[var(--color-accent)]" />
              Sahne planın hazır · {duration}sn · {format}
              {source && source !== "ai" && <Badge tone="neutral">Örnek</Badge>}
            </div>

            <div className="flex flex-col gap-5 lg:flex-row">
              {/* storyboard kapak önizleme (oynatma yok — bu bir plan) */}
              <div className="animate-fade-up shrink-0">
                <div className="relative aspect-[9/16] w-[260px] overflow-hidden rounded-[var(--ds-radius-lg)] bg-[var(--color-ink)] shadow-[var(--ds-shadow-card)]">
                  <Image
                    src={thumb}
                    alt="Storyboard kapak görseli"
                    fill
                    className="object-cover opacity-95"
                    sizes="260px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15" />
                  {/* dürüst rozet: bu bir plan, oynatılabilir video değil */}
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-[var(--ds-text-sm)] font-semibold text-white backdrop-blur-sm">
                    <ListChecks size={12} weight="bold" /> Storyboard
                  </span>
                  <span className="absolute right-3 top-3 rounded-full bg-black/55 px-2 py-0.5 text-[var(--ds-text-sm)] font-semibold text-white backdrop-blur-sm">
                    {duration}sn
                  </span>
                  <div className="absolute inset-x-3 bottom-3 rounded-[var(--ds-radius)] bg-black/45 px-3 py-2 text-[var(--ds-text-sm)] leading-snug text-white/90 backdrop-blur-sm">
                    Bu bir görsel plan/taslak — gerçek video render edilmez. Sahneleri kendi
                    aracında çek.
                  </div>
                </div>
              </div>

              {/* scenes + actions */}
              <div className="min-w-0 flex-1 space-y-4">
                <div>
                  <FieldLabel>Sahne planı</FieldLabel>
                  <div className="space-y-2">
                    {scenes.map((sc, i) => (
                      <div
                        key={i}
                        className="animate-fade-up flex items-start gap-3 rounded-[var(--ds-radius)] border border-[var(--ds-border)] bg-[var(--ds-panel)] p-3"
                        style={{ animationDelay: `${i * 60}ms` }}
                      >
                        <span className="shrink-0 rounded-[var(--ds-radius-sm)] bg-[var(--ds-bg-subtle)] px-2 py-1 font-mono text-[var(--ds-text-sm)] font-semibold text-[var(--ds-text-3)]">
                          {sc.time}
                        </span>
                        <p className="flex-1 text-[var(--ds-text-base)] leading-[1.5] text-[var(--ds-text-2)]">
                          {sc.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* actions */}
                <div className="flex flex-wrap items-center gap-2">
                  <DsButton variant="dark" onClick={downloadPlan}>
                    <DownloadSimple size={16} weight="bold" /> Planı indir
                  </DsButton>
                  <DsButton variant="secondary" onClick={sendToComposer}>
                    <PaperPlaneTilt size={16} weight="fill" /> Composer&apos;a gönder
                  </DsButton>
                  <DsButton variant="secondary" onClick={generate}>
                    <ArrowClockwise size={16} /> Yeniden üret
                  </DsButton>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* empty state */}
        {!loading && scenes.length === 0 && (
          <Card padded={false} className="mx-auto max-w-3xl">
            <EmptyState
              icon={FilmSlate}
              title="Bir senaryo yaz, kısa video üretelim"
              description="Metni gir; sahne sahne bir çekim planı (storyboard) çıkaralım. Çekim ve montajı kendi aracında yaparsın."
            />
          </Card>
        )}

        {/* örnek reel formatları — ilham için */}
        <div className="pt-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[var(--ds-text-title)] font-semibold tracking-[-0.01em] text-[var(--ds-text)]">
              Örnek reel formatları
            </h2>
            <span className="text-[var(--ds-text-sm)] text-[var(--ds-text-4)]">İlham için</span>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {VIDEO_PROJECTS.map((v) => (
              <Card key={v.id} padded={false} className="group overflow-hidden">
                <div className="relative aspect-[9/16] bg-[var(--ds-bg-subtle)]">
                  <Image
                    src={v.thumb}
                    alt={v.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 50vw, 200px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" />
                  <span className="absolute left-2 top-2">
                    <PlatformLogo platform={v.platform} size={20} />
                  </span>
                  <span className="absolute bottom-2 right-2 rounded-full bg-black/55 px-1.5 py-0.5 text-[var(--ds-text-sm)] font-semibold text-white backdrop-blur-sm">
                    {v.duration}
                  </span>
                </div>
                <div className="space-y-2 p-3">
                  <div className="truncate text-[var(--ds-text-base)] font-semibold text-[var(--ds-text)]">
                    {v.title}
                  </div>
                  <div className="flex items-center justify-end">
                    <span className="text-[var(--ds-text-xs)] text-[var(--ds-text-4)]">
                      {PLATFORM_META[v.platform].name}
                    </span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </PageBody>
    </>
  );
}
