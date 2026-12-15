#!/usr/bin/env node
/**
 * [Stage 2] 以每套已验收通过的新静态立绘（public/art/lobby/outfits/{id}.webp）为直接底图，
 * 为全部 40 套新服装逐一生成【服装细节 100% 连贯、但动作/表情/道具完全动态变化】的专属演出关键帧！
 *
 * 输出：public/art/lobby/poses/{id}-action.webp
 * 用法：$env:IMAGE_API_KEY="..."; node scripts/gen-lobby-wardrobe-actions.mjs [--force] [--only=id1,id2]
 */
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC_DIR = path.join(ROOT, "public/art/lobby/outfits");
const OUT_DIR = path.join(ROOT, "public/art/lobby/poses");

const API_BASE = process.env.IMAGE_API_BASE || "http://localhost:52759/v1";
const API_KEY = process.env.IMAGE_API_KEY;
const FORCE = process.argv.includes("--force");
const ONLY_ARG = process.argv.find((a) => a.startsWith("--only="));
const ONLY_SET = ONLY_ARG
  ? new Set(ONLY_ARG.slice("--only=".length).split(",").map((s) => s.trim()).filter(Boolean))
  : null;
const CONCURRENCY = Math.max(1, Number(process.env.CONCURRENCY || 3));

if (!API_KEY) {
  console.error("❌ 缺少环境变量 IMAGE_API_KEY");
  process.exit(1);
}

mkdirSync(OUT_DIR, { recursive: true });

async function removeChromaBg(inputBuf, outPath) {
  const { data, info } = await sharp(inputBuf)
    .resize(768, 768, { fit: "contain", background: { r: 0, g: 255, b: 0, alpha: 1 } })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width: w, height: h } = info;
  const samples = [
    [6, 6], [w - 7, 6], [6, h - 7], [w - 7, h - 7],
    [Math.floor(w / 2), 6], [6, Math.floor(h / 2)], [w - 7, Math.floor(h / 2)],
  ];
  let br = 0, bg = 0, bb = 0;
  for (const [sx, sy] of samples) {
    const idx = (sy * w + sx) * 4;
    br += data[idx]; bg += data[idx + 1]; bb += data[idx + 2];
  }
  br /= samples.length; bg /= samples.length; bb /= samples.length;
  const isGreenBg = bg > br + 35 && bg > bb + 35;

  const dist = (i) => {
    const dr = data[i] - br, dg = data[i + 1] - bg, db = data[i + 2] - bb;
    return Math.sqrt(dr * dr + dg * dg + db * db);
  };
  const isBgPixel = (i) => {
    if (dist(i) < 105) return true;
    if (isGreenBg && data[i + 1] > 140 && data[i + 1] - Math.max(data[i], data[i + 2]) > 55) return true;
    return false;
  };

  const visited = new Uint8Array(w * h);
  const bgMask = new Uint8Array(w * h);
  const q = new Int32Array(w * h);
  let head = 0, tail = 0;

  const tryPush = (x, y) => {
    const p = y * w + x;
    if (visited[p]) return;
    if (isBgPixel(p * 4)) {
      visited[p] = 1;
      bgMask[p] = 1;
      q[tail++] = p;
    }
  };
  for (let x = 0; x < w; x++) { tryPush(x, 0); tryPush(x, h - 1); }
  for (let y = 0; y < h; y++) { tryPush(0, y); tryPush(w - 1, y); }

  while (head < tail) {
    const p = q[head++];
    const x = p % w, y = (p - x) / w;
    if (x > 0) tryPush(x - 1, y);
    if (x + 1 < w) tryPush(x + 1, y);
    if (y > 0) tryPush(x, y - 1);
    if (y + 1 < h) tryPush(x, y + 1);
  }

  if (isGreenBg) {
    for (let p = 0; p < w * h; p++) {
      if (bgMask[p]) continue;
      const i = p * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      if (g > 130 && g - Math.max(r, b) > 48) bgMask[p] = 1;
    }
  }

  for (let p = 0; p < w * h; p++) {
    const i = p * 4;
    if (bgMask[p]) {
      data[i + 3] = 0;
    } else if (isGreenBg) {
      const x = p % w, y = (p - x) / w;
      let nearBg = false;
      for (let dy = -2; dy <= 2 && !nearBg; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && nx < w && ny >= 0 && ny < h && bgMask[ny * w + nx]) {
            nearBg = true; break;
          }
        }
      }
      if (nearBg) {
        const gExcess = data[i + 1] - Math.max(data[i], data[i + 2]);
        if (gExcess > 22) data[i + 3] = Math.max(0, Math.round(255 * (1 - (gExcess - 22) / 45)));
        if (data[i + 1] > Math.max(data[i], data[i + 2])) {
          data[i + 1] = Math.round((data[i] + data[i + 2]) / 2);
        }
      }
    }
  }

  await sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .trim({ threshold: 12 })
    .resize(520, 560, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 92, alphaQuality: 98 })
    .toFile(outPath);
}

