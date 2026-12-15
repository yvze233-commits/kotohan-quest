#!/usr/bin/env node
/**
 * 批量生成《鲸语・海街物语》专属 16:9 电影级动画视觉小说背景（public/art/galgame/bg/<id>.webp）。
 * 用法：$env:IMAGE_API_KEY="..."; node scripts/gen-galgame-bg.mjs [--only=bg-seaside-station,...] [--force]
 */
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT_DIR = path.join(ROOT, "public/art/galgame/bg");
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

const STYLE =
  "Cinematic Japanese anime film background and visual novel scenery illustration, rich atmospheric lighting, expressive cel shading, painterly clouds and sparkling reflections, vibrant harmonious colors, empty scenic view with no people, zero text, no letters, no Japanese characters, no watermark, widescreen 16:9 composition";

const BACKGROUNDS = {
  "bg-seaside-station":
    "Sunlit Japanese coastal rural train station platform overlooking a sparkling turquoise ocean under towering cumulus clouds in spring morning, pink cherry blossom branches arching over a weathered wooden bench and turquoise iron fence, retro blue-cream local train track gleaming in sunlight, petals drifting in the sea breeze",
  "bg-coast-road":
    "Iconic Japanese sunlit coastal slope road descending toward a shimmering blue Pacific Ocean with a classic yellow-and-black striped railway crossing gate in midground, crisp summer clouds, seaside promenade, gentle lens flare and sparkling ocean waves",
  "bg-ramen-warm":
    "Cozy authentic Japanese seaside ramen shop interior at golden sunset, warm amber pendant lamps hanging over a polished cedar counter, a steaming ceramic bowl of rich shoyu ramen with soft-boiled egg, cold glass of ice water, traditional noren curtain gently swaying by a window overlooking orange sea sky",
  "bg-konbini-dusk":
    "Clean gleaming modern Japanese neighborhood convenience store interior at blue-hour dusk, glowing shelves neatly stocked with colorful rice balls and bento boxes, warm oden steamer near a tidy checkout counter, large glass storefront overlooking twinkling seaside town twilight",
  "bg-school-gate":
    "Picturesque Japanese coastal high school entrance gate and sloped stone pathway lined with full-bloom pink sakura trees in bright morning golden sunlight, classic white cream school building with a round wall clock in distance, cherry blossom petals dancing in air",
  "bg-classroom-noon":
    "Peaceful sunlit Japanese high school classroom overlooking a glittering blue ocean through tall open windows, sheer white curtains billowing softly in warm breeze, wooden desks neatly arranged, green chalkboard with soft chalk dust, golden afternoon rays",
  "bg-cafe-seaside":
    "Dreamy seaside European-Japanese retro cafe interior with wide arched windows facing the sunlit blue sea, lace-draped wooden table holding pour-over iced coffee and strawberry shortcake, hanging potted ivy, vintage pendant lights, warm cozy sunlit atmosphere",
  "bg-rainy-bookstore":
    "Atmospheric cozy wooden Japanese used bookstore and reading cafe on a rainy twilight evening, warm amber banker lamps illuminating tall shelves of art books, raindrops glistening on tall glass windows reflecting soft teal and amber street bokeh outside",
  "bg-izakaya-lantern":
    "Intimate warmly lit Japanese neighborhood alley izakaya counter interior at night, glowing amber paper lanterns, polished cypress counter with ceramic tea cups and small glazed side dishes, warm welcoming golden J-drama glow",
  "bg-rooftop-sunset":
    "Breathtaking Japanese high school rooftop at blazing tangerine and violet sunset overlooking a tranquil coastal harbor and distant white lighthouse, galvanized chain-link fence catching warm orange rim light, dramatic painted sunset clouds",
  "bg-enoden-night":
    "Serene vintage Japanese coastal commuter train cabin interior at night, warm recessed ceiling glow, dark green plush seats, large windows reflecting soft golden cabin light while distant harbor lights and moonlight shimmer on the dark ocean outside",
  "bg-shrine-festival":
    "Magical Japanese summer night shrine festival along stone steps lined with glowing red-and-white paper lanterns under lush cedar trees, charming wooden yatai stalls displaying glossy red candied apples, illuminated goldfish scooping tank, and delicate glass wind chimes",
  "bg-fireworks-harbor":
    "Spectacular Japanese summer night fireworks festival blooming in huge golden, sapphire-blue, and sakura-pink chrysanthemums across a deep indigo starry sky above a calm coastal bay, shimmering colorful reflections across dark ocean ripples and wooden harbor pier",
  "bg-starry-pier":
    "Romantic quiet wooden coastal pier stretching into a mirror-like midnight ocean reflecting the luminous Milky Way galaxy and soft silver moonlight, warm glowing seaside lighthouse beacon in the far distance, serene dreamy visual novel finale atmosphere",
};

mkdirSync(OUT_DIR, { recursive: true });
const entries = Object.entries(BACKGROUNDS).filter(([id]) => {
  if (onlySet && !onlySet.has(id)) return false;
  if (!FORCE && existsSync(path.join(OUT_DIR, `${id}.webp`))) return false;
  return true;
});

async function generateOne([id, desc]) {
  const dest = path.join(OUT_DIR, `${id}.webp`);
  const t0 = Date.now();
  const modelsToTry = process.env.IMAGE_MODEL
    ? [process.env.IMAGE_MODEL]
    : ["gpt-image-2.6"];
  let lastErr;
  for (let attempt = 0; attempt < 4; attempt++) {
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
        await sharp(buf).resize(1280, 720, { fit: "cover" }).webp({ quality: 86 }).toFile(dest);
        console.log(`✅ ${id}.webp [${m}] (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
        return;
      }
      const txt = (await res.text().catch(() => "")).slice(0, 220);
      lastErr = new Error(`HTTP ${res.status} [${m}]: ${txt}`);
      console.warn(`⚠️ ${id} attempt ${attempt + 1}: ${lastErr.message}`);
    }
    await new Promise((r) => setTimeout(r, 3000 * (attempt + 1)));
  }
  throw lastErr;
}

let idx = 0, ok = 0, fail = 0;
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

console.log(`🌅 开始生成 ${entries.length} 张 Galgame 专属 16:9 电影级场景背景（并发 ${CONCURRENCY}）...`);
await Promise.all(Array.from({ length: Math.min(CONCURRENCY, entries.length) }, worker));
console.log(`\n完成：成功 ${ok} 张，失败 ${fail} 张`);
if (fail > 0) process.exit(1);
