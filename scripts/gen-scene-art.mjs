#!/usr/bin/env node
/**
 * 批量生成 N4/N3 课程与「动漫・日剧素材库」专属场景插画（public/art/scenes/<id>.webp）。
 * 用法：$env:IMAGE_API_KEY="..."; node scripts/gen-scene-art.mjs
 */
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT_DIR = path.join(ROOT, "public/art/scenes");
const API_BASE = process.env.IMAGE_API_BASE || "http://localhost:52759/v1";
const API_KEY = process.env.IMAGE_API_KEY;

if (!API_KEY) {
  console.error("❌ 缺少环境变量 IMAGE_API_KEY");
  process.exit(1);
}

const STYLE =
  "Cinematic Japanese anime film background and slice-of-life drama keyframe illustration, rich atmospheric lighting, expressive cel shading, painterly clouds and reflections, zero text, no letters, no Japanese characters, no subtitles, no watermark, widescreen 16:9 composition";

const PROMPTS = {
  "stage-n4": "Vibrant twilight Tokyo shopping street near a coastal commuter station, warm cafe glow, students and young office workers crossing a sunlit evening crosswalk, hopeful urban anime atmosphere",
  "stage-n3": "Dramatic golden-hour Japanese high school rooftop overlooking a sparkling coastal city skyline and distant train bridge, wind blowing blue curtains and fluttering notebook pages, iconic anime cinema mood",
  "cafe-study": "Cozy sunlit Tokyo kissaten cafe interior with iced coffee, open notebooks, wooden booth, and gentle afternoon light streaming past potted plants overlooking a lively street",
  "late-rush": "Humorous lively anime scene of a university student dashing out of a traditional Japanese wooden entrance hall grabbing a toast and bag while morning sunlight bursts across the alley",
  "izakaya-night": "Warm atmospheric Japanese neighborhood izakaya interior at night, glowing amber paper lanterns, steaming skewers and cold oolong tea on a wooden counter, relaxed post-work J-drama vibe",
  "konbini-work": "Bright clean modern Japanese convenience store counter at dusk, neatly lined onigiri and warm drinks, friendly clerk smiling politely across the counter with city lights outside",
  "rooftop-sunset": "Two Japanese anime students standing by a chain-link school rooftop fence bathed in blazing tangerine sunset clouds, city lights turning on below, heartfelt youth drama moment",
  "office-window": "Modern Tokyo high-rise office by a tall glass window at blue-hour dusk, glowing desk lamp, two mugs of coffee, city skyline sparkling outside, authentic Japanese workplace drama atmosphere",
  "night-train": "Quiet nearly-empty Japanese commuter train interior gliding through coastal twilight, warm cabin lighting, reflections on glass windows overlooking distant harbor lights, healing J-drama mood",
  "rainy-mystery": "Moody atmospheric rainy Tokyo alley at night with glowing streetlamp reflections on wet cobblestones, a classic trench-coat silhouette holding a clear umbrella near a vintage clock tower, anime mystery tone",
  "festival-fireworks": "Breathtaking Japanese summer night festival overlooking a calm bay with colorful fireworks blooming across deep indigo sky, wooden stalls with glowing lanterns, yukata silhouettes",
  "station-farewell": "Emotional anime train platform at golden spring sunset with pink cherry blossom petals drifting across railway tracks as a local train waits gently at the platform",
  "band-room": "Sunlit Japanese high school music club room with an electric guitar, keyboard, chalk music notes on board, and warm golden rays slanting across wooden floors",
  "snow-bench": "Serene winter twilight in a quiet Japanese town with soft snowflakes drifting under a warm streetlamp beside a vending machine and steaming canned corn soup",
};

mkdirSync(OUT_DIR, { recursive: true });
const force = process.argv.includes("--force");
const concurrency = Math.max(1, Number(process.env.CONCURRENCY || 3));
const entries = Object.entries(PROMPTS).filter(([id]) => {
  const dest = path.join(OUT_DIR, `${id}.webp`);
  if (!force && existsSync(dest)) return false;
  return true;
});

async function generateOne([id, desc]) {
  const dest = path.join(OUT_DIR, `${id}.webp`);
  const t0 = Date.now();
  const modelsToTry = process.env.IMAGE_MODEL
    ? [process.env.IMAGE_MODEL]
    : ["gpt-image-2.6", "gpt-image-2.5"];
  let lastErr;
  for (let attempt = 0; attempt < 2; attempt++) {
    for (const m of modelsToTry) {
      const res = await fetch(`${API_BASE}/images/generations`, {
        method: "POST",
        headers: { Authorization: `Bearer ${API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model: m, prompt: `${desc}. ${STYLE}`, size: "1536x1024", n: 1 }),
      });
      if (res.ok) {
        const json = await res.json();
        const d = json.data?.[0];
        const buf = d?.b64_json
          ? Buffer.from(d.b64_json, "base64")
          : Buffer.from(await (await fetch(d.url)).arrayBuffer());
        await sharp(buf).resize(960, 600, { fit: "cover" }).webp({ quality: 82 }).toFile(dest);
        console.log(`✅ ${id}.webp [${m}] (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
        return;
      }
      lastErr = new Error(`HTTP ${res.status} [${m}]: ${(await res.text().catch(() => "")).slice(0, 180)}`);
    }
    await new Promise((r) => setTimeout(r, 1500));
  }
  throw lastErr;
}

let idx = 0;
let ok = 0;
let fail = 0;
async function worker() {
  while (idx < entries.length) {
    const entry = entries[idx++];
    try {
      await generateOne(entry);
      ok += 1;
    } catch (e) {
      fail += 1;
      console.error(`❌ ${entry[0]}: ${e.message}`);
    }
  }
}

console.log(`🎬 开始生成 ${entries.length} 张动漫・日剧场景专属插画（并发 ${concurrency}）...`);
await Promise.all(Array.from({ length: Math.min(concurrency, entries.length) }, worker));
console.log(`\n完成：成功 ${ok} 张，失败 ${fail} 张`);
if (fail > 0) process.exit(1);
