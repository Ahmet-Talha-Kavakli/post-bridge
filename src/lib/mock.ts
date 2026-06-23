import type { PlatformKey } from "@/components/brand/platform-logos";

export type AccountStatus = "ok" | "warn" | "down";

export interface Account {
  id: string;
  platform: PlatformKey;
  handle: string;
  name: string;
  followers: number;
  status: AccountStatus;
}

export const ACCOUNTS: Account[] = [
  { id: "ig1", platform: "instagram", handle: "@mira.studyo", name: "Mira Studyo", followers: 48230, status: "ok" },
  { id: "tt1", platform: "tiktok", handle: "@mirastudyo", name: "Mira Studyo", followers: 91400, status: "ok" },
  { id: "yt1", platform: "youtube", handle: "Mira Studyo", name: "Mira Studyo", followers: 22800, status: "ok" },
  { id: "x1", platform: "x", handle: "@mirastudyo", name: "Mira Studyo", followers: 12640, status: "warn" },
  { id: "li1", platform: "linkedin", handle: "Mira Studyo", name: "Mira Studyo", followers: 8120, status: "ok" },
  { id: "fb1", platform: "facebook", handle: "Mira Studyo", name: "Mira Studyo", followers: 15300, status: "ok" },
  { id: "pin1", platform: "pinterest", handle: "Mira Studyo", name: "Mira Studyo", followers: 6420, status: "ok" },
  { id: "th1", platform: "threads", handle: "@mira.studyo", name: "Mira Studyo", followers: 9870, status: "ok" },
  { id: "bs1", platform: "bluesky", handle: "@mira.bsky.social", name: "Mira Studyo", followers: 2140, status: "down" },
];

export type PostStatus = "scheduled" | "published" | "draft" | "needs_approval" | "failed";

export interface Post {
  id: string;
  caption: string;
  platforms: PlatformKey[];
  status: PostStatus;
  date: string; // ISO
  media?: string; // /gen/...
  mediaType: "image" | "video" | "carousel" | "text";
  health?: number; // 0-100
  metrics?: { views: number; likes: number; comments: number };
}

export const POSTS: Post[] = [
  {
    id: "p1",
    caption: "Yeni sezon koleksiyonundan ilk kareler. Sade, sıcak, zamansız.",
    platforms: ["instagram", "facebook", "pinterest"],
    status: "scheduled",
    date: "2026-06-19T19:00:00",
    media: "/gen/content-fashion.png",
    mediaType: "carousel",
    health: 92,
  },
  {
    id: "p2",
    caption: "Sabah rutinimizin vazgeçilmezi. 30 saniyede toparlanan bir kahve molası.",
    platforms: ["tiktok", "instagram", "youtube"],
    status: "scheduled",
    date: "2026-06-19T12:30:00",
    media: "/gen/content-coffee.png",
    mediaType: "video",
    health: 78,
  },
  {
    id: "p3",
    caption: "Bu hafta atölyede neler oluyor? Perde arkasını paylaştık.",
    platforms: ["instagram", "threads"],
    status: "needs_approval",
    date: "2026-06-20T10:00:00",
    media: "/gen/content-desk.png",
    mediaType: "image",
    health: 64,
  },
  {
    id: "p4",
    caption: "Hafta sonu kaçamağı için minimal bir rota önerisi.",
    platforms: ["instagram", "pinterest", "facebook"],
    status: "draft",
    date: "2026-06-21T09:00:00",
    media: "/gen/content-travel.png",
    mediaType: "image",
    health: 71,
  },
  {
    id: "p5",
    caption: "Cilt bakımında sadelik. Tek üründe üç adım.",
    platforms: ["instagram", "tiktok"],
    status: "published",
    date: "2026-06-17T18:00:00",
    media: "/gen/content-product.png",
    mediaType: "video",
    metrics: { views: 142000, likes: 8900, comments: 312 },
  },
  {
    id: "p6",
    caption: "Pazar brunch'ı: az malzeme, çok lezzet.",
    platforms: ["instagram", "facebook"],
    status: "published",
    date: "2026-06-15T11:00:00",
    media: "/gen/content-food.png",
    mediaType: "image",
    metrics: { views: 64200, likes: 4120, comments: 168 },
  },
  {
    id: "p7",
    caption: "Markanı büyütürken zamanını koru. Akış senin elinde.",
    platforms: ["linkedin", "x"],
    status: "scheduled",
    date: "2026-06-22T08:30:00",
    mediaType: "text",
    health: 58,
  },
  {
    id: "p8",
    caption: "Yeni Reels formatımızı denedik; geri dönüşler harika.",
    platforms: ["instagram", "tiktok", "youtube"],
    status: "failed",
    date: "2026-06-16T20:00:00",
    media: "/gen/content-fashion.png",
    mediaType: "video",
  },
];

