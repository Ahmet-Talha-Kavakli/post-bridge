// Postly — Nano Banana (gemini-2.5-flash-image) big batch. GEMINI_KEY=... node scripts/gen-nano.mjs
import { writeFile, mkdir, access } from "node:fs/promises";
const KEY = process.env.GEMINI_KEY;
if (!KEY) { console.error("Missing GEMINI_KEY"); process.exit(1); }
const OUT = new URL("../public/gen/", import.meta.url);

async function nano(prompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=${KEY}`;
  const res = await fetch(url, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
  });
  if (!res.ok) throw new Error(`${res.status}: ${(await res.text()).slice(0,160)}`);
  const j = await res.json();
  const part = (j.candidates?.[0]?.content?.parts || []).find(p => p.inlineData);
  if (!part) throw new Error("no image");
  return Buffer.from(part.inlineData.data, "base64");
}

// Style anchors used across prompts
const SCENE = "Premium product render, soft studio lighting, pale cool background with a single gentle blue accent glow, Apple keynote aesthetic, crisp, ultra high quality, no text, no readable UI labels, no logos, no watermark";
const GLASS = "frosted glassmorphism panels with soft drop shadows, subtle depth, floating in 3D space";

const JOBS = [
  // ===== 3D FLOAT PANEL SCENES (Stan-style, abstract UI) =====
  { file: "panel-stack.png", prompt: `Several abstract ${GLASS}, stacked and floating at slight angles, representing a content dashboard, soft pastel blue and white, ${SCENE}` },
  { file: "panel-calendar.png", prompt: `A floating 3D abstract calendar UI panel with soft colored event blocks, ${GLASS}, gentle blue accents, ${SCENE}` },
  { file: "panel-chat.png", prompt: `Floating abstract chat/AI assistant UI bubbles in 3D space, a glowing blue orb, ${GLASS}, ${SCENE}` },
  { file: "panel-analytics.png", prompt: `Floating 3D abstract analytics panels with soft bar and line chart shapes, blue gradient, ${GLASS}, ${SCENE}` },
  { file: "panel-grid.png", prompt: `A floating grid of abstract photo tiles in 3D space like a social media feed, soft shadows, pastel background, ${SCENE}` },
  { file: "panel-rules.png", prompt: `Abstract 3D flow diagram of connected glowing nodes and soft lines, automation concept, blue accents, ${GLASS}, ${SCENE}` },
  { file: "panel-approve.png", prompt: `Two floating abstract document cards with a soft green checkmark badge, approval concept, ${GLASS}, ${SCENE}` },
  { file: "panel-media.png", prompt: `A floating 3D abstract media library, a soft cloud of small image thumbnails arranged in a grid, pastel, ${SCENE}` },

  // ===== HERO / SECTION SCENES =====
  { file: "scene-hero.png", prompt: `A central glossy smartphone floating, surrounded by orbiting ${GLASS} showing abstract social content, soft blue and lavender gradient, dreamy premium hero scene, ${SCENE}` },
  { file: "scene-cta.png", prompt: `Calm cinematic deep navy-to-blue gradient with a few soft floating frosted glass cards and gentle light rays, premium minimal, ${SCENE}` },
  { file: "scene-mega.png", prompt: `A clean abstract product UI preview, soft floating cards on a light background, gentle blue glow, used as a navigation preview thumbnail, ${SCENE}` },
  { file: "scene-orbit.png", prompt: `Nine small glossy rounded app-tile shapes orbiting a glowing central hub, connection concept, soft 3D, blue accent, light background, ${SCENE}` },

  // ===== DEVICE MOCKUPS (clean, Apple-style) =====
  { file: "device-phone.png", prompt: `A single modern smartphone standing upright on a clean light surface, blank soft pastel screen with a faint abstract app layout, Apple product photography, soft shadow, ${SCENE}` },
  { file: "device-laptop.png", prompt: `A sleek open laptop on a clean minimal desk, blank soft screen with faint abstract dashboard shapes, premium product shot, soft daylight, ${SCENE}` },
  { file: "device-duo.png", prompt: `A laptop and a smartphone side by side on a light surface, faint abstract UI on screens, premium product photography, ${SCENE}` },

  // ===== EXTRA CONTENT SHOTS (variety for feeds/marquee) =====
  { file: "v-cafe.png", prompt: `Cozy minimal specialty coffee shop interior corner, warm soft light, lifestyle photography for social media, muted tones, no text` },
  { file: "v-yoga.png", prompt: `Calm minimal yoga and wellness scene, neutral mat and plant, soft daylight, lifestyle photography, muted palette, no text` },
  { file: "v-tech.png", prompt: `Minimal flat lay of headphones, phone and notebook on a soft pastel surface, top down, premium product photography, no text` },
  { file: "v-makeup.png", prompt: `Minimal beauty flat lay of cosmetics on a soft pink pedestal, studio light, premium product photography, no text` },
  { file: "v-fitness.png", prompt: `A person tying running shoes outdoors at soft morning light, fitness lifestyle, muted tones, candid, no text` },
  { file: "v-jewelry.png", prompt: `Minimal jewelry product shot, a delicate gold necklace on soft neutral fabric, studio light, premium, no text` },
  { file: "v-interior.png", prompt: `Minimal cozy interior design corner, neutral sofa and warm lamp, soft daylight, lifestyle, muted palette, no text` },
  { file: "v-bakery.png", prompt: `Artisan bakery flat lay, fresh bread and pastries on light marble, warm soft light, premium food photography, no text` },
];

const exists = async (f) => { try { await access(new URL(f, OUT)); return true; } catch { return false; } };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

await mkdir(OUT, { recursive: true });
let ok = 0, fail = 0;
const queue = [...JOBS];
async function worker(id) {
  while (queue.length) {
    const job = queue.shift();
    if (await exists(job.file)) { console.log(`skip ${job.file}`); continue; }
    let done = false;
    for (let a = 1; a <= 4 && !done; a++) {
      try {
        const buf = await nano(job.prompt);
        await writeFile(new URL(job.file, OUT), buf);
        console.log(`ok  ${job.file} (${(buf.length/1024).toFixed(0)}kb)`);
        ok++; done = true;
      } catch (e) {
        if (e.message.startsWith("429")) { console.log(`429 ${job.file} a${a}`); await sleep(8000); }
        else { console.log(`FAIL ${job.file} — ${e.message}`); break; }
      }
    }
    if (!done) fail++;
    await sleep(800);
  }
}
await Promise.all([worker(1), worker(2), worker(3)]);
console.log(`\nDONE ok=${ok} fail=${fail}`);
