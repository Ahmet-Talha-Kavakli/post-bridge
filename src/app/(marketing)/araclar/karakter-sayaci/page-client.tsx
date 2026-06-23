"use client";

import * as React from "react";
import { TextAa, CheckCircle, WarningCircle } from "@phosphor-icons/react";
import { ToolShell } from "@/components/tools/tool-shell";
import { PlatformLogo, PLATFORM_META, ALL_PLATFORMS, type PlatformKey } from "@/components/brand/platform-logos";
import { getTool } from "@/lib/tools";
import { cn } from "@/lib/utils";

// Caption / post / description char limits per platform
const LIMITS: Record<PlatformKey, { limit: number; label: string }> = {
  instagram: { limit: 2200, label: "Caption" },
  tiktok: { limit: 2200, label: "Açıklama" },
  youtube: { limit: 5000, label: "Açıklama" },
  x: { limit: 280, label: "Gönderi" },
  linkedin: { limit: 3000, label: "Gönderi" },
  facebook: { limit: 63206, label: "Gönderi" },
  pinterest: { limit: 500, label: "Açıklama" },
  threads: { limit: 500, label: "Gönderi" },
  bluesky: { limit: 300, label: "Gönderi" },
};

function PlatformRow({ platform, count }: { platform: PlatformKey; count: number }) {
  const { limit, label } = LIMITS[platform];
  const pct = Math.min(100, (count / limit) * 100);
  const over = count - limit;
  const ok = over <= 0;
  // bar color: green under 80%, orange 80-100%, red over
  const barColor = !ok
    ? "var(--color-red)"
    : pct > 80
      ? "var(--color-orange)"
      : "var(--color-green)";

  return (
    <div className="flex items-center gap-3.5 rounded-[14px] border border-[var(--color-line-2)] bg-white px-4 py-3 transition-colors hover:border-[var(--color-line)]">
      <PlatformLogo platform={platform} size={30} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[13.5px] font-semibold text-[var(--color-ink)]">
            {PLATFORM_META[platform].name}
            <span className="ml-1.5 text-[12px] font-normal text-[var(--color-ink-4)]">{label}</span>
          </span>
          <span className="shrink-0 text-[12px] tabular-nums text-[var(--color-ink-4)]">
            {count.toLocaleString("tr-TR")} / {limit.toLocaleString("tr-TR")}
          </span>
        </div>
        <div className="mt-2 h-[6px] w-full overflow-hidden rounded-full bg-[var(--color-fill)]">
          <div
            className="h-full rounded-full transition-all duration-300 [transition-timing-function:var(--ease-apple)]"
            style={{ width: `${pct}%`, background: barColor }}
          />
        </div>
      </div>
      <div className="w-[120px] shrink-0 text-right">
        {ok ? (
          <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[var(--color-green)]">
            <CheckCircle size={15} weight="fill" />
            uygun
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[var(--color-red)]">
            <WarningCircle size={15} weight="fill" />
            {over.toLocaleString("tr-TR")} fazla
          </span>
        )}
      </div>
    </div>
  );
}

export default function KarakterSayaciPage() {
  const [text, setText] = React.useState("");

  const charCount = text.length;
  const charNoSpaces = text.replace(/\s/g, "").length;
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const sentenceCount = text.trim() ? (text.match(/[.!?…]+/g)?.length ?? 1) : 0;

  const stats = [
    { label: "Karakter", value: charCount },
    { label: "Boşluksuz", value: charNoSpaces },
    { label: "Kelime", value: wordCount },
    { label: "Cümle", value: sentenceCount },
  ];

  return (
    <ToolShell tool={getTool("karakter-sayaci")!}>
      <div className="space-y-5">
        {/* input */}
        <div className="rounded-[18px] border border-[var(--color-line-2)] bg-white p-5">
          <label className="text-[13px] font-semibold text-[var(--color-ink-3)]">
            Metnini yapıştır
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Gönderini buraya yaz veya yapıştır — sayım anında güncellenir."
            rows={6}
            className="mt-1.5 w-full resize-none rounded-[12px] border border-[var(--color-line-2)] bg-white px-3.5 py-3 text-[15px] leading-[1.55] text-[var(--color-ink)] outline-none focus:border-[var(--color-accent)]"
          />

          {/* live counters */}
          <div className="mt-3 grid grid-cols-4 gap-2">
            {stats.map((s) => (
              <div key={s.label} className="rounded-[12px] bg-[var(--color-fill)] px-3 py-2.5 text-center">
                <div className="text-[22px] font-bold tabular-nums leading-none text-[var(--color-ink)]">
                  {s.value.toLocaleString("tr-TR")}
                </div>
                <div className="mt-1 text-[11.5px] font-medium text-[var(--color-ink-4)]">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* per-platform limit check */}
        <div>
          <div className="mb-2.5 flex items-center gap-2 text-[13px] font-semibold text-[var(--color-ink-3)]">
            <TextAa size={15} weight="fill" className="text-[var(--color-accent)]" />
            Platform limit uyumu
          </div>
          <div className="space-y-2">
            {ALL_PLATFORMS.map((p) => (
              <PlatformRow key={p} platform={p} count={charCount} />
            ))}
          </div>
          <p className={cn("mt-3 text-center text-[12px] text-[var(--color-ink-4)]")}>
            Limitler resmi platform sınırlarına dayanır. YouTube ve TikTok için açıklama alanı baz alınmıştır.
          </p>
        </div>
      </div>
    </ToolShell>
  );
}
