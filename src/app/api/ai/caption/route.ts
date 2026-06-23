import { NextResponse } from "next/server";
import { getCurrentUser, getActiveBrand } from "@/lib/auth";
import { getBrandVoice } from "@/lib/queries";
import { aiConfigured, genJson } from "@/lib/ai/gemini";
import { baseSystem, platformNote } from "@/lib/ai/prompts";

// Caption/post metni üretimi — platform başına farklı varyasyonlar.
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "yetkisiz" }, { status: 401 });

  const { topic, platforms, tone, count } = await req.json();
  if (!topic?.trim()) {
    return NextResponse.json({ error: "Konu gerekli" }, { status: 400 });
  }
  const targetPlatforms: string[] =
    Array.isArray(platforms) && platforms.length ? platforms : ["instagram"];

  const brand = await getActiveBrand(user.id);
  const voice = brand ? await getBrandVoice(brand.id) : undefined;

  // AI yapılandırılmamışsa yerel, makul bir çıktıya düş (asla boş kalma).
  if (!aiConfigured()) {
    return NextResponse.json({
      captions: targetPlatforms.map((p) => ({
        platform: p,
        text: fallbackCaption(topic, p, tone),
      })),
      source: "local",
    });
  }

  try {
    const prompt = `Konu: "${topic}". İstenen ton: ${tone ?? "marka sesine uygun"}.
Aşağıdaki her platform için BİR adet özgün, yayına hazır gönderi metni üret. Her platformun kendi diline uy:
${targetPlatforms.map((p) => `- ${p}: ${platformNote(p)}`).join("\n")}

Sadece şu JSON formatında dön: {"captions":[{"platform":"...","text":"..."}]}`;

    const data = await genJson<{ captions: { platform: string; text: string }[] }>(
      prompt,
      { system: baseSystem(voice), temperature: 1.0 },
    );
    return NextResponse.json({ captions: data.captions, source: "ai" });
  } catch {
    return NextResponse.json({
      captions: targetPlatforms.map((p) => ({
        platform: p,
        text: fallbackCaption(topic, p, tone),
      })),
      source: "local",
    });
  }
}

function fallbackCaption(topic: string, platform: string, _tone?: string) {
  const t = topic.trim();
  const map: Record<string, string> = {
    instagram: `${t} ✨\n\nBugün bunu paylaşmak istedik — detaylar yorumlarda.\n\n#${t.replace(/\s+/g, "")} #içerik #ilham`,
    x: `${t} hakkında kısa bir not: bazen en sade olan en çok konuşur. 👇`,
    tiktok: `POV: ${t} ile tanışıyorsun 👀 Kaydet, sonra izle!`,
    linkedin: `${t}.\n\nBu hafta üzerinde düşündüğümüz bir konu. Sizce de öyle mi?`,
    youtube: `${t} | Kısa ve net anlattık`,
    facebook: `${t} 🙌 Siz ne düşünüyorsunuz?`,
  };
  return map[platform] ?? `${t} — yakında daha fazlası.`;
}
