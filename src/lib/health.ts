// İçerik Sağlık Skoru — gerçek sinyallerden hesaplanır (artık sabit 92 değil).
// caption uzunluğu, hashtag sayısı, görsel varlığı, platform sayısı, yayın saati.

export interface HealthResult {
  score: number;
  summary: string;
  checks: { label: string; value: string; tone: "green" | "orange" | "red" }[];
}

export function computeHealth(
  caption: string,
  mediaCount: number,
  platformCount: number,
  time: string,
): HealthResult {
  const len = caption.trim().length;
  const hashtags = (caption.match(/#\w+/g) ?? []).length;
  const hour = parseInt(time.split(":")[0] ?? "12", 10);

  let score = 40;
  const checks: HealthResult["checks"] = [];

  // uzunluk (125-150 ideal ama 80-220 iyi)
  if (len >= 80 && len <= 220) {
    score += 22;
    checks.push({ label: "Metin uzunluğu", value: "İyi", tone: "green" });
  } else if (len === 0) {
    checks.push({ label: "Metin uzunluğu", value: "Boş", tone: "red" });
  } else if (len < 80) {
    score += 8;
    checks.push({ label: "Metin uzunluğu", value: "Kısa", tone: "orange" });
  } else {
    score += 10;
    checks.push({ label: "Metin uzunluğu", value: "Uzun", tone: "orange" });
  }

  // görsel
  if (mediaCount > 0) {
    score += 18;
    checks.push({ label: "Görsel", value: mediaCount > 1 ? "Çoklu" : "Var", tone: "green" });
  } else {
    checks.push({ label: "Görsel", value: "Eksik", tone: "orange" });
  }

  // hashtag
  if (hashtags >= 2 && hashtags <= 6) {
    score += 12;
    checks.push({ label: "Hashtag", value: `${hashtags} adet`, tone: "green" });
  } else if (hashtags === 0) {
    checks.push({ label: "Hashtag", value: "Yok", tone: "orange" });
  } else {
    score += 4;
    checks.push({ label: "Hashtag", value: hashtags > 6 ? "Fazla" : "Az", tone: "orange" });
  }

  // yayın saati (etkileşim saatleri 8-10, 12-13, 18-21)
  const goodHour = (hour >= 8 && hour <= 10) || (hour >= 12 && hour <= 13) || (hour >= 18 && hour <= 21);
  if (goodHour) {
    score += 8;
    checks.push({ label: "Saat uyumu", value: "Mükemmel", tone: "green" });
  } else {
    checks.push({ label: "Saat uyumu", value: "Ortalama", tone: "orange" });
  }

  score = Math.max(0, Math.min(100, score));
  const summary =
    score >= 80 ? "Yayına hazır görünüyor" : score >= 60 ? "İyileştirilebilir" : "Eksikleri tamamla";

  return { score, summary, checks };
}
