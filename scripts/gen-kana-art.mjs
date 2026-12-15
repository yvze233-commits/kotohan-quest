#!/usr/bin/env node
/**
 * 批量调用本地 OpenAI 兼容生图接口生成五十音助记插画，并压缩为 512x512 WebP。
 *
 * 用法：
 *   $env:IMAGE_API_KEY="..."; node scripts/gen-kana-art.mjs --only=a,i,u,e,o,ka,ki,ku,ke,ko
 *   $env:IMAGE_API_KEY="..."; node scripts/gen-kana-art.mjs --all
 *
 * 参数：
 *   --only=a,i,u      仅生成指定罗马音
 *   --all             生成全部已定义 prompt 的假名
 *   --force           覆盖已存在的图片（默认跳过已生成）
 *   --concurrency=5   并发数（默认 5）
 */
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT_DIR = path.join(ROOT, "public/art/kana");
const API_BASE = process.env.IMAGE_API_BASE || "http://localhost:52759/v1";
const API_KEY = process.env.IMAGE_API_KEY;
const MODEL = process.env.IMAGE_MODEL || "gpt-image-2.6";

if (!API_KEY) {
  console.error("❌ 缺少环境变量 IMAGE_API_KEY");
  process.exit(1);
}

const STYLE =
  "Fresh sunlit Japanese coastal anime picture-book illustration, Studio Ghibli meets Makoto Shinkai pastel summer palette, bright sky blue and warm cream accents, clean soft cel shading, charming single centered subject with generous breathing room around the edges, crisp details, zero text, no letters, no Japanese characters, no watermark, square 1:1 composition";

