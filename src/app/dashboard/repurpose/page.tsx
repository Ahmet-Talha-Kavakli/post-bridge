"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Lightning,
  UploadSimple,
  FilmStrip,
  Scissors,
  TextT,
  Hash,
  ArrowRight,
  CheckCircle,
} from "@phosphor-icons/react";
import { PlatformLogo, type PlatformKey } from "@/components/brand/platform-logos";
import { PageHeader, PageBody } from "@/components/ds/page";
import { Card } from "@/components/ds/card";
import { DsButton } from "@/components/ds/button";
import { Badge } from "@/components/ds/badge";
import { Input, FieldLabel } from "@/components/ds/field";
import { EmptyState } from "@/components/ds/empty";
import { useToast } from "@/components/ds/toast";
import { cn } from "@/lib/utils";
import { savePost } from "@/lib/actions/posts";

const OUTPUTS: {
  platform: PlatformKey;
  format: string;
  dur: string;
  img: string;
  caption: string;
}[] = [
  { platform: "tiktok", format: "Dikey klip", dur: "0:28", img: "/gen/content-fashion.png", caption: "Sezonun en sevilen 3 parçası 🔥" },
  { platform: "instagram", format: "Reels", dur: "0:30", img: "/gen/content-product.png", caption: "Cilt bakımında sadelik. Tek üründe 3 adım." },
  { platform: "youtube", format: "Shorts", dur: "0:45", img: "/gen/content-coffee.png", caption: "30 saniyede toparlanan bir kahve molası" },
  { platform: "x", format: "Kısa video", dur: "0:20", img: "/gen/content-desk.png", caption: "Atölyeden perde arkası." },
  { platform: "linkedin", format: "Kare video", dur: "0:35", img: "/gen/content-travel.png", caption: "Markanı büyütürken zamanını koru." },
  { platform: "pinterest", format: "Pin video", dur: "0:25", img: "/gen/content-food.png", caption: "Az malzeme, çok lezzet." },
];

const STEPS = [
  { icon: FilmStrip, label: "Kaynak analizi" },
  { icon: Scissors, label: "Klip çıkarımı" },
  { icon: TextT, label: "Metin yazımı" },
  { icon: Hash, label: "Hashtag seti" },
];

