"use client";

import * as React from "react";
import { Sparkle, FishSimple, Copy, Check } from "@phosphor-icons/react";
import { ToolShell, ToolResult } from "@/components/tools/tool-shell";
import { Segmented } from "@/components/ui/segmented";
import { getTool } from "@/lib/tools";
import { cn } from "@/lib/utils";

const STYLES = [
  { value: "merak", label: "Merak" },
  { value: "cesur", label: "Cesur" },
  { value: "liste", label: "Liste" },
  { value: "soru", label: "Soru" },
];

function buildHooks(topicRaw: string, style: string): string[] {
  const t = topicRaw.trim() || "içeriğin";
  const banks: Record<string, string[]> = {
    merak: [
      `${t} hakkında kimsenin sana söylemediği şey…`,
      `${t} konusunda yıllarca yanlış bildiğim bir şey vardı.`,
      `Çoğu kişi ${t} yaparken bu küçük detayı atlıyor.`,
      `${t} için denediğim 1 numaralı yöntem buydu.`,
      `Şunu öğrenene kadar ${t} bana hep zor geldi.`,
      `${t}'nin arkasındaki gerçek sandığından çok farklı.`,
    ],
    cesur: [
      `${t} hakkındaki çoğu tavsiye yanlış. İşte nedeni.`,
      `${t} yapıyorsan, muhtemelen zamanını boşa harcıyorsun.`,
      `Dur. ${t} konusunda her şeyi yanlış yapıyor olabilirsin.`,
      `${t} için "kurallar" diye bilinen şeyleri unut.`,
      `Kimse söylemiyor ama ${t} aslında çok basit.`,
      `${t}'de herkesin yaptığı o şeyi ben hiç yapmadım.`,
    ],
    liste: [
      `${t} için bilmen gereken 3 şey:`,
      `${t} yaparken kaçınman gereken 5 hata.`,
      `${t}'yi 2 katına çıkaran 4 küçük dokunuş.`,
      `${t} hakkında en çok sorulan 3 soru.`,
      `${t} için 30 saniyede uygulanabilir 3 ipucu.`,
      `${t}'de işe yarayan 5 format.`,
    ],
    soru: [
      `${t} sence neden bu kadar zor?`,
      `${t} yaparken hiç şunu fark ettin mi?`,
      `${t} için doğru zamanı nasıl anlarsın?`,
      `${t}'de en büyük hatan ne olabilir?`,
      `${t} mı, yoksa alternatifi mi? İşte net cevabım.`,
      `${t} hakkında küçük bir itirafım var.`,
    ],
  };
  return banks[style] ?? banks.merak;
}

function HookRow({ text, index }: { text: string; index: number }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <div
      className="group flex animate-fade-up items-start gap-3 rounded-[14px] border border-[var(--color-line-2)] bg-white p-4 transition-colors hover:border-[var(--color-line)]"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--color-fill)] text-[13px] font-bold text-[var(--color-ink-3)]">
        {index + 1}
      </div>
      <p className="flex-1 text-[15px] leading-[1.5] text-[var(--color-ink)]">{text}</p>
      <button
        onClick={() => {
          navigator.clipboard?.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
        className={cn(
          "grid h-8 w-8 shrink-0 place-items-center rounded-[8px] text-[var(--color-ink-4)] opacity-0 transition-all hover:bg-[var(--color-fill)] hover:text-[var(--color-ink-2)] group-hover:opacity-100",
          copied && "opacity-100 text-[var(--color-accent)]",
        )}
        title="Kopyala"
      >
        {copied ? <Check size={15} /> : <Copy size={15} />}
      </button>
    </div>
  );
}

export default function HookUreticiPage() {
  const [topic, setTopic] = React.useState("");
  const [style, setStyle] = React.useState("merak");
  const [hooks, setHooks] = React.useState<string[]>([]);
  const [loading, setLoading] = React.useState(false);

  function generate() {
    if (!topic.trim()) return;
    setLoading(true);
    setHooks([]);
    setTimeout(() => {
      setHooks(buildHooks(topic, style));
      setLoading(false);
    }, 700);
  }

  return (
    <ToolShell tool={getTool("hook-uretici")!}>
      <div className="space-y-5">
        {/* input panel */}
        <div className="rounded-[18px] border border-[var(--color-line-2)] bg-white p-5">
          <label className="text-[13px] font-semibold text-[var(--color-ink-3)]">
            Konu
          </label>
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && generate()}
            placeholder="ör. evden çalışırken verimli kalmak"
            className="mt-1.5 w-full rounded-[12px] border border-[var(--color-line-2)] bg-white px-3.5 py-2.5 text-[15px] text-[var(--color-ink)] outline-none focus:border-[var(--color-accent)]"
          />

          <div className="mt-4">
            <div className="mb-1.5 text-[12px] font-medium text-[var(--color-ink-4)]">
              Stil
            </div>
            <Segmented options={STYLES} value={style} onChange={setStyle} size="sm" />
          </div>

          <button
            onClick={generate}
            disabled={!topic.trim() || loading}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-[12px] bg-[var(--color-ink)] px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-black disabled:bg-[var(--color-line)]"
          >
            <Sparkle size={17} weight="fill" />
            {loading ? "Üretiliyor…" : hooks.length ? "Yeniden üret" : "6 hook üret"}
          </button>
        </div>

        {/* results */}
        <ToolResult
          loading={loading}
          empty={hooks.length === 0}
          emptyIcon={FishSimple}
          emptyText="Bir konu yaz, aynı konudan 6 farklı scroll-durduran açılış üretelim."
        >
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--color-ink-3)]">
              <FishSimple size={15} weight="fill" className="text-[var(--color-accent)]" />
              6 hook hazır
            </div>
            {hooks.map((h, i) => (
              <HookRow key={`${style}-${i}-${h}`} text={h} index={i} />
            ))}
          </div>
        </ToolResult>
      </div>
    </ToolShell>
  );
}
