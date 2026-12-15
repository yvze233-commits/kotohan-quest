#!/usr/bin/env node
/**
 * 批量生成 64 张「一词多场景」专属海街日剧/动漫实景插画（public/art/scenarios/<id>.webp，640x360 宽屏电影构图）：
 * - 24 张高频日本生活与动漫实景库（车站、拉面店、便利店、教室、电车车厢、居酒屋、图书馆、祭典、咖啡露台等）
 * - 40 张核心多义高频词专属对比场景（如 すみません 叫服务员 vs 电车道歉、やさしい 夸温柔 vs 题目简单、高い 高山 vs 贵价等）
 *
 * 用法：$env:IMAGE_API_KEY="..."; node scripts/gen-scenario-art.mjs [--force]
 */
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT_DIR = path.join(ROOT, "public/art/scenarios");
const API_BASE = process.env.IMAGE_API_BASE || "http://localhost:52759/v1";
const API_KEY = process.env.IMAGE_API_KEY;
const FORCE = process.argv.includes("--force");
const CONCURRENCY = Math.max(1, Number(process.env.CONCURRENCY || 5));

if (!API_KEY) {
  console.error("❌ 缺少环境变量 IMAGE_API_KEY");
  process.exit(1);
}

const STYLE =
  "Cinematic 16:9 Japanese slice-of-life anime scene illustration in Makoto Shinkai coastal sunlit style, expressive anime characters in natural everyday action, warm painterly pastel lighting, crisp cel shading, emotional atmosphere, zero text, no letters, no Japanese characters, no speech bubbles, no watermark";

