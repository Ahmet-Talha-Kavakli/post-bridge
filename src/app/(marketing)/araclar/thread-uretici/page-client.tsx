"use client";

import * as React from "react";
import { ChatsCircle, Sparkle, Minus, Plus, Copy, WarningCircle } from "@phosphor-icons/react";
import { ToolShell, ToolResult, CopyButton } from "@/components/tools/tool-shell";
import { Segmented } from "@/components/ui/segmented";
import { type PlatformKey } from "@/components/brand/platform-logos";
import { getTool } from "@/lib/tools";
import { cn } from "@/lib/utils";

const PLATFORMS = [
  { value: "x", label: "X" },
  { value: "threads", label: "Threads" },
  { value: "linkedin", label: "LinkedIn" },
];

const TONES = [
  { value: "egitici", label: "Eğitici" },
  { value: "hikaye", label: "Hikaye" },
  { value: "liste", label: "Liste" },
];

// Char limit for warning (X strict 280; others looser)
const CHAR_WARN: Record<string, number> = { x: 280, threads: 500, linkedin: 3000 };

function buildThread(topicRaw: string, count: number, tone: string, platform: string): string[] {
  const topic = topicRaw.trim() || "bu konu";
  const posts: string[] = [];

  // Hook (post 1)
  const hooks: Record<string, string> = {
    egitici: `${cap(topic)} hakkında çoğu kişinin yanlış bildiği şeyleri ${count} maddede topladım. 🧵`,
    hikaye: `${cap(topic)} konusunda öğrendiklerimi zor yoldan öğrendim. İşte tüm hikaye: 👇`,
    liste: `${cap(topic)} için yıllardır kullandığım ${count - 1} pratik var. Hepsini paylaşıyorum: 🧵`,
  };
  posts.push(hooks[tone]);

  // Body posts
  const bodyEgitici = [
    `Temel nokta şu: ${topic} bir yetenek değil, bir alışkanlık. Küçük ama tutarlı adımlar, ara sıra yapılan büyük hamlelerden çok daha fazla iş görüyor.`,
    `En sık yapılan hata: her şeyi aynı anda denemek. Önce bir şeyi seç, onu iyi yap, sonra ikinciye geç.`,
    `Ölçmeye başlamadan iyileştiremezsin. ${cap(topic)} için en az bir net metrik belirle ve haftalık takip et.`,
    `Kopyalama değil, uyarlama. Başkasının işe yarayan yöntemini al ama kendi bağlamına göre yeniden kur.`,
    `Sabır gerçek bir strateji. İlk haftalarda sonuç göremezsen panik yapma — çoğu kazanç eşik aşıldıktan sonra gelir.`,
    `Geri bildirimi ego meselesi yapma. ${cap(topic)} konusunda en hızlı ilerleyenler, en çok düzeltilmeye açık olanlar.`,
    `Basit tut. Karmaşık sistemler kâğıt üzerinde iyi görünür ama uygulamada terk edilir.`,
    `Tutarlılık yetenekten önce gelir. Vasat ama düzenli, parlak ama düzensizi her zaman geçer.`,
  ];
  const bodyHikaye = [
    `Başlarken ${topic} hakkında hiçbir şey bilmiyordum. Herkesin yaptığını yaptım ve beklediğim gibi tıkandım.`,
    `Dönüm noktası, durup "neyi yanlış yapıyorum?" diye sorduğum gün oldu. Cevap basitti: çok şeyi aynı anda kovalıyordum.`,
    `Tek bir şeye odaklandım. İlk birkaç hafta yine sessizdi ama bu sefer ne işe yaradığını görebiliyordum.`,
    `İlk gerçek sonuç geldiğinde fark ettim: sihir yoktu, sadece tekrar vardı. Aynı şeyi defalarca, biraz daha iyi yaparak.`,
    `Bugün ${topic} benim için stres kaynağı değil, bir sistem. Ve o sistemi sıfırdan kurmak sandığımdan kolaydı.`,
    `Geriye dönüp baktığımda keşke daha erken başlasaydım dediğim tek şey bu.`,
  ];
  const bodyListe = [
    `1. Önce neden'i netleştir. ${cap(topic)} ile tam olarak neyi başarmak istediğini bir cümleyle yaz.`,
    `2. Tek bir kanala odaklan. Dağılmak yerine bir yerde gerçekten iyi ol.`,
    `3. Haftalık ritim kur. Büyük hedefi küçük, tekrar eden işlere böl.`,
    `4. İlk versiyonu yayınla. Mükemmeli bekleme; düzeltmeyi yayınladıktan sonra yap.`,
    `5. Sonuçları ölç. Tahminle değil, veriyle karar ver.`,
    `6. İşe yarayanı iki katına çıkar. Yaramayanı duygusuzca bırak.`,
    `7. Topluluğunu dahil et. ${cap(topic)} tek başına değil, birlikte daha hızlı büyür.`,
  ];

  const body = tone === "hikaye" ? bodyHikaye : tone === "liste" ? bodyListe : bodyEgitici;
  for (let i = 1; i < count - 1; i++) {
    posts.push(body[(i - 1) % body.length]);
  }

  // CTA (last post)
  posts.push(
    `Özetle: ${topic} konusunda başarı, büyük sıçramalardan değil tutarlı küçük adımlardan geliyor.\n\nFaydalı olduysa ilk gönderiyi paylaş ve beni takip et — bu tarz içerikler paylaşıyorum. 🙌`,
  );

  return posts.slice(0, count);
}

