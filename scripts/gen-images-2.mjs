// Postly — large image batch (Imagen 4). GEMINI_KEY=... node scripts/gen-images-2.mjs
import { writeFile, mkdir } from "node:fs/promises";

const KEY = process.env.GEMINI_KEY;
if (!KEY) { console.error("Missing GEMINI_KEY"); process.exit(1); }
const OUT = new URL("../public/gen/", import.meta.url);

async function imagen(prompt, aspect = "1:1") {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/imagen-4.0-generate-001:predict?key=${KEY}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ instances: [{ prompt }], parameters: { sampleCount: 1, aspectRatio: aspect } }),
  });
  if (!res.ok) throw new Error(`Imagen ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const json = await res.json();
  const b64 = json?.predictions?.[0]?.bytesBase64Encoded;
  if (!b64) throw new Error("No bytes");
  return Buffer.from(b64, "base64");
}

const COMMON = "premium editorial photography, soft natural light, muted neutral palette, shallow depth of field, no text, no watermark, no logos, high resolution";

const JOBS = [
  // ---- Hero / abstract backdrops ----
  { file: "hero-wash.png", aspect: "16:9", prompt: `Ultra-clean abstract gradient backdrop, soft silky light, pale cool grey-white with one gentle blue glow, Apple keynote aesthetic, smooth, minimal, ${COMMON}` },
  { file: "abstract-blue.png", aspect: "1:1", prompt: `Soft 3D abstract fluid shape, frosted glass and gentle blue light, minimal, premium product render, light background, ${COMMON}` },
  { file: "abstract-soft.png", aspect: "4:3", prompt: `Calm abstract pastel waves of light, beige and soft blue, premium minimal background, ${COMMON}` },

  // ---- Creators / personas (portraits) ----
  { file: "creator-3.png", aspect: "3:4", prompt: `Editorial portrait of a young male creator with glasses, casual knit sweater, neutral studio background, calm confident, ${COMMON}` },
  { file: "creator-4.png", aspect: "3:4", prompt: `Editorial portrait of a woman entrepreneur in her late 20s, natural curls, beige blazer, warm soft light, ${COMMON}` },
  { file: "creator-5.png", aspect: "1:1", prompt: `Portrait of a friendly female small-business owner in a bright minimal cafe, apron, genuine smile, ${COMMON}` },
  { file: "creator-6.png", aspect: "1:1", prompt: `Portrait of a male marketing agency founder in his 30s, smart casual shirt, modern bright office blurred behind, ${COMMON}` },
  { file: "team-1.png", aspect: "16:9", prompt: `A small creative team of three collaborating around a laptop in a bright minimal studio, candid, warm, ${COMMON}` },

  // ---- Stan-style content/product shots (for floating mockup panels) ----
  { file: "shot-skincare.png", aspect: "1:1", prompt: `Minimal skincare bottle on soft pastel pedestal, studio softbox, clean e-commerce product shot, ${COMMON}` },
  { file: "shot-sneaker.png", aspect: "1:1", prompt: `Single premium sneaker on a neutral concrete pedestal, soft directional light, editorial product shot, ${COMMON}` },
  { file: "shot-candle.png", aspect: "1:1", prompt: `Minimal scented candle and dried flowers on light marble, warm soft daylight, lifestyle product shot, ${COMMON}` },
  { file: "shot-matcha.png", aspect: "9:16", prompt: `Vertical reel still of a matcha latte being poured, top light, calm muted green tones, ${COMMON}` },
  { file: "shot-fashion2.png", aspect: "9:16", prompt: `Vertical fashion reel still, neutral outfit against soft beige wall, editorial muted palette, ${COMMON}` },
  { file: "shot-desk2.png", aspect: "4:3", prompt: `Clean creator desk setup, laptop ring-light and plant, bright airy room, lifestyle, ${COMMON}` },
  { file: "shot-book.png", aspect: "1:1", prompt: `Minimal open notebook and coffee on a light wood table, soft morning light, flat lay, ${COMMON}` },
  { file: "shot-plant.png", aspect: "1:1", prompt: `Single potted plant on a windowsill, soft daylight, calm minimal interior, ${COMMON}` },

  // ---- Blog covers ----
  { file: "blog-1.png", aspect: "16:9", prompt: `Calm minimal workspace flat lay with phone showing a blank social feed, soft light, blog hero, ${COMMON}` },
  { file: "blog-2.png", aspect: "16:9", prompt: `Abstract calendar and clock concept on a soft pastel background, minimal 3D render, scheduling theme, ${COMMON}` },
  { file: "blog-3.png", aspect: "16:9", prompt: `Soft minimal scene of colorful sticky notes and a laptop, content planning theme, bright airy, ${COMMON}` },
  { file: "blog-4.png", aspect: "16:9", prompt: `A creator filming a short video with a phone on a tripod in a bright room, candid, ${COMMON}` },
  { file: "blog-5.png", aspect: "16:9", prompt: `Minimal analytics dashboard concept on a tablet on a clean desk, soft light, growth theme, ${COMMON}` },
  { file: "blog-6.png", aspect: "16:9", prompt: `Cozy minimal coffee shop corner with a laptop, warm light, remote work theme, ${COMMON}` },

  // ---- CTA / closing ----
  { file: "cta-scene.png", aspect: "16:9", prompt: `Dreamy soft abstract gradient with floating frosted glass cards, deep navy to blue, cinematic premium, ${COMMON}` },
];

async function main() {
  await mkdir(OUT, { recursive: true });
  let ok = 0, fail = 0;
  // small concurrency
  const queue = [...JOBS];
  async function worker() {
    while (queue.length) {
      const job = queue.shift();
      try {
        const buf = await imagen(job.prompt, job.aspect);
        await writeFile(new URL(job.file, OUT), buf);
        console.log(`ok  ${job.file} (${(buf.length/1024).toFixed(0)}kb)`);
        ok++;
      } catch (e) {
        console.log(`FAIL ${job.file} — ${e.message}`);
        fail++;
      }
    }
  }
  await Promise.all([worker(), worker(), worker()]);
  console.log(`\nDONE ok=${ok} fail=${fail}`);
}
main();
