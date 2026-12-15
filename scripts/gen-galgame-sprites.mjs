#!/usr/bin/env node
/**
 * 基于三视图参考图（design/art-src/ref-shio.jpg & ref-phoebe.jpg）生成 Galgame 透明背景 Q 版表情差分立绘。
 * 用法：$env:IMAGE_API_KEY="..."; node scripts/gen-galgame-sprites.mjs [--only shio-smile,phoebe-smile] [--force]
 */
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT_DIR = path.join(ROOT, "public/art/galgame");
const API_BASE = process.env.IMAGE_API_BASE || "http://localhost:52759/v1";
const API_KEY = process.env.IMAGE_API_KEY;

if (!API_KEY) {
  console.error("❌ 缺少环境变量 IMAGE_API_KEY");
  process.exit(1);
}

const FORCE = process.argv.includes("--force");
const onlyArg = process.argv.find((a) => a.startsWith("--only="))?.slice(7);
const onlySet = onlyArg ? new Set(onlyArg.split(",")) : null;
const CONCURRENCY = Math.max(1, Number(process.env.CONCURRENCY || 3));

const SHIO_REF = path.join(ROOT, "design/art-src/ref-shio.jpg");
const PHOEBE_REF = path.join(ROOT, "design/art-src/ref-phoebe.jpg");

const BG_RULE =
  "Isolated single centered full-body front-facing chibi character sprite on a completely flat uniform pure bright neon lime-green (#00FF00) solid chroma-key background. ZERO floor shadow, ZERO ground, ZERO props floating outside body, ZERO text, ZERO letters, ZERO watermark, ZERO multiple views.";

const SHIO_IDENTITY =
  "Strictly keep the exact chibi character identity, face, hair, and adorable glossy cel-shaded anime proportions from this reference sheet: blue gradient wavy long hair with top curved ahoge, sparkling ocean-blue eyes, whale-fin hair ornaments on both sides of head with light-blue bows, and dark blue curved whale tail behind her.";

const PHOEBE_IDENTITY =
  "Strictly keep the exact adorable round chibi character identity, face, hair, and cozy thick-outline soft chibi proportions from this reference sheet: long pastel-blonde hair with small blue cross hairclip on right bangs, big expressive violet-purple eyes, soft rosy cheeks, cute tiny mouth.";

const SHIO_DEFAULT_OUTFIT =
  "Wearing her signature outfit from the reference sheet: white ruffled maid headband, navy star-embroidered lolita dress with white ruffled apron showing a small blue whale icon, white frilly socks and navy Mary Jane shoes.";

const PHOEBE_DEFAULT_OUTFIT =
  "Wearing her signature outfit from the reference sheet: wide-brimmed white sunhat with dark blue wavy ribbon band, white and navy sailor acolyte dress with sky-blue ribbon tie and gold trim cord, dark brown mittens, white socks with dark navy horizontal stripes and dark shoes.";

const SHIO_SCHOOL_OUTFIT =
  "OUTFIT CHANGE — Japanese coastal high school summer sailor uniform: crisp white short-sleeve sailor blouse with ocean-blue collar and white stripes, bright sky-blue ribbon bow at chest, pleated navy mini skirt, white crew socks, brown school loafers (no maid apron or maid headband, keep her blue whale-fin hair ornaments and whale tail!).";

const PHOEBE_SCHOOL_OUTFIT =
  "OUTFIT CHANGE — Japanese academy blazer uniform: neat cream-white collared shirt, tailored navy academic blazer with gold buttons, soft violet ribbon tie, plaid navy-lavender pleated skirt, small navy beret with blue ribbon (instead of big sunhat, keeping her blue cross hairclip visible!), white thigh-high socks and brown loafers.";

const SHIO_CAFE_OUTFIT =
  "OUTFIT CHANGE — cozy seaside cafe barista outfit: cute small navy beret with tiny gold whale pin, cream knit puff-sleeve blouse, ocean-blue striped waist cafe apron with front pocket and small white whale embroidery, pleated dark navy skirt, white socks and brown lace-up shoes (keep her blue wavy hair, ahoge, whale-fin hairpins and whale tail!).";

const PHOEBE_CAFE_OUTFIT =
  "OUTFIT CHANGE — elegant vintage patisserie & tea salon waitress outfit: soft pastel-cream lace dress with a ruffled lavender-navy cafe apron, cute sky-blue neck ribbon bow, tiny white lace mini-hat clip on her blonde hair (instead of big sunhat, keeping her blue cross hairclip!), white striped socks and dark Mary Jane shoes.";

