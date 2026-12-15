#!/usr/bin/env node
/**
 * 为全站所有尚未配图的 133 个词（96 个全新 Pre-N5 过渡词 + 37 个 N5 核心拓展词 n5-13..18）
 * 逐一生成专属海街动漫绘本插画（public/art/words/<id>.webp，512x512），并自动同步 src/data/wordArt.ts！
 *
 * 用法：$env:IMAGE_API_KEY="..."; node scripts/gen-missing-word-art.mjs [--force]
 */
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT_DIR = path.join(ROOT, "public/art/words");
const WORD_ART_TS = path.join(ROOT, "src/data/wordArt.ts");
const API_BASE = process.env.IMAGE_API_BASE || "http://localhost:52759/v1";
const API_KEY = process.env.IMAGE_API_KEY;
const FORCE = process.argv.includes("--force");
const CONCURRENCY = Math.max(1, Number(process.env.CONCURRENCY || 5));

if (!API_KEY) {
  console.error("❌ 缺少环境变量 IMAGE_API_KEY");
  process.exit(1);
}

const STYLE =
  "Sunlit Japanese coastal anime slice-of-life picture-book illustration, soft painterly pastel summer palette, warm natural lighting, clean expressive cel shading, clear iconic single subject centered in frame so a beginner instantly recognizes its meaning, zero text, no letters, no numbers, no Japanese characters, no speech bubbles, no watermark, square 1:1 composition";

