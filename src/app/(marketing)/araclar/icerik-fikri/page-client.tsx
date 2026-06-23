"use client";

import * as React from "react";
import { Lightbulb, Sparkle, ArrowsClockwise } from "@phosphor-icons/react";
import { ToolShell, ToolResult, CopyButton } from "@/components/tools/tool-shell";
import { PlatformLogo, type PlatformKey } from "@/components/brand/platform-logos";
import { getTool } from "@/lib/tools";
import { cn } from "@/lib/utils";

const PLATFORMS: { key: PlatformKey; label: string }[] = [
  { key: "instagram", label: "Instagram" },
  { key: "tiktok", label: "TikTok" },
  { key: "linkedin", label: "LinkedIn" },
  { key: "youtube", label: "YouTube" },
];

const TYPES = [
  { value: "egitici", label: "Eğitici" },
  { value: "eglence", label: "Eğlence" },
  { value: "tanitim", label: "Tanıtım" },
  { value: "bag", label: "Bağ kurma" },
];

const FORMATS: Record<string, string[]> = {
  egitici: ["Nasıl yapılır", "3 ipucu", "Hata düzeltme", "Adım adım", "Mini rehber", "Soru-cevap"],
  eglence: ["Perde arkası", "Bir gün", "Trend uyarlaması", "Beklenti vs gerçek", "Hızlı kesit", "Meydan okuma"],
  tanitim: ["Ürün tanıtımı", "Önce-sonra", "Müşteri yorumu", "Sınırlı teklif", "Yeni gelenler", "Demo"],
  bag: ["Hikaye", "Anket", "Soru sor", "Topluluk paylaşımı", "Değerlerimiz", "Teşekkür"],
};

// Idea templates keyed by content type. {n} = niche.
const ANGLES: Record<string, { title: (n: string) => string; angle: string }[]> = {
  egitici: [
    { title: (n) => `${n} için yeni başlayanların yaptığı 3 hata`, angle: "Yaygın hataları göster, çözümü hemen ardından ver." },
    { title: (n) => `${n} seçerken nelere dikkat etmeli?`, angle: "Karar kriterlerini madde madde anlat, kafa karışıklığını çöz." },
    { title: (n) => `${n} hakkında kimsenin söylemediği gerçek`, angle: "Sektör içi bir bilgiyi sade dille aç, otorite kur." },
    { title: (n) => `60 saniyede ${n} rehberi`, angle: "Hızlı, uygulanabilir bir mini eğitim; ekranda adımları yaz." },
    { title: (n) => `${n} bütçesini nasıl düşürürsün?`, angle: "Pratik tasarruf taktikleri ver, kaydedilebilir içerik üret." },
    { title: (n) => `${n} terimleri sözlüğü`, angle: "Sık duyulan ama anlaşılmayan terimleri tek tek açıkla." },
  ],
  eglence: [
    { title: (n) => `${n} işini yürütürken yaşanan tipik bir gün`, angle: "Perde arkası, hızlı kesitlerle gerçek atmosferi göster." },
    { title: (n) => `${n}'da beklenti vs gerçek`, angle: "Mizahi karşılaştırma; ilişki kurulabilir ve paylaşılabilir." },
    { title: (n) => `${n} müşterilerinin en komik istekleri`, angle: "Eğlenceli anekdotlar; yorumlarda kendi hikayelerini çağır." },
    { title: (n) => `${n} trendine bizim yorumumuz`, angle: "Güncel bir trendi nişine uyarla, keşfette görünürlük yakala." },
    { title: (n) => `${n}'da bir şeyi ilk kez denerken`, angle: "Samimi, doğal tepki; izleyiciyi sürece dahil et." },
    { title: (n) => `${n} hakkında 5 sürpriz gerçek`, angle: "Hızlı temposu olan, merak uyandıran liste videosu." },
  ],
  tanitim: [
    { title: (n) => `${n} ürünümüzün önce-sonra farkı`, angle: "Görsel dönüşüm; sonucu net göster, satışı yumuşat." },
    { title: (n) => `Bu hafta ${n}'da yeni gelenler`, angle: "Yeni ürün/hizmeti vitrine koy, aciliyet hissi ver." },
    { title: (n) => `Müşterilerimiz ${n} hakkında ne diyor?`, angle: "Gerçek yorumları öne çıkar, sosyal kanıt oluştur." },
    { title: (n) => `${n}'da en çok tercih edilen 3 seçenek`, angle: "Bestseller'ları tanıt, karar vermeyi kolaylaştır." },
    { title: (n) => `${n} nasıl hazırlanıyor? (kısa demo)`, angle: "Kalite ve emeği göster, fiyatı haklı çıkar." },
    { title: (n) => `Sadece bu haftaya özel ${n} fırsatı`, angle: "Sınırlı teklifi duyur, net bir CTA ile bitir." },
  ],
  bag: [
    { title: (n) => `${n} işine nasıl başladığımızın hikayesi`, angle: "Kişisel başlangıç hikayesi; markaya yüz ve duygu kat." },
    { title: (n) => `Sence ${n}'da en önemli şey ne?`, angle: "Anket/soru ile topluluğu konuştur, etkileşimi artır." },
    { title: (n) => `${n}'da bizi siz farklı kılıyorsunuz`, angle: "Topluluğa teşekkür; aidiyet ve sadakat duygusu kur." },
    { title: (n) => `Ekibimizle tanışın: ${n}'ın arkasındaki insanlar`, angle: "İnsani yön; güven ve yakınlık oluştur." },
    { title: (n) => `${n} hakkında en çok sorulan soru`, angle: "Gerçek bir soruyu yanıtla, ilgilendiğini hissettir." },
    { title: (n) => `Bizim için ${n} ne anlama geliyor?`, angle: "Marka değerlerini paylaş, benzer düşünenleri çek." },
  ],
};