const SCENES = {
  // ===== A. 24 张日本高频生活/动漫实景库 =====
  "sc-station-ask": "A friendly traveler politely asking a smiling coastal station attendant for directions near sunlit ticket gates overlooking the blue ocean",
  "sc-cafe-order": "Two smiling anime friends sitting by a sunlit seaside cafe window raising a hand gently to order iced coffee and cake from a cheerful barista",
  "sc-ramen-shop": "Warm glowing interior of a cozy Japanese neighborhood ramen counter at evening with steaming bowls, friendly chef, and happy diners",
  "sc-konbini-buy": "Bright cheerful Japanese convenience store checkout counter with a smiling clerk handing over warm snacks and bottled tea in a paper bag",
  "sc-classroom-chat": "Sunlit Japanese high school classroom after class with sea breeze fluttering white curtains as two smiling students chat happily over notebooks",
  "sc-train-ride": "Inside a retro coastal Japanese electric train gliding beside sparkling turquoise ocean waves with golden afternoon sunlight across the seats",
  "sc-sunset-walk": "Two cheerful anime friends walking side by side along a glowing golden-orange seaside promenade at sunset with fluttering hair",
  "sc-festival-night": "Vibrant Japanese summer festival street at night lined with glowing red-and-white lanterns, goldfish scooping stall, and fireworks in the sky",
  "sc-bakery-morning": "Warm golden morning inside a quaint Japanese seaside bakery with trays of fresh golden melonpan, croissants, and a smiling baker",
  "sc-library-quiet": "Peaceful sunlit Japanese coastal library with tall wooden bookshelves, quiet reading desks, and sparkling blue hills visible outside",
  "sc-rainy-umbrella": "Atmospheric rainy Japanese seaside street with blooming blue hydrangeas as two smiling friends share a translucent vinyl umbrella",
  "sc-park-picnic": "Sunny Japanese park lawn beneath full-bloom pink cherry blossom trees with a blue picnic blanket, bento boxes, and happy friends laughing",
  "sc-home-morning": "Bright cozy Japanese wooden dining room in morning sunlight with steaming miso soup, rice, grilled fish, and fresh flowers by the veranda",
  "sc-home-night": "Warm tranquil Japanese bedroom at night with glowing desk lamp, open diary, starry night sky outside the window, and a sleeping calico cat",
  "sc-shopping-street": "Lively sunlit Japanese neighborhood shopping street arcade with colorful fruit stalls, quaint souvenir shops, and cheerful townspeople",
  "sc-beach-summer": "Sparkling turquoise Japanese coastal beach in high summer with white cumulus clouds, straw hats, and happy friends playing by the waves",
  "sc-izakaya-evening": "Warm atmospheric Japanese neighborhood izakaya evening table with clinking iced glasses, grilled skewers, and smiling colleagues chatting",
  "sc-bookstore-browse": "Cozy warm-lit Japanese independent wooden bookstore with neat shelves of novels and manga as a smiling reader flips through a book",
  "sc-post-office": "Charming sunlit Japanese seaside post office counter with colorful whale postage stamps, handwritten postcards, and a bright red mailbox outside",
  "sc-ryokan-evening": "Serene traditional Japanese hot-spring ryokan tatami room overlooking evening ocean waves with steaming green tea and warm paper lantern",
  "sc-music-room": "Sunlit Japanese school music room with grand piano, acoustic guitar, floating dust motes in golden light, and happy students singing together",
  "sc-rooftop-breeze": "Iconic sunlit Japanese high school rooftop overlooking a coastal town and blue ocean with two friends leaning on the fence talking earnestly",
  "sc-winter-scarf": "Crisp sparkling Japanese winter coastal lane with light snow flurries as two friends in cozy scarves share warm canned cocoa from a vending machine",
  "sc-office-polite": "Bright modern sunlit Japanese studio office with tidy wooden desks, indoor plants, and two polite colleagues exchanging documents with warm smiles",

  // ===== B. 40 张核心高频多义词专属对比场景 =====
  "w-sumimasen-waiter": "Inside a cozy Japanese restaurant, a polite smiling customer gently raising one hand to call over an attentive waitress holding a notepad",
  "w-sumimasen-train": "Inside a mildly crowded Japanese commuter train, an apologetic passenger gently bowing slightly after accidentally brushing past someone's bag",
  "w-arigatou-gift": "Warm sunlit close-up of a smiling friend excitedly holding a blue-ribbon gift box handed over by a classmate under cherry blossoms",
  "w-arigatou-help": "On a sunny seaside slope, a grateful traveler smiling warmly as a kind local helps pick up a dropped tourist map",
  "w-oishii-ramen": "A delighted anime diner lifting steaming ramen noodles with chopsticks, eyes sparkling with sheer bliss in a warm ramen shop",
  "w-oishii-cake": "Two friends at a sunlit seaside cafe terrace taking a bite of fluffy strawberry shortcake with radiant happy smiles",
  "w-yasashii-kind": "A gentle kind Japanese student tenderly sharing an umbrella with a friend caught in a sudden spring coastal shower",
  "w-yasashii-easy": "A cheerful relieved anime student smiling brightly over a clean test paper on a sunlit desk, finding the quiz super easy",
  "w-sugoi-view": "Two amazed anime travelers gasping with sparkling starry eyes at a breathtaking panoramic rainbow arching over the coastal ocean",
  "w-sugoi-skill": "A friend clapping enthusiastically in admiration as another student finishes a gorgeous watercolor painting of the harbor",
  "w-kudasai-cafe": "A cheerful customer pointing politely at a glass display of golden caramel puddings and cakes while ordering at a sunlit cafe counter",
  "w-kudasai-shop": "At a cozy seaside souvenir shop, a smiling traveler requesting a colorful folded coastal map across a wooden counter",
  "w-daijoubu-comfort": "On a quiet golden-hour station bench, a warm reassuring friend offering a comforting smile and hot cocoa to a tired classmate",
  "w-daijoubu-decline": "At a friendly Japanese convenience store counter, a polite smiling shopper gently waving a hand to say no plastic bag needed",
  "w-suki-hobby": "A joyful anime character sitting on a sunlit windowsill surrounded by colorful manga, headphones, and sea view enjoying favorite hobbies",
  "w-suki-food": "A beaming anime friend gazing happily at a steaming platter of fresh sushi and iced melon soda on a sunny wooden table",
  "w-kirei-scenery": "A breathtaking sunlit coastal overlook where blooming blue hydrangeas frame a sparkling turquoise ocean and clear summer sky",
  "w-kirei-room": "A spotless freshly tidied Japanese tatami room bathed in bright morning sunshine with neat books and fresh vase of flowers",
  "w-takai-price": "A slightly surprised anime shopper peeking at a sparkling luxury boutique display case with gleaming watches and jewelry",
  "w-takai-tall": "A majestic soaring emerald Japanese mountain peak towering high into bright white summer clouds above a tiny coastal town",
  "w-hayai-fast": "A sleek gleaming Japanese shinkansen bullet train racing swiftly past sunny green hills with dynamic breezy clouds",
  "w-hayai-early": "A fresh dewy early-morning Japanese coastal lane bathed in soft pink dawn light as an early-riser jogs peacefully",
  "w-atsui-weather": "Blazing bright Japanese midsummer seaside sky with shimmering heat haze, cicadas, sunflowers, and a student fanning a paper uchiwa",
  "w-atsui-drink": "Close-up of a steaming hot ceramic mug of freshly poured tea with gentle rising wisps on a sunny wooden cafe table",
  "w-ikimasu-school": "Two cheerful Japanese students in summer uniforms walking briskly together up a cherry-blossom coastal hill toward school",
  "w-ikimasu-trip": "An excited traveler rolling a pastel-blue suitcase onto a sunlit seaside train platform ready for a weekend coastal trip",
  "w-tabemasu-bento": "Happy anime friends opening colorful homemade Japanese bento boxes together on a sunny school rooftop overlooking the sea",
  "w-nomimasu-cafe": "A relaxed anime reader sipping iced latte through a straw at a breezy seaside cafe terrace overlooking sparkling waves",
  "w-mimasu-movie": "Two smiling friends holding popcorn inside a cozy glowing retro cinema theater as golden projector light beams overhead",
  "w-mimasu-sunset": "A peaceful anime traveler leaning on a harbor railing watching a dramatic crimson-and-gold sunset melt into calm waves",
  "w-kikimasu-music": "A serene anime student wearing pastel headphones listening to favorite music on a sunlit seaside coastal train seat",
  "w-kikimasu-ask": "A polite traveler leaning forward listening attentively as a kind local shopkeeper explains directions with a map",
  "w-chotto-wait": "A lively anime friend holding up one hand playfully asking a companion to wait just a tiny moment while tying a shoelace",
  "w-chotto-little": "A polite diner smiling as a cafe host pours just a little bit of creamy milk into a warm cup of coffee",
  "w-yukkuri-rest": "A cozy peaceful Japanese veranda afternoon where someone reclines with warm green tea watching clouds drift slowly over the bay",
  "w-yukkuri-speak": "A kind patient Japanese teacher smiling warmly across a sunlit study table while speaking clearly and slowly to a beginner",
  "w-genki-greeting": "Two cheerful friends reuniting at a sunny seaside station waving energetically with big radiant smiles",
  "w-genki-cheer": "A bright energetic anime student stretching happily under a clear blue morning sky feeling refreshed and full of vitality",
  "w-issho-walk": "Two happy anime friends walking home together along a golden sunlit coastal road laughing and chatting",
  "w-ganbarimasu-study": "A determined cheerful anime student at a warm sunlit study desk pumping a fist happily over neat Japanese notes with ocean outside",
};

