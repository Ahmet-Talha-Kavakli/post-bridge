// Pure data for the tools — NO icon component imports here, so this module is
// safe to import from server-only code (sitemap, route metadata) without
// pulling in @phosphor-icons/react (which evaluates createContext on import).

export type ToolIconKey =
  | "ChatText"
  | "FishSimple"
  | "Hash"
  | "IdentificationCard"
  | "Clock"
  | "TextAa"
  | "Lightbulb"
  | "ChatsCircle"
  | "FilmSlate"
  | "At"
  | "CursorClick"
  | "ChartLineUp"
  | "TestTube";

export interface ToolData {
  slug: string;
  title: string;
  desc: string;
  long?: string;
  category: "Üretim" | "Optimizasyon" | "Hesaplama";
  iconKey: ToolIconKey;
  color: string;
  badge?: string;
}

export const TOOL_DATA: ToolData[] = [
  {
    slug: "caption-uretici",
    title: "Caption Üretici",
    desc: "Her platform için optimize caption",
    long: "Konunu yaz, platformu seç — saniyeler içinde etkileşim odaklı caption'lar üret.",
    category: "Üretim",
    iconKey: "ChatText",
    color: "#0071e3",
    badge: "Popüler",
  },
  {
    slug: "hook-uretici",
    title: "Hook Üretici",
    desc: "Scroll'u durduran 6 açılış cümlesi",
    long: "İçeriğinin ilk satırı her şeydir. Aynı konudan 6 farklı scroll-durduran hook üret.",
    category: "Üretim",
    iconKey: "FishSimple",
    color: "#ff9500",
    badge: "Popüler",
  },
  {
    slug: "hashtag-uretici",
    title: "Hashtag Üretici",
    desc: "Platform-başına trend + ilgili etiketler",
    long: "Konuna göre yüksek hacimli, orta ve niş hashtag'leri tek tıkla bul.",
    category: "Üretim",
    iconKey: "Hash",
    color: "#30b0c7",
  },
  {
    slug: "bio-uretici",
    title: "Bio Üretici",
    desc: "Profil bio'su (Instagram, TikTok, LinkedIn)",
    long: "Kim olduğunu yaz, platforma uygun akılda kalıcı bir profil bio'su üret.",
    category: "Üretim",
    iconKey: "IdentificationCard",
    color: "#af52de",
  },
  {
    slug: "en-iyi-saat",
    title: "En İyi Paylaşım Saati",
    desc: "Platform ve bölgeye göre en iyi saatler",
    long: "Hedef kitlenin en aktif olduğu gün ve saatleri platforma göre öğren.",
    category: "Hesaplama",
    iconKey: "Clock",
    color: "#34c759",
  },
  {
    slug: "karakter-sayaci",
    title: "Karakter Sayacı",
    desc: "Tüm platformların limitlerini gör",
    long: "Yazını yapıştır, her platformun karakter limitine göre uyumunu anında gör.",
    category: "Hesaplama",
    iconKey: "TextAa",
    color: "#5856d6",
  },
  {
    slug: "icerik-fikri",
    title: "İçerik Fikri Üretici",
    desc: "Nişine özel içerik fikirleri",
    long: "Nişini yaz, bir haftalık dengeli içerik fikirleri ve formatları al.",
    category: "Üretim",
    iconKey: "Lightbulb",
    color: "#ffcc00",
  },
  {
    slug: "thread-uretici",
    title: "Thread Üretici",
    desc: "Tek fikirden çok-gönderili seri",
    long: "Bir fikirden X / Threads için bağlantılı, akıcı bir thread üret.",
    category: "Üretim",
    iconKey: "ChatsCircle",
    color: "#1d9bf0",
  },
  {
    slug: "reels-script",
    title: "Reels & Shorts Script",
    desc: "Kısa video senaryosu üret",
    long: "Konunu yaz, sahne sahne kısa video senaryosu ve seslendirme metni al.",
    category: "Üretim",
    iconKey: "FilmSlate",
    color: "#ff3b30",
  },
  {
    slug: "username-kontrol",
    title: "Username Uygunluk Kontrolü",
    desc: "9 platformdaki profili tek tıkla aç",
    long: "Bir kullanıcı adı gir; Postly dokuz platformdaki profili senin için açsın, müsaitliği kendin doğrula.",
    category: "Optimizasyon",
    iconKey: "At",
    color: "#0071e3",
  },
  {
    slug: "cta-uretici",
    title: "CTA Üretici",
    desc: "Dönüşüm getiren çağrı cümleleri",
    long: "İçeriğinin sonuna eklenecek, harekete geçiren güçlü CTA'lar üret.",
    category: "Optimizasyon",
    iconKey: "CursorClick",
    color: "#ff9500",
  },
  {
    slug: "engagement-hesaplayici",
    title: "Engagement Hesaplayıcı",
    desc: "Etkileşim oranını hesapla ve kıyasla",
    long: "Takipçi ve etkileşim sayılarını gir, oranını hesapla ve sektör ortalamasıyla kıyasla.",
    category: "Hesaplama",
    iconKey: "ChartLineUp",
    color: "#34c759",
  },
  {
    slug: "ab-baslik-testi",
    title: "A/B Başlık Testi",
    desc: "İki başlığı kıyasla, kazananı gör",
    long: "İki başlık yaz, tahmini tıklanma ve etkileşim skoruna göre hangisinin daha iyi olduğunu gör.",
    category: "Optimizasyon",
    iconKey: "TestTube",
    color: "#af52de",
  },
];

export const TOOL_CATEGORIES = ["Üretim", "Optimizasyon", "Hesaplama"] as const;

export function getToolData(slug: string): ToolData | undefined {
  return TOOL_DATA.find((t) => t.slug === slug);
}

/** Build unique SEO metadata for a tool page from its slug. */
export function toolMetadata(slug: string): {
  title: string;
  description: string;
} {
  const tool = getToolData(slug);
  if (!tool) {
    return {
      title: "Ücretsiz Araç | Postly",
      description: "Postly'nin ücretsiz sosyal medya araçları.",
    };
  }
  return {
    title: `${tool.title} — Ücretsiz | Postly`,
    description: `${tool.long ?? tool.desc} Giriş gerekmez, anında kullan. Postly'nin ücretsiz sosyal medya araçlarından.`,
  };
}
