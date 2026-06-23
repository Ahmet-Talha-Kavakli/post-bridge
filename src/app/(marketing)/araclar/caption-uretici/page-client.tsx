"use client";

import * as React from "react";
import { Sparkle, ChatText, PencilSimple } from "@phosphor-icons/react";
import { ToolShell, ToolResult, CopyButton } from "@/components/tools/tool-shell";
import { Segmented } from "@/components/ui/segmented";
import { Switch } from "@/components/ui/switch";
import { PlatformLogo, type PlatformKey } from "@/components/brand/platform-logos";
import { getTool } from "@/lib/tools";
import { cn } from "@/lib/utils";

const PLATFORMS: { key: PlatformKey; label: string }[] = [
  { key: "instagram", label: "Instagram" },
  { key: "tiktok", label: "TikTok" },
  { key: "linkedin", label: "LinkedIn" },
  { key: "x", label: "X" },
];

const TONES = [
  { value: "samimi", label: "Samimi" },
  { value: "profesyonel", label: "Profesyonel" },
  { value: "eglenceli", label: "Eğlenceli" },
];

type Caption = { platform: PlatformKey; text: string };

// Build realistic, platform-aware Turkish captions from the topic
function buildCaptions(
  topicRaw: string,
  platform: PlatformKey,
  tone: string,
  emoji: boolean,
): Caption[] {
  const topic = topicRaw.trim() || "yeni içeriğimiz";
  const e = (s: string) => (emoji ? s : "");

  const toneOpener: Record<string, string> = {
    samimi: "Bugün seninle bir şey paylaşmak istedik:",
    profesyonel: "Üzerinde uzun süredir çalıştığımız bir konuyu paylaşıyoruz:",
    eglenceli: "Tamam, buna bayılacaksın:",
  };

  // Instagram — emoji + hashtag yoğun, görsel-odaklı
  const ig = [
    `${e("✨ ")}${toneOpener[tone]} ${topic}.`,
    `${e("📌 ")}${topic} derken tam olarak neyi kastettiğimizi görmen lazım — kaydet, sonra teşekkür edersin.`,
    "",
    `Yorumlara ne düşündüğünü yaz ${e("👇")}`,
    "",
    `#${slug(topic)} #içeriküretimi #sosyalmedya #keşfet #reels`,
  ]
    .join("\n")
    .trim();

  // LinkedIn — uzun, profesyonel, değer-odaklı, hashtag az
  const li = [
    `${topic} üzerine düşünürken fark ettiğimiz bir şey var.`,
    "",
    `Çoğu marka burada acele ediyor — biz tam tersini denedik ve sonuç beklediğimizden iyi oldu. Önce hedef kitleyi dinledik, sonra "${topic}" konusunu onların diliyle yeniden anlattık.`,
    "",
    "Öğrendiğimiz 3 şey:",
    "→ İlk cümle her şeyi belirliyor",
    "→ Tutarlılık, tek bir viral içerikten daha değerli",
    "→ Veri yön gösterir ama karar insanidir",
    "",
    `Sen ${topic} konusunda neyi farklı yapıyorsun? Yorumlarda konuşalım.`,
    "",
    "#pazarlama #içerikstratejisi #sosyalmedya",
  ].join("\n");

  // X — kısa, vurucu, tek nefeste
  const x = `${topic} hakkında kimsenin söylemediği şey: ${
    tone === "eglenceli" ? "aslında düşündüğünden çok daha basit" : "tutarlılık yetenekten önce gelir"
  }.${e(" 🧵")}`;

  // TikTok — punchy, sözlü-dilli, hashtag'li
  const tt = [
    `${e("🔥 ")}${topic}? Bunu izlemeden geçme.`,
    "",
    `Sonuna kadar kal, çünkü en iyisi en sonda ${e("👀")}`,
    "",
    `#${slug(topic)} #keşfet #fyp #öğren`,
  ].join("\n");

  const map: Record<PlatformKey, string> = {
    instagram: ig,
    linkedin: li,
    x,
    tiktok: tt,
    youtube: ig,
    facebook: ig,
    pinterest: ig,
    threads: x,
    bluesky: x,
  };

  // Üç varyasyon: seçilen platform + iki tamamlayıcı format
  const second: PlatformKey = platform === "linkedin" ? "instagram" : "linkedin";
  const third: PlatformKey = platform === "x" ? "tiktok" : "x";

  return [
    { platform, text: map[platform] },
    { platform: second, text: map[second] },
    { platform: third, text: map[third] },
  ];
}

function slug(s: string) {
  return s
    .toLocaleLowerCase("tr")
    .replace(/[ıİ]/g, "i")
    .replace(/ş/g, "s")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 18) || "icerik";
}

