"use client";

import * as React from "react";
import {
  WaveSine,
  CheckCircle,
  ArrowClockwise,
  Plus,
  X,
  Sparkle,
  UploadSimple,
  Copy,
  Check,
  Info,
} from "@phosphor-icons/react";
import { Topbar } from "@/components/dashboard/topbar";
import { Segmented } from "@/components/ui/segmented";
import { PlatformLogo, ALL_PLATFORMS } from "@/components/brand/platform-logos";
import { BRAND_VOICE, type BrandVoiceTrait } from "@/lib/mock";
import { cn } from "@/lib/utils";

function ToneSlider({
  trait,
  onChange,
}: {
  trait: BrandVoiceTrait;
  onChange: (v: number) => void;
}) {
  const trackRef = React.useRef<HTMLDivElement>(null);

  function setFromEvent(clientX: number) {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = Math.round(Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100)));
    onChange(pct);
  }

  function onPointerDown(e: React.PointerEvent) {
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    setFromEvent(e.clientX);
  }
  function onPointerMove(e: React.PointerEvent) {
    if (e.buttons !== 1) return;
    setFromEvent(e.clientX);
  }

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-[12px]">
        <span className="font-semibold text-[var(--color-ink)]">{trait.label}</span>
        <span className="font-medium tabular-nums text-[var(--color-ink-4)]">%{trait.value}</span>
      </div>
      <div className="flex items-center gap-3">
        <span className="w-16 shrink-0 text-right text-[12px] font-medium text-[var(--color-ink-3)]">{trait.left}</span>
        <div
          ref={trackRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          className="relative h-1.5 flex-1 cursor-pointer rounded-full bg-[var(--color-fill)] touch-none"
        >
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-[var(--color-accent)]"
            style={{ width: `${trait.value}%` }}
          />
          <div
            className="absolute top-1/2 h-[18px] w-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--color-line)] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.18)]"
            style={{ left: `${trait.value}%` }}
          />
        </div>
        <span className="w-16 shrink-0 text-[12px] font-medium text-[var(--color-ink-3)]">{trait.right}</span>
      </div>
    </div>
  );
}

const VARIANTS = [
  { value: "caption", label: "Caption" },
  { value: "reply", label: "Yanıt" },
];

// Sample copy "written in the brand voice" — warm, minimal, low-emoji per default traits.
function buildSample(topic: string, kind: string): string {
  const t = topic.trim() || "yeni koleksiyon";
  if (kind === "reply") {
    return `Çok teşekkürler, bunu duymak güzel. ${t} hakkında merak ettiğin her şeyi yanıtlamaktan mutluluk duyarız — yaz yeter.`;
  }
  return `${t[0].toUpperCase() + t.slice(1)}. Sade, sıcak ve zamansız. Acelesi yok; iyi şeyler zaman ister. El emeğiyle, doğal malzemelerle hazırladık.`;
}

function Card({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="rounded-[18px] border border-[var(--color-line-2)] bg-white p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-[16px] font-bold tracking-[-0.01em] text-[var(--color-ink)]">{title}</h2>
        {action}
      </div>
      {children}
    </div>
  );
}