export default function RepurposePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [stage, setStage] = React.useState<"idle" | "processing" | "done">("idle");
  const [activeStep, setActiveStep] = React.useState(0);
  const [topic, setTopic] = React.useState("Sezon lansmanı uzun videosu");

  // platform key -> generated caption
  const [captions, setCaptions] = React.useState<Record<string, string>>({});
  const [isLocal, setIsLocal] = React.useState(false);

  const [savingAll, setSavingAll] = React.useState(false);
  const [savingOne, setSavingOne] = React.useState<number | null>(null);
  const [showCalendarLink, setShowCalendarLink] = React.useState(false);

  function captionFor(o: (typeof OUTPUTS)[number]) {
    return captions[o.platform] ?? o.caption;
  }

  async function fetchCaptions(t: string) {
    try {
      const res = await fetch("/api/ai/caption", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: t,
          platforms: OUTPUTS.map((o) => o.platform),
          tone: "Samimi",
        }),
      });
      if (!res.ok) throw new Error("ai failed");
      const data: {
        captions?: { platform: string; text: string }[];
        source?: string;
      } = await res.json();
      const map: Record<string, string> = {};
      for (const c of data.captions ?? []) {
        if (c?.platform && c?.text) map[c.platform] = c.text;
      }
      setCaptions(map);
      setIsLocal(data.source !== "ai");
    } catch {
      // sessizce fallback — orijinal captionlar kullanılır
      setCaptions({});
      setIsLocal(true);
    }
  }

  function run() {
    setStage("processing");
    setActiveStep(0);
    setShowCalendarLink(false);
    let s = 0;
    const t = setInterval(() => {
      s += 1;
      setActiveStep(s);
      if (s >= STEPS.length) {
        clearInterval(t);
        setTimeout(async () => {
          await fetchCaptions(topic);
          setStage("done");
        }, 400);
      }
    }, 650);
  }

  async function queueAll() {
    setSavingAll(true);
    try {
      for (const o of OUTPUTS) {
        await savePost({
          caption: captionFor(o),
          mediaUrls: [o.img],
          platforms: [],
          status: "draft",
        });
      }
      toast(`${OUTPUTS.length} taslak kuyruğa eklendi`);
      setShowCalendarLink(true);
    } catch {
      toast("Bir şeyler ters gitti, tekrar deneyin", "error");
    } finally {
      setSavingAll(false);
    }
  }

  async function queueOne(o: (typeof OUTPUTS)[number], i: number) {
    setSavingOne(i);
    try {
      await savePost({
        caption: captionFor(o),
        mediaUrls: [o.img],
        platforms: [],
        status: "draft",
      });
      toast("Taslak kuyruğa eklendi");
    } catch {
      toast("Bir şeyler ters gitti, tekrar deneyin", "error");
    } finally {
      setSavingOne(null);
    }
  }

  return (
    <>
      <PageHeader
        title="İçerik Atomizasyonu"
        description="Tek içerikten dokuz platforma uygun çıktı"
        breadcrumb={[{ label: "AI Stüdyo", href: "/dashboard/studio" }, { label: "Atomizasyon" }]}
        actions={<Badge tone="accent"><Lightning size={13} weight="fill" /> Atomizasyon</Badge>}
      />
      <PageBody width="narrow" className="space-y-4">
        {/* source / upload */}
        <Card padded={false} className="p-6">
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <div className="relative h-28 w-44 shrink-0 overflow-hidden rounded-[var(--ds-radius-lg)] bg-[var(--ds-bg-subtle)]">
              <Image src="/gen/content-fashion.png" alt="" fill className="object-cover" sizes="176px" />
              <div className="absolute inset-0 grid place-items-center bg-black/25">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-white/90">
                  <FilmStrip size={20} weight="fill" className="text-[var(--color-ink)]" />
                </div>
              </div>
              <span className="absolute bottom-1.5 right-1.5 rounded-[6px] bg-black/70 px-1.5 py-0.5 text-[11px] font-semibold tnum text-white">
                4:32
              </span>
            </div>
            <div className="min-w-0 flex-1 text-center sm:text-left">
              <div className="text-[var(--ds-text-title)] font-semibold text-[var(--ds-text)]">sezon-lansman-uzun.mp4</div>
              <div className="mt-1 text-[var(--ds-text-base)] text-[var(--ds-text-3)]">
                Uzun video yükle ya da blog bağla — Postly her platforma uygun klip,
                kapak, metin ve hashtag çıkarsın.
              </div>
              <div className="mt-3 text-left">
                <FieldLabel>Kaynak konusu / açıklaması</FieldLabel>
                <Input
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Örn. Sezon lansmanı uzun videosu"
                />
              </div>
            </div>
            <DsButton
              onClick={run}
              disabled={stage === "processing" || !topic.trim()}
              className="shrink-0"
            >
              {stage === "processing" ? "İşleniyor…" : stage === "done" ? "Yeniden çalıştır" : "Atomize et"}
              {stage !== "processing" && <Lightning size={16} weight="fill" />}
            </DsButton>
          </div>
        </Card>

        {/* pipeline steps */}
        {stage !== "idle" && (
          <Card>
            <div className="flex items-center justify-between gap-2">
              {STEPS.map((st, i) => {
                const done = stage === "done" || i < activeStep;
                const active = stage === "processing" && i === activeStep;
                return (
                  <React.Fragment key={i}>
                    <div className="flex flex-1 flex-col items-center gap-2 text-center">
                      <div
                        className={cn(
                          "grid h-11 w-11 place-items-center rounded-[13px] transition-colors duration-300",
                          done
                            ? "bg-[color-mix(in_srgb,var(--color-green)_15%,white)] text-[#1a7431]"
                            : active
                            ? "bg-[var(--color-ink)] text-white"
                            : "bg-[var(--ds-bg-subtle)] text-[var(--ds-text-3)]",
                        )}
                      >
                        {done ? <CheckCircle size={22} weight="fill" /> : <st.icon size={20} weight={active ? "fill" : "regular"} />}
                      </div>
                      <span className={cn("text-[var(--ds-text-sm)] font-medium", done || active ? "text-[var(--ds-text)]" : "text-[var(--ds-text-4)]")}>
                        {st.label}
                      </span>
                    </div>
                    {i < STEPS.length - 1 && (
                      <ArrowRight size={16} className="mb-6 shrink-0 text-[var(--ds-border-strong)]" />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </Card>
        )}

        {/* outputs */}
        {stage === "done" && (
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-[var(--ds-text-title)] font-semibold text-[var(--ds-text)]">
                {OUTPUTS.length} çıktı hazır
                {isLocal && <Badge tone="neutral">Örnek</Badge>}
              </h2>
              <DsButton variant="dark" size="sm" onClick={queueAll} disabled={savingAll}>
                {savingAll ? "Ekleniyor…" : "Tümünü kuyruğa ekle"}
              </DsButton>
            </div>
            {showCalendarLink && (
              <Card padded={false} className="mb-3 flex items-center justify-between bg-[var(--ds-bg-subtle)] px-4 py-2.5">
                <span className="text-[var(--ds-text-base)] text-[var(--ds-text-3)]">
                  Taslaklar oluşturuldu. Takvimde planlayabilirsin.
                </span>
                <button
                  onClick={() => router.push("/dashboard/calendar")}
                  className="text-[var(--ds-text-base)] font-semibold text-[var(--color-accent-ink)] hover:underline"
                >
                  Takvime git →
                </button>
              </Card>
            )}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {OUTPUTS.map((o, i) => (
                <div key={i} style={{ animationDelay: `${i * 60}ms` }} className="animate-fade-up">
                <Card padded={false} className="overflow-hidden">
                  <div className="relative aspect-[4/5]">
                    <Image src={o.img} alt="" fill className="object-cover" sizes="240px" />
                    <div className="absolute left-2 top-2 flex items-center gap-1.5 rounded-full bg-white/90 px-2 py-1 backdrop-blur">
                      <PlatformLogo platform={o.platform} size={16} />
                      <span className="text-[11.5px] font-semibold text-[var(--color-ink)]">{o.format}</span>
                    </div>
                    <span className="absolute bottom-2 right-2 rounded-[6px] bg-black/70 px-1.5 py-0.5 text-[11px] font-semibold tnum text-white">
                      {o.dur}
                    </span>
                  </div>
                  <div className="p-3">
                    <p className="line-clamp-2 text-[var(--ds-text-base)] leading-[1.5] text-[var(--ds-text-2)]">{captionFor(o)}</p>
                    <div className="mt-2.5 flex gap-2">
                      <DsButton
                        variant="secondary"
                        size="sm"
                        className="flex-1"
                        onClick={() => router.push("/dashboard/composer")}
                      >
                        Düzenle
                      </DsButton>
                      <DsButton
                        variant="dark"
                        size="sm"
                        className="flex-1"
                        onClick={() => queueOne(o, i)}
                        disabled={savingOne === i}
                      >
                        {savingOne === i ? "…" : "Planla"}
                      </DsButton>
                    </div>
                  </div>
                </Card>
                </div>
              ))}
            </div>
          </div>
        )}

        {stage === "idle" && (
          <Card padded={false} className="border-dashed bg-[var(--ds-bg-subtle)]">
            <EmptyState
              icon={UploadSimple}
              title="Bir kaynak seç ve atomize et"
              description="Yukarıdaki örnek videoyla denemek için “Atomize et”e bas."
            />
          </Card>
        )}
      </PageBody>
    </>
  );
}