function CaptionCard({ caption, index }: { caption: Caption; index: number }) {
  const [text, setText] = React.useState(caption.text);
  const [editing, setEditing] = React.useState(false);

  React.useEffect(() => {
    setText(caption.text);
    setEditing(false);
  }, [caption.text]);

  return (
    <div
      className="animate-fade-up rounded-[16px] border border-[var(--color-line-2)] bg-white p-4 transition-colors hover:border-[var(--color-line)]"
      style={{ animationDelay: `${index * 70}ms` }}
    >
      <div className="mb-3 flex items-center gap-2">
        <PlatformLogo platform={caption.platform} size={22} />
        <span className="text-[13px] font-semibold text-[var(--color-ink-2)]">
          {PLATFORMS.find((p) => p.key === caption.platform)?.label ??
            caption.platform}
        </span>
        <span className="ml-auto text-[12px] tabular-nums text-[var(--color-ink-4)]">
          {text.length} karakter
        </span>
      </div>

      {editing ? (
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={Math.min(10, text.split("\n").length + 1)}
          className="w-full resize-none rounded-[12px] border border-[var(--color-line-2)] bg-[var(--color-fill-2)] px-3 py-2.5 text-[14px] leading-[1.55] text-[var(--color-ink)] outline-none focus:border-[var(--color-accent)]"
        />
      ) : (
        <p className="whitespace-pre-wrap text-[14px] leading-[1.55] text-[var(--color-ink)]">
          {text}
        </p>
      )}

      <div className="mt-3 flex items-center gap-4 border-t border-[var(--color-line-2)] pt-3">
        <CopyButton text={text} />
        <button
          onClick={() => setEditing((v) => !v)}
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--color-ink-3)] transition-colors hover:text-[var(--color-ink)]"
        >
          <PencilSimple size={14} />
          {editing ? "Bitti" : "Düzenle"}
        </button>
      </div>
    </div>
  );
}

export default function CaptionUreticiPage() {
  const [topic, setTopic] = React.useState("");
  const [platform, setPlatform] = React.useState<PlatformKey>("instagram");
  const [tone, setTone] = React.useState("samimi");
  const [emoji, setEmoji] = React.useState(true);
  const [captions, setCaptions] = React.useState<Caption[]>([]);
  const [loading, setLoading] = React.useState(false);

  function generate() {
    if (!topic.trim()) return;
    setLoading(true);
    setCaptions([]);
    setTimeout(() => {
      setCaptions(buildCaptions(topic, platform, tone, emoji));
      setLoading(false);
    }, 700);
  }

  return (
    <ToolShell tool={getTool("caption-uretici")!}>
      <div className="space-y-5">
        {/* input panel */}
        <div className="rounded-[18px] border border-[var(--color-line-2)] bg-white p-5">
          <label className="text-[13px] font-semibold text-[var(--color-ink-3)]">
            Ne hakkında?
          </label>
          <textarea
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="ör. yeni başlattığımız hafta sonu brunch menüsü"
            rows={3}
            className="mt-1.5 w-full resize-none rounded-[12px] border border-[var(--color-line-2)] bg-white px-3.5 py-2.5 text-[15px] leading-[1.5] text-[var(--color-ink)] outline-none focus:border-[var(--color-accent)]"
          />

          <div className="mt-4">
            <div className="mb-1.5 text-[12px] font-medium text-[var(--color-ink-4)]">
              Platform
            </div>
            <div className="flex flex-wrap gap-2">
              {PLATFORMS.map((p) => {
                const active = p.key === platform;
                return (
                  <button
                    key={p.key}
                    onClick={() => setPlatform(p.key)}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-[11px] border px-3 py-2 text-[13px] font-medium transition-colors",
                      active
                        ? "border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_8%,white)] text-[var(--color-ink)]"
                        : "border-[var(--color-line-2)] bg-white text-[var(--color-ink-3)] hover:border-[var(--color-line)]",
                    )}
                  >
                    <PlatformLogo platform={p.key} size={18} />
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="mb-1.5 text-[12px] font-medium text-[var(--color-ink-4)]">
                Ton
              </div>
              <Segmented options={TONES} value={tone} onChange={setTone} size="sm" />
            </div>
            <label className="flex cursor-pointer items-center gap-2.5">
              <span className="text-[13px] font-medium text-[var(--color-ink-2)]">
                Emoji kullan
              </span>
              <Switch checked={emoji} onChange={setEmoji} />
            </label>
          </div>

          <button
            onClick={generate}
            disabled={!topic.trim() || loading}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-[12px] bg-[var(--color-ink)] px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-black disabled:bg-[var(--color-line)]"
          >
            <Sparkle size={17} weight="fill" />
            {loading ? "Üretiliyor…" : captions.length ? "Yeniden üret" : "Caption üret"}
          </button>
        </div>

        {/* results */}
        <ToolResult
          loading={loading}
          empty={captions.length === 0}
          emptyIcon={ChatText}
          emptyText="Konunu yaz ve platform seç — 3 hazır caption varyasyonu üretelim."
        >
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--color-ink-3)]">
              <ChatText size={15} weight="fill" className="text-[var(--color-accent)]" />
              3 caption hazır
            </div>
            {captions.map((c, i) => (
              <CaptionCard key={`${c.platform}-${i}`} caption={c} index={i} />
            ))}
          </div>
        </ToolResult>
      </div>
    </ToolShell>
  );
}