const KEEP_EXACT =
  "Keep the EXACT same 2-head-tall chibi character, exact same art style, exact same line weight, exact same outfit, colors, hat, ribbons, and accessories as the reference sprite — DO NOT change the clothes or style at all! ONLY change her pose, limb positions, prop motion, and facial expression into a super lively dynamic animation keyframe. Centered full-body character on a flat uniform PURE BRIGHT #00FF00 neon lime-green chroma-key background. ZERO floor shadow, ZERO text, ZERO watermark.";

// 40 套完全不重样的专属动作关键帧脚本！
const ACTIONS = [
  // ==================== 1. 车站日常 (default) ====================
  { id: "default-shio-1", action: "Joyfully twirling her seaside sailor dress skirt outward with both hands, one knee playfully bent up in a happy hop, winking one starry blue eye with a big open-mouth laugh, wavy hair and whale tail swishing dynamically." },
  { id: "default-shio-2", action: "Excitedly holding up her little blue whale crossbody pouch proudly with both hands like showing off a treasure, curved happy laughing eyes, rosy blushing cheeks, leaning forward warmly." },
  { id: "default-shio-3", action: "Super energetic mid-air celebration jump with both little arms raised high making double peace signs, wide ecstatic open laugh with sparkling starry eyes, one leg kicked back playfully." },
  { id: "default-shio-4", action: "Blowing a tiny shiny golden railway whistle held up near her mouth with one hand while pointing forward enthusiastically with the other hand like departing a train, bright winking confident smile." },
  { id: "default-shio-5", action: "Opening her cute pastel clear umbrella wide overhead while hopping playfully on one foot in a breezy spring twirl, big sparkling joyful smile and rosy cheeks." },

  { id: "default-phoebe-1", action: "Delightedly lifting her woven flower basket forward with both hands as if offering fresh daisies, radiant curved happy crescent eyes, big rosy blush, gentle leaning bow." },
  { id: "default-phoebe-2", action: "Playfully giving a crisp adorable sailor salute with her right mittened hand at her sailor beret while hopping lightly on tiptoes, sparkling starry purple eyes and cheerful smile." },
  { id: "default-phoebe-3", action: "Playfully clapping both mittened hands together at chest level with radiant curved happy eyes, tilting her head cutely to the side in cozy delight." },
  { id: "default-phoebe-4", action: "Enthusiastically raising a tiny green-and-white station departure flag high with one hand while smiling proudly with sparkling wide purple eyes, leaning forward eagerly." },
  { id: "default-phoebe-5", action: "Gently holding her white beret with one hand as a spring breeze flutters her pink trench coat hem and blonde hair, sweet bashful blushing smile with happy curved eyes." },

  // ==================== 2. 樱花学园 (school) ====================
  { id: "school-shio-1", action: "Energetic running-to-school mid-stride skip leaning forward, swinging her pink schoolbag cheerfully in one hand and waving high with the other, excited open-mouth grin and flying hair." },
  { id: "school-shio-2", action: "Cheekily giggling while covering her mouth with one hand and flashing a playful peace sign near her cheek with the other, happy curved laughing eyes and cute blush." },
  { id: "school-shio-3", action: "Full-power athletic cheer jump with both fists pumped high above her head, one knee bent joyfully in mid-air, dazzling starry blue eyes and triumphant open laugh." },
  { id: "school-shio-4", action: "Holding her open music score in one hand and raising the other hand gracefully like conducting a choir melody, happy curved singing eyes and open joyful singing mouth." },
  { id: "school-shio-5", action: "Playfully bowing forward in a lively maid-cafe welcome pose presenting a cute tiny strawberry parfait cup with one hand while winking with sparkling blue eyes." },

  { id: "school-phoebe-1", action: "Opening her sky-blue textbook wide with one hand and raising a cute little pointer finger upward like a cheerful honor-student tutor, bright sparkling purple eyes." },
  { id: "school-phoebe-2", action: "Happily hopping forward with both hands raised near her rosy cheeks in delighted surprise, curved joyful eyes, winter sailor scarf fluttering lively." },
  { id: "school-phoebe-3", action: "Gracefully holding her open book toward the viewer with both hands to show a highlighted page, gentle proud tutor smile with twinkling purple eyes behind her round glasses." },
  { id: "school-phoebe-4", action: "Playfully swooshing her wooden paintbrush through the air in a creative flourish with one hand while holding her paint palette high in the other, sparkling starry eyes and excited smile." },
  { id: "school-phoebe-5", action: "Gracefully curtsying with both hands lifting the starry edges of her festival capelet outward, radiant curved happy eyes and beaming stage-host smile." },

  // ==================== 3. 海风咖啡 (cafe) ====================
  { id: "cafe-shio-1", action: "Cheerfully lifting a wooden cafe tray holding her steaming latte-art mug high on one palm while winking playfully with her other hand on her hip, beaming barista laugh." },
  { id: "cafe-shio-2", action: "Joyfully presenting a freshly frosted strawberry shortcake plate forward with both hands, starry delighted blue eyes and wide proud patissier grin." },
  { id: "cafe-shio-3", action: "Playfully tilting her fizzy sky-blue cream-soda glass upward in a cheerful toast while hopping lightly on one foot and winking happily." },
  { id: "cafe-shio-4", action: "Gracefully pouring fragrant tea from a tiny vintage teapot into a teacup held neatly in front, gentle radiant smile with curved happy eyes." },
  { id: "cafe-shio-5", action: "Enthusiastically holding up her little wooden cafe menu sign with both hands while peeking cheerfully from beside it with a bright welcoming grin." },

  { id: "cafe-phoebe-1", action: "Happily clapping both hands together beside her rosy cheeks in pastry-chef triumph as her strawberry cupcake sits proudly nearby, beaming curved happy eyes." },
  { id: "cafe-phoebe-2", action: "Gracefully tilting her silver coffee kettle to pour a gentle pour-over stream toward her porcelain mug, focused adorable gentle smile and soft rosy blush." },
  { id: "cafe-phoebe-3", action: "Joyfully raising her pastel double-scoop ice cream cone up toward the viewer as if sharing a sweet bite, sparkling starry violet eyes and delighted curved smile." },
  { id: "cafe-phoebe-4", action: "Performing a deeply graceful Japanese tea-house welcoming bow while gently presenting her ceramic matcha tea bowl forward with both hands, serene warm smile." },
  { id: "cafe-phoebe-5", action: "Delicately lifting her porcelain teacup in a refined afternoon-tea toast with one hand while curtsying gently, radiant curved happy eyes and rosy blush." },

  // ==================== 4. 夏夜烟花 (yukata) ====================
  { id: "yukata-shio-1", action: "Excitedly hopping upward with one foot kicked back, holding her clear goldfish bag up happily in one hand and pointing up at the fireworks sky with the other, dazzling starry open laugh." },
  { id: "yukata-shio-2", action: "Playfully fluttering her round paper uchiwa fan high above her shoulder while winking one sparkling eye and taking a lively festival dance step." },
  { id: "yukata-shio-3", action: "Happily taking a cute cheerful bite pose holding her glossy red candied apple right beside her rosy smiling mouth, curved laughing eyes and tilted head." },
  { id: "yukata-shio-4", action: "Gracefully spinning her colorful wagasa paper parasol open behind her shoulder while twirling her navy hakama skirt with a confident bright smile and sparkling eyes." },
  { id: "yukata-shio-5", action: "Floating joyfully on tiptoes with both arms gracefully opened wide toward the starry sky, dazzling starry-eyed wonder and radiant open-mouth festival smile." },

  { id: "yukata-phoebe-1", action: "Cheerfully waving her round sunflower paper fan high beside her face while hopping gently on her wooden geta sandals, radiant curved happy eyes and joyful smile." },
  { id: "yukata-phoebe-2", action: "Gently lifting a tiny glowing round festival paper lantern with one hand while holding her pink drawstring pouch with the other, tender rosy blushing smile." },
  { id: "yukata-phoebe-3", action: "Delightedly clasping both hands together near her cheek in starry-eyed amazement watching fireworks, big sparkling purple eyes and sweet radiant smile." },
  { id: "yukata-phoebe-4", action: "Gracefully snapping her traditional folding fan wide open in front of her chest with a charming Taisho-era curtsy, happy curved eyes and bright polite smile." },
  { id: "yukata-phoebe-5", action: "Energetically shaking her festival wooden clapper rattle high overhead while bouncing cheerfully in a matsuri celebration dance, bright starry violet eyes and big smile." },
];

