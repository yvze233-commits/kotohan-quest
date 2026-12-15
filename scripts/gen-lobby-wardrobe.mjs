#!/usr/bin/env node
/**
 * 严格基于官方原版二头身三视图（design/art-src/ref-shio.jpg & ref-phoebe.jpg）重绘首页
 * 4 场景 × 2 角色 × 各 5 套新服装（共 40 套），头身比/画风/线稿与原版 1/6 完全统一，
 * 每套服装自带独立活泼姿态与小道具（绝不使用僵硬 A-Pose）。
 *
 * 输出：public/art/lobby/outfits/{scene}-{char}-{1..5}.webp
 * 用法：$env:IMAGE_API_KEY="..."; node scripts/gen-lobby-wardrobe.mjs [--force] [--only=id1,id2]
 */
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const SHIO_REF = path.join(ROOT, "design/art-src/ref-shio.jpg");
const PHOEBE_REF = path.join(ROOT, "design/art-src/ref-phoebe.jpg");
const OUT_DIR = path.join(ROOT, "public/art/lobby/outfits");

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

/** 与 gen-galgame-sprites.mjs 100% 一致的边缘洪泛去绿幕 + trim + 520x560 统一比例输出 */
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

const BG_RULE =
  "Isolated single centered full-body front-facing chibi character sprite on a completely flat uniform pure bright neon lime-green (#00FF00) solid chroma-key background. ZERO floor shadow, ZERO ground, ZERO floating text, ZERO letters, ZERO watermark, ZERO multiple views.";

const SHIO_ID =
  "Strictly keep the EXACT 2-head-tall super-cute chunky chibi character identity, big round head, short plump chibi limbs, face, sparkling ocean-blue eyes, rosy cheeks, glossy cel-shaded anime lineart, blue gradient wavy long hair with top curved ahoge, whale-fin hair ornaments on both sides of head with light-blue bows, and dark blue curved whale tail behind her from this reference sheet. NEVER draw tall slender proportions or stiff A-pose.";

const PHOEBE_ID =
  "Strictly keep the EXACT adorable 2-head-tall round chibi character identity, cozy thick dark-brown outline, big glossy violet-purple eyes, soft rosy cheeks, tiny cute smile, and long pastel-blonde hair with small left tie and blue cross hairclip on right bangs from this reference sheet. NEVER drift into thin-line anime style or stiff A-pose.";

