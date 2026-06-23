"use client";

import * as React from "react";
import { TestTube, Trophy, Scales } from "@phosphor-icons/react";
import { ToolShell, ToolResult } from "@/components/tools/tool-shell";
import { getTool } from "@/lib/tools";
import { cn } from "@/lib/utils";

const POWER_WORDS = [
  "ücretsiz", "yeni", "kanıtlanmış", "kolay", "hızlı", "sır", "gizli",
  "garanti", "şimdi", "bugün", "asla", "herkes", "kimse", "nasıl",
  "neden", "en iyi", "hata", "kazan", "dakika", "saniye", "adım",
  "bedava", "özel", "sınırlı", "son", "inanılmaz", "şaşırtıcı",
];

const EMOJI_RE = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2190}-\u{21FF}\u{2B00}-\u{2BFF}]/u;

type Sub = { key: string; label: string; value: number };
type Score = {
  total: number;
  subs: Sub[];
  reasons: string[];
};

function clamp(n: number, lo = 0, hi = 100) {
  return Math.max(lo, Math.min(hi, n));
}

function scoreHeadline(raw: string): Score {
  const text = raw.trim();
  const lower = text.toLocaleLowerCase("tr");
  const words = text.split(/\s+/).filter(Boolean);
  const len = text.length;
  const reasons: string[] = [];

  // Merak: soru işareti, "nasıl/neden", merak tetikleyen yapı
  let merak = 30;
  if (/\?/.test(text)) {
    merak += 28;
    reasons.push("soru işareti merak uyandırıyor");
  }
  if (/(nasıl|neden|niçin|sırrı|sır|kimse|hiç kimse|asla)/.test(lower)) {
    merak += 22;
    reasons.push("merak tetikleyen kalıp içeriyor");
  }
  if (/(bu|şu)\b/.test(lower) && /\?/.test(text)) merak += 8;
  merak = clamp(merak);

  // Netlik: ideal uzunluk + cümle sadeliği
  let netlik = 50;
  if (words.length >= 4 && words.length <= 12) netlik += 25;
  else if (words.length > 16) {
    netlik -= 20;
    reasons.push("biraz uzun, mesaj dağılabilir");
  }
  if (len <= 60) netlik += 10;
  netlik = clamp(netlik);

  // Güç kelimeleri
  const matched = POWER_WORDS.filter((w) => lower.includes(w));
  let guc = 25 + matched.length * 20;
  guc = clamp(guc);
  if (matched.length) reasons.push(`güç kelimesi: ${matched.slice(0, 3).join(", ")}`);

  // Uzunluk skoru — başlıklar için tatlı nokta ~40-70 karakter
  let uzunluk: number;
  if (len === 0) uzunluk = 0;
  else if (len < 20) uzunluk = 45;
  else if (len <= 70) uzunluk = 92;
  else if (len <= 100) uzunluk = 70;
  else {
    uzunluk = 45;
    reasons.push("karakter sayısı yüksek");
  }

  // bonuslar: sayı, emoji
  const hasNumber = /\d/.test(text);
  if (hasNumber) reasons.push("sayı içeriyor (somutluk)");
  const hasEmoji = EMOJI_RE.test(text);

  const subs: Sub[] = [
    { key: "merak", label: "Merak", value: Math.round(merak) },
    { key: "netlik", label: "Netlik", value: Math.round(netlik) },
    { key: "guc", label: "Güç kelimeleri", value: Math.round(guc) },
    { key: "uzunluk", label: "Uzunluk", value: Math.round(uzunluk) },
  ];

  let total =
    merak * 0.3 + netlik * 0.25 + guc * 0.25 + uzunluk * 0.2;
  if (hasNumber) total += 5;
  if (hasEmoji) total += 3;
  total = clamp(Math.round(total));

  return { total, subs, reasons };
}

function MiniBar({ sub }: { sub: Sub }) {
  const color =
    sub.value >= 70
      ? "var(--color-green)"
      : sub.value >= 45
        ? "var(--color-orange)"
        : "var(--color-red)";
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[12px]">
        <span className="text-[var(--color-ink-3)]">{sub.label}</span>
        <span className="tabular-nums font-medium text-[var(--color-ink-2)]">
          {sub.value}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-[var(--color-fill)]">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${sub.value}%`, background: color }}
        />
      </div>
    </div>
  );
}

function HeadlineCard({
  letter,
  text,
  score,
  winner,
  index,
}: {
  letter: string;
  text: string;
  score: Score;
  winner: boolean;
  index: number;
}) {
  const color =
    score.total >= 70
      ? "var(--color-green)"
      : score.total >= 50
        ? "var(--color-orange)"
        : "var(--color-red)";
  return (
    <div
      className={cn(
        "animate-fade-up relative rounded-[18px] border bg-white p-5 transition-colors",
        winner
          ? "border-[var(--color-accent)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-accent)_12%,transparent)]"
          : "border-[var(--color-line-2)]",
      )}
      style={{ animationDelay: `${index * 80}ms` }}
    >
      {winner && (
        <div className="absolute -top-2.5 left-5 inline-flex items-center gap-1 rounded-full bg-[var(--color-accent)] px-2.5 py-1 text-[11.5px] font-bold text-white">
          <Trophy size={12} weight="fill" />
          Kazanan
        </div>
      )}
      <div className="flex items-start justify-between gap-3">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-[9px] bg-[var(--color-fill)] text-[14px] font-bold text-[var(--color-ink-2)]">
          {letter}
        </span>
        <div className="text-right">
          <div className="text-[32px] font-bold leading-none tabular-nums" style={{ color }}>
            {score.total}
          </div>
          <div className="text-[11px] text-[var(--color-ink-4)]">/ 100</div>
        </div>
      </div>

      <p className="mt-3 text-[15px] leading-[1.45] text-[var(--color-ink)]">
        {text}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-[var(--color-line-2)] pt-4">
        {score.subs.map((s) => (
          <MiniBar key={s.key} sub={s} />
        ))}
      </div>
    </div>
  );
}