export default function BrandVoicePage() {
  const [traits, setTraits] = React.useState<BrandVoiceTrait[]>(BRAND_VOICE.traits);
  const [keywords, setKeywords] = React.useState<string[]>(BRAND_VOICE.keywords);
  const [newKeyword, setNewKeyword] = React.useState("");
  const [testTopic, setTestTopic] = React.useState("");
  const [variant, setVariant] = React.useState("caption");
  const [sample, setSample] = React.useState("");
  const [sampling, setSampling] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [retraining, setRetraining] = React.useState(false);

  function setTrait(idx: number, value: number) {
    setTraits((prev) => prev.map((tr, i) => (i === idx ? { ...tr, value } : tr)));
  }

  function addKeyword() {
    const k = newKeyword.trim().replace(/^#/, "");
    if (!k || keywords.includes(k)) return;
    setKeywords((prev) => [...prev, k]);
    setNewKeyword("");
  }

  function generateSample() {
    if (sampling) return;
    setSampling(true);
    setSample("");
    setTimeout(() => {
      setSample(buildSample(testTopic, variant));
      setSampling(false);
    }, 700);
  }

  function retrain() {
    setRetraining(true);
    setTimeout(() => setRetraining(false), 1400);
  }

  return (
    <>
      <Topbar title="Marka Sesi" subtitle="AI çıktıların markana uysun" />
      <div className="mx-auto w-full max-w-4xl space-y-5 p-6">
        {/* status card */}
        <div className="flex flex-wrap items-center gap-4 rounded-[18px] border border-[var(--color-line-2)] bg-white p-5">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-[13px] bg-[color-mix(in_srgb,var(--color-accent)_12%,white)]">
            <WaveSine size={22} weight="fill" className="text-[var(--color-accent)]" />
          </div>
          <div className="min-w-0 flex-1">
            {BRAND_VOICE.trained ? (
              <div className="flex items-center gap-1.5 text-[15px] font-semibold text-[#1a7431]">
                <CheckCircle size={18} weight="fill" /> Eğitildi · {BRAND_VOICE.samples} örnek gönderiden öğrenildi
              </div>
            ) : (
              <div className="text-[15px] font-semibold text-[var(--color-ink)]">Henüz eğitilmedi</div>
            )}
            <div className="mt-0.5 text-[13px] text-[var(--color-ink-4)]">
              Son güncelleme 2 gün önce · tüm AI çıktılarında etkin
            </div>
          </div>
          <button
            onClick={retrain}
            disabled={retraining}
            className="flex shrink-0 items-center gap-1.5 rounded-[12px] bg-[var(--color-fill)] px-4 py-2.5 text-[14px] font-semibold text-[var(--color-ink)] transition-colors hover:bg-[#ececef] disabled:opacity-60"
          >
            <ArrowClockwise size={15} className={retraining ? "animate-spin" : ""} />
            {retraining ? "Eğitiliyor…" : "Yeniden eğit"}
          </button>
        </div>

        {/* tone profile */}
        <Card title="Ton profili">
          <div className="space-y-5">
            {traits.map((tr, i) => (
              <ToneSlider key={tr.label} trait={tr} onChange={(v) => setTrait(i, v)} />
            ))}
          </div>
        </Card>

        {/* keywords */}
        <div className="grid gap-5 md:grid-cols-2">
          <Card title="Anahtar kelimeler">
            <div className="flex flex-wrap gap-2">
              {keywords.map((k) => (
                <span
                  key={k}
                  className="group inline-flex items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--color-green)_15%,white)] px-3 py-1.5 text-[13px] font-semibold text-[#1a7431]"
                >
                  {k}
                  <button
                    onClick={() => setKeywords((prev) => prev.filter((x) => x !== k))}
                    className="opacity-50 transition-opacity hover:opacity-100"
                    aria-label={`${k} kaldır`}
                  >
                    <X size={12} weight="bold" />
                  </button>
                </span>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-2 rounded-[10px] border border-[var(--color-line-2)] bg-white px-3 py-1 focus-within:border-[var(--color-accent)]">
              <input
                value={newKeyword}
                onChange={(e) => setNewKeyword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addKeyword()}
                placeholder="Kelime ekle"
                className="min-w-0 flex-1 bg-transparent py-1.5 text-[13.5px] text-[var(--color-ink)] outline-none placeholder:text-[var(--color-ink-4)]"
              />
              <button
                onClick={addKeyword}
                className="grid h-7 w-7 place-items-center rounded-[8px] text-[var(--color-ink-3)] transition-colors hover:bg-[var(--color-fill)]"
                aria-label="Ekle"
              >
                <Plus size={15} weight="bold" />
              </button>
            </div>
          </Card>

          <Card title="Kaçınılan kelimeler">
            <div className="flex flex-wrap gap-2">
              {BRAND_VOICE.avoid.map((k) => (
                <span
                  key={k}
                  className="inline-flex items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--color-red)_14%,white)] px-3 py-1.5 text-[13px] font-semibold text-[#c0271f] line-through decoration-[#c0271f]/40"
                >
                  {k}
                </span>
              ))}
            </div>
            <p className="mt-3 text-[12.5px] leading-[1.5] text-[var(--color-ink-4)]">
              Bu kelimeler AI çıktılarında kullanılmaz — agresif satış ve aciliyet dilinden uzak dururuz.
            </p>
          </Card>
        </div>

        {/* test brand voice */}
        <Card title="Marka sesini test et">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-1 items-center gap-2 rounded-[12px] border border-[var(--color-line-2)] bg-white px-3 py-1 focus-within:border-[var(--color-accent)]">
              <input
                value={testTopic}
                onChange={(e) => setTestTopic(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && generateSample()}
                placeholder="ör. yeni yaz koleksiyonu lansmanı"
                className="min-w-0 flex-1 bg-transparent py-2 text-[14px] text-[var(--color-ink)] outline-none placeholder:text-[var(--color-ink-4)]"
              />
            </div>
            <Segmented options={VARIANTS} value={variant} onChange={setVariant} size="sm" />
            <button
              onClick={generateSample}
              disabled={sampling}
              className="flex items-center gap-2 rounded-[12px] bg-[var(--color-ink)] px-4 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-black disabled:opacity-60"
            >
              <Sparkle size={16} weight="fill" /> {sampling ? "Üretiliyor…" : "Örnek üret"}
            </button>
          </div>

          {sampling && (
            <div className="mt-4 space-y-2">
              <div className="h-4 w-full animate-pulse rounded bg-[var(--color-fill)]" />
              <div className="h-4 w-4/5 animate-pulse rounded bg-[var(--color-fill)]" />
            </div>
          )}

          {!sampling && sample && (
            <div className="group relative mt-4 rounded-[14px] border border-[var(--color-line-2)] bg-[var(--color-fill-2)] p-4 animate-fade-up">
              <p className="text-[14.5px] leading-[1.55] text-[var(--color-ink)]">{sample}</p>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(sample);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
                className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-[8px] text-[var(--color-ink-4)] opacity-0 transition-opacity hover:bg-white hover:text-[var(--color-ink-2)] group-hover:opacity-100"
                title="Kopyala"
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
              </button>
            </div>
          )}
        </Card>

        {/* training source */}
        <Card title="Eğitim kaynağı">
          <div className="space-y-2.5">
            {ALL_PLATFORMS.slice(0, 3).map((p) => (
              <div key={p} className="flex items-center gap-3 rounded-[12px] border border-[var(--color-line-2)] px-3.5 py-3">
                <PlatformLogo platform={p} size={28} />
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] font-semibold capitalize text-[var(--color-ink)]">{p}</div>
                  <div className="text-[12px] text-[var(--color-ink-4)]">48 gönderi analiz edildi</div>
                </div>
                <CheckCircle size={18} weight="fill" className="text-[var(--color-green)]" />
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button className="flex items-center gap-1.5 rounded-[10px] bg-[var(--color-fill)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-ink)] transition-colors hover:bg-[#ececef]">
              <Plus size={14} weight="bold" /> Örnek ekle
            </button>
            <button className="flex items-center gap-1.5 rounded-[10px] bg-[var(--color-fill)] px-3.5 py-2 text-[13px] font-semibold text-[var(--color-ink)] transition-colors hover:bg-[#ececef]">
              <UploadSimple size={14} weight="bold" /> Dosya yükle
            </button>
          </div>
        </Card>

        {/* note */}
        <div className="flex items-center gap-2.5 rounded-[14px] bg-[var(--color-fill-2)] px-4 py-3 text-[13px] text-[var(--color-ink-3)]">
          <Info size={16} className="shrink-0 text-[var(--color-ink-4)]" />
          Her AI çıktısı (caption, yanıt, fikir) bu sese göre üretilir.
        </div>
      </div>
    </>
  );
}
