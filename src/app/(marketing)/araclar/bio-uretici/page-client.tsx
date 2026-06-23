"use client";

import * as React from "react";
import { Sparkle, IdentificationCard } from "@phosphor-icons/react";
import { ToolShell, ToolResult, CopyButton } from "@/components/tools/tool-shell";
import { Segmented } from "@/components/ui/segmented";
import { Switch } from "@/components/ui/switch";
import { PlatformLogo, type PlatformKey } from "@/components/brand/platform-logos";
import { getTool } from "@/lib/tools";
import { cn } from "@/lib/utils";

const PLATFORMS: { value: string; label: string; key: PlatformKey; limit: number }[] = [
  { value: "instagram", label: "Instagram", key: "instagram", limit: 150 },
  { value: "tiktok", label: "TikTok", key: "tiktok", limit: 80 },
  { value: "linkedin", label: "LinkedIn", key: "linkedin", limit: 220 },
];

const TONES = [
  { value: "profesyonel", label: "Profesyonel" },
  { value: "samimi", label: "Samimi" },
  { value: "yaratici", label: "Yaratıcı" },
];

function firstWords(s: string, n: number) {
  const w = s.trim().split(/\s+/).filter(Boolean);
  return w.slice(0, n).join(" ");
}

function buildBios(
  descRaw: string,
  platform: string,
  tone: string,
  emoji: boolean,
): string[] {
  const desc = descRaw.trim() || "içerik üreticisi ve marka kurucusu";
  const role = firstWords(desc, 4) || desc;
  const e = (s: string) => (emoji ? s : "");

  if (platform === "instagram") {
    // ~150 karakter, emoji + satır kırılımı
    return [
      [
        `${e("✨ ")}${role}`,
        `${e("📍 ")}İstanbul · her hafta yeni içerik`,
        `${e("👇 ")}Detaylar aşağıda`,
      ].join("\n"),
      [
        `${role} | ${tone === "yaratici" ? "biraz farklı" : "işini ciddiye alan"}`,
        `${e("☕ ")}Kahve, fikir ve dürüst paylaşımlar`,
        `${e("🔗 ")}Linkten ulaş`,
      ].join("\n"),
      [
        `${e("🎯 ")}${role} olmana yardım ediyorum`,
        `${e("💬 ")}DM açık · iş birlikleri için yaz`,
        `${e("⬇️ ")}Yeni rehber çıktı`,
      ].join("\n"),
    ];
  }

  if (platform === "linkedin") {
    // Daha uzun, profesyonel, değer-odaklı
    return [
      `${cap(role)} | Markaların sosyal medyada büyümesine yardımcı oluyorum. ${
        tone === "samimi" ? "Strateji kadar insan ilişkisine inanırım." : "Veriyle karar, sabırla uygulama."
      } 7 yıldır içerik ve topluluk üzerine çalışıyorum.`,
      `${cap(role)}. Küçük markaları büyük hikâyelerle buluşturuyorum. İçerik stratejisi, topluluk yönetimi ve ölçülebilir büyüme — sade ve dürüst bir yaklaşımla.`,
      `${cap(role)} ${e("· ")}Pazarlamayı karmaşıktan sade hâle getiriyorum. Yazılarımda denenmiş taktikler, gerçek sonuçlar ve öğrendiğim hatalar var. Birlikte çalışalım mı?`,
    ];
  }

  // TikTok — kısa, punchy
  return [
    `${e("⚡ ")}${role}${e(" ⚡")}\nHer gün yeni video ${e("🎬")}`,
    `${role} işi.${e(" 🔥")}\nKaydet, sonra teşekkür edersin ${e("👀")}`,
    `${e("🤝 ")}İş birliği? DM\n${role} | günlük içerik`,
  ];
}

function cap(w: string) {
  return w.charAt(0).toLocaleUpperCase("tr") + w.slice(1);
}

