/**
 * 全部 104 个五十音（46 清音 + 25 浊音/半浊音 + 33 拗音）一音一图助记元数据。
 * 图片由 scripts/gen-kana-art.mjs 调用本地 gpt-image-2.6 生成到 public/art/kana/<romaji>.webp。
 */

export interface KanaCardMeta {
  /** 助记词（假名） */
  wordKana: string;
  /** 助记词中文 */
  wordZh: string;
  /** 助记词英文 */
  wordEn: string;
  /** 柔和降级渐变色 */
  gradient: string;
}

const PALETTE = [
  "linear-gradient(145deg, #e0f2fe 0%, #bfdbfe 100%)",
  "linear-gradient(145deg, #fef3c7 0%, #fde68a 100%)",
  "linear-gradient(145deg, #dcfce7 0%, #bbf7d0 100%)",
  "linear-gradient(145deg, #fce7f3 0%, #fbcfe8 100%)",
  "linear-gradient(145deg, #ede9fe 0%, #ddd6fe 100%)",
];

const RAW: Record<string, [string, string, string]> = {
  // 清音 46
  a: ["あさがお", "牵牛花", "Morning Glory"],
  i: ["いぬ", "小狗", "Puppy"],
  u: ["うみ", "大海", "Ocean"],
  e: ["えんぴつ", "铅笔", "Pencil"],
  o: ["おにぎり", "饭团", "Onigiri"],
  ka: ["かさ", "雨伞", "Umbrella"],
  ki: ["きつね", "小狐狸", "Fox"],
  ku: ["くも", "云朵", "Cloud"],
  ke: ["ケーキ", "草莓蛋糕", "Cake"],
  ko: ["こねこ", "小猫", "Kitten"],
  sa: ["さくら", "樱花", "Sakura"],
  shi: ["しろくま", "北极熊", "Polar Bear"],
  su: ["すいか", "西瓜", "Watermelon"],
  se: ["せみ", "夏蝉", "Cicada"],
  so: ["そら", "天空", "Sky"],
  ta: ["たいよう", "太阳", "Sun"],
  chi: ["ちず", "地图", "Map"],
  tsu: ["つき", "月亮", "Moon"],
  te: ["てがみ", "信件", "Letter"],
  to: ["とけい", "时钟", "Clock"],
  na: ["なみ", "海浪", "Wave"],
  ni: ["にじ", "彩虹", "Rainbow"],
  nu: ["ぬいぐるみ", "毛绒玩偶", "Plushie"],
  ne: ["ねこ", "猫咪", "Cat"],
  no: ["ノート", "笔记本", "Notebook"],
  ha: ["はな", "花朵", "Flower"],
  hi: ["ひこうき", "飞机", "Airplane"],
  fu: ["ふね", "帆船", "Sailboat"],
  he: ["へや", "房间", "Room"],
  ho: ["ほし", "星星", "Star"],
  ma: ["まど", "窗户", "Window"],
  mi: ["みかん", "橘子", "Tangerine"],
  mu: ["むし", "瓢虫", "Ladybug"],
  me: ["めがね", "眼镜", "Glasses"],
  mo: ["もも", "桃子", "Peach"],
  ya: ["やま", "高山", "Mountain"],
  yu: ["ゆき", "雪花", "Snow"],
  yo: ["よる", "星空夜晚", "Starry Night"],
  ra: ["ラーメン", "拉面", "Ramen"],
  ri: ["りんご", "苹果", "Apple"],
  ru: ["るすばん", "看家小狗", "House-sitting"],
  re: ["レモン", "柠檬", "Lemon"],
  ro: ["ろうそく", "蜡烛", "Candle"],
  wa: ["わに", "小鳄鱼", "Alligator"],
  wo: ["ほんをよむ", "读书", "Reading"],
  n: ["パンダ", "熊猫", "Panda"],

  // 浊音・半浊音 25
  ga: ["がっこう", "学校", "School"],
  gi: ["ぎゅうにゅう", "牛奶", "Milk"],
  gu: ["ぐみ", "软糖", "Gummy"],
  ge: ["げんき", "向日葵", "Sunflower"],
  go: ["ごはん", "米饭", "Rice Bowl"],
  za: ["ざっし", "杂志", "Magazine"],
  ji: ["じかん", "怀表", "Pocket Watch"],
  zu: ["ずぼん", "裤子", "Trousers"],
  ze: ["ゼリー", "果冻", "Jelly"],
  zo: ["ぞう", "大象", "Elephant"],
  da: ["だいがく", "大学", "University"],
  di: ["はなぢ", "花瓣", "Petals"],
  du: ["つづく", "海边小径", "Coastal Path"],
  de: ["でんしゃ", "电车", "Train"],
  do: ["ドア", "木门", "Wooden Door"],
  ba: ["バス", "公交车", "Bus"],
  bi: ["ビール", "气泡饮", "Fizzy Drink"],
  bu: ["ぶどう", "葡萄", "Grapes"],
  be: ["べんきょう", "学习", "Study"],
  bo: ["ぼうし", "草帽", "Straw Hat"],
  pa: ["パン", "面包", "Bread"],
  pi: ["ピアノ", "钢琴", "Piano"],
  pu: ["プール", "泳池", "Pool"],
  pe: ["ペン", "钢笔", "Pen"],
  po: ["ポスト", "邮筒", "Mailbox"],

  // 拗音 33
  kya: ["キャンプ", "露营", "Camping"],
  kyu: ["きゅうり", "黄瓜", "Cucumber"],
  kyo: ["きょう", "今天", "Today"],
  sha: ["しゃしん", "相机", "Camera"],
  shu: ["しゅみ", "兴趣", "Hobby"],
  sho: ["としょかん", "图书馆", "Library"],
  cha: ["おちゃ", "绿茶", "Green Tea"],
  chu: ["ちゅうごく", "茶与灯笼", "Tea & Lantern"],
  cho: ["ちょうちょ", "蝴蝶", "Butterfly"],
  nya: ["にゃー", "小猫", "Meow"],
  nyu: ["ぎゅうにゅう", "牛奶布丁", "Milk Pudding"],
  nyo: ["にょきにょき", "竹笋", "Bamboo Shoot"],
  hya: ["ひゃく", "一百", "One Hundred"],
  hyu: ["ひゅー", "夏风", "Summer Wind"],
  hyo: ["ひょう", "雪豹", "Snow Leopard"],
  mya: ["みゃく", "石桥", "Stone Bridge"],
  myu: ["ミュージアム", "美术馆", "Museum"],
  myo: ["みょう", "海玻璃", "Sea Glass"],
  rya: ["りゃくず", "航海图", "Sea Chart"],
  ryu: ["りゅうがく", "行李箱", "Suitcase"],
  ryo: ["りょこう", "旅行", "Travel"],
  gya: ["ギャラリー", "画廊", "Gallery"],
  gyu: ["ぎゅうどん", "牛肉饭", "Beef Bowl"],
  gyo: ["ぎょうざ", "煎饺", "Gyoza"],
  ja: ["じゃあ", "庭院小路", "Garden Path"],
  ju: ["ジュース", "橙汁", "Orange Juice"],
  jo: ["じょうず", "奖杯", "Trophy"],
  bya: ["びゃくや", "海鸥", "Seagull"],
  byu: ["ビュー", "海景露台", "Ocean View"],
  byo: ["びょういん", "白百合", "White Lily"],
  pya: ["ぴゃっ", "泡泡彩带", "Confetti"],
  pyu: ["ぴゅー", "疾风帆船", "Swift Sail"],
  pyo: ["ぴょん", "小白兔", "Bunny Hop"],
};

export function getKanaCardVisual(romaji: string, index: number) {
  const entry = RAW[romaji];
  return {
    src: entry ? `/art/kana/${romaji}.webp` : undefined,
    wordKana: entry?.[0],
    wordZh: entry?.[1],
    wordEn: entry?.[2],
    gradient: PALETTE[index % PALETTE.length],
  };
}
