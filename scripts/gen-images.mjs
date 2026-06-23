// Postly — Gemini image generation (Imagen / Nano Banana)
// Usage: GEMINI_KEY=... node scripts/gen-images.mjs
import { writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";

const KEY = process.env.GEMINI_KEY;
if (!KEY) {
  console.error("Missing GEMINI_KEY");
  process.exit(1);
}

const OUT = new URL("../public/gen/", import.meta.url);

// Imagen 4 endpoint (predict)
async function imagen(prompt, aspect = "1:1") {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/imagen-4.0-generate-001:predict?key=${KEY}`;
  const body = {
    instances: [{ prompt }],
    parameters: { sampleCount: 1, aspectRatio: aspect },
  };
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`Imagen ${res.status}: ${t.slice(0, 300)}`);
  }
  const json = await res.json();
  const b64 = json?.predictions?.[0]?.bytesBase64Encoded;
  if (!b64) throw new Error("No image bytes: " + JSON.stringify(json).slice(0, 200));
  return Buffer.from(b64, "base64");
}

const JOBS = [
  // hero abstract background — soft cinematic, single neutral accent
  {
    file: "hero-bg.png",
    aspect: "16:9",
    prompt:
      "An ultra-clean abstract gradient background, soft volumetric light, pale cool grey-white with a single gentle blue accent glow in the lower right, smooth silky waves of light, premium Apple keynote aesthetic, no text, no logos, no people, minimal, high resolution, photographic depth, subtle film grain.",
  },
  // creator portrait for landing mockups
  {
    file: "creator-1.png",
    aspect: "3:4",
    prompt:
      "Editorial portrait of a confident young female content creator, natural soft window light, neutral beige background, wearing a cream blazer, calm relaxed expression, premium magazine photography, shallow depth of field, no text.",
  },
  {
    file: "creator-2.png",
    aspect: "1:1",
    prompt:
      "Portrait of a male small-business owner in his 30s, warm natural light, soft neutral studio background, friendly genuine smile, premium lifestyle photography, shallow depth of field, no text.",
  },
  // content thumbnails (for media library / calendar)
  {
    file: "content-coffee.png",
    aspect: "1:1",
    prompt:
      "Top-down flat lay of a minimalist specialty coffee cup on a light marble surface, soft daylight, muted warm tones, premium product photography for social media, no text.",
  },
  {
    file: "content-fashion.png",
    aspect: "9:16",
    prompt:
      "Vertical fashion reel still: a stylish outfit on a neutral concrete backdrop, soft directional light, editorial muted palette, premium social media content, no text.",
  },
  {
    file: "content-travel.png",
    aspect: "1:1",
    prompt:
      "A serene minimal travel scene, calm ocean horizon at soft golden hour, muted desaturated tones, premium lifestyle photography for Instagram, no text.",
  },
  {
    file: "content-desk.png",
    aspect: "1:1",
    prompt:
      "Clean modern workspace flat lay, laptop notebook and a plant on a light wooden desk, soft natural light, muted neutral palette, premium lifestyle photo, no text.",
  },
  {
    file: "content-food.png",
    aspect: "1:1",
    prompt:
      "Overhead shot of a beautifully plated healthy brunch on a ceramic plate, soft daylight, muted warm tones, premium food photography for social media, no text.",
  },
  {
    file: "content-product.png",
    aspect: "1:1",
    prompt:
      "Minimal skincare product bottle on a soft pastel pedestal, studio softbox light, clean premium e-commerce product photography, muted tones, no text.",
  },
];

async function main() {
  await mkdir(OUT, { recursive: true });
  for (const job of JOBS) {
    try {
      process.stdout.write(`→ ${job.file} ... `);
      const buf = await imagen(job.prompt, job.aspect);
      const path = new URL(job.file, OUT);
      await mkdir(dirname(path.pathname), { recursive: true });
      await writeFile(path, buf);
      console.log(`ok (${(buf.length / 1024).toFixed(0)}kb)`);
    } catch (e) {
      console.log(`FAIL — ${e.message}`);
    }
  }
}

main();