export interface InboxThread {
  id: string;
  platform: PlatformKey;
  author: string;
  avatarColor: string;
  preview: string;
  type: "comment" | "dm" | "mention";
  time: string;
  unread: boolean;
  sentiment: "positive" | "neutral" | "negative";
}

export const INBOX: InboxThread[] = [
  { id: "i1", platform: "instagram", author: "elif_designs", avatarColor: "#ff6b6b", preview: "Bu ürün hangi renklerde mevcut? Hemen sipariş vermek istiyorum 🙌", type: "comment", time: "4 dk", unread: true, sentiment: "positive" },
  { id: "i2", platform: "tiktok", author: "kaan.vlog", avatarColor: "#4dabf7", preview: "Videodaki müziği nereden buldunuz?", type: "comment", time: "12 dk", unread: true, sentiment: "neutral" },
  { id: "i3", platform: "instagram", author: "zeynep.k", avatarColor: "#9775fa", preview: "Kargo ne zaman gelir acaba? Üç gündür bekliyorum.", type: "dm", time: "28 dk", unread: true, sentiment: "negative" },
  { id: "i4", platform: "x", author: "ahmetyilmaz", avatarColor: "#20c997", preview: "@mirastudyo işbirliği için DM açabilir misiniz?", type: "mention", time: "1 sa", unread: false, sentiment: "positive" },
  { id: "i5", platform: "youtube", author: "Selin A.", avatarColor: "#ff922b", preview: "Bu seriye bayıldım, devamını bekliyoruz!", type: "comment", time: "2 sa", unread: false, sentiment: "positive" },
  { id: "i6", platform: "facebook", author: "Merve T.", avatarColor: "#f06595", preview: "Mağazanız İstanbul'da var mı?", type: "comment", time: "3 sa", unread: false, sentiment: "neutral" },
  { id: "i7", platform: "threads", author: "burak.dev", avatarColor: "#5c7cfa", preview: "Fiyat listesini paylaşır mısınız?", type: "dm", time: "5 sa", unread: false, sentiment: "neutral" },
];

// 14 günlük etkileşim serisi (gerçekçi dalgalanma)
export const ENGAGEMENT_SERIES = [
  { day: "5 Haz", value: 3200 }, { day: "6 Haz", value: 4100 },
  { day: "7 Haz", value: 3800 }, { day: "8 Haz", value: 5200 },
  { day: "9 Haz", value: 4900 }, { day: "10 Haz", value: 6100 },
  { day: "11 Haz", value: 5800 }, { day: "12 Haz", value: 7200 },
  { day: "13 Haz", value: 6800 }, { day: "14 Haz", value: 8100 },
  { day: "15 Haz", value: 9400 }, { day: "16 Haz", value: 8700 },
  { day: "17 Haz", value: 11200 }, { day: "18 Haz", value: 10600 },
];

export const REACH_BY_PLATFORM: { platform: PlatformKey; reach: number }[] = [
  { platform: "instagram", reach: 284000 },
  { platform: "tiktok", reach: 412000 },
  { platform: "youtube", reach: 96000 },
  { platform: "facebook", reach: 71000 },
  { platform: "x", reach: 38000 },
  { platform: "linkedin", reach: 24000 },
];

export interface MediaItem {
  id: string;
  src: string;
  type: "image" | "video";
  name: string;
  usedCount: number;
  aiGenerated: boolean;
  tags: string[];
}

