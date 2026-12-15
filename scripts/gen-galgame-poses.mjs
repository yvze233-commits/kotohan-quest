#!/usr/bin/env node
/**
 * 扩充汐与菲比的新动作关键帧立绘，供合成循环透明动作 GIF 使用（public/art/galgame/poses/*.webp）。
 * 用法：$env:IMAGE_API_KEY="..."; node scripts/gen-galgame-poses.mjs [--force]
 */
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT_DIR = path.join(ROOT, "public/art/galgame/poses");
const API_BASE = process.env.IMAGE_API_BASE || "http://localhost:52759/v1";
const API_KEY = process.env.IMAGE_API_KEY;

if (!API_KEY) {
  console.error("❌ 缺少环境变量 IMAGE_API_KEY");
  process.exit(1);
}

const FORCE = process.argv.includes("--force");
const CONCURRENCY = Math.max(1, Number(process.env.CONCURRENCY || 3));

const SHIO_REF = path.join(ROOT, "design/art-src/ref-shio.jpg");
const PHOEBE_REF = path.join(ROOT, "design/art-src/ref-phoebe.jpg");

const BG_RULE =
  "Isolated single centered full-body front-facing chibi character sprite on a completely flat uniform pure bright neon lime-green (#00FF00) solid chroma-key background. ZERO floor shadow, ZERO ground, ZERO text, ZERO letters, ZERO watermark, ZERO multiple views.";

const SHIO_ID =
  "Strictly keep the exact chibi character identity, face, hair, and adorable glossy cel-shaded anime proportions from this reference sheet: blue gradient wavy long hair with top curved ahoge, sparkling ocean-blue eyes, whale-fin hair ornaments with light-blue bows, and dark blue curved whale tail behind her.";

const PHOEBE_ID =
  "Strictly keep the exact adorable round chibi character identity, face, hair, and cozy thick-outline soft chibi proportions from this reference sheet: long pastel-blonde hair with small blue cross hairclip on right bangs, big expressive violet-purple eyes, soft rosy cheeks.";

const SHIO_DEF =
  "Wearing her signature outfit: white ruffled maid headband, navy star-embroidered lolita dress with white ruffled apron showing a small blue whale icon, white frilly socks and navy Mary Jane shoes.";
const PHOEBE_DEF =
  "Wearing her signature outfit: wide-brimmed white sunhat with dark blue wavy ribbon band, white and navy sailor acolyte dress with sky-blue ribbon tie and gold trim cord, dark brown mittens, white striped socks and dark shoes.";
const SHIO_SCH =
  "Wearing Japanese coastal high school summer sailor uniform: white short-sleeve sailor blouse with ocean-blue collar, sky-blue ribbon bow, pleated navy mini skirt, white crew socks, brown loafers (no maid headband, keep whale-fin hairpins and whale tail).";
const PHOEBE_SCH =
  "Wearing Japanese academy blazer uniform: cream shirt, navy blazer with gold buttons, violet ribbon tie, plaid skirt, small navy beret with blue ribbon (keep blue cross hairclip), white socks and brown loafers.";
const SHIO_CAF =
  "Wearing cozy seaside cafe barista outfit: small navy beret with gold whale pin, cream knit blouse, ocean-blue striped waist cafe apron with white whale embroidery, navy skirt, brown lace-up shoes (keep blue wavy hair, whale-fin hairpins and whale tail).";
const PHOEBE_CAF =
  "Wearing vintage patisserie waitress outfit: pastel-cream lace dress with ruffled lavender-navy cafe apron, sky-blue neck ribbon, tiny white lace mini-hat clip (keep blue cross hairclip), striped socks and Mary Jane shoes.";
const SHIO_YUK =
  "Wearing deep ocean-blue traditional cotton yukata patterned with white sea waves and tiny goldfish/whales, bright yellow obi sash, blue-white flower kanzashi beside whale-fin ornament, wooden geta sandals (keep whale tail).";
const PHOEBE_YUK =
  "Wearing pastel lavender-white traditional cotton yukata patterned with blue hydrangeas and lace trim, sky-blue silk obi sash, hydrangea flower hairpin beside blue cross hairclip, wooden geta sandals.";

