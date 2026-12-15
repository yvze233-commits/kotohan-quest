#!/usr/bin/env node
/**
 * 使用图像编辑模型（gpt-image-2.6 /images/edits）为汐与菲比生成像素对齐的 AI 精绘 2.5D 分层素材：
 *   - blank-face : 精准擦除眼/眉/嘴、无缝补全自然肤色与腮红（杜绝眨眼与眼球移动空洞）
 *   - eye-close  : 同机位自然闭眼差分（原画级柔和闭眼弧线，零恐怖谷）
 *   - mouth-open : 同机位自然张嘴差分（原画级可爱开口说话嘴型）
 *   - body-only  : 无头身体与服饰补全层（转头/头发摆动时肩膀与领口无缝完整）
 *   - back-hair  : 后发完整补全层（头部与后发独立物理摆动时不露中空裂缝）
 *
 * 用法：$env:IMAGE_API_KEY="..."; node scripts/gen-25d-layers.mjs [--force]
 */
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC_DIR = path.join(ROOT, "public/art/rig/source");
const LAYERS_DIR = path.join(ROOT, "public/art/rig/layers");
const API_BASE = process.env.IMAGE_API_BASE || "http://localhost:52759/v1";
const API_KEY = process.env.IMAGE_API_KEY;
const FORCE = process.argv.includes("--force");
const CONCURRENCY = Math.max(1, Number(process.env.CONCURRENCY || 3));

if (!API_KEY) {
  console.error("❌ 缺少环境变量 IMAGE_API_KEY");
  process.exit(1);
}

mkdirSync(LAYERS_DIR, { recursive: true });

/** 将透明 PNG 铺在纯 #00FF00 绿幕上作为严格 1024x1024 编辑底图 */
async function prepGreenRef(char, clipX) {
  const outDir = path.join(LAYERS_DIR, char);
  mkdirSync(outDir, { recursive: true });
  const refPath = path.join(outDir, "ref-green.png");
  const { data } = await sharp(path.join(SRC_DIR, `${char}-front.png`))
    .resize(1024, 1024, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  if (clipX) {
    for (let y = 0; y < 1024; y++) {
      for (let x = 0; x < 1024; x++) {
        if (x < clipX[0] || x > clipX[1]) data[(y * 1024 + x) * 4 + 3] = 0;
      }
    }
  }

  // 合成到纯绿 #00FF00 底图，同时存一份干净透明 base-clean.png
  await sharp(data, { raw: { width: 1024, height: 1024, channels: 4 } })
    .png()
    .toFile(path.join(outDir, "base-clean.png"));

  await sharp(data, { raw: { width: 1024, height: 1024, channels: 4 } })
    .flatten({ background: { r: 0, g: 255, b: 0 } })
    .png()
    .toFile(refPath);

  return refPath;
}

/** 高精度绿幕抠图（保留内部非绿色彩与柔滑抗锯齿边缘，不留绿晕） */
async function chromaKeyToPng(buf, outPath) {
  const { data, info } = await sharp(buf)
    .resize(1024, 1024, { fit: "fill" })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const W = info.width;
  const H = info.height;
  const isGreen = (o) => {
    const r = data[o], g = data[o + 1], b = data[o + 2];
    return g > 140 && g - Math.max(r, b) > 36;
  };

  // 从四边泛洪识别外部绿幕
  const bg = new Uint8Array(W * H);
  const q = new Int32Array(W * H);
  let head = 0, tail = 0;
  for (let x = 0; x < W; x++) {
    for (const y of [0, H - 1]) {
      const idx = y * W + x;
      if (!bg[idx] && isGreen(idx * 4)) { bg[idx] = 1; q[tail++] = idx; }
    }
  }
  for (let y = 0; y < H; y++) {
    for (const x of [0, W - 1]) {
      const idx = y * W + x;
      if (!bg[idx] && isGreen(idx * 4)) { bg[idx] = 1; q[tail++] = idx; }
    }
  }
  while (head < tail) {
    const p = q[head++];
    const x = p % W, y = (p / W) | 0;
    const ns = [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, y > 0 ? p - W : -1, y < H - 1 ? p + W : -1];
    for (const n of ns) {
      if (n >= 0 && !bg[n] && isGreen(n * 4)) { bg[n] = 1; q[tail++] = n; }
    }
  }
  // 顺便清除被头发/帽子围住的孤立纯绿孔洞
  for (let i = 0; i < W * H; i++) {
    const o = i * 4;
    if (bg[i] || (data[o + 1] > 185 && data[o + 1] - Math.max(data[o], data[o + 2]) > 70)) {
      data[o + 3] = 0;
    }
  }
  // 2px 边缘去绿溢色
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const o = i * 4;
      if (data[o + 3] === 0) continue;
      const nearClear =
        data[(i - 1) * 4 + 3] === 0 || data[(i + 1) * 4 + 3] === 0 ||
        data[(i - W) * 4 + 3] === 0 || data[(i + W) * 4 + 3] === 0;
      if (nearClear) {
        const gEx = data[o + 1] - Math.max(data[o], data[o + 2]);
        if (gEx > 18) {
          data[o + 3] = Math.max(0, Math.round(255 * (1 - (gEx - 18) / 48)));
        }
        if (data[o + 1] > Math.max(data[o], data[o + 2])) {
          data[o + 1] = Math.round((data[o] + data[o + 2]) / 2);
        }
      }
    }
  }

  await sharp(data, { raw: { width: W, height: H, channels: 4 } }).png().toFile(outPath);
}

