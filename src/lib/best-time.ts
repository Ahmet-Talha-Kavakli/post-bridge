// En-iyi-saat önerisi. v1: platform bazlı TR-yerelleştirilmiş tepe saatler (heuristik).
// Gerçek analitik biriktikçe yayınlanan gönderilerin saatinden de türetilebilir.

export interface BestTimeSlot {
  weekday: number; // 0=Pazar
  hour: number;
  score: number; // 0-100
}

// Platform tepe pencereleri (TR kitle eğilimi): sabah, öğle, akşam.
const PLATFORM_PEAKS: Record<string, { hour: number; base: number }[]> = {
  instagram: [{ hour: 9, base: 78 }, { hour: 12, base: 85 }, { hour: 19, base: 95 }, { hour: 21, base: 90 }],
  tiktok: [{ hour: 12, base: 80 }, { hour: 18, base: 92 }, { hour: 21, base: 97 }, { hour: 23, base: 85 }],
  x: [{ hour: 8, base: 88 }, { hour: 12, base: 82 }, { hour: 17, base: 90 }, { hour: 21, base: 78 }],
  linkedin: [{ hour: 8, base: 92 }, { hour: 10, base: 88 }, { hour: 12, base: 80 }, { hour: 17, base: 84 }],
  youtube: [{ hour: 15, base: 80 }, { hour: 19, base: 90 }, { hour: 21, base: 94 }],
  facebook: [{ hour: 9, base: 78 }, { hour: 13, base: 86 }, { hour: 19, base: 88 }],
  threads: [{ hour: 12, base: 80 }, { hour: 20, base: 90 }],
  pinterest: [{ hour: 14, base: 82 }, { hour: 20, base: 88 }, { hour: 22, base: 85 }],
  bluesky: [{ hour: 9, base: 80 }, { hour: 18, base: 86 }],
};

const WEEKDAY_WEIGHT = [0.85, 0.95, 1.0, 1.0, 1.0, 0.92, 0.8]; // Pzt-Sal-Çar-Per güçlü

/** Bir platform için en iyi N saat slotu (hafta günü + saat). */
export function bestTimesFor(platform: string, count = 6): BestTimeSlot[] {
  const peaks = PLATFORM_PEAKS[platform] ?? PLATFORM_PEAKS.instagram;
  const slots: BestTimeSlot[] = [];
  for (let wd = 0; wd < 7; wd++) {
    for (const p of peaks) {
      slots.push({ weekday: wd, hour: p.hour, score: Math.round(p.base * WEEKDAY_WEIGHT[wd]) });
    }
  }
  return slots.sort((a, b) => b.score - a.score).slice(0, count);
}

/** Birden çok platform için birleşik en iyi saatler. */
export function bestTimesForPlatforms(platforms: string[], count = 6): BestTimeSlot[] {
  const map = new Map<string, BestTimeSlot>();
  for (const pl of platforms.length ? platforms : ["instagram"]) {
    for (const s of bestTimesFor(pl, 12)) {
      const key = `${s.weekday}-${s.hour}`;
      const ex = map.get(key);
      if (!ex || s.score > ex.score) map.set(key, s);
    }
  }
  return [...map.values()].sort((a, b) => b.score - a.score).slice(0, count);
}

export const WEEKDAY_LABELS = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
