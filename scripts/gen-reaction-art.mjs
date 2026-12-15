#!/usr/bin/env node
/**
 * 使用 gpt-image-2.6 (/images/edits) 基于汐与原版 Q 版菲比参考图生成
 * 10 套答题反馈专属美术素材（答对欢呼 / 连击狂欢 / 答错卖萌打气），
 * 绿幕高精度抠图输出到 public/art/reactions/src/*.png，供合成高帧率透明 GIF。
 *
 * 用法：$env:IMAGE_API_KEY="..."; node scripts/gen-reaction-art.mjs [--force]
 */
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const SHIO_REF = path.join(ROOT, "public/art/rig/layers/shio/ref-green.png");
const PHOEBE_REF = path.join(ROOT, "public/art/rig/layers/phoebe/ref-green.png");
const OUT_DIR = path.join(ROOT, "public/art/reactions/src");

const API_BASE = process.env.IMAGE_API_BASE || "http://localhost:52759/v1";
const API_KEY = process.env.IMAGE_API_KEY;
const FORCE = process.argv.includes("--force");
const CONCURRENCY = Math.max(1, Number(process.env.CONCURRENCY || 4));

if (!API_KEY) {
  console.error("❌ 缺少环境变量 IMAGE_API_KEY");
  process.exit(1);
}

mkdirSync(OUT_DIR, { recursive: true });

async function chromaKeyTrimToPng(buf, outPath) {
  const { data, info } = await sharp(buf)
    .resize(768, 768, { fit: "inside" })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const W = info.width;
  const H = info.height;
  const isGreen = (o) => {
    const r = data[o], g = data[o + 1], b = data[o + 2];
    return g > 135 && g - Math.max(r, b) > 34;
  };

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
        if (gEx > 18) data[o + 3] = Math.max(0, Math.round(255 * (1 - (gEx - 18) / 48)));
        if (data[o + 1] > Math.max(data[o], data[o + 2])) {
          data[o + 1] = Math.round((data[o] + data[o + 2]) / 2);
        }
      }
    }
  }

  // 自动裁边并居中留白到 512x512 透明画布
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (data[(y * W + x) * 4 + 3] > 20) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }

  let pipe = sharp(data, { raw: { width: W, height: H, channels: 4 } });
  if (x1 > x0 && y1 > y0) {
    const pad = 12;
    const left = Math.max(0, x0 - pad);
    const top = Math.max(0, y0 - pad);
    const width = Math.min(W - left, x1 - x0 + 1 + pad * 2);
    const height = Math.min(H - top, y1 - y0 + 1 + pad * 2);
    pipe = pipe.extract({ left, top, width, height });
  }
  await pipe
    .resize(480, 480, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(outPath);
}

const SHIO_STYLE =
  "Keep the EXACT same anime character design, blue wavy hair, white maid headband, whale-fin side ears, navy starlight maid dress, white apron with little blue whale, blue whale tail, glossy cel-shading, and crisp clean lineart as the reference image. Full upper-to-full-body centered sticker pose on a PURE SOLID #00FF00 neon lime-green background. No text, no watermarks, no floor shadow.";

const PHOEBE_STYLE =
  "Keep the EXACT same adorable thick-dark-brown-outline soft chibi character design of Phoebe from the reference image: white sunhat with navy wavy ribbon, blonde hair with blue X hairclip, big round purple chibi eyes, white sailor acolyte dress with sky-blue scarf, brown mittens, striped socks. Centered full-body cute chibi sticker pose on a PURE SOLID #00FF00 neon lime-green background. No text, no watermarks, no floor shadow.";