const JOBS = [
  // ==================== 1. 车站日常 (default) ====================
  {
    id: "default-shio-1",
    ref: SHIO_REF,
    prompt: `${SHIO_ID} OUTFIT CHANGE — breezy white-and-sky-blue seaside sailor sundress with navy bow tie and whale embroidery, cute mini summer straw hat tilted on her head with shells, white socks and navy Mary Jane shoes. Pose & expression: cheerful bright open-mouth smile, one hand playfully touching the brim of her straw hat and the other hand waving warmly. ${BG_RULE}`,
  },
  {
    id: "default-shio-2",
    ref: SHIO_REF,
    prompt: `${SHIO_ID} OUTFIT CHANGE — cozy cream-white cable-knit cardigan over a pastel sky-blue pleated skirt, adorable little blue whale crossbody pouch, white knit beret, white knee socks and brown loafers. Pose & expression: warm sweet smile, both little hands cozily hugging her whale pouch strap near her tummy, head tilted cutely. ${BG_RULE}`,
  },
  {
    id: "default-shio-3",
    ref: SHIO_REF,
    prompt: `${SHIO_ID} OUTFIT CHANGE — cute light-blue denim overall pinafore dress over a white puff-sleeve blouse, navy-white striped marine neck scarf, cute white sailor cap, white sneakers. Pose & expression: energetic beaming grin, hands cheerfully tucked on her denim overall straps with one foot playfully tapped forward. ${BG_RULE}`,
  },
  {
    id: "default-shio-4",
    ref: SHIO_REF,
    prompt: `${SHIO_ID} OUTFIT CHANGE — adorable miniature navy-and-gold seaside railway station-master jacket and pleated skirt with golden trim buttons, cute tiny conductor cap with a golden whale badge, white socks and navy laced boots. Pose & expression: proud cheerful smile, right hand giving a cute little railway salute near her cap brim and left hand on hip. ${BG_RULE}`,
  },
  {
    id: "default-shio-5",
    ref: SHIO_REF,
    prompt: `${SHIO_ID} OUTFIT CHANGE — pastel sky-blue spring capelet trench coat with cream ribbon bows, pleated skirt, cute sky-blue rain beret, glossy sky-blue rain boots. Pose & expression: sunny cheerful smile, holding a cute closed pastel clear umbrella neatly over her shoulder with one hand and waving with the other. ${BG_RULE}`,
  },

  {
    id: "default-phoebe-1",
    ref: PHOEBE_REF,
    prompt: `${PHOEBE_ID} OUTFIT CHANGE — cheerful butter-yellow daisy sundress with white lace hem and yellow bow, woven ribbon straw sunhat adorned with tiny yellow daisies, brown mittens, white lace socks and brown shoes. Pose & expression: warm sweet smile, gently holding a tiny woven flower basket in front with both hands. ${BG_RULE}`,
  },
  {
    id: "default-phoebe-2",
    ref: PHOEBE_REF,
    prompt: `${PHOEBE_ID} OUTFIT CHANGE — crisp navy-and-white marine stripe sailor blouse with golden anchor brooch, navy pleated skirt, cute white sailor beret with gold anchor, white striped socks and dark shoes. Pose & expression: cheerful polite greeting smile, raising her right hand in a gentle little wave while left hand rests near her skirt. ${BG_RULE}`,
  },
  {
    id: "default-phoebe-3",
    ref: PHOEBE_REF,
    prompt: `${PHOEBE_ID} OUTFIT CHANGE — cozy cream cable-knit sweater over a soft lavender pleated skirt, pastel lavender artist beret, warm brown chibi boots. Pose & expression: cozy gentle smile with rosy cheeks, hugging both hands softly near her chin in a warm snug pose, slight cute head tilt. ${BG_RULE}`,
  },
  {
    id: "default-phoebe-4",
    ref: PHOEBE_REF,
    prompt: `${PHOEBE_ID} OUTFIT CHANGE — adorable chibi navy-and-white seaside train conductor capelet uniform with golden buttons and anchor trim, tiny navy conductor cap with golden train badge, striped socks and dark shoes. Pose & expression: proud adorable smile, holding a tiny golden railway ticket punch in one hand and gently gesturing forward with the other. ${BG_RULE}`,
  },
  {
    id: "default-phoebe-5",
    ref: PHOEBE_REF,
    prompt: `${PHOEBE_ID} OUTFIT CHANGE — soft sakura-pink spring trench coat with ribbon bow belt, cute white beret hat, warm dark-brown chibi boots. Pose & expression: gentle sweet smile, hands tucked neatly near her coat pockets with one little leg lightly stepped out in a breezy spring stance. ${BG_RULE}`,
  },

  // ==================== 2. 樱花学园 (school) ====================
  {
    id: "school-shio-1",
    ref: SHIO_REF,
    prompt: `${SHIO_ID} OUTFIT CHANGE — Japanese academy uniform featuring a soft sakura-pink cable-knit V-neck sweater vest over crisp white collared shirt, navy bow ribbon, navy-plaid pleated skirt, cute navy academy beret, white socks and brown loafers. Pose & expression: lively bright smile, holding a cute pink leather schoolbag handle with one hand and flashing a cheerful peace sign with the other. ${BG_RULE}`,
  },
  {
    id: "school-shio-2",
    ref: SHIO_REF,
    prompt: `${SHIO_ID} OUTFIT CHANGE — prestigious Japanese anime academy navy blazer with golden emblem buttons, crimson neck ribbon bow, blue-plaid pleated skirt, navy knee socks and loafers. Pose & expression: confident radiant smile, hands placed cheerfully on her hips while winking one sparkling blue eye playfully. ${BG_RULE}`,
  },
  {
    id: "school-shio-3",
    ref: SHIO_REF,
    prompt: `${SHIO_ID} OUTFIT CHANGE — sporty sky-blue and white Japanese school club zip-up track jacket worn casually over a navy pleated school skirt, cute white-and-blue sports visor cap, white socks and sky-blue sneakers. Pose & expression: super energetic grinning cheer, pumping one fist cheerfully in the air in an athletic club vibe. ${BG_RULE}`,
  },
  {
    id: "school-shio-4",
    ref: SHIO_REF,
    prompt: `${SHIO_ID} OUTFIT CHANGE — music-club formal academy outfit with crisp white ruffled blouse, royal-blue pinafore jumper dress patterned with tiny gold music notes, golden treble-clef brooch, royal-blue bow ribbon. Pose & expression: dreamy happy singing smile, gently clasping a small music score booklet to her chest with both hands. ${BG_RULE}`,
  },
  {
    id: "school-shio-5",
    ref: SHIO_REF,
    prompt: `${SHIO_ID} OUTFIT CHANGE — school cultural festival sakura-pink and white frilly maid-cafe dress with white ruffled heart apron and cherry-blossom lace headdress, pink Mary Janes. Pose & expression: super joyful beaming smile, both little hands making a cute heart shape at chest level. ${BG_RULE}`,
  },

  {
    id: "school-phoebe-1",
    ref: PHOEBE_REF,
    prompt: `${PHOEBE_ID} OUTFIT CHANGE — cozy cream cable-knit academy sweater vest over white blouse, sky-blue ribbon tie, navy plaid skirt, white socks and brown loafers (no hat, showing her blonde hair and blue cross clip cleanly). Pose & expression: warm friendly smile, gently hugging a small sky-blue textbook close to her chest. ${BG_RULE}`,
  },
  {
    id: "school-phoebe-2",
    ref: PHOEBE_REF,
    prompt: `${PHOEBE_ID} OUTFIT CHANGE — classic Japanese navy winter sailor uniform with white collar stripes and soft sakura-pink ribbon scarf, cute navy knit beanie with sakura pin, navy pleated skirt, white socks and loafers. Pose & expression: cute bashful smile with rosy cheeks, gently touching her pink ribbon scarf with both hands. ${BG_RULE}`,
  },
  {
    id: "school-phoebe-3",
    ref: PHOEBE_REF,
    prompt: `${PHOEBE_ID} OUTFIT CHANGE — library-committee camel-beige academy blazer with brown ribbon tie, plaid skirt, tiny cute round glasses perched neatly on her nose, brown beret. Pose & expression: attentive gentle smile, holding a small open hardcover book in one hand while adjusting her round glasses cutely with the other. ${BG_RULE}`,
  },
  {
    id: "school-phoebe-4",
    ref: PHOEBE_REF,
    prompt: `${PHOEBE_ID} OUTFIT CHANGE — art-club pastel sky-blue paint-smock apron with cute pastel paint dabs over white school blouse, cream artist beret with tiny palette pin, white socks and shoes. Pose & expression: creative happy smile, holding a tiny wooden paintbrush in one hand and a little painter palette in the other. ${BG_RULE}`,
  },
  {
    id: "school-phoebe-5",
    ref: PHOEBE_REF,
    prompt: `${PHOEBE_ID} OUTFIT CHANGE — school festival pastel sky-blue and gold starlight ceremonial capelet over white ruffled dress with golden star ribbon bow and cute starlight beret. Pose & expression: radiant delighted smile, lifting both hands gently outward as if welcoming guests to the school festival stage. ${BG_RULE}`,
  },

  // ==================== 3. 海风咖啡 (cafe) ====================
  {
    id: "cafe-shio-1",
    ref: SHIO_REF,
    prompt: `${SHIO_ID} OUTFIT CHANGE — warm caramel-brown barista vest over white puff-sleeve shirt, matching coffee-brown beret, cream bow tie, dark-brown pleated apron skirt, white socks and brown loafers. Pose & expression: proud cheerful barista smile, holding a steaming cute latte-art mug in both hands near her chest. ${BG_RULE}`,
  },
  {
    id: "cafe-shio-2",
    ref: SHIO_REF,
    prompt: `${SHIO_ID} OUTFIT CHANGE — pastel strawberry-pink patissier dress with frilly white whipped-cream chef apron, cute tilted mini white pastry-chef toque hat with strawberry ribbon, pink shoes. Pose & expression: delighted sweet smile, happily holding a tiny whisk in one hand and touching her rosy cheek with the other. ${BG_RULE}`,
  },
  {
    id: "cafe-shio-3",
    ref: SHIO_REF,
    prompt: `${SHIO_ID} OUTFIT CHANGE — refreshing seaside cream-soda parlor outfit in pastel aqua-blue and white with bright lemon-yellow ribbon bow, ruffled waist apron, cute mini sailor-soda cap, yellow-blue shoes. Pose & expression: sparkling summer grin, holding up a fizzy sky-blue cream-soda glass with a cherry on top in one hand and waving with the other. ${BG_RULE}`,
  },
  {
    id: "cafe-shio-4",
    ref: SHIO_REF,
    prompt: `${SHIO_ID} OUTFIT CHANGE — classic Victorian tearoom outfit in rich burgundy-wine and cream lace with long white frilly apron and delicate lace maid headpiece, burgundy Mary Janes. Pose & expression: graceful cute curtsy smile, lightly pinching the edges of her frilly apron skirt on both sides. ${BG_RULE}`,
  },
  {
    id: "cafe-shio-5",
    ref: SHIO_REF,
    prompt: `${SHIO_ID} OUTFIT CHANGE — cozy honey-cream knit cardigan with golden-caramel cafe apron featuring an embroidered coffee cup, cream beret with caramel bow, warm brown ankle boots. Pose & expression: warm cozy morning smile, holding a little wooden cafe menu board cheerfully at her side. ${BG_RULE}`,
  },

  {
    id: "cafe-phoebe-1",
    ref: PHOEBE_REF,
    prompt: `${PHOEBE_ID} OUTFIT CHANGE — adorable chibi white pastry-chef double-breasted coat, puffy cute mini white chef hat with strawberry pin, pastel strawberry-pink ribbon waist apron, white socks and brown shoes. Pose & expression: proud sweet smile, gently presenting a tiny strawberry cupcake on a little plate with both hands. ${BG_RULE}`,
  },
  {
    id: "cafe-phoebe-2",
    ref: PHOEBE_REF,
    prompt: `${PHOEBE_ID} OUTFIT CHANGE — warm mocha-brown barista apron over a cream striped shirt with cute bow tie and matching brown barista cap with coffee-cup badge. Pose & expression: attentive cozy smile, holding a tiny silver coffee kettle in one hand and a warm porcelain mug in the other. ${BG_RULE}`,
  },
  {
    id: "cafe-phoebe-3",
    ref: PHOEBE_REF,
    prompt: `${PHOEBE_ID} OUTFIT CHANGE — pastel sky-blue seaside ice-cream parlor dress with crisp white frilly apron and cute blue-white ruffled sunhat. Pose & expression: delighted rosy-cheek smile, happily holding a cute pastel double-scoop ice cream cone with both hands. ${BG_RULE}`,
  },
  {
    id: "cafe-phoebe-4",
    ref: PHOEBE_REF,
    prompt: `${PHOEBE_ID} OUTFIT CHANGE — traditional Japanese matcha-tea cafe outfit with soft cream kimono top, warm olive-tea apron wrap and cute ribbon hairclip (note: warm earthy olive-beige tea color, NOT neon green!). Pose & expression: serene polite hospitality smile, gently cradling a traditional ceramic tea bowl with both hands. ${BG_RULE}`,
  },
  {
    id: "cafe-phoebe-5",
    ref: PHOEBE_REF,
    prompt: `${PHOEBE_ID} OUTFIT CHANGE — elegant pastel lavender-and-cream afternoon tea ruffle dress with delicate white ribbon lace bonnet and lavender bows. Pose & expression: graceful gentle tea-party smile, delicately holding a tiny porcelain teacup by its handle with one hand and resting the other at her waist. ${BG_RULE}`,
  },

  // ==================== 4. 夏夜烟花 (yukata) ====================
  {
    id: "yukata-shio-1",
    ref: SHIO_REF,
    prompt: `${SHIO_ID} OUTFIT CHANGE — vibrant sakura-pink and white summer festival yukata printed with cute red goldfish motifs, sky-blue obi sash bow, sakura flower kanzashi ornament beside her whale-fin ear, wooden geta sandals. Pose & expression: beaming festival joy, holding a cute clear bag with a tiny goldfish gently in one hand and waving with the other. ${BG_RULE}`,
  },
  {
    id: "yukata-shio-2",
    ref: SHIO_REF,
    prompt: `${SHIO_ID} OUTFIT CHANGE — dreamy lavender-purple summer yukata decorated with hydrangea blossoms and golden firework sparkles, shimmering gold obi ribbon, lavender floral hair ornament, wooden geta. Pose & expression: enchanted bright smile, holding a pretty round paper uchiwa fan near her cheek while leaning forward cheerfully. ${BG_RULE}`,
  },
  {
    id: "yukata-shio-3",
    ref: SHIO_REF,
    prompt: `${SHIO_ID} OUTFIT CHANGE — crisp snow-white summer yukata patterned with royal-blue morning glory flowers, bright coral-red obi bow, blue-white flower hairpin, wooden geta sandals. Pose & expression: playful sunny festival smile, holding a glossy red candied apple stick cheerfully in one hand with a starry sparkle in her blue eyes. ${BG_RULE}`,
  },
  {
    id: "yukata-shio-4",
    ref: SHIO_REF,
    prompt: `${SHIO_ID} OUTFIT CHANGE — Taisho-romantic turquoise floral kimono top paired with deep navy pleated hakama skirt, giant crimson ribbon bow in hair and retro brown lace-up boots. Pose & expression: spirited graceful smile, holding a colorful traditional wagasa paper parasol resting neatly over one shoulder. ${BG_RULE}`,
  },
  {
    id: "yukata-shio-5",
    ref: SHIO_REF,
    prompt: `${SHIO_ID} OUTFIT CHANGE — celestial starry-night shrine festival outfit — crisp white kimono top with deep indigo-and-gold constellation starry hakama skirt and golden starlight ribbons in hair. Pose & expression: magical radiant smile, both little hands clasped near her chest making a wish under the stars with sparkling starry eyes. ${BG_RULE}`,
  },

  {
    id: "yukata-phoebe-1",
    ref: PHOEBE_REF,
    prompt: `${PHOEBE_ID} OUTFIT CHANGE — cheerful pastel-yellow sunflower summer yukata with sky-blue obi sash bow, woven summer hat with sunflower ribbon, wooden geta sandals. Pose & expression: warm sunny festival smile, gently holding a cute round sunflower paper fan upright in one hand and touching her obi sash with the other. ${BG_RULE}`,
  },
  {
    id: "yukata-phoebe-2",
    ref: PHOEBE_REF,
    prompt: `${PHOEBE_ID} OUTFIT CHANGE — adorable soft sakura-pink summer yukata with tiny red goldfish print, cream ribbon obi bow, cute pink ribbon sunhat with sakura pin, wooden geta. Pose & expression: gentle sweet blushing smile, cradling a tiny pink-white festival drawstring kinchaku pouch in front with both hands. ${BG_RULE}`,
  },
  {
    id: "yukata-phoebe-3",
    ref: PHOEBE_REF,
    prompt: `${PHOEBE_ID} OUTFIT CHANGE — dreamy wisteria-lavender starry-night yukata with deep navy obi sash and golden bell cord, giant lavender wisteria hair bow (no hat, showing her blue cross clip), wooden geta. Pose & expression: serene starry-eyed smile, softly lifting one wide kimono sleeve in a delicate graceful festival pose. ${BG_RULE}`,
  },
  {
    id: "yukata-phoebe-4",
    ref: PHOEBE_REF,
    prompt: `${PHOEBE_ID} OUTFIT CHANGE — cute Taisho-romantic cream floral kimono top with bright crimson pleated hakama skirt, cute white-and-red floral straw hat and brown lace-up boots. Pose & expression: polite cheerful Taisho-lady smile, holding a tiny closed traditional folding fan neatly with both hands at waist level. ${BG_RULE}`,
  },
  {
    id: "yukata-phoebe-5",
    ref: PHOEBE_REF,
    prompt: `${PHOEBE_ID} OUTFIT CHANGE — festive sky-blue Japanese summer matsuri happi jacket with white wave trim over white festival yukata, white sunhat with a cute tiny white-and-red fox mask pinned on the side, wooden geta. Pose & expression: cheerful festival spirit smile, holding a little festival wooden clapper rattle raised playfully in one hand. ${BG_RULE}`,
  },
];