const shioRef = await prepGreenRef("shio", null);
const phoebeRef = await prepGreenRef("phoebe", [204, 796]);

const STRICT_LOCK =
  "CRITICAL ALIGNMENT RULE: Keep the EXACT same 1024x1024 canvas framing, exact character scale, exact head/body position, exact art style, exact line thickness, and pure solid #00FF00 neon lime-green background. Do NOT shift, zoom, crop, rotate, or re-pose the character even by 1 pixel.";

const JOBS = [
  // ==================== 汐 (Shio) 5 层 AI 精绘差分 ====================
  {
    id: "shio/blank-face",
    ref: shioRef,
    prompt: `${STRICT_LOCK} Edit ONLY the face area: completely and smoothly remove both eyes, eyelashes, eyebrows, and mouth, filling the face with clean seamless anime peach-cream skin and keeping her soft rosy cheek blush intact. Keep her hair, bangs, headband, whale-fin ears, ahoge, dress, apron, arms, and whale tail 100% pixel-identical.`,
  },
  {
    id: "shio/eye-close",
    ref: shioRef,
    prompt: `${STRICT_LOCK} Edit ONLY the eyes: gently close both of her eyes into adorable happy curved sleeping/smiling closed anime eyelids with crisp eyelashes matching the exact original art style and lineart. Keep her mouth, eyebrows, bangs, hair, headband, dress, arms, and whale tail 100% pixel-identical.`,
  },
  {
    id: "shio/mouth-open",
    ref: shioRef,
    prompt: `${STRICT_LOCK} Edit ONLY the mouth: open her small closed smile into a cute cheerful anime open talking mouth ('Ah' shape with soft warm pink interior and tiny tongue highlight) matching her exact glossy cel-shaded anime style. Keep her eyes, eyebrows, hair, headband, dress, arms, and whale tail 100% pixel-identical.`,
  },
  {
    id: "shio/body-only",
    ref: shioRef,
    prompt: `${STRICT_LOCK} Live2D layer extraction — BODY ONLY: keep ONLY her neck, shoulders, navy starlight maid dress, white ruffled apron with blue whale embroidery, sleeves, and hands in the EXACT same position and size. Completely remove her entire head, face, front bangs, headband, whale-fin ears, ahoge, long flowing blue back hair, and blue whale tail, replacing all removed areas with pure solid #00FF00 neon lime-green background and cleanly completing the shoulder/collar edges where hair previously overlapped.`,
  },
  {
    id: "shio/back-hair",
    ref: shioRef,
    prompt: `${STRICT_LOCK} Live2D layer extraction — BACK HAIR ONLY: keep ONLY her long wavy royal-blue to sky-blue flowing back hair mass in the EXACT same position and silhouette, smoothly painting and filling in the continuous blue hair behind where the head and shoulders used to be. Completely remove her face, front bangs, headband, whale-fin ears, ahoge, neck, maid dress, arms, and whale tail, replacing all removed areas with pure solid #00FF00 neon lime-green background.`,
  },
  {
    id: "shio/head-only",
    ref: path.join(LAYERS_DIR, "shio/blank-face.png"),
    prompt: `${STRICT_LOCK} Live2D layer extraction — BLANK-FACE HEAD ONLY: keep ONLY her complete head unit in the EXACT same position and size: her blank peach-cream face with rosy cheek blush (NO eyes, NO eyebrows, NO mouth), her blue front bangs, short cheek side-locks, white ruffled maid headband, curved blue top ahoge, and both dark-blue whale-fin side ears with light-blue bows. Completely remove her neck, maid dress, arms, long flowing lower back hair below her jaw/ears, and whale tail, replacing all removed areas with pure solid #00FF00 neon lime-green background.`,
  },
  {
    id: "shio/tail-only",
    ref: shioRef,
    prompt: `${STRICT_LOCK} Live2D layer extraction — WHALE TAIL ONLY: keep ONLY her curving royal-blue whale tail at the bottom-right in the EXACT same position and size, smoothly extending its base slightly inward to the left so it attaches seamlessly behind her dress. Completely remove her entire head, hair, ears, dress, apron, arms, and hands, replacing everything else with pure solid #00FF00 neon lime-green background.`,
  },

  // ==================== 原版 Q 版菲比 (Phoebe) 6 层 AI 精绘差分 ====================
  {
    id: "phoebe/blank-face",
    ref: phoebeRef,
    prompt: `${STRICT_LOCK} Keep the exact adorable thick-dark-brown-outline soft chibi style of Phoebe. Edit ONLY the face area: completely and smoothly remove both large purple eyes, eyelashes, eyebrows, and tiny red mouth, filling the face with clean smooth pastel peach skin and keeping her soft rosy cheek blush intact. Keep her white sunhat, blue X-clip, blonde bangs, hair, sailor outfit, scarf, and shoes 100% pixel-identical.`,
  },
  {
    id: "phoebe/eye-close",
    ref: phoebeRef,
    prompt: `${STRICT_LOCK} Keep the exact adorable thick-dark-brown-outline soft chibi style of Phoebe. Edit ONLY both eyes: gently close both large eyes into super cute curved happy closed chibi eyelids (warm dark brown curved arcs matching her exact thick chibi line weight). Keep her tiny mouth, eyebrows, hat, blue X-clip, blonde hair, sailor outfit, and shoes 100% pixel-identical.`,
  },
  {
    id: "phoebe/mouth-open",
    ref: phoebeRef,
    prompt: `${STRICT_LOCK} Keep the exact adorable thick-dark-brown-outline soft chibi style of Phoebe. Edit ONLY the mouth: open her tiny smile into a super cute small happy open chibi talking mouth (tiny rounded 'o'/'a' shape with soft coral-pink inside and matching thick dark-brown outline). Keep her big purple eyes, eyebrows, hat, blonde hair, sailor outfit, and shoes 100% pixel-identical.`,
  },
  {
    id: "phoebe/body-only",
    ref: phoebeRef,
    prompt: `${STRICT_LOCK} Live2D layer extraction — BODY ONLY in exact thick-outline chibi style: keep ONLY her white sailor acolyte dress, sky-blue ribbon scarf, gold star pin, gold cord, brown mittens, striped socks, and dark shoes in the EXACT same position and size. Completely remove her entire head, face, sunhat, front bangs, blue X-clip, and long blonde back hair, replacing all removed areas with pure solid #00FF00 neon lime-green background and cleanly completing the white shoulder/collar edges.`,
  },
  {
    id: "phoebe/back-hair",
    ref: phoebeRef,
    prompt: `${STRICT_LOCK} Live2D layer extraction — BACK HAIR ONLY in exact thick-outline chibi style: keep ONLY her flowing pastel cream-blonde back hair sheet in the EXACT same position and outer silhouette, smoothly filling the continuous cream-blonde back hair across the center behind where her head and body were. Completely remove her sunhat, face, eyes, front bangs, blue X-clip, sailor dress, scarf, arms, and legs, replacing all removed areas with pure solid #00FF00 neon lime-green background.`,
  },
  {
    id: "phoebe/head-only",
    ref: path.join(LAYERS_DIR, "phoebe/blank-face.png"),
    prompt: `${STRICT_LOCK} Live2D layer extraction — BLANK-FACE HEAD ONLY in exact thick-dark-brown-outline chibi style: keep ONLY her complete head unit in the EXACT same position and size: her wide white sunhat with dark-navy wavy ribbon band, her pastel-blonde front bangs, left tiny side ponytail knot, right blue X-shaped hairclip, and her blank peach chibi face with rosy cheek blush and clean dark-brown chin outline (NO eyes, NO eyebrows, NO mouth). Completely remove her sailor outfit, blue scarf, arms, legs, and all lower flowing back hair below her chin/cheeks, replacing all removed areas with pure solid #00FF00 neon lime-green background.`,
  },
];