const PROMPTS = {
  // Lesson 1: あ行・か行
  a: "A blooming vivid blue and violet Japanese morning glory flower (asagao) climbing a white seaside trellis with morning dewdrops and sunlit sky behind",
  i: "An adorable cheerful Shiba Inu puppy wearing a tiny blue sailor neckerchief sitting happily on stone seaside steps overlooking a sparkling ocean",
  u: "A friendly cute little blue baby whale leaping joyfully out of sparkling turquoise Kamakura ocean waves under fluffy white summer clouds",
  e: "A cozy sunlit wooden desk by a seaside window with pastel colored pencils in a whale-print ceramic cup and an open watercolor sketchbook",
  o: "A cute plump Japanese onigiri rice ball wrapped in crisp dark nori with a tiny pickled plum on a pale blue ceramic plate, cozy Japanese cafe table",
  ka: "A translucent sky-blue Japanese vinyl umbrella covered in sparkling raindrops next to blooming blue hydrangeas on a peaceful coastal street",
  ki: "A cute fluffy orange baby fox sitting happily beside a sunlit moss-covered miniature shrine lantern under dappled green summer leaves",
  ku: "Fluffy billowing white summer cumulus clouds drifting across a brilliant azure sky above a tiny red-and-white coastal lighthouse",
  ke: "A delicious Japanese strawberry shortcake slice with fluffy white cream and a glossy red strawberry on a handmade ceramic plate beside iced tea",
  ko: "A sleepy fluffy calico kitten curled up peacefully on a sunny wooden windowsill with blue ocean horizon and gentle white curtains fluttering",

  // Lesson 2: さ行・た行
  sa: "Delicate pale pink sakura cherry blossom petals floating gently in a sunlit breeze against a clear coastal blue sky",
  shi: "A cute round white polar bear cub happily eating a shaved ice dessert (kakigori) with blue Hawaii syrup on a wooden veranda",
  su: "A fresh crisp slice of bright red Japanese watermelon with black seeds resting on a woven bamboo tray beside a summer wind chime",
  se: "A charming stylized summer cicada perched on a sunlit green maple branch with sparkling bokeh sunlight",
  so: "An expansive bright Japanese summer sky with fluffy clouds, a paper airplane gliding through golden sunbeams above the sea",
  ta: "A cheerful golden morning sun rising over a calm sparkling blue coastal horizon with warm pastel clouds",
  chi: "A whimsical hand-drawn pastel treasure map of a Japanese seaside town with a brass compass and small seashells on cream paper",
  tsu: "A glowing golden crescent moon reflected on calm indigo coastal waves with twinkling stars and a tiny whale silhouette",
  te: "A cute cream envelope sealed with a tiny blue whale wax stamp resting next to dried lavender on a sunlit wooden table",
  to: "A charming vintage pastel mint Japanese station clock hanging above a flower basket in bright morning sunlight",

  // Lesson 3: な行・は行
  na: "Sparkling turquoise coastal ocean waves gently curling onto white sand with seashells and sunlit sea foam",
  ni: "A bright pastel rainbow arching over a sunlit blue sea and green Kamakura coastal hills after a summer shower",
  nu: "An adorable plump plush blue whale stuffed toy sitting snugly on a cozy cream linen cushion by a sunny window",
  ne: "A cute white cat with a blue ribbon collar sitting on a stone coastal garden wall looking out at the sparkling sea",
  no: "An open cream Japanese spiral notebook with a blue fountain pen resting beside a sea-glass paperweight on a sunlit desk",
  ha: "A cheerful bouquet of bright yellow and pastel blue summer flowers in a clear glass vase on a seaside wooden porch",
  hi: "A sleek white airplane soaring high through a vivid summer blue sky leaving a soft white contrail above fluffy clouds",
  fu: "A white sailboat with a light blue sail gliding gracefully across a sparkling sunlit ocean toward a distant island",
  he: "A bright sunlit Japanese tatami bedroom with sheer white curtains blowing in the ocean breeze and a view of the blue sea",
  ho: "Glowing golden stars and a tiny blue whale constellation sparkling in a dreamy twilight indigo sky over calm ocean water",

  // Lesson 4: ま行・や行
  ma: "An open wooden coastal cafe window framing a breathtaking view of sparkling blue sea, white clouds, and potted green plants",
  mi: "Fresh bright orange Japanese mikan tangerines with green leaves in a woven bamboo basket on a sunny wooden veranda",
  mu: "A cute glossy red ladybug resting on a dew-kissed green leaf in warm golden morning sunlight",
  me: "Stylish round gold-rimmed eyeglasses resting next to an open paperback book and iced tea on a sunny seaside cafe table",
  mo: "Two plump blushing pink Japanese peaches with fresh green leaves resting on a handmade pastel blue ceramic dish",
  ya: "Majestic snow-capped Mount Fuji rising serenely above sunlit green hills and a calm sparkling coastal bay",
  yu: "Delicate crystalline snowflakes drifting softly onto a cozy red coastal wooden railing with warm lantern glow",
  yo: "A serene starry night sky over a quiet glowing Japanese seaside town with warm window lights reflecting on the sea",

  // Lesson 5: ら行・わ行・ん
  ra: "A steaming bowl of delicious Japanese ramen topped with narutomaki, soft-boiled egg, chashu, and green onions on a wooden counter",
  ri: "A crisp glossy red Japanese apple with fresh morning water droplets sitting on a sunny cream linen cloth by the window",
  ru: "A loyal cute puppy peeking curiously out from behind a sliding wooden Japanese door waiting happily by sunlit porch steps",
  re: "Fresh bright yellow slices of lemon with mint leaves in a frosty glass of sparkling lemonade on a sunny seaside table",
  ro: "A warm glowing cream pillar candle in a glass coastal lantern surrounded by tiny shells at peaceful sunset twilight",
  wa: "An adorable friendly smiling little green baby crocodile wearing a tiny blue sun hat floating happily on a pool ring in clear water",
  wo: "A cozy stack of colorful Japanese storybooks tied with a sky-blue ribbon on a sunny wooden bench overlooking the sea",
  n: "A cute round fluffy giant panda happily munching fresh green bamboo leaves in a bright sunlit Japanese garden",

  // Dakuon & Handakuon (25 unique illustrations)
  ga: "A sunlit Japanese coastal school building with bright windows, cherry trees, and blue sky above",
  gi: "A classic glass bottle of fresh cold Japanese milk with a blue paper cap on a sunny breakfast table by the sea",
  gu: "Colorful translucent fruit gummy candies sparkling like jewels in a small glass bowl in bright morning light",
  ge: "A cheerful little potted sunflower blooming vibrantly on a sunny blue coastal balcony with sparkling sea behind",
  go: "A steaming ceramic bowl of fluffy white Japanese rice on a wooden tray beside blue chopsticks and seaside sunlight",
  za: "A neat stack of colorful illustrated Japanese travel magazines on a sunlit seaside cafe table beside iced coffee",
  ji: "An antique pastel blue pocket watch resting on a sunny wooden window ledge overlooking calm ocean waves",
  zu: "Neatly folded sky-blue denim trousers on a cozy sunlit Japanese tatami room chair by an open seaside window",
  ze: "A sparkling crystal-clear Japanese fruit jelly dessert with mint leaves in a glass cup on a coastal porch",
  zo: "A cute friendly baby blue-gray elephant spraying sparkling water droplets happily at a sunlit seaside fountain",
  da: "A peaceful sunlit Japanese university courtyard with stone paths, lush green trees, and blue summer sky",
  di: "A cute pink blush-tinted cherry blossom petal floating over a sparkling coastal stream in bright sunlight",
  du: "A winding sunlit coastal stepping-stone path stretching endlessly along turquoise ocean waves toward a lighthouse",
  de: "A charming retro green-and-cream Japanese coastal electric train rolling past sparkling ocean waves",
  do: "A quaint pastel sky-blue wooden cottage door decorated with a small floral wreath in warm coastal sunlight",
  ba: "A cute retro cream-and-blue coastal bus parked at a sunlit seaside bus stop surrounded by blue hydrangeas",
  bi: "A frosted glass of golden sparkling ginger soda with lemon and foam on a sunny seaside wooden terrace",
  bu: "A lush bunch of glossy purple Japanese grapes covered in morning dew resting on a white ceramic plate",
  be: "A cozy sunlit study desk with open textbooks, colorful highlighters, and a view of blue ocean waves outside",
  bo: "A woven straw summer sunhat with a navy-blue ribbon resting on a coastal wooden railing overlooking the sea",
  pa: "Freshly baked golden Japanese melonpan and crusty bread loaves in a wicker basket inside a sunny seaside bakery",
  pi: "A glossy upright wooden piano in a sunlit coastal music room with white curtains billowing in the sea breeze",
  pu: "A sparkling crystal-blue outdoor summer swimming pool with floating beach ball and fluffy white clouds reflected",
  pe: "A sleek navy-and-gold fountain pen resting beside cream stationery paper and tiny seashells on a wooden desk",
  po: "A nostalgic bright red Japanese cylindrical postbox standing by a sunny coastal road with blue ocean behind",

  // Yoon (33 unique illustrations)
  kya: "A cozy pastel blue camping tent pitched on a grassy coastal hill overlooking a sparkling ocean bay",
  kyu: "Fresh crisp green Japanese cucumber slices with ice cubes in a handmade glass bowl on a summer veranda",
  kyo: "A bright sunny calendar desk scene by a seaside window with fresh morning coffee and ocean light",
  sha: "A charming vintage silver film camera with a blue strap resting on a coastal stone wall facing the sea",
  shu: "A cozy hobby desk with watercolor paints, knitting yarn, and ukulele bathed in warm seaside afternoon sun",
  sho: "A serene sunlit Japanese library corner with tall wooden bookshelves and a big window overlooking the sea",
  cha: "A traditional Japanese ceramic teapot pouring steaming emerald green tea into a cup on a sunlit tatami veranda",
  chu: "A delicate red silk lantern and porcelain teacup with jasmine blossoms in warm sunlit coastal breeze",
  cho: "A tiny shimmering blue butterfly resting gently on a sunlit white coastal daisy flower",
  nya: "A playful cute tabby kitten pawing gently at a floating soap bubble on a sunny seaside porch",
  nyu: "A cozy pastel seaside bakery counter displaying fresh creamy milk pudding jars with blue ribbons",
  nyo: "Cute tiny sprouting green bamboo shoots glistening with morning dew in a sunlit coastal garden",
  hya: "A shiny stack of vintage Japanese silver coins beside a cute ceramic whale piggy bank on a sunny desk",
  hyu: "Swirling sunlit summer wind ribbons carrying white dandelion seeds across a bright coastal meadow",
  hyo: "A cute round plush snow leopard cub sitting peacefully on a pastel blue cushion by a sunny window",
  mya: "A serene coastal stone bridge arching over a clear blue tidal pool with tiny darting silver fish",
  myu: "A sunny Japanese seaside art museum gallery hallway with soft sky-blue light streaming through tall windows",
  myo: "A mysterious glowing sea-glass orb shimmering softly with iridescent pastel light on white coastal sand",
  rya: "A crisp folded blue-and-white coastal ferry timetable and compass resting on a sunny wooden pier",
  ryu: "A cute pastel blue suitcase covered in coastal travel stickers sitting at a sunlit Japanese train platform",
  ryo: "A scenic coastal travel bag, sunglasses, and straw hat ready for a trip beside sparkling turquoise waves",
  gya: "A bright sunlit coastal art gallery room displaying framed pastel ocean paintings on warm white walls",
  gyu: "A steaming ceramic bowl of hearty Japanese beef rice bowl (gyudon) with green onions on a wooden counter",
  gyo: "A plate of crispy golden pan-fried Japanese gyoza dumplings on a handmade blue ceramic dish",
  ja: "A charming sunlit Japanese garden path with stepping stones and waving seaside grasses under blue sky",
  ju: "A tall frosty glass of vibrant orange juice with ice cubes and a striped straw on a sunny seaside table",
  jo: "A proud golden ribbon trophy beside watercolor brushes and music sheets on a sunlit wooden desk",
  bya: "Peaceful white coastal seagulls gliding smoothly through golden afternoon sunlight above blue waves",
  byu: "A breathtaking panoramic coastal lookout terrace viewing an endless sparkling turquoise ocean horizon",
  byo: "A gentle sunny Japanese seaside clinic garden with soft white lilies and a bright blue sky",
  pya: "Bright sparkling pastel confetti and soap bubbles floating joyfully across a sunlit blue seaside sky",
  pyu: "A sleek white coastal sailboat racing briskly through sparkling blue ocean spray under summer clouds",
  pyo: "An adorable fluffy white bunny hopping joyfully across sunlit clover grass with the blue sea behind",
};

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? true];
  })
);