function cap(s: string) {
  return s.charAt(0).toLocaleUpperCase("tr") + s.slice(1);
}

export default function ThreadUreticiPage() {
  const [topic, setTopic] = React.useState("");
  const [platform, setPlatform] = React.useState("x");
  const [count, setCount] = React.useState(5);
  const [tone, setTone] = React.useState("egitici");
  const [posts, setPosts] = React.useState<string[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [copiedAll, setCopiedAll] = React.useState(false);

  function generate() {
    if (!topic.trim()) return;
    setLoading(true);
    setPosts([]);
    setTimeout(() => {
      setPosts(buildThread(topic, count, tone, platform));
      setLoading(false);
    }, 700);
  }

  function copyAll() {
    const full = posts.map((p, i) => `${i + 1}/${posts.length}\n${p}`).join("\n\n");
    navigator.clipboard?.writeText(full);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 1400);
  }

  const warnLimit = CHAR_WARN[platform];

  return (
    <ToolShell tool={getTool("thread-uretici")!}>
      <div className="space-y-5">
        {/* input */}
        <div className="rounded-[18px] border border-[var(--color-line-2)] bg-white p-5">
          <label className="text-[13px] font-semibold text-[var(--color-ink-3)]">Konu</label>
          <textarea
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="ör. küçük işletmeler için organik Instagram büyümesi"
            rows={2}
            className="mt-1.5 w-full resize-none rounded-[12px] border border-[var(--color-line-2)] bg-white px-3.5 py-2.5 text-[15px] leading-[1.5] text-[var(--color-ink)] outline-none focus:border-[var(--color-accent)]"
          />

          <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-4">
            <div>
              <div className="mb-1.5 text-[12px] font-medium text-[var(--color-ink-4)]">Platform</div>
              <Segmented options={PLATFORMS} value={platform} onChange={setPlatform} size="sm" />
            </div>
            <div>
              <div className="mb-1.5 text-[12px] font-medium text-[var(--color-ink-4)]">Ton</div>
              <Segmented options={TONES} value={tone} onChange={setTone} size="sm" />
            </div>
            <div>
              <div className="mb-1.5 text-[12px] font-medium text-[var(--color-ink-4)]">Gönderi sayısı</div>
              <div className="inline-flex h-7 items-center gap-3 rounded-[11px] bg-[var(--color-fill)] px-2">
                <button
                  onClick={() => setCount((c) => Math.max(3, c - 1))}
                  disabled={count <= 3}
                  className="grid h-5 w-5 place-items-center rounded-full text-[var(--color-ink-2)] transition-colors hover:bg-white disabled:opacity-30"
                >
                  <Minus size={13} weight="bold" />
                </button>
                <span className="w-4 text-center text-[14px] font-bold tabular-nums text-[var(--color-ink)]">{count}</span>
                <button
                  onClick={() => setCount((c) => Math.min(10, c + 1))}
                  disabled={count >= 10}
                  className="grid h-5 w-5 place-items-center rounded-full text-[var(--color-ink-2)] transition-colors hover:bg-white disabled:opacity-30"
                >
                  <Plus size={13} weight="bold" />
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={generate}
            disabled={!topic.trim() || loading}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-[12px] bg-[var(--color-ink)] px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-black disabled:bg-[var(--color-line)]"
          >
            <Sparkle size={17} weight="fill" />
            {loading ? "Üretiliyor…" : posts.length ? "Yeniden üret" : "Thread üret"}
          </button>
        </div>

        <ToolResult
          loading={loading}
          empty={posts.length === 0}
          emptyIcon={ChatsCircle}
          emptyText="Konunu yaz ve platform seç — bağlantılı, akıcı bir thread üretelim."
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--color-ink-3)]">
                <ChatsCircle size={15} weight="fill" className="text-[var(--color-accent)]" />
                {posts.length} gönderilik thread
              </div>
              <button
                onClick={copyAll}
                className="inline-flex items-center gap-1.5 rounded-[10px] bg-[var(--color-fill)] px-3 py-1.5 text-[12.5px] font-semibold text-[var(--color-ink-2)] transition-colors hover:bg-[#ececef]"
              >
                <Copy size={14} weight="bold" />
                {copiedAll ? "Kopyalandı ✓" : "Tümünü kopyala"}
              </button>
            </div>

            {/* connected thread */}
            <div className="relative pl-[26px]">
              {/* vertical connector line */}
              <div className="absolute bottom-6 left-[10px] top-6 w-[2px] bg-[var(--color-line)]" />
              <div className="space-y-3">
                {posts.map((p, i) => {
                  const over = p.length > warnLimit;
                  const isFirst = i === 0;
                  const isLast = i === posts.length - 1;
                  return (
                    <div key={i} className="relative animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
                      {/* node dot */}
                      <span
                        className={cn(
                          "absolute left-[-26px] top-1 grid h-[22px] w-[22px] place-items-center rounded-full text-[11px] font-bold",
                          isFirst
                            ? "bg-[var(--color-accent)] text-white"
                            : "border-2 border-white bg-[var(--color-ink)] text-white shadow-[0_0_0_1px_var(--color-line)]",
                        )}
                      >
                        {i + 1}
                      </span>
                      <div className="rounded-[16px] border border-[var(--color-line-2)] bg-white p-4 transition-colors hover:border-[var(--color-line)]">
                        <div className="mb-2 flex items-center gap-2">
                          {isFirst && (
                            <span className="rounded-full bg-[color-mix(in_srgb,var(--color-accent)_12%,white)] px-2 py-0.5 text-[10.5px] font-bold text-[var(--color-accent-ink)]">
                              HOOK
                            </span>
                          )}
                          {isLast && (
                            <span className="rounded-full bg-[var(--color-fill)] px-2 py-0.5 text-[10.5px] font-bold text-[var(--color-ink-2)]">
                              CTA
                            </span>
                          )}
                          <span
                            className={cn(
                              "ml-auto inline-flex items-center gap-1 text-[11.5px] tabular-nums",
                              over ? "font-semibold text-[var(--color-red)]" : "text-[var(--color-ink-4)]",
                            )}
                          >
                            {over && <WarningCircle size={13} weight="fill" />}
                            {p.length} / {warnLimit}
                          </span>
                        </div>
                        <p className="whitespace-pre-wrap text-[14.5px] leading-[1.55] text-[var(--color-ink)]">{p}</p>
                        <div className="mt-3 border-t border-[var(--color-line-2)] pt-2.5">
                          <CopyButton text={p} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </ToolResult>
      </div>
    </ToolShell>
  );
}
