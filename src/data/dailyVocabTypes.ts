export type DailyPackId =
  | "konbini"
  | "ramen"
  | "transit"
  | "anime"
  | "social"
  | "shopping"
  | "work"
  | "hotel"
  | "izakaya"
  | "sweets"
  | "onsen"
  | "otaku"
  | "romance"
  | "seasons"
  | "homelife"
  | "wellness";

export interface DualVoiceExample {
  jp: string;
  kana: string;
  zh: string;
  en: string;
}

export interface DailyVocabWord {
  id: string;
  packId: DailyPackId;
  jp: string;
  kana: string;
  romaji: string;
  pitch: string;
  level: "N5" | "N4" | "N3";
  posZh: string;
  posEn: string;
  zh: string;
  en: string;
  image: string;
  /** 鲸鱼娘·汐（团子 3.0）：动漫口语 / 朋友间自然用法 */
  shioLine: DualVoiceExample;
  /** 菲比（诗柔 3.0）：礼貌体 / 日本实景标准用法 */
  phoebeLine: DualVoiceExample;
  tipZh: string;
  tipEn: string;
}

export interface DailyVocabPack {
  id: DailyPackId;
  no: string;
  emoji: string;
  accent: string;
  levelRange: string;
  titleZh: string;
  titleEn: string;
  subtitleZh: string;
  subtitleEn: string;
  jpTag: string;
  cover: string;
  words: DailyVocabWord[];
}