mkdirSync(OUT_DIR, { recursive: true });
const entries = Object.entries(SCENES).filter(([id]) => FORCE || !existsSync(path.join(OUT_DIR, `${id}.webp`)));

async function generateOne([id, desc]) {
  const dest = path.join(OUT_DIR, `${id}.webp`);
  const t0 = Date.now();
  const delays = [4000, 9000, 15000, 22000];
  let lastErr;
  for (let a = 0; a < delays.length; a++) {
    const m = "gpt-image-2.6";
    try {
      const res = await fetch(`${API_BASE}/images/generations`, {
        method: "POST",
        headers: { Authorization: `Bearer ${API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model: m, prompt: `${desc}. ${STYLE}`, size: "1024x1024", n: 1 }),
        signal: AbortSignal.timeout(180000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} [${m}]: ${(await res.text().catch(() => "")).slice(0, 140)}`);
      const json = await res.json();
      const d = json.data?.[0];
      const buf = d?.b64_json
        ? Buffer.from(d.b64_json, "base64")
        : Buffer.from(await (await fetch(d.url)).arrayBuffer());
      await sharp(buf).resize(640, 360, { fit: "cover", position: "attention" }).webp({ quality: 84 }).toFile(dest);
      console.log(`✅ ${id}.webp [${m}] (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
      return;
    } catch (e) {
      lastErr = e;
      if (a < delays.length - 1) await new Promise((r) => setTimeout(r, delays[a]));
    }
  }
  throw lastErr;
}

console.log(`🎬 开始生成 ${entries.length} 张「一词多场景」专属海街动漫实景插画（并发 ${CONCURRENCY}）...`);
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

await Promise.all(Array.from({ length: Math.min(CONCURRENCY, entries.length) }, worker));
console.log(`\n🎉 完成：新生成 ${ok} 张，失败 ${fail} 张`);
if (fail > 0) process.exit(1);
