import "server-only";

// Gemini servis katmanı. Metin: gemini-2.5-flash. Görsel: gemini-2.5-flash-image (Nano Banana).
// Anahtar yoksa veya çağrı başarısızsa, çağıran taraf yerel şablona düşebilsin diye
// hata fırlatır/null döner — uygulama asla "boş" kalmaz.

const KEY = process.env.GEMINI_API_KEY ?? "";
const TEXT_MODEL = "gemini-2.5-flash";
const IMAGE_MODEL = "gemini-2.5-flash-image";
const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";

export function aiConfigured() {
  return KEY.length > 0;
}

export interface GenTextOpts {
  system?: string;
  temperature?: number;
  /** JSON çıktısı isteniyorsa şema açıklaması (modele talimat olarak gider) */
  json?: boolean;
  maxTokens?: number;
}

/** Tek seferlik metin üretimi. */
export async function genText(
  prompt: string,
  opts: GenTextOpts = {},
): Promise<string> {
  if (!KEY) throw new Error("GEMINI_API_KEY yok");

  const contents = [{ role: "user", parts: [{ text: prompt }] }];
  const body: Record<string, unknown> = {
    contents,
    generationConfig: {
      temperature: opts.temperature ?? 0.9,
      maxOutputTokens: opts.maxTokens ?? 2048,
      ...(opts.json ? { responseMimeType: "application/json" } : {}),
    },
  };
  if (opts.system) {
    body.systemInstruction = { parts: [{ text: opts.system }] };
  }

  const res = await fetch(`${ENDPOINT}/${TEXT_MODEL}:generateContent?key=${KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const t = await res.text();
    throw new Error(`Gemini text ${res.status}: ${t.slice(0, 200)}`);
  }
  const data = await res.json();
  const parts = data?.candidates?.[0]?.content?.parts ?? [];
  const text = parts.map((p: { text?: string }) => p.text ?? "").join("");
  if (!text) throw new Error("Gemini boş yanıt");
  return text.trim();
}

/** JSON üretimi — parse edilemezse hata fırlatır. */
export async function genJson<T>(prompt: string, opts: GenTextOpts = {}): Promise<T> {
  const raw = await genText(prompt, { ...opts, json: true });
  const cleaned = raw.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
  return JSON.parse(cleaned) as T;
}

/** Streaming metin üretimi — SSE parçalarını yield eder. */
export async function* genTextStream(
  prompt: string,
  opts: GenTextOpts = {},
): AsyncGenerator<string> {
  if (!KEY) throw new Error("GEMINI_API_KEY yok");

  const body: Record<string, unknown> = {
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: opts.temperature ?? 0.9,
      maxOutputTokens: opts.maxTokens ?? 2048,
    },
  };
  if (opts.system) body.systemInstruction = { parts: [{ text: opts.system }] };

  const res = await fetch(
    `${ENDPOINT}/${TEXT_MODEL}:streamGenerateContent?alt=sse&key=${KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
  );
  if (!res.ok || !res.body) {
    const t = await res.text().catch(() => "");
    throw new Error(`Gemini stream ${res.status}: ${t.slice(0, 200)}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const lines = buf.split("\n");
    buf = lines.pop() ?? "";
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const json = trimmed.slice(5).trim();
      if (!json || json === "[DONE]") continue;
      try {
        const obj = JSON.parse(json);
        const parts = obj?.candidates?.[0]?.content?.parts ?? [];
        const text = parts.map((p: { text?: string }) => p.text ?? "").join("");
        if (text) yield text;
      } catch {
        // kısmi JSON — sonraki turda tamamlanır
      }
    }
  }
}

/** Görsel üretimi (Nano Banana). data URL (base64 PNG) döndürür. */
export async function genImage(prompt: string): Promise<string | null> {
  if (!KEY) return null;
  const res = await fetch(
    `${ENDPOINT}/${IMAGE_MODEL}:generateContent?key=${KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
      }),
    },
  );
  if (!res.ok) return null;
  const data = await res.json();
  const parts = data?.candidates?.[0]?.content?.parts ?? [];
  for (const p of parts) {
    const inline = p.inlineData ?? p.inline_data;
    if (inline?.data) {
      const mime = inline.mimeType ?? inline.mime_type ?? "image/png";
      return `data:${mime};base64,${inline.data}`;
    }
  }
  return null;
}