const JOBS = [
  // ---- 答对庆祝 (Correct) ----
  {
    id: "shio-cheer",
    ref: SHIO_REF,
    prompt: `${SHIO_STYLE} New joyful celebration pose for answering a quiz correctly: Shio raises both hands high happily in a cheerful hooray pose, huge radiant happy smile with cute curved laughing eyes and rosy cheeks, energetic bounce feeling.`,
  },
  {
    id: "phoebe-star",
    ref: PHOEBE_REF,
    prompt: `${PHOEBE_STYLE} New joyful celebration pose for answering correctly: chibi Phoebe happily holds up a shiny glowing golden star above her head with both mittens, adorable happy curved closed smiling eyes (^ ^), rosy cheeks, delighted cheerful mood.`,
  },
  {
    id: "shio-wink",
    ref: SHIO_REF,
    prompt: `${SHIO_STYLE} New playful praise pose for answering correctly: Shio winks one bright sapphire eye, smiles sweetly, and makes a cheerful V peace sign near her cheek while leaning slightly forward with playful charm.`,
  },
  {
    id: "phoebe-clap",
    ref: PHOEBE_REF,
    prompt: `${PHOEBE_STYLE} New happy applause pose for answering correctly: chibi Phoebe claps both little brown mittens together in front of her chest with sparkling starry purple eyes and a big cute happy open smile.`,
  },

  // ---- 高连击狂欢 (Combo) ----
  {
    id: "shio-combo",
    ref: SHIO_REF,
    prompt: `${SHIO_STYLE} New radiant victory pose for a winning study streak: Shio wears a tiny cute golden star clip on her maid headband, eyes shining with cute golden starlight sparkles, holding a glowing golden trophy star cheerfully with both hands and a bright joyful smile.`,
  },
  {
    id: "phoebe-combo",
    ref: PHOEBE_REF,
    prompt: `${PHOEBE_STYLE} New super-excited winning streak pose: chibi Phoebe jumps happily with both arms raised wide in celebration, wearing a cute tiny golden star tiara pinned on her sunhat, sparkling big joyful purple eyes and cheerful open smile.`,
  },

  // ---- 答错卖萌打气 (Wrong / Gentle Encouragement) ----
  {
    id: "shio-oops",
    ref: SHIO_REF,
    prompt: `${SHIO_STYLE} New cute flustered oops pose for a wrong quiz answer: Shio gently rests one hand on her cheek/head with a cute apologetic encouraging wry smile, slightly tilted head, and one tiny cartoon light-blue sweatdrop near her temple, friendly encouraging vibe.`,
  },
  {
    id: "phoebe-encourage",
    ref: PHOEBE_REF,
    prompt: `${PHOEBE_STYLE} New warm encouraging teacher pose after a wrong answer: chibi Phoebe holds a tiny cute blue study notebook in one hand and raises the other mitten gently in a cheering 'don't give up!' gesture, warm gentle encouraging smile.`,
  },
  {
    id: "shio-think",
    ref: SHIO_REF,
    prompt: `${SHIO_STYLE} New cute puzzled thinking pose: Shio tilts her head curiously with wide confused cute eyes, placing one finger thoughtfully against her chin as if figuring out a tricky Japanese grammar puzzle together.`,
  },
  {
    id: "phoebe-puff",
    ref: PHOEBE_REF,
    prompt: `${PHOEBE_STYLE} New cute flustered 'so close!' pose: chibi Phoebe puffs her rosy cheeks slightly with surprised wide round purple eyes and tiny wavy 'o' mouth, holding both little mittens up near her face cutely.`,
  },
];

async function runOne(job) {
  const dest = path.join(OUT_DIR, `${job.id}.png`);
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
        signal: AbortSignal.timeout(130000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} [${model}]: ${(await res.text().catch(() => "")).slice(0, 180)}`);
      const json = await res.json();
      const d = json.data?.[0];
      const buf = d?.b64_json ? Buffer.from(d.b64_json, "base64") : Buffer.from(await (await fetch(d.url)).arrayBuffer());
      await chromaKeyTrimToPng(buf, dest);
      console.log(`✅ ${job.id}.png [${model}] (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
      return;
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr;
}

console.log(`🎨 开始用 GPT 图像模型生成 ${JOBS.length} 张答题反馈专属角色素材（并发 ${CONCURRENCY}）...`);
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