const force = Boolean(args.force);
const concurrency = Math.max(1, Number(args.concurrency || 5));
const keys = args.only
  ? String(args.only)
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
  : args.all
  ? Object.keys(PROMPTS)
  : ["a", "i", "u", "e", "o", "ka", "ki", "ku", "ke", "ko"];

mkdirSync(OUT_DIR, { recursive: true });

const queue = keys.filter((k) => {
  if (!PROMPTS[k]) {
    console.warn(`⚠️  没有为「${k}」定义 prompt，已跳过`);
    return false;
  }
  const dest = path.join(OUT_DIR, `${k}.webp`);
  if (!force && existsSync(dest)) {
    console.log(`⏭️  ${k}.webp 已存在，跳过`);
    return false;
  }
  return true;
});

async function generateOne(k) {
  const dest = path.join(OUT_DIR, `${k}.webp`);
  const t0 = Date.now();
  const res = await fetch(`${API_BASE}/images/generations`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      prompt: `${PROMPTS[k]}. ${STYLE}`,
      size: "1024x1024",
      n: 1,
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status}: ${body.slice(0, 200)}`);
  }
  const json = await res.json();
  const item = json.data?.[0];
  let buf;
  if (item?.b64_json) {
    buf = Buffer.from(item.b64_json, "base64");
  } else if (item?.url) {
    const imgRes = await fetch(item.url);
    buf = Buffer.from(await imgRes.arrayBuffer());
  } else {
    throw new Error("响应中既没有 b64_json 也没有 url");
  }
  await sharp(buf).resize(512, 512, { fit: "cover" }).webp({ quality: 82 }).toFile(dest);
  const sec = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`✅ ${k}.webp (${sec}s)`);
}

let nextIdx = 0;
let ok = 0;
let fail = 0;

async function worker() {
  while (nextIdx < queue.length) {
    const k = queue[nextIdx++];
    try {
      await generateOne(k);
      ok += 1;
    } catch (e) {
      fail += 1;
      console.error(`❌ ${k}: ${e.message}`);
    }
  }
}

console.log(`🎨 开始生成 ${queue.length} 张五十音助记图（模型：${MODEL}，并发：${concurrency}）...`);
await Promise.all(Array.from({ length: Math.min(concurrency, queue.length) }, worker));
console.log(`\n完成：成功 ${ok} 张，失败 ${fail} 张`);
if (fail > 0) process.exit(1);