const SHIO_YUKATA_OUTFIT =
  "OUTFIT CHANGE — festive Japanese summer yukata: gorgeous deep ocean-blue traditional cotton yukata patterned with white sea waves and tiny playful goldfish/whales, bright sunshine-yellow obi sash tied neatly, cute blue-and-white flower kanzashi hairpin beside her whale-fin ornament, traditional wooden geta sandals with blue straps (keep her curved blue whale tail peeking behind!).";

const PHOEBE_YUKATA_OUTFIT =
  "OUTFIT CHANGE — graceful Japanese summer yukata: lovely pastel lavender-white traditional cotton yukata patterned with blooming blue hydrangeas and delicate lace trim on sleeves, sky-blue silk obi sash with dark navy obijime cord, cute hydrangea flower hairpin beside her blue cross hairclip (no sunhat), traditional wooden geta sandals.";

const SPRITES = [
  // ===== 经典日常服 (default) =====
  { id: "shio-smile", ref: SHIO_REF, prompt: `${SHIO_IDENTITY} ${SHIO_DEFAULT_OUTFIT} Pose & expression: cheerful bright smile, waving right hand warmly in greeting, sparkling blue eyes. ${BG_RULE}` },
  { id: "shio-happy", ref: SHIO_REF, prompt: `${SHIO_IDENTITY} ${SHIO_DEFAULT_OUTFIT} Pose & expression: super joyful excited celebration, both little hands raised cheerfully, big open laughing smile, twinkling starry blue eyes. ${BG_RULE}` },
  { id: "shio-shy", ref: SHIO_REF, prompt: `${SHIO_IDENTITY} ${SHIO_DEFAULT_OUTFIT} Pose & expression: bashful blushing cheeks, slightly tilted head, fingers gently pressed together in front of apron, cute flustered smile. ${BG_RULE}` },
  { id: "shio-surprised", ref: SHIO_REF, prompt: `${SHIO_IDENTITY} ${SHIO_DEFAULT_OUTFIT} Pose & expression: cute surprised reaction, wide round blue eyes, tiny open 'o' mouth, both hands lifted near cheeks in playful shock. ${BG_RULE}` },
  { id: "shio-think", ref: SHIO_REF, prompt: `${SHIO_IDENTITY} ${SHIO_DEFAULT_OUTFIT} Pose & expression: curious playful thinking pose, head tilted slightly, one fingertip touching chin, mischievous gentle smile. ${BG_RULE}` },
  { id: "shio-pout", ref: SHIO_REF, prompt: `${SHIO_IDENTITY} ${SHIO_DEFAULT_OUTFIT} Pose & expression: adorable tsundere pout, puffed rosy cheeks, eyebrows furrowed playfully, arms crossed in cute mock annoyance. ${BG_RULE}` },
  { id: "shio-cry", ref: SHIO_REF, prompt: `${SHIO_IDENTITY} ${SHIO_DEFAULT_OUTFIT} Pose & expression: cute comic teary-eyed plea, big sparkling watery blue eyes with tiny comical tears, hands clasped together asking for help. ${BG_RULE}` },

  { id: "phoebe-smile", ref: PHOEBE_REF, prompt: `${PHOEBE_IDENTITY} ${PHOEBE_DEFAULT_OUTFIT} Pose & expression: gentle warm welcoming smile, hands folded politely in front, soft glowing violet eyes. ${BG_RULE}` },
  { id: "phoebe-happy", ref: PHOEBE_REF, prompt: `${PHOEBE_IDENTITY} ${PHOEBE_DEFAULT_OUTFIT} Pose & expression: delighted beaming smile with curved happy eyes, clapping hands happily in warm praise. ${BG_RULE}` },
  { id: "phoebe-shy", ref: PHOEBE_REF, prompt: `${PHOEBE_IDENTITY} ${PHOEBE_DEFAULT_OUTFIT} Pose & expression: adorable rosy blushing cheeks, one hand gently touching the brim of her white sunhat, shy bashful smile. ${BG_RULE}` },
  { id: "phoebe-surprised", ref: PHOEBE_REF, prompt: `${PHOEBE_IDENTITY} ${PHOEBE_DEFAULT_OUTFIT} Pose & expression: gentle cute surprise, wide sparkling purple eyes, hands lightly raised near mouth in mild astonishment. ${BG_RULE}` },
  { id: "phoebe-explain", ref: PHOEBE_REF, prompt: `${PHOEBE_IDENTITY} ${PHOEBE_DEFAULT_OUTFIT} Pose & expression: attentive kind teacher pose, gently raising one hand as if politely explaining a Japanese grammar point, bright encouraging smile. ${BG_RULE}` },
  { id: "phoebe-pout", ref: PHOEBE_REF, prompt: `${PHOEBE_IDENTITY} ${PHOEBE_DEFAULT_OUTFIT} Pose & expression: gentle adorable puffed-cheek pout, slightly tilted head, cute mild scolding expression with hands on hips. ${BG_RULE}` },
  { id: "phoebe-cheer", ref: PHOEBE_REF, prompt: `${PHOEBE_IDENTITY} ${PHOEBE_DEFAULT_OUTFIT} Pose & expression: warm cheering pose, raising both little hands softly to encourage the player, sparkling starry violet eyes and radiant smile. ${BG_RULE}` },

  // ===== 学园水手制服 (school) =====
  { id: "shio-school-smile", ref: SHIO_REF, prompt: `${SHIO_IDENTITY} ${SHIO_SCHOOL_OUTFIT} Pose & expression: energetic friendly school greeting, one hand waving cheerfully, bright smile. ${BG_RULE}` },
  { id: "shio-school-happy", ref: SHIO_REF, prompt: `${SHIO_IDENTITY} ${SHIO_SCHOOL_OUTFIT} Pose & expression: joyful excited peace sign pose, beaming open smile, sparkling starry blue eyes. ${BG_RULE}` },
  { id: "shio-school-surprised", ref: SHIO_REF, prompt: `${SHIO_IDENTITY} ${SHIO_SCHOOL_OUTFIT} Pose & expression: flustered running-late panic expression, wide round eyes, hands raised near cheeks, cute comical shock. ${BG_RULE}` },

  { id: "phoebe-school-smile", ref: PHOEBE_REF, prompt: `${PHOEBE_IDENTITY} ${PHOEBE_SCHOOL_OUTFIT} Pose & expression: serene kind honor-student smile, hands folded neatly in front, gentle violet eyes. ${BG_RULE}` },
  { id: "phoebe-school-shy", ref: PHOEBE_REF, prompt: `${PHOEBE_IDENTITY} ${PHOEBE_SCHOOL_OUTFIT} Pose & expression: soft shy blush on cheeks, gently hugging a small pastel notebook close to chest, warm bashful smile. ${BG_RULE}` },
  { id: "phoebe-school-explain", ref: PHOEBE_REF, prompt: `${PHOEBE_IDENTITY} ${PHOEBE_SCHOOL_OUTFIT} Pose & expression: graceful tutoring pose, holding a tiny closed notebook in one hand and gently gesturing with the other, encouraging smile. ${BG_RULE}` },

  // ===== 海风咖啡馆私服 (cafe) =====
  { id: "shio-cafe-smile", ref: SHIO_REF, prompt: `${SHIO_IDENTITY} ${SHIO_CAFE_OUTFIT} Pose & expression: cheerful welcoming cafe staff smile, playfully holding a tiny round serving tray at side, bright sparkling eyes. ${BG_RULE}` },
  { id: "shio-cafe-happy", ref: SHIO_REF, prompt: `${SHIO_IDENTITY} ${SHIO_CAFE_OUTFIT} Pose & expression: super happy proud pose, hands joyfully raised beside cheeks, big bright laugh, sparkling blue eyes. ${BG_RULE}` },
  { id: "shio-cafe-shy", ref: SHIO_REF, prompt: `${SHIO_IDENTITY} ${SHIO_CAFE_OUTFIT} Pose & expression: cute bashful blushing smile, hands tucked shyly on apron strings, slightly tilted head. ${BG_RULE}` },

  { id: "phoebe-cafe-smile", ref: PHOEBE_REF, prompt: `${PHOEBE_IDENTITY} ${PHOEBE_CAFE_OUTFIT} Pose & expression: refined warm hospitality smile, hands politely folded over her lace cafe apron, gentle glowing violet eyes. ${BG_RULE}` },
  { id: "phoebe-cafe-happy", ref: PHOEBE_REF, prompt: `${PHOEBE_IDENTITY} ${PHOEBE_CAFE_OUTFIT} Pose & expression: delighted happy curved-eye smile, gently holding a tiny porcelain teacup saucer with both hands. ${BG_RULE}` },
  { id: "phoebe-cafe-explain", ref: PHOEBE_REF, prompt: `${PHOEBE_IDENTITY} ${PHOEBE_CAFE_OUTFIT} Pose & expression: attentive polite cafe mentor pose, raising one hand gently as if recommending today's special blend, kind smile. ${BG_RULE}` },

  // ===== 夏祭海风浴衣 (yukata) =====
  { id: "shio-yukata-smile", ref: SHIO_REF, prompt: `${SHIO_IDENTITY} ${SHIO_YUKATA_OUTFIT} Pose & expression: joyful summer festival smile, holding a cute round paper uchiwa fan with a tiny wave pattern, sparkling eyes. ${BG_RULE}` },
  { id: "shio-yukata-happy", ref: SHIO_REF, prompt: `${SHIO_IDENTITY} ${SHIO_YUKATA_OUTFIT} Pose & expression: thrilled excited festival joy, raising one hand toward the night sky in delight, radiant laughing smile, starry eyes. ${BG_RULE}` },
  { id: "shio-yukata-shy", ref: SHIO_REF, prompt: `${SHIO_IDENTITY} ${SHIO_YUKATA_OUTFIT} Pose & expression: sweet romantic blushing cheeks, fingers gently touching her yukata sleeve, shy tender smile looking up warmly. ${BG_RULE}` },

  { id: "phoebe-yukata-smile", ref: PHOEBE_REF, prompt: `${PHOEBE_IDENTITY} ${PHOEBE_YUKATA_OUTFIT} Pose & expression: serene graceful summer night smile, gently holding a small decorative festival drawstring pouch, glowing violet eyes. ${BG_RULE}` },
  { id: "phoebe-yukata-happy", ref: PHOEBE_REF, prompt: `${PHOEBE_IDENTITY} ${PHOEBE_YUKATA_OUTFIT} Pose & expression: beaming joyful summer festival smile with curved happy eyes, clapping hands softly in wonder at fireworks. ${BG_RULE}` },
  { id: "phoebe-yukata-shy", ref: PHOEBE_REF, prompt: `${PHOEBE_IDENTITY} ${PHOEBE_YUKATA_OUTFIT} Pose & expression: tender blushing cheeks, gently folding hands near her silk obi sash, shy heartfelt smile. ${BG_RULE}` },
];