async function runOne(item) {
  if (ONLY_SET && !ONLY_SET.has(item.id)) return "skip";
  const srcPath = path.join(SRC_DIR, `${item.id}.webp`);
  const dest = path.join(OUT_DIR, `${item.id}-action.webp`);
  if (!existsSync(srcPath)) {
    throw new Error(`缺少基础立绘: ${srcPath}`);
  }
  if (!FORCE && existsSync(dest)) return "skip";

  const t0 = Date.now();
  // 先把透明 WebP 铺到纯绿底 PNG 作为参考输入，避免透明通道丢失或黑边干扰编辑模型
  const refPng = await sharp(srcPath)
    .flatten({ background: { r: 0, g: 255, b: 0 } })
    .extend({ top: 64, bottom: 64, left: 64, right: 64, background: { r: 0, g: 255, b: 0, alpha: 1 } })
    .png()
    .toBuffer();

  const prompt = `${KEEP_EXACT} Dynamic action pose: ${item.action}`;
  let lastErr;
  const attempts = ["gpt-image-2.6", "gpt-image-2.6", "gpt-image-2.5"];
  for (let a = 0; a < attempts.length; a++) {
    const model = attempts[a];
    try {
      const form = new FormData();
      form.append("model", model);
      form.append("prompt", prompt);
      form.append("size", "1024x1024");
      form.append("image", new Blob([refPng], { type: "image/png" }), `${item.id}.png`);

      const res = await fetch(`${API_BASE}/images/edits`, {
        method: "POST",
        headers: { Authorization: `Bearer ${API_KEY}` },
        body: form,
        signal: AbortSignal.timeout(220000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} [${model}]: ${(await res.text().catch(() => "")).slice(0, 140)}`);
      const json = await res.json();
      const d = json.data?.[0];
      const buf = d?.b64_json ? Buffer.from(d.b64_json, "base64") : Buffer.from(await (await fetch(d.url)).arrayBuffer());
      await removeChromaBg(buf, dest);
      console.log(`🎬 ${item.id}-action.webp [${model}] (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
      return "ok";
    } catch (e) {
      lastErr = e;
      if (a < attempts.length - 1) await new Promise((r) => setTimeout(r, 4000));
    }
  }
  throw lastErr;
}

console.log(`🎬 [Stage 2] 为全部 40 套服装生成专属动态演出关键帧（并发 ${CONCURRENCY}）...`);
let idx = 0, ok = 0, skip = 0, fail = 0;
async function worker() {
  while (idx < ACTIONS.length) {
    const item = ACTIONS[idx++];
    try {
      const r = await runOne(item);
      if (r === "skip") skip += 1;
      else ok += 1;
    } catch (e) {
      fail += 1;
      console.error(`❌ ${item.id}-action: ${e.message}`);
    }
  }
}
await Promise.all(Array.from({ length: Math.min(CONCURRENCY, ACTIONS.length) }, worker));
console.log(`\n完成：新生成 ${ok} 张动态关键帧，跳过 ${skip} 张，失败 ${fail} 张`);
if (fail > 0) process.exit(1);