export default function AbBaslikTestiPage() {
  const [a, setA] = React.useState("");
  const [b, setB] = React.useState("");
  const [result, setResult] = React.useState<{
    a: Score;
    b: Score;
    aText: string;
    bText: string;
  } | null>(null);
  const [loading, setLoading] = React.useState(false);

  const canRun = a.trim().length > 0 && b.trim().length > 0;

  function compare() {
    if (!canRun) return;
    setLoading(true);
    setResult(null);
    setTimeout(() => {
      setResult({
        a: scoreHeadline(a),
        b: scoreHeadline(b),
        aText: a.trim(),
        bText: b.trim(),
      });
      setLoading(false);
    }, 700);
  }

  const winner =
    result == null
      ? null
      : result.a.total === result.b.total
        ? "tie"
        : result.a.total > result.b.total
          ? "a"
          : "b";

  const winReasons =
    result == null || winner === "tie"
      ? []
      : (winner === "a" ? result.a : result.b).reasons;

  return (
    <ToolShell tool={getTool("ab-baslik-testi")!}>
      <div className="space-y-5">
        {/* input */}
        <div className="rounded-[18px] border border-[var(--color-line-2)] bg-white p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 flex items-center gap-2 text-[13px] font-semibold text-[var(--color-ink-3)]">
                <span className="grid h-5 w-5 place-items-center rounded-[6px] bg-[var(--color-fill)] text-[11px] font-bold text-[var(--color-ink-2)]">
                  A
                </span>
                Başlık A
              </label>
              <textarea
                value={a}
                onChange={(e) => setA(e.target.value)}
                placeholder="ör. Instagram'da 30 günde organik büyümenin yolu"
                rows={3}
                className="w-full resize-none rounded-[12px] border border-[var(--color-line-2)] bg-white px-3.5 py-2.5 text-[14.5px] leading-[1.5] text-[var(--color-ink)] outline-none focus:border-[var(--color-accent)]"
              />
            </div>
            <div>
              <label className="mb-1.5 flex items-center gap-2 text-[13px] font-semibold text-[var(--color-ink-3)]">
                <span className="grid h-5 w-5 place-items-center rounded-[6px] bg-[var(--color-fill)] text-[11px] font-bold text-[var(--color-ink-2)]">
                  B
                </span>
                Başlık B
              </label>
              <textarea
                value={b}
                onChange={(e) => setB(e.target.value)}
                placeholder="ör. Takipçilerin neden artmıyor? İşte gerçek sebep"
                rows={3}
                className="w-full resize-none rounded-[12px] border border-[var(--color-line-2)] bg-white px-3.5 py-2.5 text-[14.5px] leading-[1.5] text-[var(--color-ink)] outline-none focus:border-[var(--color-accent)]"
              />
            </div>
          </div>

          <button
            onClick={compare}
            disabled={!canRun || loading}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-[12px] bg-[var(--color-ink)] px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-black disabled:bg-[var(--color-line)]"
          >
            <Scales size={17} weight="fill" />
            {loading ? "Karşılaştırılıyor…" : result ? "Yeniden karşılaştır" : "Karşılaştır"}
          </button>
        </div>

        {/* results */}
        <ToolResult
          loading={loading}
          empty={result === null}
          emptyIcon={TestTube}
          emptyText="İki başlık yaz — merak, netlik, güç kelimeleri ve uzunluğa göre kıyaslayalım."
        >
          {result && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <HeadlineCard
                  letter="A"
                  text={result.aText}
                  score={result.a}
                  winner={winner === "a"}
                  index={0}
                />
                <HeadlineCard
                  letter="B"
                  text={result.bText}
                  score={result.b}
                  winner={winner === "b"}
                  index={1}
                />
              </div>

              <div className="animate-fade-up rounded-[18px] bg-[var(--color-fill-2)] p-5" style={{ animationDelay: "180ms" }}>
                <div className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-[var(--color-ink-2)]">
                  <Trophy size={15} weight="fill" className="text-[var(--color-accent)]" />
                  {winner === "tie"
                    ? "Berabere"
                    : `Başlık ${winner === "a" ? "A" : "B"} önde`}
                </div>
                <p className="text-[13.5px] leading-[1.55] text-[var(--color-ink-3)]">
                  {winner === "tie"
                    ? "İki başlık da aynı skoru aldı. Gerçek kitlende A/B testi yaparak hangisinin daha çok tıklandığını ölçebilirsin."
                    : `${Math.abs(result.a.total - result.b.total)} puan fark var. Öne çıkma sebebi: ${
                        winReasons.length
                          ? winReasons.slice(0, 3).join("; ")
                          : "daha dengeli bir merak–netlik–güç birleşimi"
                      }.`}
                </p>
              </div>
            </div>
          )}
        </ToolResult>
      </div>
    </ToolShell>
  );
}
