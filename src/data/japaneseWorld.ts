export interface SceneHotspot {
  id: string;
  /** Percentage coordinates directly over the painted object */
  x: number;
  y: number;
  jp: string;
  kana: string;
  romaji: string;
  zh: string;
  note: string;
  /** Spoken Japanese request when playing Cafe Seek mode */
  questPromptJp?: string;
  questPromptZh?: string;
}

export const COAST_HOTSPOTS: SceneHotspot[] = [
  {
    id: "coast-kujira",
    x: 72,
    y: 20,
    jp: "鯨",
    kana: "くじら",
    romaji: "kujira",
    zh: "鲸鱼",
    note: "在夏日云海里游弋的蓝色大鲸！日语里常直接写成平假名「くじら」。",
  },
  {
    id: "coast-kumo",
    x: 49,
    y: 26,
    jp: "雲",
    kana: "くも",
    romaji: "kumo",
    zh: "云朵",
    note: "夏天高耸的积雨云叫「入道雲（にゅうどうぐも）」，超有日漫感！",
  },
  {
    id: "coast-fumikiri",
    x: 15,
    y: 44,
    jp: "踏切",
    kana: "ふみきり",
    romaji: "fumikiri",
    zh: "铁道口",
    note: "镰仓高校前最经典的海边铁道口！电车经过时会响起「カンカン」的清脆铃声。",
  },
  {
    id: "coast-ajisai",
    x: 8,
    y: 74,
    jp: "紫陽花",
    kana: "あじさい",
    romaji: "ajisai",
    zh: "绣球花",
    note: "日本六月梅雨季的代表花朵，镰仓古寺与海边小路随处可见蓝紫色的绣球花。",
  },
  {
    id: "coast-umi",
    x: 63,
    y: 62,
    jp: "海",
    kana: "うみ",
    romaji: "umi",
    zh: "大海",
    note: "只有两个音节「u-mi」，看到闪闪发光的海面时脱口而出：うみがきれい！",
  },
  {
    id: "coast-michi",
    x: 42,
    y: 83,
    jp: "道",
    kana: "みち",
    romaji: "michi",
    zh: "海边小路",
    note: "通往海岸线的坡道，日语里海边坡道常被称为「海へ続く道」。",
  },
];

export const CAFE_HOTSPOTS: SceneHotspot[] = [
  {
    id: "cafe-ramen",
    x: 57,
    y: 72,
    jp: "ラーメン",
    kana: "ラーメン",
    romaji: "raamen",
    zh: "拉面",
    note: "外来词用片假名书写！点单时说「ラーメンを ひとつ ください」。",
    questPromptJp: "あつい ラーメン を ひとつ ください！",
    questPromptZh: "请给我一碗热腾腾的拉面！",
  },
  {
    id: "cafe-latte",
    x: 78,
    y: 69,
    jp: "アイスラテ",
    kana: "アイスラテ",
    romaji: "aisu rate",
    zh: "冰拿铁",
    note: "アイス (ice) + ラテ (latte)，在日本咖啡店点冷饮的最高频词！",
    questPromptJp: "つめたい アイスラテ を おねがいします！",
    questPromptZh: "麻烦给我一杯冰冰的冰拿铁！",
  },
  {
    id: "cafe-whale",
    x: 89,
    y: 80,
    jp: "くじら",
    kana: "くじら",
    romaji: "kujira",
    zh: "小蓝鲸摆件",
    note: "吧台角落藏着一只亮晶晶的陶瓷小蓝鲸，是店里的吉祥物！",
    questPromptJp: "かわいい あおい くじら は どこですか？",
    questPromptZh: "可爱的小蓝鲸藏在吧台哪里呀？",
  },
  {
    id: "cafe-ohashi",
    x: 43,
    y: 81,
    jp: "お箸",
    kana: "おはし",
    romaji: "ohashi",
    zh: "筷子",
    note: "前面加上「お」更礼貌温柔，吃拉面之前可别忘了拿筷子哦！",
    questPromptJp: "すみません、おはし を ください！",
    questPromptZh: "不好意思，请给我一双筷子！",
  },
  {
    id: "cafe-noren",
    x: 51,
    y: 13,
    jp: "暖簾",
    kana: "のれん",
    romaji: "noren",
    zh: "海浪暖帘",
    note: "日本料理店门口或窗边挂着的布帘，挂出暖帘就代表「正在营业中」！",
    questPromptJp: "なみもよう の のれん を みて！",
    questPromptZh: "快看那块海浪花纹的暖帘！",
  },
  {
    id: "cafe-window-umi",
    x: 76,
    y: 38,
    jp: "青い海",
    kana: "あおいうみ",
    romaji: "aoi umi",
    zh: "蔚蓝大海",
    note: "青い (aoi = 蓝色) + 海 (umi = 大海)，坐在窗边听海浪声吃面超治愈。",
    questPromptJp: "まどから あおいうみ が みえるよ！",
    questPromptZh: "从窗户外面能看到蔚蓝的大海哦！",
  },
  {
    id: "cafe-lantern",
    x: 18,
    y: 16,
    jp: "あかり",
    kana: "あかり",
    romaji: "akari",
    zh: "暖光灯笼",
    note: "柔和的木框和纸吊灯，日语里温暖的灯光叫「あかり (akari)」。",
    questPromptJp: "あたたかい あかり が ついているね！",
    questPromptZh: "头顶亮着温暖的灯光呢！",
  },
];

export interface BubbleWord {
  id: string;
  jp: string;
  kana: string;
  chars: string[];
  romaji: string;
  zh: string;
  note: string;
}

