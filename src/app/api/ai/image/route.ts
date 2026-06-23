import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { aiConfigured, genImage } from "@/lib/ai/gemini";

// Görsel üretimi — Nano Banana (gemini-2.5-flash-image).
// AI yoksa dürüstçe "demo" işaretli örnek görsel döndürür (sahte "üretildi" iddiası YOK).
const DEMO_POOL = [
  "/gen/content-fashion.png",
  "/gen/content-coffee.png",
  "/gen/content-product.png",
  "/gen/content-travel.png",
  "/gen/content-food.png",
  "/gen/content-desk.png",
];

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "yetkisiz" }, { status: 401 });

  const { prompt, ratio, style, count } = await req.json();
  if (!prompt?.trim()) {
    return NextResponse.json({ error: "Açıklama gerekli" }, { status: 400 });
  }
  const n = Math.min(Math.max(count ?? 1, 1), 4);

  if (!aiConfigured()) {
    return NextResponse.json({
      images: Array.from({ length: n }, (_, i) => DEMO_POOL[i % DEMO_POOL.length]),
      source: "demo",
    });
  }

  const aspectNote =
    ratio === "9:16" ? "dikey 9:16 oranında" : ratio === "16:9" ? "yatay 16:9 oranında" : "kare 1:1 oranında";
  const styleNote = style ? `${style} stilinde, ` : "";
  const fullPrompt = `${styleNote}${aspectNote}, sosyal medya için yüksek kaliteli profesyonel görsel: ${prompt}`;

  try {
    const results = await Promise.all(
      Array.from({ length: n }, () => genImage(fullPrompt)),
    );
    const images = results.filter((x): x is string => !!x);
    if (!images.length) {
      return NextResponse.json({
        images: [DEMO_POOL[0]],
        source: "demo",
        note: "Üretim başarısız oldu, örnek gösteriliyor.",
      });
    }
    return NextResponse.json({ images, source: "ai" });
  } catch {
    return NextResponse.json({
      images: [DEMO_POOL[0]],
      source: "demo",
      note: "Üretim başarısız oldu, örnek gösteriliyor.",
    });
  }
}
