#!/usr/bin/env node
/**
 * 批量生成全部 90 个 N5 核心词的专属海街动漫插画（public/art/words/<id>.webp）。
 * 用法：$env:IMAGE_API_KEY="..."; node scripts/gen-word-art.mjs
 */
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT_DIR = path.join(ROOT, "public/art/words");
const API_BASE = process.env.IMAGE_API_BASE || "http://localhost:52759/v1";
const API_KEY = process.env.IMAGE_API_KEY;
const MODEL = process.env.IMAGE_MODEL || "gpt-image-2.6";

if (!API_KEY) {
  console.error("❌ 缺少环境变量 IMAGE_API_KEY");
  process.exit(1);
}

const STYLE =
  "Sunlit Japanese coastal anime slice-of-life illustration, soft painterly pastel summer palette, warm natural lighting, clean expressive cel shading, clear iconic subject centered in frame, zero text, no letters, no Japanese characters, no speech bubbles, no watermark, square 1:1 composition";

const PROMPTS = {
  // n5-01
  "w-konnichiwa": "A cheerful Japanese anime student waving hello warmly on a sunny Kamakura seaside street with blue ocean and hydrangeas behind",
  "w-ohayou": "Bright golden morning sunlight streaming through sheer white curtains in a Japanese coastal bedroom as a cheerful girl stretches awake",
  "w-konbanwa": "Peaceful twilight indigo Japanese coastal lane with warm glowing street lanterns and a smiling friend waving hello under early stars",
  "w-arigatou": "A warm anime close-up of two hands exchanging a cute wrapped pastry box tied with a blue ribbon with sparkling grateful sunlight",
  "w-sumimasen": "A polite Japanese traveler raising a hand gently to ask directions at a sunny seaside train station kiosk",
  "w-watashi": "A friendly anime student smiling gently and pointing softly to herself by a sunlit coastal railing overlooking sparkling blue ocean",
  "w-anata": "POV shot of a warm smiling Japanese friend looking directly toward the viewer across a sunlit seaside cafe table with iced tea",
  "w-namae": "A neat pastel Japanese student name badge with a tiny whale charm resting beside a wooden pencil on a sunny school desk",

  // n5-02
  "w-gakusei": "A cheerful Japanese high school student wearing a crisp summer sailor uniform carrying a navy school bag walking along a coastal road",
  "w-sensei": "A kind smiling Japanese teacher wearing round glasses holding a wooden pointer beside a sunlit classroom chalkboard overlooking the sea",
  "w-tomodachi": "Two happy anime friends laughing together while sharing melon sodas on stone seaside steps overlooking a sparkling turquoise ocean",
  "w-nihon": "Iconic sunlit panorama of Mount Fuji, a vermilion torii gate, blooming cherry blossoms, and a sparkling blue coastal bay",
  "w-nihongo": "A cozy sunlit study desk with an open Japanese textbook, whale bookmark, wooden fountain pen, and warm green tea by a seaside window",
  "w-chugoku": "A scenic pastel illustration of a classic red pavilion beside weeping willows, lotus blossoms, and distant misty blue mountains in morning sun",
  "w-genki": "An energetic cheerful anime girl jumping joyfully with both fists raised in bright summer sunlight on a seaside boardwalk",

  // n5-03
  "w-kyou": "A sunny wooden desk calendar flipped to a bright starred day bathed in fresh morning sunlight beside blooming blue hydrangeas",
  "w-ashita": "A hopeful anime traveler looking ahead at a bright pastel sunrise glowing over calm coastal waves and distant islands",
  "w-kinou": "A nostalgic warm golden sunset fading behind a coastal train crossing with scattered sakura petals drifting in the evening breeze",
  "w-ima": "A crisp sunlit wristwatch and vintage pastel clock glowing in bright afternoon light by a sparkling seaside cafe window",
  "w-mainichi": "A charming row of seven colorful sunny seaside stepping stones leading along a coastal flower path in morning sunlight",
  "w-asa": "Fresh crisp sunrise over sparkling Kamakura waves with golden sunbeams illuminating dewy morning glory vines",
  "w-yoru": "A serene deep-indigo starry Japanese night sky over a glowing seaside town with warm window lights reflecting on calm water",
  "w-tabemasu": "A happy anime character smiling with chopsticks lifting noodles from a delicious steaming Japanese meal at a sunlit wooden table",

  // n5-04
  "w-nomimasu": "A refreshing close-up of a cheerful anime girl sipping iced green tea through a straw at a breezy sunlit seaside veranda",
  "w-mimasu": "A cozy sunlit room where an anime character watches a glowing movie screen with sparkling eyes and a bowl of popcorn",
  "w-kikimasu": "A peaceful anime student wearing retro sky-blue headphones with eyes closed enjoying music on a sunny coastal bench by the ocean",
  "w-yomimasu": "A serene anime student sitting by a tall sunlit window immersed in reading a hardcover book with sea breeze gently blowing curtains",
  "w-kakimasu": "Close-up of a hand gracefully writing with a navy fountain pen in a cream notebook on a sunlit wooden desk beside a cup of tea",
  "w-benkyou": "A warm focused Japanese study desk at golden hour with open notebooks, colorful sticky notes, warm desk lamp, and blue sea outside",
  "w-nemasu": "A peaceful anime character sleeping soundly under a fluffy sky-blue blanket with a plush whale toy while moonlight streams through the window",

  // n5-05
  "w-ramen": "A mouthwatering steaming bowl of Japanese shoyu ramen with soft-boiled egg, chashu pork, narutomaki, and green onions on a wooden counter",
  "w-sushi": "An appetizing handmade wooden platter of glossy fresh Japanese nigiri sushi (salmon, tuna, tamago) garnished with green shiso leaf",
  "w-ocha": "A steaming traditional ceramic teacup of luminous emerald Japanese green tea resting on a woven coaster on a sunlit tatami porch",
  "w-koohii": "A tall frosty glass of Japanese iced coffee with swirling milk cream and clinking ice cubes on a sunlit wooden seaside cafe table",
  "w-mizu": "A crystal-clear glass of sparkling chilled water with ice cubes and lemon slice catching bright summer sunlight by the sea",
  "w-pan": "Freshly baked golden Japanese melonpan and fluffy croissant rolls in a warm wicker basket inside a sunlit seaside bakery",
  "w-oishii": "A joyful anime character clasping cheeks in sheer delight with sparkling stars around a steaming Japanese cafe dessert",
  "w-atsui": "A steaming clay pot of hot Japanese soup with rising white vapor wisps and warm glowing candlelight on a wooden table",

  // n5-06
  "w-tsumetai": "A frosty Japanese shaved ice (kakigori) bowl drizzled with shimmering blue syrup and condensation droplets on a sunny veranda",
  "w-amai": "A dreamy slice of Japanese strawberry shortcake topped with glossy strawberries, whipped cream, and pastel macarons on a ceramic plate",
  "w-karai": "A rich fiery-red bowl of spicy Japanese tantanmen noodles topped with bright chili oil and red peppers steaming vividly",
  "w-yasui": "A cheerful bustling Japanese neighborhood shopping street stall piled with fresh peaches, tangerines, and cute coin purses",
  "w-takai": "An elegant luxury Japanese department store boutique display of sparkling crystal glass and delicate gold-wrapped gift boxes",
  "w-suki": "A heartwarming anime scene of a smiling girl hugging a cute plush blue whale with tiny glowing pastel heart sparkles floating gently",
  "w-kirei": "A breathtakingly pristine sunlit Japanese seaside glass cafe with white linen curtains, crystal vases of flowers, and sparkling blue sea",

  // n5-07
  "w-eki": "A charming sunlit Kamakura coastal train station platform with a bench, ocean view right beyond the railings, and blooming blue hydrangeas",
  "w-densha": "An iconic retro green-and-cream Japanese coastal electric train gliding smoothly beside sparkling turquoise ocean waves",
  "w-umi": "An expansive breathtaking view of sparkling turquoise Japanese summer ocean waves shimmering under bright blue sky and white cumulus clouds",
  "w-mise": "A cozy sunlit Japanese seaside wooden corner shop with blue fabric noren curtains, potted hydrangeas, and warm glowing interior",
  "w-toshokan": "A quiet sunlit Japanese library filled with warm wooden bookshelves, reading tables, and tall glass windows overlooking blue coastal hills",
  "w-gakkou": "A classic bright Japanese seaside high school campus with white building facade, green athletic yard, sakura trees, and blue sky",
  "w-ie": "A charming traditional Japanese wooden house with tiled roof, cozy sunlit garden, blooming hydrangeas, and sparkling sea visible down the lane",
  "w-michi": "A picturesque sunlit paved Japanese coastal slope road descending straight toward the sparkling blue sea lined with white guardrails",

  // n5-08
  "w-chikaku": "A cozy close-range view of a quaint corner bakery standing just a few steps away from a sunny coastal railway crossing",
  "w-ikimasu": "An excited anime traveler wearing a straw hat and backpack stepping briskly forward along a sunny coastal footpath toward the ocean",
  "w-kimasu": "A smiling friend walking happily toward the viewer along a sunlit sakura-lined seaside walkway waving cheerfully",
  "w-kaerimasu": "A warm golden sunset scene of a student walking peacefully home along a quiet Japanese coastal lane with long warm shadows",
  "w-kaimasu": "A happy shopper receiving a cute kraft paper shopping bag from a friendly Japanese shopkeeper across a sunny wooden counter",
  "w-kippu": "Close-up of a crisp vintage Japanese pastel-blue train ticket held gently in fingers with a sunlit coastal train platform blurred behind",
  "w-shizuka": "A tranquil serene Japanese moss garden and stone pond reflecting soft blue sky and still leaves in gentle quiet afternoon light",

  // n5-09
  "w-tenki": "A whimsical split-sky sunny coastal horizon with fluffy clouds, a golden sunbeam, and a tiny hanging white teru-teru-bozu weather doll",
  "w-hare": "A dazzlingly clear azure Japanese summer sky with brilliant golden sun rays over calm sparkling ocean and white lighthouse",
  "w-ame": "Gentle silver summer raindrops rippling across coastal puddles beside vivid blue hydrangeas and a translucent vinyl umbrella",
  "w-kaze": "Fresh sunlit ocean breeze lifting sheer white curtains, fluttering wind chimes, and swirling green leaves by an open seaside window",
  "w-sora": "A breathtaking wide-open summer azure sky filled with towering luminous white cumulus clouds above a tranquil sparkling blue ocean horizon",
  "w-kumo": "Fluffy sculptural cotton-candy white cumulus clouds drifting peacefully across a brilliant sky-blue afternoon above the ocean",
  "w-kujira": "A majestic friendly translucent blue whale gliding gracefully through sunlit summer clouds above a sparkling Japanese coastal sea",
  "w-sakura": "Full-bloom pale pink Japanese cherry blossom branches overarching a sunlit coastal path with petals drifting in the breeze",

  // n5-10
  "w-natsu": "Quintessential Japanese summer scene with glass wind chime, chilled watermelon slice, sunflower, and brilliant blue sea and towering clouds",
  "w-tanoshii": "A joyful anime group throwing beach balls and laughing under bright sunshine on a sparkling golden coastal beach",
  "w-ureshii": "A beaming anime girl opening a lovely blue-ribbon gift box with glowing eyes and sparkling joyful sunlight around her",
  "w-kawaii": "An irresistibly adorable fluffy white kitten wearing a tiny sky-blue bow sitting inside a woven picnic basket surrounded by daisies",
  "w-suzushii": "A breezy shaded Japanese wooden veranda overlooking the sea with a spinning retro mint fan, wind chime, and iced barley tea",
  "w-aoi": "A luminous study of pure Japanese summer blue: deep sapphire sea, sky-blue hydrangeas, and translucent sea glass pebbles sparkling in sunlight",
  "w-ryokou": "A charming pastel-blue vintage suitcase, film camera, straw hat, and map resting on a sunlit seaside pier beside a ferry boat",

  // n5-11
  "w-hanashimasu": "Two cheerful anime friends chatting animatedly over iced coffee and cake at a sunlit seaside terrace table",
  "w-wakarimasu": "A smiling anime student having a bright eureka moment with a tiny golden glowing lightbulb sparkle above an open notebook",
  "w-oshie": "A friendly anime mentor gently pointing at a sunlit illustrated map to explain the route to a smiling friend by the station",
  "w-machimasu": "A serene anime character sitting patiently on a sunny coastal station bench looking down the tracks with ocean waves glittering behind",
  "w-tsukaimasu": "Close-up of neat hands skillfully using painted wooden Japanese chopsticks to pick up a crisp tempura piece over a ceramic plate",
  "w-torimasu": "A cheerful anime traveler holding up a retro silver film camera toward a sparkling coastal lighthouse and blue waves",
  "w-shashin": "A charming fan of instant Polaroid snapshots showing blue ocean waves, sakura, ramen, and a lighthouse laid on a sunny wooden desk",
  "w-ongaku": "A nostalgic coastal windowsill with a portable music player, glowing headphones, and gentle floating pastel musical aura by the sea",

  // n5-12
  "w-eiga": "A cozy atmospheric retro Japanese cinema screen glowing warmly in twilight with popcorn and sparkling starry ceiling lights",
  "w-yukkuri": "A peaceful unhurried Japanese afternoon scene of a calico cat strolling slowly along a sunlit coastal garden wall beside blooming flowers",
  "w-issho": "Two happy anime friends riding bicycles side by side along a sunny seaside promenade with ocean waves sparkling beside them",
  "w-chotto": "A cute tiny ceramic saucer holding a bite-sized pastel wagashi sweet beside a dainty teacup on a sunlit wooden table",
  "w-totemo": "A dramatic breathtaking golden-and-azure panoramic seascape bursting with sparkling light and towering radiant summer clouds",
  "w-daijoubu": "A gentle reassuring anime scene of a warm smiling friend offering a comforting pat on the shoulder and a warm cup of cocoa under sunset light",
  "w-ganbarimasu": "An inspiring determined anime student tying a sky-blue ribbon and raising a cheerful fist overlooking a brilliant sunrise sea",
};

mkdirSync(OUT_DIR, { recursive: true });
const force = process.argv.includes("--force");
const concurrency = Math.max(1, Number(process.env.CONCURRENCY || 6));
const entries = Object.entries(PROMPTS).filter(([id]) => {
  const dest = path.join(OUT_DIR, `${id}.webp`);
  if (!force && existsSync(dest)) return false;
  return true;
});

async function generateOne([id, desc]) {
  const dest = path.join(OUT_DIR, `${id}.webp`);
  const t0 = Date.now();
  const modelsToTry = process.env.IMAGE_MODEL
    ? [process.env.IMAGE_MODEL]
    : ["gpt-image-2.6", "gpt-image-2.5"];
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

console.log(`🎨 开始生成 ${entries.length} 张 N5 核心词专属插画（${MODEL}，并发 ${concurrency}）...`);
await Promise.all(Array.from({ length: Math.min(concurrency, entries.length) }, worker));
console.log(`\n完成：成功 ${ok} 张，失败 ${fail} 张`);
if (fail > 0) process.exit(1);