const PROMPTS = {
  // ===== pre-01: 平假名 2 拍自然词 =====
  "w-pre-hana": "A vibrant blooming bouquet of colorful Japanese coastal cosmos and hydrangeas glistening in morning sunlight",
  "w-pre-yama": "A majestic lush emerald green Japanese mountain rising gracefully under fluffy white summer clouds and blue sky",
  "w-pre-kawa": "A sparkling crystal-clear Japanese river winding gently over smooth pebbles lined with weeping willows and sunshine",
  "w-pre-hoshi": "A dazzling cluster of golden twinkling stars shining brightly in a deep sapphire Japanese night sky above a peaceful hill",
  "w-pre-tsuki": "A luminous glowing full golden crescent moon floating serenely above calm dark-blue ocean ripples and soft twilight clouds",
  "w-pre-haru": "Soft pastel pink cherry blossoms blooming abundantly along a sunny riverside walk with fluttering sakura petals and warm spring sunlight",
  "w-pre-aki": "Brilliant crimson and golden Japanese autumn maple leaves drifting gently over a peaceful temple stone path in warm amber afternoon light",
  "w-pre-fuyu": "A cozy sparkling Japanese winter morning with fresh white snow blanketing a wooden roof, tiny cute snowman, and crisp pale-blue sky",

  // ===== pre-02: 长音・促音・拨音真词 =====
  "w-pre-obaasan": "A warm kind smiling Japanese grandmother with silver bun hair wearing a pastel apron serving steaming tea on a sunlit wooden veranda",
  "w-pre-ojiisan": "A cheerful friendly Japanese grandfather wearing a straw sunhat tending potted bonsai plants in a sunny seaside garden",
  "w-pre-kitte": "A charming close-up of colorful vintage Japanese postage stamps featuring miniature whales and sakura blossoms arranged neatly on a sunlit wooden desk",
  "w-pre-nikki": "A cozy open cream-paper diary notebook with a tiny whale bookmark, pastel fountain pen, and dried pressed flower beside a sunlit window",
  "w-pre-gakki": "A sunlit Japanese music room corner displaying a glossy acoustic guitar, miniature brass trumpet, and wooden violin resting peacefully",
  "w-pre-ippai": "A joyful woven picnic basket overflowing abundantly to the brim with fresh colorful peaches, strawberries, wildflowers, and ribbons in bright sunshine",
  "w-pre-kissaten": "A nostalgic cozy retro Japanese kissaten coffee parlor with warm amber pendant lamps, velvet booths, siphon coffee pot, and sunlit lace curtains",
  "w-pre-yuubinkyoku": "A charming sunlit Japanese neighborhood post office with an iconic bright-red cylindrical mailbox standing beside blooming blue hydrangeas",

  // ===== pre-03: 浊音・半浊音・拗音高频词 =====
  "w-pre-ringo": "A glossy bright crimson red apple with fresh green leaf and sparkling morning dewdrops sitting on a sunlit wooden windowsill",
  "w-pre-tamago": "Two fresh smooth cream-colored eggs and a golden soft-boiled egg halved neatly in a cute pastel ceramic bowl on a sunlit kitchen counter",
  "w-pre-kaban": "A cute pastel-blue Japanese school satchel backpack adorned with a tiny whale keychain resting on a sunlit wooden bench",
  "w-pre-gyuunyuu": "A classic retro Japanese glass milk bottle filled with frosty fresh white milk topped with a colorful paper cap on a sunny breakfast table",
  "w-pre-jisho": "A neat thick clothbound pastel-blue Japanese dictionary book standing beside colorful paper tabs and a brass bookmark on a sunlit study desk",
  "w-pre-byouin": "A clean welcoming sunlit Japanese seaside clinic building with white walls, a gentle green garden courtyard, and bright reassuring morning sky",
  "w-pre-ryokan": "A serene traditional Japanese wooden hot-spring ryokan inn with sliding shoji doors, warm glowing paper lanterns, and steaming outdoor stone bath",
  "w-pre-pikapika": "A sparkling spotless polished wooden school desk and gleaming glass window bursting with cute twinkling golden shine stars in bright morning sun",

  // ===== pre-04: 片假名美食饮品 =====
  "w-pre-aisu": "A dreamy pastel double-scoop vanilla and strawberry ice cream cone with colorful sprinkles held against a bright summer coastal blue sky",
  "w-pre-keeki": "A luscious Japanese strawberry shortcake slice layered with fluffy white whipped cream and glossy red strawberries on a delicate ceramic plate",
  "w-pre-juusu": "A refreshing tall glass of vibrant golden orange juice with ice cubes, citrus slice, and striped straw sparkling in seaside sunshine",
  "w-pre-purin": "A classic wobbly golden Japanese custard pudding topped with glossy caramel sauce, whipped cream swirl, and a bright red cherry in a retro glass dish",
  "w-pre-chokoreeto": "Glossy rich dark and milk chocolate bars and cute heart-shaped chocolate truffles arranged artfully on a pastel lace doily in warm cafe light",
  "w-pre-sandoicchi": "Freshly cut triangular Japanese egg-salad and strawberry-cream sandwiches wrapped neatly on a sunlit wooden picnic plate",
  "w-pre-hanbaagaa": "A mouthwatering juicy gourmet burger stacked with toasted sesame bun, melted cheese, crisp lettuce, and ripe tomato on a sunny diner basket",
  "w-pre-miruku": "A cozy white ceramic pitcher pouring silky creamy fresh milk into a warm cafe mug on a sunlit wooden seaside counter",

  // ===== pre-05: 片假名日本街头旅行 =====
  "w-pre-kamera": "A stylish retro silver-and-leather Japanese film camera with shiny glass lens resting beside coastal seashells on a sunny wooden railing",
  "w-pre-anime": "A dreamy sunlit Japanese animator desk with colorful pastel character sketchbooks, colored pencils, and glowing sky-blue ocean outside the window",
  "w-pre-basu": "A cute retro sky-blue and cream Japanese coastal route bus cruising along a sunlit seaside road lined with palm trees and ocean waves",
  "w-pre-hoteru": "A welcoming sunlit white coastal boutique hotel with breezy balconies, blue awnings, and potted flowers overlooking a sparkling harbor",
  "w-pre-toire": "A spotless bright modern Japanese minimalist restroom vanity with fresh flowers, fluffy pastel towels, clean ceramic sink, and warm sunlight",
  "w-pre-sumaho": "A sleek pastel-blue smartphone with a cute tiny whale phone charm resting on a sunlit seaside cafe table beside iced tea",
  "w-pre-takushii": "A charming retro yellow-and-white Japanese city taxi cab with glowing roof lantern parked neatly on a sunny coastal boulevard",
  "w-pre-konbini": "A cheerful warmly lit Japanese corner convenience store at golden twilight with neat glowing glass storefront and pastel awning",

  // ===== pre-06: 零语法日常寒暄 =====
  "w-pre-hai": "A bright cheerful anime student nodding enthusiastically with a sparkling happy smile and thumbs-up gesture in sunny coastal light",
  "w-pre-iie": "A gentle polite anime friend smiling softly while waving one hand modestly side-to-side in a friendly 'no need to worry' gesture",
  "w-pre-arigatou-casual": "Two happy anime friends smiling warmly on a sunlit cherry-blossom path as one hands over a cute small wrapped gift with golden sparkles",
  "w-pre-gomen": "An adorable apologetic anime student pressing both palms together politely with a sincere shy expression and soft blush in warm light",
  "w-pre-matane": "A cheerful anime friend turning back along a golden sunset seaside road waving goodbye warmly with fluttering hair",
  "w-pre-itadakimasu": "A joyful anime character pressing both hands together warmly in front of a colorful homemade Japanese bento lunchbox before eating",
  "w-pre-gochisousama": "A deeply satisfied smiling anime character holding hands together peacefully beside neat empty ceramic bowls after a delicious Japanese meal",
  "w-pre-oyasumi": "A peaceful cozy Japanese bedroom at twilight with a glowing crescent moon outside, soft starry nightlight, and fluffy sky-blue pillow",

  // ===== pre-07: 颜色与数字 1~4 =====
  "w-pre-aka": "A vivid artistic arrangement of pure crimson red objects: red Japanese maple leaf, glossy red apple, and scarlet silk ribbon in bright sunlight",
  "w-pre-shiro": "A luminous serene collection of pure snow-white objects: white lily petals, fluffy cotton cloud, and white porcelain cup in crisp morning light",
  "w-pre-kuro": "A sleek aesthetic arrangement of pure jet-black objects: glossy black cat silhouette, obsidian stone, and black velvet ribbon on warm wood",
  "w-pre-kiiro": "A joyful radiant arrangement of pure sunshine-yellow objects: blooming sunflower, fresh lemon, and golden dandelion petals in warm sunlight",
  "w-pre-ichi": "A cheerful cute anime hand holding up exactly ONE index finger clearly in bright sunlight beside a single shiny red cherry",
  "w-pre-ni": "A cheerful cute anime hand making a clear TWO-finger peace sign in bright coastal sunlight beside two cute yellow ducklings",
  "w-pre-san": "A cheerful cute anime hand holding up exactly THREE fingers clearly in bright sunlight beside three colorful pastel macaron cookies",
  "w-pre-yon": "A cheerful cute anime hand holding up exactly FOUR fingers clearly in bright sunlight beside four blooming pink sakura blossoms",

  // ===== pre-08: 情绪小词与「ですね」 =====
  "w-pre-sugoi": "A dazzled excited anime student with huge sparkling starry eyes clapping in pure amazement at a brilliant rainbow over the coastal sea",
  "w-pre-samui": "A cute anime character wrapped snugly in a thick knitted scarf puffing tiny white breath clouds on a crisp frosty Japanese winter morning",
  "w-pre-nemui": "A cute sleepy anime student yawning softly with half-closed eyes resting cheek on a sunlit wooden desk beside a cozy warm mug",
  "w-pre-yasashii": "A heartwarming anime scene of a gentle smiling girl holding an umbrella tenderly over a tiny stray kitten during a soft spring drizzle",
  "w-pre-omoshiroi": "Two anime friends laughing joyfully together while reading a colorful illustrated comic book on a sunny tatami porch",
  "w-pre-atarashii": "A crisp brand-new gleaming pair of sky-blue sneakers and fresh wrapped parcel sparkling with tiny golden stars on a sunny doorstep",
  "w-pre-hayai": "A sleek gleaming Japanese bullet train streaking swiftly past sunlit coastal hills with dynamic pastel wind-speed trails",
  "w-pre-ookii": "An enormous gigantic adorable fluffy blue whale plush towering playfully beside a tiny teacup in a sunny coastal room",

  // ===== pre-09: 随身物品与点单 =====
  "w-pre-kudasai": "A polite cheerful customer pointing gently toward a pastry showcase while a friendly smiling Japanese cafe clerk reaches for a boxed cake",
  "w-pre-chizu": "A charming folded pastel illustrated coastal town tourist map spread open on a sunlit wooden table with a tiny brass compass",
  "w-pre-kasa": "A pretty translucent sky-blue vinyl Japanese umbrella with curved wooden handle catching sparkling sunlit raindrops",
  "w-pre-okane": "A cute pastel-blue Japanese clasp coin purse opened neatly on a sunlit wooden counter beside gleaming silver and gold coins",
  "w-pre-megane": "A stylish pair of delicate round tortoiseshell eyeglasses resting neatly beside an open hardcover book in warm afternoon sunlight",
  "w-pre-tokei": "A charming vintage pastel wristwatch and classic round analog desk clock gleaming gently in bright morning sunlight",
  "w-pre-pen": "A sleek navy-and-gold Japanese fountain pen resting gracefully across a cream stationery sheet on a sunlit wooden desk",
  "w-pre-nooto": "A neat stack of colorful Japanese pastel spiral notebooks with cute tiny whale stickers on a bright study desk",

  // ===== pre-10: 日语语序与纯假名动词 =====
  "w-pre-boku": "A cheerful friendly anime boy in a casual coastal summer shirt smiling warmly and pointing gently to himself by a sunlit harbor railing",
  "w-pre-machi": "A panoramic sunlit Japanese seaside town with quaint tiled roofs, winding flower-lined lanes, electric tram, and sparkling ocean bay",
  "w-pre-mori": "A magical sun-dappled Japanese emerald forest with tall cedar trees, soft shafts of golden sunlight, mossy path, and fluttering butterflies",
  "w-pre-hoshii": "An adorable anime character gazing eagerly with sparkling starry eyes through a sunlit shop window at a cute plush blue whale toy",
  "w-pre-aruku": "A happy anime traveler strolling leisurely forward along a sunlit coastal boardwalk beside sparkling ocean waves and blooming hydrangeas",
  "w-pre-hashiru": "An energetic anime student running briskly mid-stride along a sunny cherry-blossom coastal road with hair and ribbon flying in the breeze",
  "w-pre-warau": "A radiant anime friend throwing head back in pure bright happy laughter with curved joyful eyes surrounded by warm golden sunlight",
  "w-pre-asobu": "Two joyful anime children playfully flying a colorful whale kite together on a breezy sunlit coastal meadow overlooking the sea",

  // ===== pre-11: 象形汉字启蒙（上：自然与身体） =====
  "w-pre-hi-fire": "A cozy glowing golden-orange campfire flame dancing brightly on coastal pebbles at twilight with warm floating embers",
  "w-pre-tsuchi": "Rich warm earthy garden soil cupped gently in a sunlit terracotta pot with a tiny fresh green sprout emerging peacefully",
  "w-pre-ki": "A grand lush sunlit Japanese tree with sturdy brown trunk and sprawling emerald-green leafy canopy standing on a grassy hill",
  "w-pre-hi": "A brilliant radiant golden morning sun rising cleanly above a calm turquoise coastal horizon with warm glowing sunbeams",
  "w-pre-tsuki-kanji": "A serene glowing golden crescent moon suspended clearly in a velvety twilight indigo sky over calm coastal silhouettes",
  "w-pre-me": "An artistic luminous close-up of a sparkling sapphire-blue anime eye reflecting bright summer clouds and sunlight",
  "w-pre-kuchi": "A warm charming anime close-up of a cheerful bright smiling mouth holding a sweet strawberry in soft sunlit pastel style",
  "w-pre-te": "An expressive warm close-up of an open gentle hand reaching upward to catch drifting pale-pink cherry blossom petals in sunlight",

  // ===== pre-12: 高频汉字启蒙（下：生活与 N5 直通车） =====
  "w-pre-hon": "A cozy stack of colorful hardcover storybooks with one book opened flat on a sunlit wooden window bench beside a teacup",
  "w-pre-hito": "A warm cheerful group of friendly diverse Japanese townspeople walking and smiling together along a sunlit seaside promenade",
  "w-pre-kuruma": "A cute retro mint-green compact Japanese hatchback car parked neatly along a sunny coastal road overlooking blue ocean waves",
  "w-pre-hana-kanji": "A single large radiant pink cherry blossom and white daisy cluster blooming crisply in bright morning dew and sunshine",
  "w-pre-hoshi-kanji": "A gleaming bright five-pointed shooting star streaking across a clear starry indigo night sky over a quiet seaside lighthouse",
  "w-pre-kawa-kanji": "A clear sparkling turquoise Japanese stream flowing smoothly in three gentle sunlit ripples beneath a wooden footbridge",
  "w-pre-yama-kanji": "A crisp iconic silhouette of three layered sunlit emerald-and-blue mountain peaks rising proudly under a clear azure sky",
  "w-pre-ookii-kanji": "A whimsical sunlit comparison showing a giant massive hot-air balloon towering proudly above tiny seaside cottages and blue waves",

  // ===== n5-13 ~ n5-18: N5 核心拓展词（补齐全站 255/255 一词一图！） =====
  "w-ikura": "A curious smiling shopper pointing gently at a cute handmade ceramic mug with a blank hanging price tag in a sunlit coastal craft shop",
  "w-en": "Gleaming Japanese yen coins with intricate floral reliefs sparkling cleanly on a sunlit woven bamboo tray in a traditional shop",
  "w-hyaku": "A neat gleaming silver coin shining brightly beside a cozy pastel Japanese bakery basket of fresh melonpan rolls",
  "w-sen": "A crisp pastel-blue folded gift envelope tied with a traditional red-and-white mizuhiki knot resting on a sunlit wooden counter",
  "w-onegaishimasu": "A polite smiling customer offering a gentle warm bow across a sunlit Japanese cafe counter while ordering coffee",
  "w-kaikei": "A neat wooden Japanese cafe check tray holding a small folded receipt and brass bell on a sunlit counter beside a potted flower",
  "w-nanji": "A charming sunlit European-style town clock tower overlooking a Japanese coastal harbor with pigeons gliding past",
  "w-han": "A crisp sunlit analog wall clock showing the hands clearly pointing to the half-hour mark beside a steaming morning coffee cup",
  "w-nanyoubi": "A cute pastel wooden Japanese weekly desk planner laid open with colorful tiny weather stickers on a sunny desk",
  "w-yasumi": "A relaxing sunlit hammock strung between seaside pine trees with an open novel, straw hat, and chilled lemonade overlooking blue ocean",
  "w-kara": "A sunny coastal railway starting station platform with a bright departure signal glowing and ocean rails stretching forward",
  "w-made": "A charming scenic wooden coastal pier ending at a sunlit white lighthouse overlooking the vast sparkling turquoise horizon",
  "w-kore": "A close-up POV of an anime hand holding a cute gleaming glazed ceramic teacup right in front of the viewer in bright sunlight",
  "w-sore": "A warm cafe scene showing a smiling friend holding a colorful pastel pastry box across a small sunlit wooden table",
  "w-are": "A picturesque coastal viewpoint where a cheerful traveler points far across the blue bay toward a distant white hilltop lighthouse",
  "w-dore": "A delightful bakery tray displaying three different colorful cakes (strawberry, matcha, chocolate) in bright window light as someone chooses",
  "w-koko": "A sunny coastal stone terrace right under the viewer's feet with a cute blue-ribbon picnic blanket laid neatly overlooking the sea",
  "w-doko": "A charming whimsical sunlit Japanese coastal crossroads with rustic wooden directional signpost arrows pointing toward beach, station, and hills",
  "w-arimasu": "A sunlit wooden table peacefully displaying a ceramic flower vase, stacked books, and a green teapot in clear afternoon light",
  "w-imasu": "A cozy sunlit garden bench where a friendly anime girl and a fluffy calico cat sit happily together under blooming cherry blossoms",
  "w-neko": "An irresistibly adorable fluffy calico Japanese cat curling happily on a sunlit stone coastal wall beside blue hydrangeas",
  "w-inu": "A super cheerful golden Shiba Inu puppy wagging its fluffy tail excitedly on a sunny Japanese coastal grass park",
  "w-kouen": "A peaceful sunlit Japanese neighborhood park with wooden benches, blooming cherry trees, gently turning fountain, and blue sky",
  "w-heya": "A bright cozy Japanese anime bedroom with sunlit tatami floor, low wooden desk, sheer fluttering curtains, and ocean view outside",
  "w-ue": "A cute fluffy orange kitten perched happily RIGHT ON TOP of a sunlit wooden stack of hardcover books",
  "w-shita": "A playful cute puppy peeking adorably from UNDERNEATH a sunlit wooden park bench surrounded by fallen sakura petals",
  "w-naka": "An adorable fluffy white kitten peeking happily from INSIDE an open woven picnic basket lined with sky-blue gingham cloth",
  "w-mae": "A cheerful cyclist waving warmly right IN FRONT of a charming sunlit seaside wooden cafe entrance with blue curtains",
  "w-ushiro": "A scenic view of a cute traditional wooden Japanese house with tall lush green bamboo trees rising RIGHT BEHIND it",
  "w-tonari": "Two cozy seaside wooden cottages — a sky-blue bakery and a warm cream bookstore — standing snugly SIDE BY SIDE along a sunny lane",
  "w-tsukue": "A neat warm wooden Japanese school study desk bathed in golden window sunlight with an open notebook and pastel pencil case",
  "w-kazoku": "A heartwarming sunlit Japanese family (parents and two smiling children) enjoying a joyful picnic together under blooming sakura trees by the sea",
  "w-hitori": "A peaceful serene anime traveler sitting alone happily on a sunlit coastal cliff bench sketching the sparkling blue ocean",
  "w-futari": "Two happy best friends walking side by side sharing headphones along a sunlit cherry-blossom coastal promenade",
  "w-hitotsu": "One single glossy fresh red ripe apple resting cleanly centered on a white ceramic dish in crisp morning sunshine",
  "w-futatsu": "Two matching adorable glossy pastel strawberry-cream cupcakes sitting side by side on a sunlit porcelain plate",
  "w-ikutsu": "A cute woven fruit basket filled with a handful of colorful fresh Japanese tangerines resting on a sunny wooden kitchen table",
};

