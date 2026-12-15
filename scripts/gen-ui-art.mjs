#!/usr/bin/env node
/**
 * 生成答题选项底图、听力/文本题干插画与 N5 主题头图（public/art/ui/*.webp）。
 * 用法：$env:IMAGE_API_KEY="..."; node scripts/gen-ui-art.mjs
 */
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT_DIR = path.join(ROOT, "public/art/ui");
const API_BASE = process.env.IMAGE_API_BASE || "http://localhost:52759/v1";
const API_KEY = process.env.IMAGE_API_KEY;
const MODEL = process.env.IMAGE_MODEL || "gpt-image-2.6";

if (!API_KEY) {
  console.error("❌ 缺少环境变量 IMAGE_API_KEY");
  process.exit(1);
}

const STYLE_CARD =
  "Soft sunlit Japanese coastal anime watercolor background illustration, Makoto Shinkai meets Studio Ghibli pastel summer palette, clean uncluttered center area suitable for bold typography overlay, dreamy light, delicate seaside atmosphere, zero text, no letters, no Japanese characters, no watermark";

const STYLE_SCENE =
  "Vibrant sunlit Japanese coastal anime key illustration, Studio Ghibli meets Makoto Shinkai summer palette, Kamakura seaside town aesthetic, rich lighting and crisp cel shading, zero text, no letters, no Japanese characters, no watermark";

const ITEMS = [
  // 4 bespoke illustrated option-card backdrops (wide 16:9 feel, cropped to 640x360)
  {
    name: "opt-1",
    w: 640,
    h: 360,
    prompt: `Sparkling turquoise summer ocean surface with gentle sunlight ripples and tiny white sea foam along the bottom edge, bright azure sky above. ${STYLE_CARD}`,
  },
  {
    name: "opt-2",
    w: 640,
    h: 360,
    prompt: `Warm golden-hour pastel sunset clouds over a calm coastal horizon, soft apricot and honey sky glow with tiny distant white sails. ${STYLE_CARD}`,
  },
  {
    name: "opt-3",
    w: 640,
    h: 360,
    prompt: `Fresh mint-green summer seaside foliage and sunlight dappled leaves framing a bright pale sky-blue center, breezy coastal morning. ${STYLE_CARD}`,
  },
  {
    name: "opt-4",
    w: 640,
    h: 360,
    prompt: `Dreamy lavender and periwinkle hydrangea blossoms softly framing the corners with a luminous twilight pastel blue sky in the center. ${STYLE_CARD}`,
  },

  // Prompt card backdrops (listen & text quiz)
  {
    name: "prompt-listen",
    w: 800,
    h: 360,
    prompt: `Delicate Japanese glass furin wind chimes hanging by a sunny coastal wooden eaves, gentle ocean breeze ribbons, sparkling blue sea and fluffy white clouds in the distance, clean airy center. ${STYLE_CARD}`,
  },
  {
    name: "prompt-text",
    w: 800,
    h: 360,
    prompt: `Bright sunlit Japanese coastal sky with fluffy cumulus clouds above a tranquil turquoise bay and a tiny white lighthouse on the far right edge, clean airy pastel center. ${STYLE_CARD}`,
  },

  // 6 bespoke N5 unit header illustrations (used on WordStep / GrammarStep / SpecialStep)
  {
    name: "unit-1",
    w: 800,
    h: 320,
    prompt: `Cheerful sunlit Japanese seaside train station platform in Kamakura with blooming blue hydrangeas and sparkling ocean behind, welcoming morning sunlight. ${STYLE_SCENE}`,
  },
  {
    name: "unit-2",
    w: 800,
    h: 320,
    prompt: `Cozy Japanese morning study desk by an open seaside window with a cup of hot green tea, clock, notebook, and sunlight streaming across tatami. ${STYLE_SCENE}`,
  },
  {
    name: "unit-3",
    w: 800,
    h: 320,
    prompt: `Charming Japanese coastal wooden cafe counter with a steaming bowl of ramen, iced coffee, and matcha dessert overlooking the shimmering blue sea. ${STYLE_SCENE}`,
  },
  {
    name: "unit-4",
    w: 800,
    h: 320,
    prompt: `Iconic retro green-and-cream Kamakura Enoden coastal train gliding along tracks beside sparkling turquoise ocean waves under summer clouds. ${STYLE_SCENE}`,
  },
  {
    name: "unit-5",
    w: 800,
    h: 320,
    prompt: `Dreamy Japanese seaside hill with blooming pink sakura petals floating across a vivid blue sky and a gentle translucent sky-whale cloud overhead. ${STYLE_SCENE}`,
  },
  {
    name: "unit-6",
    w: 800,
    h: 320,
    prompt: `Warm golden sunset on a Japanese seaside boardwalk with glowing paper lanterns, vintage camera on a bench, and sparkling evening waves. ${STYLE_SCENE}`,
  },
];

mkdirSync(OUT_DIR, { recursive: true });
const force = process.argv.includes("--force");
const concurrency = 6;
const queue = ITEMS.filter((it) => force || !existsSync(path.join(OUT_DIR, `${it.name}.webp`)));

async function runOne(it) {
  const t0 = Date.now();
  const res = await fetch(`${API_BASE}/images/generations`, {
    method: "POST",
    headers: { Authorization: `Bearer ${API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: MODEL, prompt: it.prompt, size: "1536x1024", n: 1 }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text().catch(() => "")).slice(0, 180)}`);
  const json = await res.json();
  const d = json.data?.[0];
  const buf = d?.b64_json ? Buffer.from(d.b64_json, "base64") : Buffer.from(await (await fetch(d.url)).arrayBuffer());
  await sharp(buf).resize(it.w, it.h, { fit: "cover" }).webp({ quality: 82 }).toFile(path.join(OUT_DIR, `${it.name}.webp`));
  console.log(`✅ ${it.name}.webp (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
}

let idx = 0;
let ok = 0;
let fail = 0;
async function worker() {
  while (idx < queue.length) {
    const it = queue[idx++];
    try {
      await runOne(it);
      ok += 1;
    } catch (e) {
      fail += 1;
      console.error(`❌ ${it.name}: ${e.message}`);
    }
  }
}

console.log(`🎨 生成 ${queue.length} 张 UI / 场景插画（${MODEL}，并发 ${concurrency}）...`);
await Promise.all(Array.from({ length: Math.min(concurrency, queue.length) }, worker));
console.log(`完成：成功 ${ok}，失败 ${fail}`);
if (fail > 0) process.exit(1);