export const MEDIA: MediaItem[] = [
  { id: "m1", src: "/gen/content-coffee.png", type: "image", name: "kahve-molasi.jpg", usedCount: 2, aiGenerated: false, tags: ["kahve", "lifestyle"] },
  { id: "m2", src: "/gen/content-fashion.png", type: "video", name: "sezon-reels.mp4", usedCount: 4, aiGenerated: false, tags: ["moda", "reels"] },
  { id: "m3", src: "/gen/content-travel.png", type: "image", name: "rota-onerisi.jpg", usedCount: 1, aiGenerated: false, tags: ["seyahat"] },
  { id: "m4", src: "/gen/content-desk.png", type: "image", name: "atolye-arkasi.jpg", usedCount: 0, aiGenerated: false, tags: ["perde arkası"] },
  { id: "m5", src: "/gen/content-food.png", type: "image", name: "brunch.jpg", usedCount: 3, aiGenerated: false, tags: ["yemek"] },
  { id: "m6", src: "/gen/content-product.png", type: "image", name: "cilt-bakim.jpg", usedCount: 5, aiGenerated: true, tags: ["ürün", "ai"] },
];

export const STATUS_LABEL: Record<PostStatus, string> = {
  scheduled: "Planlandı",
  published: "Yayınlandı",
  draft: "Taslak",
  needs_approval: "Onay bekliyor",
  failed: "Başarısız",
};

/* ---- Otonom Kurallar ---- */
export interface AutoRule {
  id: string;
  name: string;
  enabled: boolean;
  trigger: string;
  action: string;
  runs: number;
  lastRun: string;
}

export const RULES: AutoRule[] = [
  { id: "r1", name: "Yüksek erişimi çapraz paylaş", enabled: true, trigger: "Bir Reel 24 saatte 10B erişimi geçerse", action: "X ve LinkedIn'e uyarlayıp paylaş", runs: 14, lastRun: "2 gün önce" },
  { id: "r2", name: "Düşük performansı gizle", enabled: true, trigger: "Bir gönderi 48 saatte 500 erişimin altında kalırsa", action: "Akıştan gizle ve rapora ekle", runs: 6, lastRun: "5 gün önce" },
  { id: "r3", name: "Olumsuz yoruma uyar", enabled: false, trigger: "Bir yorumun duygusu olumsuzsa", action: "Ekibe bildirim gönder", runs: 0, lastRun: "Hiç" },
  { id: "r4", name: "Hafta sonu boşluğunu doldur", enabled: true, trigger: "Cumartesi takvimde boşluk varsa", action: "Kuyruktan evergreen içerik ekle", runs: 9, lastRun: "Dün" },
];

/* ---- Trend Radarı ---- */
export interface Trend {
  id: string;
  title: string;
  platform: PlatformKey;
  kind: "ses" | "format" | "hashtag" | "konu";
  growth: number; // % son 7 gün
  volume: string;
  note: string;
}

export const TRENDS: Trend[] = [
  { id: "t1", title: "Sessiz vlog formatı", platform: "tiktok", kind: "format", growth: 142, volume: "2,4M video", note: "Senin nişinde 3 büyük hesap kullanıyor" },
  { id: "t2", title: "#sabahrutini", platform: "instagram", kind: "hashtag", growth: 88, volume: "640B gönderi", note: "Reels'lerde etkileşim 2 kat" },
  { id: "t3", title: "Lo-fi akustik ses", platform: "tiktok", kind: "ses", growth: 67, volume: "180B video", note: "Ürün tanıtımlarında popüler" },
  { id: "t4", title: "Öncesi-sonrası geçiş", platform: "youtube", kind: "format", growth: 54, volume: "Shorts", note: "Bakım & dönüşüm içeriğinde güçlü" },
  { id: "t5", title: "Mikro-eğitim serisi", platform: "linkedin", kind: "konu", growth: 41, volume: "Artıyor", note: "B2B kitlede kayıt oranı yüksek" },
  { id: "t6", title: "#yeninesil", platform: "threads", kind: "hashtag", growth: 33, volume: "Yükselişte", note: "Erken aşama, fırsat penceresi" },
];

/* ---- Rakip İzleme ---- */
export interface Competitor {
  id: string;
  handle: string;
  avatarColor: string;
  followers: number;
  growth: number; // % bu ay
  postsPerWeek: number;
  engagement: number; // %
  topFormat: string;
}

