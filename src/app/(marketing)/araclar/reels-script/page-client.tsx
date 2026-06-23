"use client";

import * as React from "react";
import { Sparkle, FilmSlate, Eye, Microphone } from "@phosphor-icons/react";
import { ToolShell, ToolResult, CopyButton } from "@/components/tools/tool-shell";
import { Segmented } from "@/components/ui/segmented";
import { getTool } from "@/lib/tools";

const DURATIONS = [
  { value: "15", label: "15 sn" },
  { value: "30", label: "30 sn" },
  { value: "60", label: "60 sn" },
];

const TONES = [
  { value: "enerjik", label: "Enerjik" },
  { value: "sakin", label: "Sakin" },
  { value: "egitici", label: "Eğitici" },
];

type Scene = {
  start: number;
  end: number;
  label: string;
  visual: string;
  voice: string;
};

function fmt(s: number) {
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

function buildScript(topicRaw: string, duration: number, tone: string): Scene[] {
  const topic = topicRaw.trim() || "konumuz";

  const hooks: Record<string, string> = {
    enerjik: `Dur! ${topic} hakkında kimsenin söylemediği şeyi 30 saniyede anlatıyorum.`,
    sakin: `${topic} konusunda çoğu kişinin gözden kaçırdığı küçük bir detay var.`,
    egitici: `${topic} öğrenmek istiyorsan, bu üç adımı not al.`,
  };
  const hookVisual: Record<string, string> = {
    enerjik: "Yüze yakın çekim, hızlı zoom-in. Ekranda büyük punto metin: «DUR».",
    sakin: "Yumuşak ışıkta sakin bir açılış. Kamera yavaşça yaklaşıyor.",
    egitici: "Net bir masaüstü/çalışma alanı planı. Üstte «3 ADIM» yazısı belirir.",
  };

  // Number of "body" scenes scales with duration
  const bodyCount = duration <= 15 ? 1 : duration <= 30 ? 2 : 3;
  const bodyPhrases = [
    {
      visual: `Konuyu gösteren ana plan: ${topic} ile ilgili somut bir örnek ya da ekran kaydı.`,
      voice:
        tone === "egitici"
          ? `Birincisi: temeli doğru kur. ${topic} için en kritik nokta burası.`
          : `İşte olay şu — ${topic} aslında düşündüğünden çok daha basit.`,
    },
    {
      visual: "Yakın çekime geç, önemli detayı ekranda büyüt. Alt yazı eşliğinde.",
      voice:
        tone === "egitici"
          ? "İkincisi: küçük bir ayar büyük fark yaratıyor. İzlemeye devam et."
          : "Ama çoğu kişi burada hata yapıyor. Sen yapma.",
    },
    {
      visual: "Önce/sonra karşılaştırması ya da sonucu gösteren kısa kesit.",
      voice:
        tone === "egitici"
          ? "Üçüncüsü: tutarlı uygula. İki haftada farkı kendin göreceksin."
          : "Ve sonuç? İşte tam da bunu istiyordun.",
    },
  ].slice(0, bodyCount);

  const ctaVoice: Record<string, string> = {
    enerjik: "Beğendiysen kaydet ve takip et — yarın bir sonrakini paylaşıyorum!",
    sakin: "Faydalı olduysa kaydetmeyi unutma, yorumlarda seni bekliyorum.",
    egitici: "Daha fazlası için takip et, kaydet ki sonra tekrar bakabil.",
  };

  // Build timeline
  const scenes: Omit<Scene, "start" | "end">[] = [
    { label: "Hook", visual: hookVisual[tone], voice: hooks[tone] },
    ...bodyPhrases.map((b, i) => ({
      label: `Gelişme ${i + 1}`,
      visual: b.visual,
      voice: b.voice,
    })),
    {
      label: "CTA",
      visual: "Kameraya bak, gülümse. Ekranda «KAYDET + TAKİP ET» butonu animasyonu.",
      voice: ctaVoice[tone],
    },
  ];

  // Distribute duration: hook ~ 3s, cta ~ 4s, rest split between body
  const n = scenes.length;
  const hookLen = duration <= 15 ? 3 : 3;
  const ctaLen = duration <= 15 ? 3 : 4;
  const bodyTotal = Math.max(duration - hookLen - ctaLen, n - 2);
  const per = Math.max(1, Math.round(bodyTotal / Math.max(1, bodyCount)));

  let t = 0;
  return scenes.map((s, i) => {
    const len =
      i === 0 ? hookLen : i === n - 1 ? Math.max(2, duration - t) : per;
    const start = t;
    const end = Math.min(duration, t + len);
    t = end;
    return { ...s, start, end };
  });
}

function scriptToText(scenes: Scene[], topic: string, duration: number) {
  const lines = [`Reels Senaryosu — ${topic} (${duration} sn)`, ""];
  scenes.forEach((s, i) => {
    lines.push(
      `Sahne ${i + 1} [${fmt(s.start)}-${fmt(s.end)}] · ${s.label}`,
      `Görsel: ${s.visual}`,
      `Seslendirme: ${s.voice}`,
      "",
    );
  });
  return lines.join("\n").trim();
}

export default function ReelsScriptPage() {
  const [topic, setTopic] = React.useState("");
  const [duration, setDuration] = React.useState("30");
  const [tone, setTone] = React.useState("enerjik");
  const [scenes, setScenes] = React.useState<Scene[]>([]);
  const [loading, setLoading] = React.useState(false);

  function generate() {
    if (!topic.trim()) return;
    setLoading(true);
    setScenes([]);
    setTimeout(() => {
      setScenes(buildScript(topic, Number(duration), tone));
      setLoading(false);
    }, 700);
  }

  const total = scenes.length ? scenes[scenes.length - 1].end : 0;

  return (
    <ToolShell tool={getTool("reels-script")!}>
      <div className="space-y-5">
        {/* input */}
        <div className="rounded-[18px] border border-[var(--color-line-2)] bg-white p-5">
          <label className="text-[13px] font-semibold text-[var(--color-ink-3)]">
            Video neyle ilgili?
          </label>
          <textarea
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="ör. evde 5 dakikada protein bowl hazırlama"
            rows={3}
            className="mt-1.5 w-full resize-none rounded-[12px] border border-[var(--color-line-2)] bg-white px-3.5 py-2.5 text-[15px] leading-[1.5] text-[var(--color-ink)] outline-none focus:border-[var(--color-accent)]"
          />

          <div className="mt-4 flex flex-wrap items-end gap-6">
            <div>
              <div className="mb-1.5 text-[12px] font-medium text-[var(--color-ink-4)]">
                Süre
              </div>
              <Segmented options={DURATIONS} value={duration} onChange={setDuration} size="sm" />
            </div>
            <div>
              <div className="mb-1.5 text-[12px] font-medium text-[var(--color-ink-4)]">
                Ton
              </div>
              <Segmented options={TONES} value={tone} onChange={setTone} size="sm" />
            </div>
          </div>

          <button
            onClick={generate}
            disabled={!topic.trim() || loading}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-[12px] bg-[var(--color-ink)] px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-black disabled:bg-[var(--color-line)]"
          >
            <Sparkle size={17} weight="fill" />
            {loading ? "Üretiliyor…" : scenes.length ? "Yeniden üret" : "Senaryo üret"}
          </button>
        </div>

        {/* results */}
        <ToolResult
          loading={loading}
          empty={scenes.length === 0}
          emptyIcon={FilmSlate}
          emptyText="Konunu yaz, süre ve ton seç — sahne sahne çekim senaryosu hazırlayalım."
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--color-ink-3)]">
                <FilmSlate size={15} weight="fill" className="text-[var(--color-accent)]" />
                {scenes.length} sahne · tahmini {total} sn
              </div>
              <CopyButton text={scriptToText(scenes, topic.trim() || "konumuz", Number(duration))} />
            </div>

            {scenes.map((s, i) => (
              <div
                key={i}
                className="animate-fade-up rounded-[16px] border border-[var(--color-line-2)] bg-white p-4 transition-colors hover:border-[var(--color-line)]"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <div className="mb-3 flex items-center gap-2.5">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[var(--color-ink)] text-[12px] font-bold text-white tabular-nums">
                    {i + 1}
                  </span>
                  <span className="text-[13px] font-semibold text-[var(--color-ink-2)]">
                    {s.label}
                  </span>
                  <span className="rounded-full bg-[var(--color-fill)] px-2 py-0.5 text-[11.5px] font-medium tabular-nums text-[var(--color-ink-3)]">
                    {fmt(s.start)}–{fmt(s.end)}
                  </span>
                  <CopyButton
                    className="ml-auto"
                    text={`Görsel: ${s.visual}\nSeslendirme: ${s.voice}`}
                  />
                </div>

                <div className="space-y-2.5">
                  <div className="flex gap-2.5">
                    <Eye size={16} weight="fill" className="mt-0.5 shrink-0 text-[var(--color-ink-4)]" />
                    <div>
                      <div className="text-[11.5px] font-semibold uppercase tracking-wide text-[var(--color-ink-4)]">
                        Görsel
                      </div>
                      <p className="text-[14px] leading-[1.5] text-[var(--color-ink-2)]">
                        {s.visual}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2.5">
                    <Microphone size={16} weight="fill" className="mt-0.5 shrink-0 text-[var(--color-accent)]" />
                    <div>
                      <div className="text-[11.5px] font-semibold uppercase tracking-wide text-[var(--color-ink-4)]">
                        Seslendirme / metin
                      </div>
                      <p className="text-[14px] leading-[1.5] text-[var(--color-ink)]">
                        {s.voice}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ToolResult>
      </div>
    </ToolShell>
  );
}