const POSES = [
  // 经典日常新动作：欢呼跳起 / 捂嘴偷笑 / 认真挥手指点 / 鼓掌喝彩
  { id: "shio-default-jump", ref: SHIO_REF, prompt: `${SHIO_ID} ${SHIO_DEF} Dynamic action pose: joyfully hopping slightly in mid-air with one knee bent playfully, both hands raised high in an energetic cheer, bright laughing smile, hair and whale tail bouncing lively. ${BG_RULE}` },
  { id: "shio-default-wave", ref: SHIO_REF, prompt: `${SHIO_ID} ${SHIO_DEF} Dynamic action pose: leaning cheerfully forward waving both little hands enthusiastically in greeting, winking one sparkling blue eye, super energetic welcoming smile. ${BG_RULE}` },
  { id: "shio-default-giggle", ref: SHIO_REF, prompt: `${SHIO_ID} ${SHIO_DEF} Dynamic action pose: playfully covering mouth with one hand while giggling mischievously, happy curved laughing eyes, cute rosy blush, body tilted slightly. ${BG_RULE}` },

  { id: "phoebe-default-clap", ref: PHOEBE_REF, prompt: `${PHOEBE_ID} ${PHOEBE_DEF} Dynamic action pose: happily clapping both mittened hands together at chest level with radiant curved happy eyes, leaning gently forward in delighted applause. ${BG_RULE}` },
  { id: "phoebe-default-bow", ref: PHOEBE_REF, prompt: `${PHOEBE_ID} ${PHOEBE_DEF} Dynamic action pose: polite graceful slight welcoming bow with one hand holding brim of white sunhat and other hand gently at skirt, warm gentle smile. ${BG_RULE}` },
  { id: "phoebe-default-note", ref: PHOEBE_REF, prompt: `${PHOEBE_ID} ${PHOEBE_DEF} Dynamic action pose: holding a small open notebook in one hand and lifting a little pen in the other like an attentive cute tutor explaining a key phrase, bright friendly smile. ${BG_RULE}` },

  // 校园制服新动作：奔跑挥手 / 认真指点笔记
  { id: "shio-school-run", ref: SHIO_REF, prompt: `${SHIO_ID} ${SHIO_SCH} Dynamic action pose: energetic mid-stride running pose leaning forward with arms pumping playfully as if dashing to class, bright determined smile, hair flowing dynamically. ${BG_RULE}` },
  { id: "phoebe-school-point", ref: PHOEBE_REF, prompt: `${PHOEBE_ID} ${PHOEBE_SCH} Dynamic action pose: cheerful teacher gesture pointing gently upward with one hand while holding a small textbook in the other, sparkling encouraging violet eyes. ${BG_RULE}` },

  // 咖啡私服新动作：端咖啡盘热情招呼 / 优雅鞠躬奉茶
  { id: "shio-cafe-serve", ref: SHIO_REF, prompt: `${SHIO_ID} ${SHIO_CAF} Dynamic action pose: cheerfully lifting a small round wooden tray with a cute iced coffee cup with one hand and winking playfully with the other hand on hip, beaming barista smile. ${BG_RULE}` },
  { id: "phoebe-cafe-pour", ref: PHOEBE_REF, prompt: `${PHOEBE_ID} ${PHOEBE_CAF} Dynamic action pose: gracefully presenting a tiny porcelain teacup and strawberry cake plate forward with both hands in warm hospitality, gentle blooming smile. ${BG_RULE}` },

  // 夏祭浴衣新动作：摇团扇欢呼 / 优雅提灯笼微笑
  { id: "shio-yukata-fan", ref: SHIO_REF, prompt: `${SHIO_ID} ${SHIO_YUK} Dynamic action pose: playfully waving her round wave-patterned paper uchiwa fan high above shoulder with a joyful sparkling wink, cute lively step forward. ${BG_RULE}` },
  { id: "phoebe-yukata-lantern", ref: PHOEBE_REF, prompt: `${PHOEBE_ID} ${PHOEBE_YUK} Dynamic action pose: gently holding a tiny glowing round festival paper lantern with one hand while tilting her head warmly with a tender rosy smile, sleeves fluttering softly. ${BG_RULE}` },
];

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
      if (data[i + 1] > 130 && data[i + 1] - Math.max(data[i], data[i + 2]) > 48) bgMask[p] = 1;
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
          if (nx >= 0 && nx < w && ny >= 0 && ny < h && bgMask[ny * w + nx]) { nearBg = true; break; }
        }
      }
      if (nearBg) {
        const gExcess = data[i + 1] - Math.max(data[i], data[i + 2]);
        if (gExcess > 22) data[i + 3] = Math.max(0, Math.round(255 * (1 - (gExcess - 22) / 45)));
        if (data[i + 1] > Math.max(data[i], data[i + 2])) data[i + 1] = Math.round((data[i] + data[i + 2]) / 2);
      }
    }
  }

  await sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .trim({ threshold: 12 })
    .resize(520, 560, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 90, alphaQuality: 95 })
    .toFile(outPath);
}

async function generateOne(item) {
  const dest = path.join(OUT_DIR, `${item.id}.webp`);
  const t0 = Date.now();
  const refBytes = readFileSync(item.ref);
  let lastErr;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const form = new FormData();
      form.append("model", "gpt-image-2.6");
      form.append("prompt", item.prompt);
      form.append("size", "1024x1024");
      form.append("image", new Blob([refBytes], { type: "image/jpeg" }), path.basename(item.ref));

      const res = await fetch(`${API_BASE}/images/edits`, {
        method: "POST",
        headers: { Authorization: `Bearer ${API_KEY}` },
        body: form,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text().catch(() => "")).slice(0, 180)}`);
      const json = await res.json();
      const d = json.data?.[0];
      const buf = d?.b64_json ? Buffer.from(d.b64_json, "base64") : Buffer.from(await (await fetch(d.url)).arrayBuffer());
      await removeChromaBg(buf, dest);
      console.log(`✅ ${item.id}.webp (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
      return;
    } catch (e) {
      lastErr = e;
      await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
    }
  }
  throw lastErr;
}

mkdirSync(OUT_DIR, { recursive: true });
const todo = POSES.filter((p) => FORCE || !existsSync(path.join(OUT_DIR, `${p.id}.webp`)));
console.log(`🎬 开始生成 ${todo.length} 张全新动作关键帧立绘（并发 ${CONCURRENCY}）...`);
let idx = 0, ok = 0, fail = 0;
async function worker() {
  while (idx < todo.length) {
    const it = todo[idx++];
    try { await generateOne(it); ok += 1; }
    catch (e) { fail += 1; console.error(`❌ ${it.id}: ${e.message}`); }
  }
}
await Promise.all(Array.from({ length: Math.min(CONCURRENCY, todo.length) }, worker));
console.log(`\n完成：成功 ${ok} 张，失败 ${fail} 张`);
if (fail > 0) process.exit(1);