export const COMPETITORS: Competitor[] = [
  { id: "c1", handle: "@atolye.no9", avatarColor: "#ff6b6b", followers: 61200, growth: 5.2, postsPerWeek: 9, engagement: 4.1, topFormat: "Reels" },
  { id: "c2", handle: "@minimal.co", avatarColor: "#4dabf7", followers: 44800, growth: -1.4, postsPerWeek: 5, engagement: 3.2, topFormat: "Carousel" },
  { id: "c3", handle: "@studio.kahve", avatarColor: "#9775fa", followers: 88300, growth: 9.7, postsPerWeek: 12, engagement: 6.8, topFormat: "TikTok" },
  { id: "c4", handle: "@formstudio", avatarColor: "#20c997", followers: 33100, growth: 2.1, postsPerWeek: 4, engagement: 2.9, topFormat: "Story" },
];

/* ---- Kampanyalar ---- */
export interface Campaign {
  id: string;
  name: string;
  status: "active" | "scheduled" | "done";
  startDate: string;
  endDate: string;
  posts: number;
  published: number;
  reach: number;
  cover: string;
  platforms: PlatformKey[];
}

export const CAMPAIGNS: Campaign[] = [
  { id: "k1", name: "Yaz Koleksiyonu Lansmanı", status: "active", startDate: "2026-06-15", endDate: "2026-06-30", posts: 18, published: 7, reach: 320000, cover: "/gen/shot-fashion2.png", platforms: ["instagram", "tiktok", "youtube", "pinterest"] },
  { id: "k2", name: "Kahve Festivali", status: "scheduled", startDate: "2026-07-05", endDate: "2026-07-12", posts: 12, published: 0, reach: 0, cover: "/gen/v-cafe.png", platforms: ["instagram", "tiktok", "facebook"] },
  { id: "k3", name: "Bahar İndirimi", status: "done", startDate: "2026-04-01", endDate: "2026-04-15", posts: 22, published: 22, reach: 540000, cover: "/gen/v-makeup.png", platforms: ["instagram", "facebook", "x"] },
];

/* ---- AI Stüdyo: Fikir Havuzu ---- */
export interface ContentIdea {
  id: string;
  title: string;
  format: string;
  platform: PlatformKey;
  angle: string;
  saved: boolean;
}

export const IDEAS: ContentIdea[] = [
  { id: "id1", title: "Sabah rutininde 3 hata", format: "Reels", platform: "instagram", angle: "Eğitici · liste", saved: false },
  { id: "id2", title: "Ürünü 30 saniyede tanıt", format: "TikTok", platform: "tiktok", angle: "Hızlı tanıtım", saved: true },
  { id: "id3", title: "Müşteri sorusuna dürüst cevap", format: "Carousel", platform: "instagram", angle: "Güven · SSS", saved: false },
  { id: "id4", title: "Perde arkası: bir günümüz", format: "Story serisi", platform: "instagram", angle: "Bağ kurma", saved: false },
  { id: "id5", title: "Sektörde kimsenin söylemediği şey", format: "Gönderi", platform: "linkedin", angle: "Otorite · görüş", saved: false },
  { id: "id6", title: "Öncesi-sonrası dönüşüm", format: "Shorts", platform: "youtube", angle: "Sonuç göster", saved: true },
];

/* ---- AI Stüdyo: Marka Sesi ---- */
export interface BrandVoiceTrait {
  label: string;
  value: number; // 0-100 (0=sol etiket, 100=sağ etiket)
  left: string;
  right: string;
}

export const BRAND_VOICE: {
  trained: boolean;
  samples: number;
  traits: BrandVoiceTrait[];
  keywords: string[];
  avoid: string[];
} = {
  trained: true,
  samples: 48,
  traits: [
    { label: "Ton", value: 35, left: "Samimi", right: "Profesyonel" },
    { label: "Enerji", value: 60, left: "Sakin", right: "Coşkulu" },
    { label: "Uzunluk", value: 25, left: "Kısa", right: "Detaylı" },
    { label: "Emoji", value: 40, left: "Az", right: "Bol" },
  ],
  keywords: ["sade", "sıcak", "zamansız", "el emeği", "doğal"],
  avoid: ["ucuz", "acele et", "kaçırma", "son fırsat"],
};

/* ---- AI Ajanlar (sürekli çalışan otomasyon) ---- */
export interface Agent {
  id: string;
  name: string;
  enabled: boolean;
  schedule: string;
  task: string;
  lastRun: string;
  drafts: number;
  icon: "trend" | "reply" | "report" | "idea" | "watch";
}

