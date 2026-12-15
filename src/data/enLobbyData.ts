import type { GalCharId, GalOutfit } from "@/data/galgameData";
import type { GlossaryEntry } from "@/data/galgameGlossary";
import type { LobbyInteractionKind } from "@/data/lobbyWardrobe";
type AppLocale = "zh" | "en";

export const EN_CHAR_NAME: Record<GalCharId, string> = {
  shio: "Shio",
  phoebe: "Phoebe",
};

export const EN_SCENE_SHORT: Record<GalOutfit, string> = {
  default: "Classic",
  school: "Academy",
  cafe: "Seaside Cafe",
  yukata: "Summer Yukata",
};

export const EN_GLOSSARY_REGISTER: Record<GlossaryEntry["register"], string> = {
  动漫口语: "Anime Casual",
  日常礼貌: "Polite",
  商务敬语: "Keigo",
  潜台词: "Subtext",
  文化实景: "Culture",
};

/** 48 套大厅换装的英文名称与英文台词翻译（覆盖全部 4 场景 × 2 角色 × 6 造型） */
export const EN_WARDROBE_DATA: Record<string, { name: string; en: string }> = {
  // ===== 01 Station / default =====
  "default-shio-0": {
    name: "Starlight Whale Maid",
    en: "Hi there, I'm Shio! Leave the seaside town tour to me!",
  },
  "default-shio-1": {
    name: "Sea-Breeze Sailor Dress",
    en: "Ta-da! Sea-breeze sailor dress—does this straw hat look cute on me too?",
  },
  "default-shio-2": {
    name: "Cream Knit Cardigan",
    en: "Hehe, this little whale pouch is my favorite~ Look, it's super squishy!",
  },
  "default-shio-3": {
    name: "Clear-Sky Denim Overalls",
    en: "All set to head out! Let's explore the seaside shopping street today!",
  },
  "default-shio-4": {
    name: "Seaside Jr. Conductor",
    en: "All aboard! The train bound for Shiomi Station is departing shortly!",
  },
  "default-shio-5": {
    name: "Spring-Rain Clear Cape",
    en: "A little rain won't stop us! Let's share this clear umbrella together♪",
  },
  "default-phoebe-0": {
    name: "Classic Seaside Dress",
    en: "Nice to meet you, I'm Phoebe. Let's make today a wonderful day.",
  },
  "default-phoebe-1": {
    name: "Sunflower Sunhat Dress",
    en: "I picked a basket of sunflowers. Shall we decorate the room with them?",
  },
  "default-phoebe-2": {
    name: "Sea-Salt Sailor Stripes",
    en: "Is this how you do a seaside salute? The ocean breeze feels so refreshing.",
  },
  "default-phoebe-3": {
    name: "Cream Sweater & Beret",
    en: "Hehe, fluffy knitwear feels so calming. Let's take a short breather together.",
  },
  "default-phoebe-4": {
    name: "Station Jr. Conductor",
    en: "Tickets, please. Let's enjoy another safe and smooth ride today!",
  },
  "default-phoebe-5": {
    name: "Sakura Spring Trench",
    en: "The spring wind is catching my coat... oh, my beret almost flew away, hehe.",
  },

  // ===== 02 Academy / school =====
  "school-shio-0": {
    name: "Sakura Sailor Uniform",
    en: "Changed into my sailor uniform! Let's do after-school drills on the rooftop!",
  },
  "school-shio-1": {
    name: "Sakura Knit Sweater",
    en: "Morning! Grabbed my pink whale bag—full sprint before the bell rings!",
  },
  "school-shio-2": {
    name: "Academy Ribbon Blazer",
    en: "Hehe, don't I look a bit like an honor student in this blazer?",
  },
  "school-shio-3": {
    name: "Club Track Jacket",
    en: "Alright, after-school club time! Let's crush the vocab quiz at full power!",
  },
  "school-shio-4": {
    name: "Choir Club Uniform",
    en: "La-la-la~♪ Let's practice pronunciation by singing in the music room after class!",
  },
  "school-shio-5": {
    name: "School Festival Sakura",
    en: "Welcome back♪ Here's our school festival special parfait, packed with love!",
  },
  "school-phoebe-0": {
    name: "Academy Keigo Mentor",
    en: "Putting on a uniform really helps focus the mind. Let's do our best in class today.",
  },
  "school-phoebe-1": {
    name: "Cream Academy Vest",
    en: "I bookmarked today's key grammar right here. Let's go over it together.",
  },
  "school-phoebe-2": {
    name: "Winter Sakura Sailor",
    en: "A slightly chilly morning, isn't it? Tying on a sakura ribbon warms the heart.",
  },
  "school-phoebe-3": {
    name: "Library Prefect Blazer",
    en: "Quiet in the library, please... hehe, I found a wonderful book to recommend to you.",
  },
  "school-phoebe-4": {
    name: "Art Club Beret Dress",
    en: "I'm painting the seaside town sunset. Would you mind modeling for me?",
  },
  "school-phoebe-5": {
    name: "Festival Starlight Cape",
    en: "Welcome to the school festival stage! Let's make memories that shine like starlight.",
  },

  // ===== 03 Cafe / cafe =====
  "cafe-shio-0": {
    name: "Sea-Breeze Cafe Apron",
    en: "Welcome in! Give Shio's signature house blend a try!",
  },
  "cafe-shio-1": {
    name: "Caramel Latte Beret",
    en: "Thanks for waiting! One special latte with whale latte art, coming right up♪",
  },
  "cafe-shio-2": {
    name: "Strawberry Patissier",
    en: "Ta-da! Freshly baked strawberry shortcake—I wanted you to have the very first bite!",
  },
  "cafe-shio-3": {
    name: "Mint Soda Waitress",
    en: "Cheers with fizzy ocean cream soda! It'll blow all your study fatigue away!",
  },
  "cafe-shio-4": {
    name: "Classic British Tearoom",
    en: "Hehe, I'm pouring black tea extra gracefully today♪ How does it taste?",
  },
  "cafe-shio-5": {
    name: "Pudding Honey Sweater",
    en: "I just wrote today's specials on the board! Let's share a silky caramel pudding!",
  },
  "cafe-phoebe-0": {
    name: "Pour-Over Cafe Apron",
    en: "Thank you for waiting. Please take your time and enjoy this freshly brewed coffee.",
  },
  "cafe-phoebe-1": {
    name: "Cream Pastry Chef",
    en: "The strawberry cupcakes turned out wonderfully! Please have one if you'd like.",
  },
  "cafe-phoebe-2": {
    name: "Caramel Mocha Barista",
    en: "When you pour the hot water slowly, the rich aroma of mocha blooms right out.",
  },
  "cafe-phoebe-3": {
    name: "Sea-Salt Gelato Dress",
    en: "Double scoop of sea-salt vanilla and strawberry. Say 'ahh'—care for a taste?",
  },
  "cafe-phoebe-4": {
    name: "Matcha Teahouse Kimono",
    en: "Thank you for waiting. Please enjoy this bowl of matcha whisked with care.",
  },
  "cafe-phoebe-5": {
    name: "Violet Afternoon Tea",
    en: "Time for a relaxing afternoon tea. Wishing you a truly lovely afternoon.",
  },

  // ===== 04 Fireworks / yukata =====
  "yukata-shio-0": {
    name: "Deep-Sea Summer Yukata",
    en: "Hehe, does this yukata suit me? Let's watch tons of fireworks together tonight!",
  },
  "yukata-shio-1": {
    name: "Sakura Goldfish Yukata",
    en: "Look, look! Huge haul from goldfish scooping! Oh—the fireworks are starting too!",
  },
  "yukata-shio-2": {
    name: "Hydrangea Night Yukata",
    en: "Fanning gently~♪ The night breeze at a summer festival always makes my heart race!",
  },
  "yukata-shio-3": {
    name: "Snow Morning-Glory Yukata",
    en: "This glossy candy apple is super sweet! Come on, let's split it half and half♪",
  },
  "yukata-shio-4": {
    name: "Taisho Roman Hakama",
    en: "How do I look in a retro hakama? Twirling this paper parasol feels so breezy!",
  },
  "yukata-shio-5": {
    name: "Starlight Festival Gown",
    en: "A sky full of stars and fireworks... hey, promise we'll come back here next summer too!",
  },
  "yukata-phoebe-0": {
    name: "Starlight Night Yukata",
    en: "The summer night breeze feels lovely. Wearing a yukata makes me a tiny bit shy.",
  },
  "yukata-phoebe-1": {
    name: "Sunflower Festival Yukata",
    en: "A sunflower yukata really lifts the spirit. Here, cool down with this fan.",
  },
  "yukata-phoebe-2": {
    name: "Pink Sakura Yukata",
    en: "The lantern glow is so gentle... shall we hold hands so we don't get separated in the crowd?",
  },
  "yukata-phoebe-3": {
    name: "Wisteria Star Yukata",
    en: "Whoa... those giant fireworks blooming in the night sky look just like wisteria blossoms.",
  },
  "yukata-phoebe-4": {
    name: "Taisho Crimson Hakama",
    en: "Wearing a crimson Taisho hakama makes me stand a little taller. Stay by my side tonight too.",
  },
  "yukata-phoebe-5": {
    name: "Fox-Mask Festival Happi",
    en: "A festival happi coat makes me a bit shy... hup, wasshoi! Did I cheer it right?",
  },
};