async function runOne(job) {
  const dest = path.join(LAYERS_DIR, `${job.id}.png`);
  if (!FORCE && existsSync(dest)) {
    console.log(`⏭️  已存在跳过: ${job.id}.png`);
    return;
  }
  const t0 = Date.now();
  const refBytes = readFileSync(job.ref);
  let lastErr;
  for (const model of ["gpt-image-2.6", "gpt-image-2.5"]) {
    try {
      const form = new FormData();
      form.append("model", model);
      form.append("prompt", job.prompt);
      form.append("size", "1024x1024");
      form.append("image", new Blob([refBytes], { type: "image/png" }), path.basename(job.ref));

      const res = await fetch(`${API_BASE}/images/edits`, {
        method: "POST",
        headers: { Authorization: `Bearer ${API_KEY}` },
        body: form,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} [${model}]: ${(await res.text().catch(() => "")).slice(0, 180)}`);
      const json = await res.json();
      const d = json.data?.[0];
      const buf = d?.b64_json ? Buffer.from(d.b64_json, "base64") : Buffer.from(await (await fetch(d.url)).arrayBuffer());
      await chromaKeyToPng(buf, dest);
      console.log(`✅ ${job.id}.png [${model}] (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
      return;
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr;
}

console.log(`🎨 开始用 AI 图像编辑生成 ${JOBS.length} 张像素对齐 2.5D 分层素材（并发 ${CONCURRENCY}）...`);
let idx = 0, ok = 0, fail = 0;
async function worker() {
  while (idx < JOBS.length) {
    const job = JOBS[idx++];
    try {
      await runOne(job);
      ok += 1;
    } catch (e) {
      fail += 1;
      console.error(`❌ ${job.id}: ${e.message}`);
    }
  }
}
await Promise.all(Array.from({ length: Math.min(CONCURRENCY, JOBS.length) }, worker));
console.log(`\n完成：成功 ${ok} 张，失败 ${fail} 张`);
if (fail > 0) process.exit(1);
