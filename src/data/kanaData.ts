export interface KanaCard {
  id: string;
  hiragana: string;
  katakana: string;
  romaji: string;
  zhSound: string;
  originKanji: string;
  mnemonic: string;
  exampleWord: string;
  exampleReading: string;
  exampleMeaning: string;
  emoji: string;
  /** Normalized SVG guide strokes inside a 0..100 viewBox */
  strokes: string[];
}

export const KANA_DECK: KanaCard[] = [
  {
    id: "kana-a",
    hiragana: "あ",
    katakana: "ア",
    romaji: "a",
    zhSound: "啊",
    originKanji: "安",
    mnemonic: "像一个圆滚滚的大苹果（Apple），中间还插着一根吸管！",
    exampleWord: "ありがとう",
    exampleReading: "arigatou",
    exampleMeaning: "谢谢",
    emoji: "🍎",
    strokes: [
      "M 24 30 Q 52 26 76 26",
      "M 50 14 Q 44 50 48 82",
      "M 66 44 Q 56 80 30 76 Q 20 66 36 52 Q 66 40 78 62 Q 80 78 62 84",
    ],
  },
  {
    id: "kana-i",
    hiragana: "い",
    katakana: "イ",
    romaji: "i",
    zhSound: "衣",
    originKanji: "以",
    mnemonic: "两条面对面游动的小鳗鱼（Eel），读作 i！",
    exampleWord: "いちご",
    exampleReading: "ichigo",
    exampleMeaning: "草莓",
    emoji: "🍓",
    strokes: [
      "M 28 24 Q 24 58 34 78 Q 40 82 46 70",
      "M 66 30 Q 76 52 72 72",
    ],
  },
  {
    id: "kana-u",
    hiragana: "う",
    katakana: "ウ",
    romaji: "u",
    zhSound: "乌(不嘟嘴)",
    originKanji: "宇",
    mnemonic: "像一只戴着小帽子的耳朵，竖起耳朵听见「呜～」的风声。",
    exampleWord: "うみ",
    exampleReading: "umi",
    exampleMeaning: "大海",
    emoji: "🌊",
    strokes: [
      "M 38 18 Q 52 22 60 28",
      "M 32 46 Q 64 34 68 58 Q 68 78 40 86",
    ],
  },
  {
    id: "kana-ka",
    hiragana: "か",
    katakana: "カ",
    romaji: "ka",
    zhSound: "卡",
    originKanji: "加",
    mnemonic: "像汉字「力」旁边多了一点，用「力」切「咔」嚓一声！",
    exampleWord: "かわいい",
    exampleReading: "kawaii",
    exampleMeaning: "可爱",
    emoji: "🎀",
    strokes: [
      "M 20 42 Q 52 34 56 54 Q 56 76 44 82",
      "M 40 18 Q 34 54 22 80",
      "M 70 30 Q 78 40 82 50",
    ],
  },
  {
    id: "kana-sa",
    hiragana: "さ",
    katakana: "サ",
    romaji: "sa",
    zhSound: "撒",
    originKanji: "左",
    mnemonic: "像一把撑开在樱花雨里的小伞（sa）！",
    exampleWord: "さくら",
    exampleReading: "sakura",
    exampleMeaning: "樱花",
    emoji: "🌸",
    strokes: [
      "M 22 36 Q 52 32 76 28",
      "M 44 16 Q 54 44 64 60",
      "M 30 66 Q 38 82 64 80",
    ],
  },
  {
    id: "kana-ne",
    hiragana: "ね",
    katakana: "ネ",
    romaji: "ne",
    zhSound: "呢",
    originKanji: "祢",
    mnemonic: "右边卷着一条小尾巴，像一只蜷起来睡觉的猫咪（neko）！",
    exampleWord: "ねこ",
    exampleReading: "neko",
    exampleMeaning: "猫咪",
    emoji: "🐱",
    strokes: [
      "M 32 16 L 32 84",
      "M 18 36 Q 34 32 42 36 L 20 66 Q 54 32 72 44 Q 80 68 62 78 Q 52 76 58 66 Q 68 62 82 76",
    ],
  },
  {
    id: "kana-no",
    hiragana: "の",
    katakana: "ノ",
    romaji: "no",
    zhSound: "诺",
    originKanji: "乃",
    mnemonic: "像一卷香喷喷的紫菜寿司卷，也像禁止标志（NO）！",
    exampleWord: "のみもの",
    exampleReading: "nomimono",
    exampleMeaning: "饮料",
    emoji: "🍵",
    strokes: [
      "M 52 28 Q 48 64 32 72 Q 18 68 24 44 Q 36 22 62 26 Q 82 36 78 62 Q 72 78 52 84",
    ],
  },
  {
    id: "kana-su",
    hiragana: "す",
    katakana: "ス",
    romaji: "su",
    zhSound: "丝/苏",
    originKanji: "寸",
    mnemonic: "像一根挂在横杆上的回转寿司卷（sushi）打了个圈！",
    exampleWord: "すし",
    exampleReading: "sushi",
    exampleMeaning: "寿司",
    emoji: "🍣",
    strokes: [
      "M 20 30 L 80 28",
      "M 56 14 L 56 58 Q 46 66 40 56 Q 38 44 50 44 Q 64 46 58 72 Q 52 82 40 86",
    ],
  },
];