mkdirSync(OUT_DIR, { recursive: true });
const entries = Object.entries(PROMPTS).filter(([id]) => FORCE || !existsSync(path.join(OUT_DIR, `${id}.webp`)));

async function generateOne([id, desc]) {
  const dest = path.join(OUT_DIR, `${id}.webp`);
  const t0 = Date.now();
  const attempts = ["gpt-image-2.6", "gpt-image-2.6", "gpt-image-2.5"];
  let lastErr;
  for (let a = 0; a < attempts.length; a++) {
    const m = attempts[a];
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
      await sharp(buf).resize(512, 512, { fit: "cover" }).webp({ quality: 84 }).toFile(dest);
      console.log(`✅ ${id}.webp [${m}] (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
      return;
    } catch (e) {
      lastErr = e;
      if (a < attempts.length - 1) await new Promise((r) => setTimeout(r, 3000));
    }
  }
  throw lastErr;
}

function syncWordArtTs() {
  const ids = readdirSync(OUT_DIR)
    .filter((f) => f.endsWith(".webp"))
    .map((f) => f.replace(/\.webp$/, ""))
    .sort();
  const lines = [
    "/**",
    ` * 全站核心词专属海街动漫插画映射（共 ${ids.length} 张：public/art/words/<id>.webp）。`,
    " * 由 scripts/gen-missing-word-art.mjs 自动同步，覆盖 Pre-N5 过渡课 + N5~N3 全部词条。",
    " */",
    "",
    "const GENERATED_WORD_IDS = new Set([",
    ...ids.map((id) => `  ${JSON.stringify(id)},`),
    "]);",
    "",
    "export function getWordArt(wordId: string): string | undefined {",
    "  return GENERATED_WORD_IDS.has(wordId) ? `/art/words/${wordId}.webp` : undefined;",
    "}",
    "",
  ];
  writeFileSync(WORD_ART_TS, lines.join("\n"), "utf8");
  console.log(`📝 已同步 ${path.relative(ROOT, WORD_ART_TS)}（共 ${ids.length} 张一词一图映射）`);
}

console.log(`🎨 开始批量生成 ${entries.length} 张全站一词一图专属海街插画（并发 ${CONCURRENCY}）...`);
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
syncWordArtTs();
console.log(`\n🎉 完成：新生成 ${ok} 张，失败 ${fail} 张`);
if (fail > 0) process.exit(1);