export const AGENTS: Agent[] = [
  { id: "a1", name: "Sabah Trend Avcısı", enabled: true, schedule: "Her gün 08:00", task: "Nişindeki trendleri tara, 3 taslak hazırla, onayına sun", lastRun: "Bugün 08:00", drafts: 3, icon: "trend" },
  { id: "a2", name: "Yorum Yanıtlayıcı", enabled: true, schedule: "Sürekli", task: "Yeni yorumlara marka sesinde taslak yanıt üret", lastRun: "12 dk önce", drafts: 5, icon: "reply" },
  { id: "a3", name: "Haftalık Rapor", enabled: true, schedule: "Pazartesi 09:00", task: "Geçen haftanın özetini çıkar, müşterilere gönder", lastRun: "2 gün önce", drafts: 0, icon: "report" },
  { id: "a4", name: "Rakip Gözcüsü", enabled: false, schedule: "Her gün 20:00", task: "Rakip hesapları izle, viral olanları bildir", lastRun: "Hiç", drafts: 0, icon: "watch" },
];

/* ---- Thread / Seri ---- */
export interface ThreadPost { n: number; text: string; }

/* ---- Büyüme Hedefleri ---- */
export interface Goal {
  id: string;
  metric: string;
  platform: PlatformKey;
  current: number;
  target: number;
  deadline: string;
  onTrack: boolean;
}

export const GOALS: Goal[] = [
  { id: "g1", metric: "Takipçi", platform: "instagram", current: 48230, target: 60000, deadline: "31 Ağu 2026", onTrack: true },
  { id: "g2", metric: "Takipçi", platform: "tiktok", current: 91400, target: 150000, deadline: "31 Ara 2026", onTrack: true },
  { id: "g3", metric: "Aylık erişim", platform: "youtube", current: 96000, target: 200000, deadline: "30 Eyl 2026", onTrack: false },
];

/* ---- Marka Kiti ---- */
export const BRAND_KIT = {
  name: "Mira Studyo",
  logo: "/gen/creator-1.png",
  colors: ["#1d1d1f", "#c8b89e", "#0071e3", "#e8943a", "#f5f5f7"],
  fonts: { heading: "Playfair Display", body: "Inter" },
  tagline: "Sade, sıcak, zamansız.",
};

/* ---- AI Video projeleri ---- */
export interface VideoProject {
  id: string;
  title: string;
  duration: string;
  status: "ready" | "rendering" | "draft";
  thumb: string;
  platform: PlatformKey;
}

export const VIDEO_PROJECTS: VideoProject[] = [
  { id: "v1", title: "Yeni sezon tanıtımı", duration: "0:28", status: "ready", thumb: "/gen/shot-fashion2.png", platform: "instagram" },
  { id: "v2", title: "Kahve hazırlama", duration: "0:35", status: "ready", thumb: "/gen/shot-matcha.png", platform: "tiktok" },
  { id: "v3", title: "Ürün öncesi-sonrası", duration: "0:22", status: "rendering", thumb: "/gen/shot-skincare.png", platform: "youtube" },
];

/* ---- Akıllı Bildirimler ---- */
export interface SmartAlert {
  id: string;
  kind: "viral" | "drop" | "trend" | "milestone" | "competitor";
  title: string;
  detail: string;
  time: string;
  action: string;
}

export const ALERTS: SmartAlert[] = [
  { id: "n1", kind: "viral", title: "Reels'in patlıyor", detail: "Cilt bakımı Reels'i 24 saatte 142B erişime ulaştı — ortalamanın 3 katı.", time: "1 sa", action: "Çapraz paylaş" },
  { id: "n2", kind: "competitor", title: "@studio.kahve viral oldu", detail: "Rakibin bir TikTok'u 500B izlenmeyi geçti. Formatı incele.", time: "3 sa", action: "İncele" },
  { id: "n3", kind: "drop", title: "YouTube erişimi düşüşte", detail: "Son 14 günde %12 düşüş. Shorts sıklığını artırmayı dene.", time: "5 sa", action: "Plan öner" },
  { id: "n4", kind: "trend", title: "Trend kaçıyor", detail: "'Sessiz vlog' formatı %142 yükselişte — fırsat penceresi daralıyor.", time: "1 gün", action: "İçerik üret" },
  { id: "n5", kind: "milestone", title: "50B takipçiye yaklaştın", detail: "Instagram'da 48.230 takipçi. Hedefe %80 ulaştın.", time: "2 gün", action: "Kutla" },
];
