export interface HangulMission {
  id: string;
  targetChar: string;
  initial: string;
  vowel: string;
  final: string;
  meaning: string;
  wordExample: string;
  wordMeaning: string;
  emoji: string;
  hint: string;
}

export const STARTER_INITIALS = ["ㄱ", "ㄴ", "ㄷ", "ㄹ", "ㅁ", "ㅂ", "ㅅ", "ㅇ", "ㅈ", "ㅋ", "ㅍ", "ㅎ"];
export const STARTER_VOWELS = ["ㅏ", "ㅓ", "ㅗ", "ㅜ", "ㅡ", "ㅣ", "ㅑ", "ㅕ"];
export const STARTER_FINALS = ["", "ㄴ", "ㄹ", "ㅁ", "ㅂ", "ㅇ"];

export const HANGUL_MISSIONS: HangulMission[] = [
  {
    id: "m-han",
    targetChar: "한",
    initial: "ㅎ",
    vowel: "ㅏ",
    final: "ㄴ",
    meaning: "韩 / 一 (han)",
    wordExample: "한국 (hanguk)",
    wordMeaning: "韩国",
    emoji: "🇰🇷",
    hint: "呼气声 ㅎ + 啊 ㅏ + 前鼻音收音 ㄴ",
  },
  {
    id: "m-bap",
    targetChar: "밥",
    initial: "ㅂ",
    vowel: "ㅏ",
    final: "ㅂ",
    meaning: "米饭 (bap)",
    wordExample: "김밥 (gimbap)",
    wordMeaning: "紫菜包饭",
    emoji: "🍙",
    hint: "波 ㅂ + 啊 ㅏ + 闭唇收音 ㅂ",
  },
  {
    id: "m-sa",
    targetChar: "사",
    initial: "ㅅ",
    vowel: "ㅏ",
    final: "",
    meaning: "爱(首字) / 四 (sa)",
    wordExample: "사랑 (sarang)",
    wordMeaning: "爱",
    emoji: "💖",
    hint: "丝 ㅅ + 啊 ㅏ（不需要收音哦！）",
  },
  {
    id: "m-keo",
    targetChar: "커",
    initial: "ㅋ",
    vowel: "ㅓ",
    final: "",
    meaning: "咖 (keo)",
    wordExample: "커피 (keopi)",
    wordMeaning: "咖啡",
    emoji: "☕",
    hint: "送气 ㅋ + 张大嘴 ㅓ（无收音）",
  },
  {
    id: "m-mul",
    targetChar: "물",
    initial: "ㅁ",
    vowel: "ㅜ",
    final: "ㄹ",
    meaning: "水 (mul)",
    wordExample: "물 주세요",
    wordMeaning: "请给我水",
    emoji: "💧",
    hint: "摸 ㅁ + 嘟嘴 ㅜ + 舌尖收音 ㄹ",
  },
  {
    id: "m-an",
    targetChar: "안",
    initial: "ㅇ",
    vowel: "ㅏ",
    final: "ㄴ",
    meaning: "安 (an)",
    wordExample: "안녕 (annyeong)",
    wordMeaning: "你好 / 再见",
    emoji: "👋",
    hint: "静音圆圈 ㅇ + 啊 ㅏ + 前鼻音 ㄴ",
  },
];
