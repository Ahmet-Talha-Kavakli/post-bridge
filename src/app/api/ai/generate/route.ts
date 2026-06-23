import { NextResponse } from "next/server";
import { getCurrentUser, getActiveBrand } from "@/lib/auth";
import { getBrandVoice } from "@/lib/queries";
import { aiConfigured, genJson } from "@/lib/ai/gemini";
import { baseSystem, platformNote } from "@/lib/ai/prompts";

// Genel amaçlı üretici — studio araçları (hook, thread, hashtag, ideas, carousel) bunu kullanır.
// kind'a göre prompt + JSON şekli değişir. AI yoksa yerel şablona düşer.

type Kind = "hook" | "thread" | "hashtags" | "ideas" | "carousel";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "yetkisiz" }, { status: 401 });

  const body = await req.json();
  const kind: Kind = body.kind;
  const topic: string = (body.topic ?? "").trim();
  const platform: string = body.platform ?? "instagram";
  const count: number = body.count ?? 6;

  if (!topic) return NextResponse.json({ error: "Konu gerekli" }, { status: 400 });

  const brand = await getActiveBrand(user.id);
  const voice = brand ? await getBrandVoice(brand.id) : undefined;

  if (!aiConfigured()) {
    return NextResponse.json({ items: localFallback(kind, topic, platform, count), source: "local" });
  }

  try {
    const prompt = buildPrompt(kind, topic, platform, count);
    const data = await genJson<{ items: unknown[] }>(prompt, {
      system: baseSystem(voice),
      temperature: 1.0,
    });
    return NextResponse.json({ items: data.items, source: "ai" });
  } catch {
    return NextResponse.json({ items: localFallback(kind, topic, platform, count), source: "local" });
  }
}

function buildPrompt(kind: Kind, topic: string, platform: string, count: number) {
  const note = platformNote(platform);
  switch (kind) {
    case "hook":
      return `"${topic}" konusu için ${count} adet güçlü, dikkat çekici açılış cümlesi (hook) üret. ${note}
Çeşitli stiller kullan (soru, çarpıcı istatistik, karşıt görüş, merak boşluğu, kişisel itiraf).
JSON: {"items":[{"text":"...","style":"soru|istatistik|karşıt|merak|itiraf"}]}`;
    case "thread":
      return `"${topic}" konusu için ${platform} platformuna uygun ${count} gönderilik bir thread/seri üret. ${note}
İlk post güçlü bir kanca, ortadakiler değer/içerik, son post net bir çağrı (CTA) olsun.
JSON: {"items":[{"n":1,"text":"..."}]}`;
    case "hashtags":
      return `"${topic}" konusu için ${platform} platformunda kullanılacak hashtag'ler üret. ${note}
Üç grupta ver: yüksek hacimli (geniş), orta (niş+erişim dengesi), niş (hedefli).
JSON: {"items":[{"tag":"#...","tier":"yüksek|orta|niş"}]}`;
    case "ideas":
      return `"${topic}" markası/nişi için ${count} özgün içerik fikri üret. Her biri farklı format ve açıdan olsun. ${note}
JSON: {"items":[{"title":"...","format":"Reels|Carousel|Story|Gönderi|Shorts","platform":"${platform}","angle":"kısa açı açıklaması"}]}`;
    case "carousel":
      return `"${topic}" konusu için ${platform} platformuna ${count} slaytlık bir carousel içeriği üret. ${note}
İlk slayt kapak (güçlü başlık), ortadakiler tek tek değer noktaları, son slayt CTA.
JSON: {"items":[{"n":1,"title":"...","body":"..."}]}`;
  }
}

function localFallback(kind: Kind, topic: string, platform: string, count: number): unknown[] {
  const t = topic;
  switch (kind) {
    case "hook":
      return [
        { text: `${t} hakkında kimsenin söylemediği şey...`, style: "merak" },
        { text: `${t} konusunda 3 yıl boyunca yanlış yaptığım şey buydu.`, style: "itiraf" },
        { text: `Çoğu kişi ${t} konusunda yanılıyor. İşte gerçek:`, style: "karşıt" },
        { text: `${t} senin için de işe yarar mı? Cevap evet — şöyle:`, style: "soru" },
        { text: `${t} ile ilgili %90'ın atladığı detay.`, style: "istatistik" },
        { text: `${t}: 30 saniyede özetliyorum.`, style: "merak" },
      ].slice(0, count);
    case "thread":
      return Array.from({ length: count }, (_, i) => ({
        n: i + 1,
        text:
          i === 0
            ? `${t} hakkında bilmen gereken her şey — kısa bir seri 🧵`
            : i === count - 1
              ? `Özetle: ${t} sandığından basit. Denemeye bugün başla.`
              : `${i}. ${t} için pratik bir ipucu: sade tut, tutarlı ol.`,
      }));
    case "hashtags":
      return [
        { tag: `#${t.replace(/\s+/g, "")}`, tier: "yüksek" },
        { tag: "#içerik", tier: "yüksek" },
        { tag: `#${t.replace(/\s+/g, "")}ipuçları`, tier: "orta" },
        { tag: "#sosyalmedya", tier: "orta" },
        { tag: `#${platform}${t.replace(/\s+/g, "")}`, tier: "niş" },
      ];
    case "ideas":
      return [
        { title: `${t}: yeni başlayanlar için 3 hata`, format: "Reels", platform, angle: "Eğitici · liste" },
        { title: `${t} ürününü 30 saniyede tanıt`, format: "Shorts", platform, angle: "Hızlı tanıtım" },
        { title: `${t} hakkında en çok sorulan soru`, format: "Carousel", platform, angle: "Güven · SSS" },
        { title: `Perde arkası: ${t} nasıl hazırlanıyor`, format: "Story", platform, angle: "Bağ kurma" },
      ].slice(0, count);
    case "carousel":
      return Array.from({ length: count }, (_, i) => ({
        n: i + 1,
        title: i === 0 ? t : i === count - 1 ? "Şimdi sıra sende" : `Adım ${i}`,
        body: i === 0 ? "Kaydır →" : i === count - 1 ? "Kaydet ve uygula." : `${t} için ${i}. ipucu.`,
      }));
  }
}