export const EN_INTERACTION_LINES: Record<
  GalCharId,
  Record<LobbyInteractionKind, { label: string; en: string }>
> = {
  shio: {
    pat: {
      label: "Headpat",
      en: "W-Whoa, sudden headpats are totally unfair! ...Okay, maybe just a tiny bit longer?",
    },
    praise: {
      label: "Praise",
      en: "Hehe, if you compliment me that much I'll blush! I picked this outfit just for you♪",
    },
    snack: {
      label: "Treat",
      en: "Yay, sweet treats! Nom nom... mmm, pure bliss! Thank you so much!",
    },
    cheer: {
      label: "Cheer",
      en: "You're going to nail today's Japanese! Shio's right here cheering you on!",
    },
  },
  phoebe: {
    pat: {
      label: "Headpat",
      en: "Eek... are you patting my head? Hehe, somehow it makes me feel completely at ease.",
    },
    praise: {
      label: "Praise",
      en: "Oh my, hearing it suits me makes me so happy! Which outfit would you like to see next?",
    },
    snack: {
      label: "Treat",
      en: "My, thank you for such a lovely treat! Let me brew some tea so we can enjoy it together.",
    },
    cheer: {
      label: "Cheer",
      en: "No need to rush—one step at a time is plenty. Phoebe will gladly guide your study today.",
    },
  },
};