export const BUBBLE_WORDS: BubbleWord[] = [
  {
    id: "bw-umi",
    jp: "海",
    kana: "うみ",
    chars: ["う", "み"],
    romaji: "umi",
    zh: "大海",
    note: "夏天去镰仓看海必学的第一个温柔词！",
  },
  {
    id: "bw-sora",
    jp: "空",
    kana: "そら",
    chars: ["そ", "ら"],
    romaji: "sora",
    zh: "天空",
    note: "澄澈的蓝天叫「青空（あおぞら）」。",
  },
  {
    id: "bw-neko",
    jp: "猫",
    kana: "ねこ",
    chars: ["ね", "こ"],
    romaji: "neko",
    zh: "猫咪",
    note: "海边电车站晒太阳的小猫：ねこちゃん！",
  },
  {
    id: "bw-kaze",
    jp: "風",
    kana: "かぜ",
    chars: ["か", "ぜ"],
    romaji: "kaze",
    zh: "海风",
    note: "海风轻拂的感觉叫「うみかぜ (海风)」。",
  },
  {
    id: "bw-sakura",
    jp: "桜",
    kana: "さくら",
    chars: ["さ", "く", "ら"],
    romaji: "sakura",
    zh: "樱花",
    note: "三个最好记的假名拼在一起：sa-ku-ra！",
  },
  {
    id: "bw-kujira",
    jp: "鯨",
    kana: "くじら",
    chars: ["く", "じ", "ら"],
    romaji: "kujira",
    zh: "鲸鱼",
    note: "我们的主角鲸鱼娘！ku-ji-ra！",
  },
  {
    id: "bw-hoshi",
    jp: "星",
    kana: "ほし",
    chars: ["ほ", "し"],
    romaji: "hoshi",
    zh: "星星",
    note: "夜晚海面上的星空叫「ほしぞら (星空)」。",
  },
  {
    id: "bw-nami",
    jp: "波",
    kana: "なみ",
    chars: ["な", "み"],
    romaji: "nami",
    zh: "海浪",
    note: "听海浪的声音：なみの おと (nami no oto)。",
  },
];

export const BUBBLE_DISTRACTORS = ["あ", "い", "え", "お", "き", "す", "た", "ち", "の", "は", "ま", "る"];

export interface BrushKana {
  id: string;
  hiragana: string;
  katakana: string;
  romaji: string;
  origin: string;
  poeticHint: string;
  word: string;
  wordMeaning: string;
  strokes: string[];
}

export const BRUSH_KANA_LIST: BrushKana[] = [
  {
    id: "bk-a",
    hiragana: "あ",
    katakana: "ア",
    romaji: "a",
    origin: "安",
    poeticHint: "源于汉字「安」，像海面卷起的柔和浪涡，张口清脆读作 a。",
    word: "ありがとう",
    wordMeaning: "谢谢",
    strokes: [
      "M 24 30 Q 52 26 76 26",
      "M 50 14 Q 44 50 48 82",
      "M 66 44 Q 56 80 30 76 Q 20 66 36 52 Q 66 40 78 62 Q 80 78 62 84",
    ],
  },
  {
    id: "bk-u",
    hiragana: "う",
    katakana: "ウ",
    romaji: "u",
    origin: "宇",
    poeticHint: "「海（うみ）」的首字！双唇放平轻吐气，不要像中文一样嘟嘴。",
    word: "うみ",
    wordMeaning: "大海",
    strokes: [
      "M 38 18 Q 52 22 60 28",
      "M 32 46 Q 64 34 68 58 Q 68 78 40 86",
    ],
  },
  {
    id: "bk-ku",
    hiragana: "く",
    katakana: "ク",
    romaji: "ku",
    origin: "久",
    poeticHint: "「鲸鱼（くじら）」的起笔！一笔折回，像鲸鱼轻快拍水的尾鳍。",
    word: "くじら",
    wordMeaning: "鲸鱼",
    strokes: ["M 64 16 L 30 50 L 66 84"],
  },
  {
    id: "bk-sa",
    hiragana: "さ",
    katakana: "サ",
    romaji: "sa",
    origin: "左",
    poeticHint: "像海边撑起的一把遮阳小伞，读作清亮的 sa。",
    word: "さくら",
    wordMeaning: "樱花",
    strokes: [
      "M 22 36 Q 52 32 76 28",
      "M 44 16 Q 54 44 64 60",
      "M 30 66 Q 38 82 64 80",
    ],
  },
  {
    id: "bk-no",
    hiragana: "の",
    katakana: "ノ",
    romaji: "no",
    origin: "乃",
    poeticHint: "日语里最常用的「的」，一气呵成画出一个圆满的贝壳螺旋！",
    word: "うみの おと",
    wordMeaning: "海浪之声",
    strokes: [
      "M 52 28 Q 48 64 32 72 Q 18 68 24 44 Q 36 22 62 26 Q 82 36 78 62 Q 72 78 52 84",
    ],
  },
  {
    id: "bk-mi",
    hiragana: "み",
    katakana: "ミ",
    romaji: "mi",
    origin: "美",
    poeticHint: "源自「美」的草书，写法像数字 21 打个结，也是「海（うみ）」的尾音。",
    word: "うみ",
    wordMeaning: "大海",
    strokes: [
      "M 24 28 Q 48 22 50 34 L 24 70 Q 16 74 22 60 Q 48 48 82 54",
      "M 70 36 Q 74 64 58 84",
    ],
  },
];
