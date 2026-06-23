// Marka sesini içeren ortak sistem talimatı kurucusu.
// brand-voice ayarları (ton, enerji, emoji, anahtar/kaçınılan kelimeler)
// her üretim çağrısına buradan enjekte edilir — denetimin "marka sesi hiçbir
// şeyi beslemiyor" bulgusunu kapatır.

export interface BrandVoice {
  traits?: { label: string; value: number; left: string; right: string }[];
  keywords?: string[];
  avoid?: string[];
}

const PLATFORM_NOTES: Record<string, string> = {
  instagram:
    "Instagram: görsel odaklı, 1-2 emoji uygun, sonunda 3-5 alakalı hashtag, ilk satır kanca olsun.",
  x: "X (Twitter): 280 karakter sınırı, keskin ve net, hashtag az, kanca güçlü.",
  tiktok:
    "TikTok: genç ve enerjik ton, 'POV:' veya soru ile başla, trend dili, 3-4 hashtag.",
  youtube:
    "YouTube: açıklayıcı başlık + kısa açıklama, anahtar kelime SEO dostu.",
  linkedin:
    "LinkedIn: profesyonel ama insani, kısa paragraflar, içgörü/değer ver, emoji minimal.",
  facebook: "Facebook: sıcak ve topluluk dili, orta uzunluk, soru ile bitir.",
  threads: "Threads: sohbet havası, samimi, kısa.",
  pinterest:
    "Pinterest: ilham verici, arama dostu açıklama, anahtar kelime zengin.",
  bluesky: "Bluesky: sade, samimi, hashtag az.",
};

export function platformNote(platform: string) {
  return PLATFORM_NOTES[platform] ?? "";
}

export function voiceInstruction(voice?: BrandVoice): string {
  if (!voice) return "";
  const parts: string[] = [];
  if (voice.traits?.length) {
    const desc = voice.traits
      .map((t) => {
        const side = t.value > 50 ? t.right : t.left;
        const strength = Math.abs(t.value - 50) > 30 ? "belirgin şekilde" : "hafifçe";
        return `${t.label}: ${strength} ${side}`;
      })
      .join(", ");
    parts.push(`Marka tonu — ${desc}.`);
  }
  if (voice.keywords?.length) {
    parts.push(`Şu kelimeleri/temaları doğal şekilde kullan: ${voice.keywords.join(", ")}.`);
  }
  if (voice.avoid?.length) {
    parts.push(`Şu kelimelerden kesinlikle kaçın: ${voice.avoid.join(", ")}.`);
  }
  return parts.join(" ");
}

export function baseSystem(voice?: BrandVoice) {
  return [
    "Sen Postly'nin sosyal medya içerik asistanısın. Türkçe, doğal, akıcı ve gerçek bir sosyal medya yöneticisi gibi yazarsın.",
    "Klişe, yapay zeka kokan, jenerik ifadelerden kaçın. Somut, sıcak ve markaya özgü ol.",
    voiceInstruction(voice),
  ]
    .filter(Boolean)
    .join("\n");
}
