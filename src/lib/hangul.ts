// Real Unicode Hangul syllable composition:
// Syllable = 0xAC00 + (initialIndex * 21 * 28) + (vowelIndex * 28) + finalIndex

export const CHOSEONG_LIST = [
  "ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ",
  "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ",
] as const;

export const JUNGSEONG_LIST = [
  "ㅏ", "ㅐ", "ㅑ", "ㅒ", "ㅓ", "ㅔ", "ㅕ", "ㅖ", "ㅗ", "ㅘ", "ㅙ",
  "ㅚ", "ㅛ", "ㅜ", "ㅝ", "ㅞ", "ㅟ", "ㅠ", "ㅡ", "ㅢ", "ㅣ",
] as const;

export const JONGSEONG_LIST = [
  "", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ", "ㄻ", "ㄼ",
  "ㄽ", "ㄾ", "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ",
  "ㅋ", "ㅌ", "ㅍ", "ㅎ",
] as const;

export const INITIAL_ROMAN: Record<string, { rom: string; zhHint: string; tip: string }> = {
  ㄱ: { rom: "g", zhHint: "哥(g)", tip: "舌根轻触软腭，类似轻声 g/k" },
  ㄴ: { rom: "n", zhHint: "呢(n)", tip: "舌尖轻抵上齿龈，鼻音 n" },
  ㄷ: { rom: "d", zhHint: "得(d)", tip: "像中文轻读的 d" },
  ㄹ: { rom: "r", zhHint: "勒(l/r)", tip: "介于 l 与弹舌 r 之间" },
  ㅁ: { rom: "m", zhHint: "摸(m)", tip: "双唇轻闭发 m" },
  ㅂ: { rom: "b", zhHint: "波(b)", tip: "像轻柔的 b" },
  ㅅ: { rom: "s", zhHint: "丝(s)", tip: "像轻吹气的 s，遇 i 偏柔和 sh" },
  ㅇ: { rom: "", zhHint: "不发音", tip: "做开头时是静音占位符，直接读元音！" },
  ㅈ: { rom: "j", zhHint: "滋(j)", tip: "轻柔的 z/j 音" },
  ㅊ: { rom: "ch", zhHint: "刺(ch)", tip: "送气强一些的 ch" },
  ㅋ: { rom: "k", zhHint: "科(k)", tip: "送气明显的 k" },
  ㅌ: { rom: "t", zhHint: "特(t)", tip: "送气明显的 t" },
  ㅍ: { rom: "p", zhHint: "坡(p)", tip: "送气明显的 p" },
  ㅎ: { rom: "h", zhHint: "喝(h)", tip: "轻声呼气 h" },
};

export const VOWEL_ROMAN: Record<string, { rom: string; zhHint: string; layout: "right" | "bottom" }> = {
  ㅏ: { rom: "a", zhHint: "啊", layout: "right" },
  ㅓ: { rom: "eo", zhHint: "哦(张大嘴)", layout: "right" },
  ㅗ: { rom: "o", zhHint: "喔(圆唇)", layout: "bottom" },
  ㅜ: { rom: "u", zhHint: "乌(嘟嘴)", layout: "bottom" },
  ㅡ: { rom: "eu", zhHint: "呃(扁嘴)", layout: "bottom" },
  ㅣ: { rom: "i", zhHint: "衣", layout: "right" },
  ㅑ: { rom: "ya", zhHint: "呀", layout: "right" },
  ㅕ: { rom: "yeo", zhHint: "哟", layout: "right" },
  ㅛ: { rom: "yo", zhHint: "优", layout: "bottom" },
  ㅠ: { rom: "yu", zhHint: "유/优", layout: "bottom" },
  ㅐ: { rom: "ae", zhHint: "爱(偏诶)", layout: "right" },
  ㅔ: { rom: "e", zhHint: "诶", layout: "right" },
};

export const FINAL_ROMAN: Record<string, { rom: string; zhHint: string }> = {
  "": { rom: "", zhHint: "无收音" },
  ㄱ: { rom: "k", zhHint: "短促-k收尾" },
  ㄴ: { rom: "n", zhHint: "前鼻音-n" },
  ㄹ: { rom: "l", zhHint: "舌尖顶上腭-l" },
  ㅁ: { rom: "m", zhHint: "闭口-m" },
  ㅂ: { rom: "p", zhHint: "闭唇-p" },
  ㅇ: { rom: "ng", zhHint: "后鼻音-ng" },
};

export function composeHangul(initial: string, vowel: string, final = ""): string {
  const i = CHOSEONG_LIST.indexOf(initial as (typeof CHOSEONG_LIST)[number]);
  const v = JUNGSEONG_LIST.indexOf(vowel as (typeof JUNGSEONG_LIST)[number]);
  const f = JONGSEONG_LIST.indexOf(final as (typeof JONGSEONG_LIST)[number]);
  if (i < 0 || v < 0 || f < 0) return initial + vowel + final;
  return String.fromCharCode(0xac00 + i * 21 * 28 + v * 28 + f);
}

export function getSyllableRomanization(initial: string, vowel: string, final = ""): string {
  const iRom = INITIAL_ROMAN[initial]?.rom ?? "";
  const vRom = VOWEL_ROMAN[vowel]?.rom ?? "";
  const fRom = FINAL_ROMAN[final]?.rom ?? "";
  return `${iRom}${vRom}${fRom}`;
}