/** 首页 DAILY 每日精听 18 条权威词条的英文释义 */
export const EN_DAILY_GLOSSARY: Record<string, string> = {
  "こんにちは": "Hello (daytime greeting)",
  "お隣さん": "Next-door neighbor (warm polite)",
  "ようこそ": "Welcome to...",
  "はじめまして": "Nice to meet you (first time)",
  "〜と申します": "My name is... (humble formal)",
  "よろしくお願いします": "Nice to meet you / Please take care of me",
  "お先に失礼します": "Excuse me for leaving first",
  "A は B が好きです": "A likes B",
  "桜": "Cherry blossoms (symbol of new beginnings)",
  "海・海辺": "The ocean / Seaside",
  "電車・ホーム": "Train / Station platform",
  "めちゃくちゃ": "Super / Insanely / Extremely",
  "熱い vs 暑い": "Hot (food/water) vs Hot (weather)",
  "お冷や": "Ice water (at ramen shops & cafes)",
  "暖簾": "Shop entrance curtain (noren)",
  "〜をください": "Please give me...",
  "レジ袋・大丈夫です": "Shopping bag / No thanks, I'm fine",
  "温めますか・そのままで": "Heat it up? / As-is, please",
};

/** 课堂自动生成的测验题干 & 标签英化映射 */
const EN_QUIZ_QUESTIONS: Record<string, string> = {
  "这个假名怎么读？": "How is this kana pronounced?",
  "听发音，选出对应的假名": "Listen and pick the matching kana",
  "选出读作这个音的假名": "Pick the kana for this sound",
  "仔细听，是哪一个？": "Listen closely — which word is it?",
  "这个词是什么意思？": "What does this word mean?",
  "用日语怎么说？": "How do you say this in Japanese?",
  "听发音，选出你听到的词": "Listen and pick the word you hear",
  "这句话是什么意思？": "What does this sentence mean?",
  "填入正确的词，补全句子": "Fill in the blank to complete the sentence",
  "这时怎么回复最地道自然？": "Which reply sounds most natural here?",
  "听发音，选出正确答案": "Listen and pick the right answer",
  "根据刚才的对话回答": "Answer based on the dialogue",
};

const EN_QUIZ_TAGS: Record<string, string> = {
  平假名: "Hiragana",
  片假名: "Katakana",
  听音选平假名: "Audio → Hiragana",
  听音选片假名: "Audio → Katakana",
  听音辨词: "Audio Match",
  "助词 / 句型填空": "Particle / Grammar Fill",
  原声听辨: "Listening Check",
  进阶精练: "Practice Drill",
  剧情理解: "Dialogue Check",
};

export function locQuizQuestion(q: string, locale: AppLocale): string {
  if (locale !== "en") return q;
  return EN_QUIZ_QUESTIONS[q] ?? q;
}

export function locQuizTag(tag: string | undefined, locale: AppLocale): string | undefined {
  if (!tag || locale !== "en") return tag;
  if (EN_QUIZ_TAGS[tag]) return EN_QUIZ_TAGS[tag];
  if (tag.startsWith("句型 · ")) return `Pattern · ${tag.slice(5)}`;
  return tag;
}
