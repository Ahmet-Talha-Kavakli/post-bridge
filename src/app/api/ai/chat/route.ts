import { getCurrentUser, getActiveBrand } from "@/lib/auth";
import { getBrandVoice, getStats } from "@/lib/queries";
import { aiConfigured, genTextStream } from "@/lib/ai/gemini";
import { baseSystem } from "@/lib/ai/prompts";

export const runtime = "nodejs";

// Copilot sohbeti — gerçek Gemini ile streaming. Marka + hesap bağlamı enjekte edilir.
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return new Response("yetkisiz", { status: 401 });

  const { messages, mode } = (await req.json()) as {
    messages: { role: "user" | "assistant"; content: string }[];
    mode?: "fast" | "balanced" | "deep";
  };

  // Mod, üretim sıcaklığına hafif bir ipucu olarak yansır.
  const temperature = mode === "fast" ? 0.6 : mode === "deep" ? 1.0 : 0.9;

  const brand = await getActiveBrand(user.id);
  const voice = brand ? await getBrandVoice(brand.id) : undefined;
  const stats = brand ? await getStats(brand.id) : null;

  const context = stats
    ? `\nMarka bağlamı: "${brand?.name}". ${stats.accounts} bağlı hesap, toplam ${stats.followers.toLocaleString("tr-TR")} takipçi. ${stats.scheduled} planlı, ${stats.needsApproval} onay bekleyen, ${stats.failed} başarısız gönderi var.`
    : "";

  const system =
    baseSystem(voice) +
    "\nSen Postly içinde çalışan bir asistansın; planlama, içerik üretimi, analitik ve etkileşim konularında yardım edersin. Gerektiğinde somut, uygulanabilir öneriler ve kısa planlar sun." +
    context;

  // Sohbet geçmişini tek prompt'a düzleştir (Gemini contents yerine basit yaklaşım).
  const convo = messages
    .map((m) => `${m.role === "user" ? "Kullanıcı" : "Asistan"}: ${m.content}`)
    .join("\n");
  const prompt = `${convo}\nAsistan:`;

  if (!aiConfigured()) {
    return new Response(
      streamLocal(
        "Şu an AI bağlantısı yapılandırılmamış (GEMINI_API_KEY eksik). Yine de yardımcı olayım: ne üretmek veya planlamak istediğini yaz, adım adım ilerleyelim.",
      ),
      { headers: { "Content-Type": "text/plain; charset=utf-8" } },
    );
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of genTextStream(prompt, {
          system,
          temperature,
        })) {
          controller.enqueue(encoder.encode(chunk));
        }
      } catch {
        controller.enqueue(
          encoder.encode(
            "\n\n(Bağlantıda bir sorun oldu, tekrar dener misin?)",
          ),
        );
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

function streamLocal(text: string) {
  const encoder = new TextEncoder();
  const words = text.split(" ");
  let i = 0;
  return new ReadableStream({
    pull(controller) {
      if (i >= words.length) return controller.close();
      controller.enqueue(encoder.encode(words[i] + " "));
      i++;
    },
  });
}
