#!/usr/bin/env node
/**
 * 为新增的 32 个 N4/N3 核心表达生成专属插画（public/art/words/<id>.webp）。
 */
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT_DIR = path.join(ROOT, "public/art/words");
const API_BASE = process.env.IMAGE_API_BASE || "http://localhost:52759/v1";
const API_KEY = process.env.IMAGE_API_KEY;

if (!API_KEY) {
  console.error("❌ 缺少环境变量 IMAGE_API_KEY");
  process.exit(1);
}

const STYLE =
  "Sunlit Japanese coastal anime slice-of-life drama illustration, soft painterly lighting, clean expressive cel shading, clear iconic subject centered in frame, zero text, no letters, no Japanese characters, no subtitles, no watermark, square 1:1 composition";

const PROMPTS = {
  // n4-01
  "w-tetsudaimasu": "Two friendly Japanese anime students smiling while carrying stacks of art club supplies together down a bright school hallway",
  "w-shirabemasu": "Close-up of a Japanese university student checking a train route on a smartphone beside an iced latte in a sunlit wooden cafe",
  "w-sagasu": "An anime traveler peering curiously down a charming sunlit Japanese side street looking for a hidden cozy cafe",
  "w-sumimasen-te": "A cheerful anime friend jogging toward the viewer with one hand raised warmly signaling wait a moment on a sunlit coastal walkway",
  // n4-02
  "w-wasuremasu": "A clear vinyl umbrella left leaning alone against a quiet Japanese commuter train seat as sunlit scenery rushes past the window",
  "w-chikoku": "A comical energetic anime student glancing wide-eyed at a wristwatch while sprinting past cherry trees in morning light",
  "w-isogimasu": "Dynamic anime shot of sneakers dashing up sunny coastal stone steps toward a waiting green train at the station",
  "w-ochitsuku": "A serene anime character closing eyes and taking a calm deep breath beside a steaming mug of herbal tea by a breezy window",
  // n4-03
  "w-keiken": "An open Japanese travel journal filled with train tickets, pressed maple leaves, and instant coastal photos on a warm wooden desk",
  "w-jissai": "Two close friends leaning in warmly over glowing amber table lamps at a cozy evening Japanese cafe sharing an honest secret",
  "w-zannen": "A cute anime character holding a closed shop sign softly under gentle evening rain with slightly disappointed expressive eyes",
  "w-tashika": "A thoughtful anime student tilting head with finger gently on chin trying to recall a memory under soft afternoon sunlight",
  // n4-04
  "w-kashikomarimashita": "A polite cheerful Japanese cafe clerk in a crisp apron bowing warmly with a welcoming smile behind a wooden counter",
  "w-omochikaeri": "A neat Japanese kraft paper bakery takeout bag and iced coffee cup carrier held warmly in sunlit hands",
  "w-atatamemasu": "A cozy steaming Japanese bento box glowing warmly on a clean convenience store counter in evening light",
  "w-osaki-ni": "A smiling young Japanese office worker holding a briefcase turning gently at a sunlit glass office door waving goodbye at dusk",
  // n3-01
  "w-akiramemasu": "A determined anime athlete gripping a sports towel tightly while gazing upward at a blazing golden sunset sky from a school field",
  "w-kuyashii": "An emotional anime close-up of clenched fists resting on a school rooftop chain-link fence bathed in dramatic orange sunset light",
  "w-honki": "A focused anime guitarist tuning strings intensely with sparkling determined eyes inside a sunlit music club room",
  "w-yakusoku": "A heartwarming close-up of two anime hands making a pinky promise silhouetted against a glowing twilight coastal sky",
  // n3-02
  "w-enryo": "A polite Japanese young professional smiling gently and raising one palm softly in a graceful modest gesture at a modern cafe table",
  "w-tsugou": "A neat minimalist Japanese desk planner filled with pastel schedule stickers beside a fountain pen and wristwatch",
  "w-kentou": "A thoughtful Japanese office team member studying a clean proposal folder by a twilight high-rise glass window",
  "w-hontou-ni": "A beautifully wrapped pastel Japanese gift box tied with a ribbon held sincerely in both hands in soft golden sunlight",
  // n3-03
  "w-anshin": "A relieved anime character exhaling gently with a warm peaceful smile while looking out over calm shimmering twilight sea",
  "w-muri-shinaide": "A gentle anime friend placing a warm steaming cup of cocoa onto a wooden table beside a tired colleague in cozy lamplight",
  "w-ki-wo-tsukeru": "A warm twilight view of a glowing Japanese neighborhood street lamp illuminating a safe stone walkway leading home",
  "w-ochikomu": "A quiet introspective anime student sitting on a peaceful seaside bench gazing at gentle evening waves under soft lavender clouds",
  // n3-04
  "w-hannin": "A dramatic silhouette in a classic trench coat turning away down a misty lamplit Tokyo cobblestone alley at night",
  "w-shouko": "A vintage brass magnifying glass examining a crisp train ticket stub and pocket watch on a warm oak detective desk",
  "w-kagi": "An ornate antique brass skeleton key gleaming under dramatic warm lamplight beside an old leather mystery notebook",
  "w-masaka": "A dramatic anime close-up of wide surprised eyes reflecting a glowing clock tower in a rainy Tokyo night",
};

mkdirSync(OUT_DIR, { recursive: true });
const concurrency = Math.max(1, Number(process.env.CONCURRENCY || 4));
const entries = Object.entries(PROMPTS).filter(([id]) => !existsSync(path.join(OUT_DIR, `${id}.webp`)));

async function generateOne([id, desc]) {
  const dest = path.join(OUT_DIR, `${id}.webp`);
  const t0 = Date.now();
  const modelsToTry = ["gpt-image-2.6", "gpt-image-2.5"];
  let lastErr;
  for (let attempt = 0; attempt < 2; attempt++) {
    for (const m of modelsToTry) {
      const res = await fetch(`${API_BASE}/images/generations`, {
        method: "POST",
        headers: { Authorization: `Bearer ${API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model: m, prompt: `${desc}. ${STYLE}`, size: "1024x1024", n: 1 }),
      });
      if (res.ok) {
        const json = await res.json();
        const d = json.data?.[0];
        const buf = d?.b64_json
          ? Buffer.from(d.b64_json, "base64")
          : Buffer.from(await (await fetch(d.url)).arrayBuffer());
        await sharp(buf).resize(512, 512, { fit: "cover" }).webp({ quality: 82 }).toFile(dest);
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

console.log(`🎨 开始生成 ${entries.length} 张 N4/N3 核心词专属插画（并发 ${concurrency}）...`);
await Promise.all(Array.from({ length: Math.min(concurrency, entries.length) }, worker));
console.log(`\n完成：成功 ${ok} 张，失败 ${fail} 张`);
if (fail > 0) process.exit(1);