function BioCard({
  text,
  index,
  limit,
  platformKey,
}: {
  text: string;
  index: number;
  limit: number;
  platformKey: PlatformKey;
}) {
  const over = text.length > limit;
  return (
    <div
      className="animate-fade-up rounded-[16px] border border-[var(--color-line-2)] bg-white p-4 transition-colors hover:border-[var(--color-line)]"
      style={{ animationDelay: `${index * 70}ms` }}
    >
      <div className="mb-3 flex items-center gap-2">
        <PlatformLogo platform={platformKey} size={20} />
        <span className="text-[12px] font-medium text-[var(--color-ink-4)]">
          Varyasyon {index + 1}
        </span>
        <span
          className={cn(
            "ml-auto text-[12px] tabular-nums",
            over ? "font-semibold text-[var(--color-orange)]" : "text-[var(--color-ink-4)]",
          )}
        >
          {text.length} / {limit}
        </span>
      </div>
      <p className="whitespace-pre-wrap text-[14px] leading-[1.55] text-[var(--color-ink)]">
        {text}
      </p>
      <div className="mt-3 border-t border-[var(--color-line-2)] pt-3">
        <CopyButton text={text} />
      </div>
    </div>
  );
}

export default function BioUreticiPage() {
  const [desc, setDesc] = React.useState("");
  const [platform, setPlatform] = React.useState("instagram");
  const [tone, setTone] = React.useState("profesyonel");
  const [emoji, setEmoji] = React.useState(true);
  const [bios, setBios] = React.useState<string[]>([]);
  const [loading, setLoading] = React.useState(false);

  const active = PLATFORMS.find((p) => p.value === platform)!;

  function generate() {
    if (!desc.trim()) return;
    setLoading(true);
    setBios([]);
    setTimeout(() => {
      setBios(buildBios(desc, platform, tone, emoji));
      setLoading(false);
    }, 700);
  }

  return (
    <ToolShell tool={getTool("bio-uretici")!}>
      <div className="space-y-5">
        {/* input panel */}
        <div className="rounded-[18px] border border-[var(--color-line-2)] bg-white p-5">
          <label className="text-[13px] font-semibold text-[var(--color-ink-3)]">
            Kendini / markanı anlat
          </label>
          <textarea
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="ör. küçük işletmelere sosyal medya danışmanlığı veriyorum, kahve ve tasarım seviyorum"
            rows={3}
            className="mt-1.5 w-full resize-none rounded-[12px] border border-[var(--color-line-2)] bg-white px-3.5 py-2.5 text-[15px] leading-[1.5] text-[var(--color-ink)] outline-none focus:border-[var(--color-accent)]"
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
            <span className="text-[12px] text-[var(--color-ink-4)]">
              {active.label} bio limiti:{" "}
              <span className="font-semibold text-[var(--color-ink-3)]">
                {active.limit} karakter
              </span>
            </span>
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
                Emoji ekle
              </span>
              <Switch checked={emoji} onChange={setEmoji} />
            </label>
          </div>

          <button
            onClick={generate}
            disabled={!desc.trim() || loading}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-[12px] bg-[var(--color-ink)] px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-black disabled:bg-[var(--color-line)]"
          >
            <Sparkle size={17} weight="fill" />
            {loading ? "Üretiliyor…" : bios.length ? "Yeniden üret" : "Bio üret"}
          </button>
        </div>

        {/* results */}
        <ToolResult
          loading={loading}
          empty={bios.length === 0}
          emptyIcon={IdentificationCard}
          emptyText="Kendini birkaç kelimeyle anlat — platforma uygun 3 bio varyasyonu üretelim."
        >
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--color-ink-3)]">
              <IdentificationCard
                size={15}
                weight="fill"
                className="text-[var(--color-accent)]"
              />
              3 bio hazır
            </div>
            {bios.map((b, i) => (
              <BioCard
                key={`${platform}-${i}`}
                text={b}
                index={i}
                limit={active.limit}
                platformKey={active.key}
              />
            ))}
          </div>
        </ToolResult>
      </div>
    </ToolShell>
  );
}