type Idea = { title: string; angle: string; format: string; platform: PlatformKey };

function buildIdeas(nicheRaw: string, platforms: PlatformKey[], type: string, batch: number): Idea[] {
  const niche = nicheRaw.trim() || "işletmen";
  const angles = ANGLES[type];
  const formats = FORMATS[type];
  const plats = platforms.length ? platforms : (["instagram"] as PlatformKey[]);
  const out: Idea[] = [];
  for (let i = 0; i < 12; i++) {
    const a = angles[(i + batch * 5) % angles.length];
    out.push({
      title: a.title(niche),
      angle: a.angle,
      format: formats[(i + batch * 3) % formats.length],
      platform: plats[i % plats.length],
    });
  }
  return out;
}

export default function IcerikFikriPage() {
  const [niche, setNiche] = React.useState("");
  const [platforms, setPlatforms] = React.useState<PlatformKey[]>(["instagram"]);
  const [type, setType] = React.useState("egitici");
  const [ideas, setIdeas] = React.useState<Idea[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [batch, setBatch] = React.useState(0);

  function togglePlatform(k: PlatformKey) {
    setPlatforms((prev) => (prev.includes(k) ? prev.filter((p) => p !== k) : [...prev, k]));
  }

  function generate(next = false) {
    if (!niche.trim()) return;
    const b = next ? batch + 1 : 0;
    setLoading(true);
    setIdeas([]);
    setTimeout(() => {
      setIdeas(buildIdeas(niche, platforms, type, b));
      setBatch(b);
      setLoading(false);
    }, 650);
  }

  return (
    <ToolShell tool={getTool("icerik-fikri")!}>
      <div className="space-y-5">
        {/* input */}
        <div className="rounded-[18px] border border-[var(--color-line-2)] bg-white p-5">
          <label className="text-[13px] font-semibold text-[var(--color-ink-3)]">Niş / sektör</label>
          <input
            value={niche}
            onChange={(e) => setNiche(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && generate()}
            placeholder="ör. kahve dükkanı"
            className="mt-1.5 w-full rounded-[12px] border border-[var(--color-line-2)] bg-white px-3.5 py-2.5 text-[15px] text-[var(--color-ink)] outline-none focus:border-[var(--color-accent)]"
          />

          <div className="mt-4">
            <div className="mb-1.5 text-[12px] font-medium text-[var(--color-ink-4)]">Platform</div>
            <div className="flex flex-wrap gap-2">
              {PLATFORMS.map((p) => {
                const active = platforms.includes(p.key);
                return (
                  <button
                    key={p.key}
                    onClick={() => togglePlatform(p.key)}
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

          <div className="mt-4">
            <div className="mb-1.5 text-[12px] font-medium text-[var(--color-ink-4)]">İçerik türü</div>
            <div className="flex flex-wrap gap-2">
              {TYPES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setType(t.value)}
                  className={cn(
                    "rounded-[11px] border px-3.5 py-2 text-[13px] font-medium transition-colors",
                    type === t.value
                      ? "border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_8%,white)] text-[var(--color-ink)]"
                      : "border-[var(--color-line-2)] bg-white text-[var(--color-ink-3)] hover:border-[var(--color-line)]",
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => generate()}
            disabled={!niche.trim() || loading}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-[12px] bg-[var(--color-ink)] px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-black disabled:bg-[var(--color-line)]"
          >
            <Sparkle size={17} weight="fill" />
            {loading ? "Üretiliyor…" : ideas.length ? "Yeniden üret" : "12 fikir üret"}
          </button>
        </div>

        <ToolResult
          loading={loading}
          empty={ideas.length === 0}
          emptyIcon={Lightbulb}
          emptyText="Nişini yaz, tür ve platform seç — sana özel 12 içerik fikri üretelim."
        >
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--color-ink-3)]">
              <Lightbulb size={15} weight="fill" className="text-[var(--color-accent)]" />
              {ideas.length} fikir hazır
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {ideas.map((idea, i) => (
                <div
                  key={`${batch}-${i}`}
                  className="animate-fade-up flex flex-col rounded-[16px] border border-[var(--color-line-2)] bg-white p-4 transition-colors hover:border-[var(--color-line)]"
                  style={{ animationDelay: `${i * 45}ms` }}
                >
                  <div className="mb-2.5 flex items-center gap-2">
                    <span className="rounded-full bg-[var(--color-fill)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-ink-2)]">
                      {idea.format}
                    </span>
                    <PlatformLogo platform={idea.platform} size={18} className="ml-auto" />
                  </div>
                  <h4 className="text-[15px] font-bold leading-[1.35] text-[var(--color-ink)]">{idea.title}</h4>
                  <p className="mt-1.5 flex-1 text-[13px] leading-[1.5] text-[var(--color-ink-3)]">{idea.angle}</p>
                  <div className="mt-3 border-t border-[var(--color-line-2)] pt-2.5">
                    <CopyButton text={`${idea.title}\n\nAçı: ${idea.angle}`} />
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => generate(true)}
              disabled={loading}
              className="mx-auto mt-2 flex items-center justify-center gap-2 rounded-[12px] border border-[var(--color-line-2)] bg-white px-5 py-2.5 text-[14px] font-semibold text-[var(--color-ink-2)] transition-colors hover:border-[var(--color-line)]"
            >
              <ArrowsClockwise size={16} weight="bold" />
              Daha fazla üret
            </button>
          </div>
        </ToolResult>
      </div>
    </ToolShell>
  );
}
