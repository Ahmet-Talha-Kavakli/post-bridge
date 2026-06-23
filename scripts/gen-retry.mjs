// Retry failed images slowly (1 at a time, paced) to respect Imagen RPM.
import { writeFile, mkdir, access } from "node:fs/promises";
const KEY = process.env.GEMINI_KEY;
const OUT = new URL("../public/gen/", import.meta.url);
const COMMON = "premium editorial photography, soft natural light, muted neutral palette, shallow depth of field, no text, no watermark, no logos, high resolution";

const JOBS = [
  { file: "shot-matcha.png", aspect: "9:16", prompt: `Vertical reel still of a matcha latte being poured, top light, calm muted green tones, ${COMMON}` },
  { file: "shot-fashion2.png", aspect: "9:16", prompt: `Vertical fashion reel still, neutral outfit against soft beige wall, editorial muted palette, ${COMMON}` },
  { file: "shot-book.png", aspect: "1:1", prompt: `Minimal open notebook and coffee on a light wood table, soft morning light, flat lay, ${COMMON}` },
  { file: "shot-plant.png", aspect: "1:1", prompt: `Single potted plant on a windowsill, soft daylight, calm minimal interior, ${COMMON}` },
  { file: "blog-1.png", aspect: "16:9", prompt: `Calm minimal workspace flat lay with phone showing a blank social feed, soft light, ${COMMON}` },
  { file: "blog-2.png", aspect: "16:9", prompt: `Abstract calendar and clock concept on a soft pastel background, minimal 3D render, ${COMMON}` },
  { file: "blog-3.png", aspect: "16:9", prompt: `Soft minimal scene of colorful sticky notes and a laptop, bright airy, ${COMMON}` },
  { file: "blog-4.png", aspect: "16:9", prompt: `A creator filming a short video with a phone on a tripod in a bright room, candid, ${COMMON}` },
  { file: "blog-5.png", aspect: "16:9", prompt: `Minimal analytics dashboard concept on a tablet on a clean desk, soft light, ${COMMON}` },
  { file: "blog-6.png", aspect: "16:9", prompt: `Cozy minimal coffee shop corner with a laptop, warm light, ${COMMON}` },
  { file: "cta-scene.png", aspect: "16:9", prompt: `Dreamy soft abstract gradient with floating frosted glass cards, deep navy to blue, cinematic, ${COMMON}` },
];

async function imagen(prompt, aspect) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/imagen-4.0-generate-001:predict?key=${KEY}`;
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ instances: [{ prompt }], parameters: { sampleCount: 1, aspectRatio: aspect } }) });
  if (!res.ok) throw new Error(`${res.status}`);
  const json = await res.json();
  const b64 = json?.predictions?.[0]?.bytesBase64Encoded;
  if (!b64) throw new Error("no bytes");
  return Buffer.from(b64, "base64");
}
const exists = async (f) => { try { await access(new URL(f, OUT)); return true; } catch { return false; } };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

await mkdir(OUT, { recursive: true });
for (const job of JOBS) {
  if (await exists(job.file)) { console.log(`skip ${job.file}`); continue; }
  let done = false;
  for (let attempt = 1; attempt <= 6 && !done; attempt++) {
    try {
      const buf = await imagen(job.prompt, job.aspect);
      await writeFile(new URL(job.file, OUT), buf);
      console.log(`ok  ${job.file} (${(buf.length/1024).toFixed(0)}kb)`);
      done = true;
    } catch (e) {
      if (e.message === "429") { console.log(`429 ${job.file} attempt ${attempt}, wait 20s`); await sleep(20000); }
      else { console.log(`FAIL ${job.file} — ${e.message}`); break; }
    }
  }
  await sleep(7000); // pace between successes
}
console.log("retry done");