/** 边缘洪泛抠图 + 绿边消除，完整保留白帽子/白围裙/白袜子 */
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

  // 角色本身完全不含荧光亮绿色：全局清除发丝/呆毛/鲸尾环状镂空内的所有荧光绿岛屿！
  if (isGreenBg) {
    for (let p = 0; p < w * h; p++) {
      if (bgMask[p]) continue;
      const i = p * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      if (g > 130 && g - Math.max(r, b) > 48) {
        bgMask[p] = 1;
      }
    }
  }

  for (let p = 0; p < w * h; p++) {
    const i = p * 4;
    if (bgMask[p]) {
      data[i + 3] = 0;
    } else if (isGreenBg) {
      // 检查边缘 2px 做柔边和去绿溢色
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
        if (gExcess > 22) {
          data[i + 3] = Math.max(0, Math.round(255 * (1 - (gExcess - 22) / 45)));
        }
        if (data[i + 1] > Math.max(data[i], data[i + 2])) {
          data[i + 1] = Math.round((data[i] + data[i + 2]) / 2);
        }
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

  for (const model of ["gpt-image-2.6", "gpt-image-2.5"]) {
    try {
      const form = new FormData();
      form.append("model", model);
      form.append("prompt", item.prompt);
      form.append("size", "1024x1024");
      form.append("image", new Blob([refBytes], { type: "image/jpeg" }), path.basename(item.ref));

      let res = await fetch(`${API_BASE}/images/edits`, {
        method: "POST",
        headers: { Authorization: `Bearer ${API_KEY}` },
        body: form,
      });

      // 若服务不支持 /images/edits，则自动降级到 /images/generations
      if (res.status === 404 || res.status === 405) {
        res = await fetch(`${API_BASE}/images/generations`, {
          method: "POST",
          headers: { Authorization: `Bearer ${API_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({ model, prompt: item.prompt, size: "1024x1024", n: 1 }),
        });
      }

      if (!res.ok) throw new Error(`HTTP ${res.status} [${model}]: ${(await res.text().catch(() => "")).slice(0, 180)}`);
      const json = await res.json();
      const d = json.data?.[0];
      const buf = d?.b64_json ? Buffer.from(d.b64_json, "base64") : Buffer.from(await (await fetch(d.url)).arrayBuffer());
      await removeChromaBg(buf, dest);
      console.log(`✅ ${item.id}.webp [${model}] (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
      return;
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr;
}

mkdirSync(OUT_DIR, { recursive: true });
const todo = SPRITES.filter((s) => {
  if (onlySet && !onlySet.has(s.id)) return false;
  if (!FORCE && existsSync(path.join(OUT_DIR, `${s.id}.webp`))) return false;
  return true;
});

console.log(`🎀 开始生成 ${todo.length} 张 Q 版角色透明差分立绘（并发 ${CONCURRENCY}）...`);
let idx = 0, ok = 0, fail = 0;
async function worker() {
  while (idx < todo.length) {
    const it = todo[idx++];
    try {
      await generateOne(it);
      ok += 1;
    } catch (e) {
      fail += 1;
      console.error(`❌ ${it.id}: ${e.message}`);
    }
  }
}
await Promise.all(Array.from({ length: Math.min(CONCURRENCY, todo.length) }, worker));
console.log(`\n完成：成功 ${ok} 张，失败 ${fail} 张`);
if (fail > 0) process.exit(1);