async function runOne(job) {
  if (ONLY_SET && !ONLY_SET.has(job.id)) {
    return "skip";
  }
  const dest = path.join(OUT_DIR, `${job.id}.webp`);
  if (!FORCE && existsSync(dest)) {
    return "skip";
  }
  const t0 = Date.now();
  const refBytes = readFileSync(job.ref);
  let lastErr;
  const attempts = ["gpt-image-2.6", "gpt-image-2.6", "gpt-image-2.5"];
  for (let a = 0; a < attempts.length; a++) {
    const model = attempts[a];
    try {
      const form = new FormData();
      form.append("model", model);
      form.append("prompt", job.prompt);
      form.append("size", "1024x1024");
      form.append("image", new Blob([refBytes], { type: "image/jpeg" }), path.basename(job.ref));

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
      console.log(`✅ ${job.id}.webp [${model}] (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
      return "ok";
    } catch (e) {
      lastErr = e;
      if (a < attempts.length - 1) {
        await new Promise((r) => setTimeout(r, 4000));
      }
    }
  }
  throw lastErr;
}

console.log(`🎀 [Stage 1] 严格按原版二头身三视图重绘首页 40 套全新动态立绘（并发 ${CONCURRENCY}）...`);
let idx = 0, ok = 0, skip = 0, fail = 0;
async function worker() {
  while (idx < JOBS.length) {
    const job = JOBS[idx++];
    try {
      const r = await runOne(job);
      if (r === "skip") skip += 1;
      else ok += 1;
    } catch (e) {
      fail += 1;
      console.error(`❌ ${job.id}: ${e.message}`);
    }
  }
}
await Promise.all(Array.from({ length: Math.min(CONCURRENCY, JOBS.length) }, worker));
console.log(`\n完成：新生成 ${ok} 套，跳过 ${skip} 套，失败 ${fail} 套`);
if (fail > 0) process.exit(1);
