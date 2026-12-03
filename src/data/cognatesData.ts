export interface CognateTriplet {
  id: string;
  zh: string;
  emoji: string;
  jp: string;
  jpReading: string;
  kr: string;
  krReading: string;
  funFact: string;
}

export const COGNATE_TRIPLETS: CognateTriplet[] = [
  {
    id: "cog-library",
    zh: "图书馆",
    emoji: "📚",
    jp: "図書館",
    jpReading: "としょかん (toshokan)",
    kr: "도서관",
    krReading: "doseogwan",
    funFact: "中/日/韩三个发音几乎是亲兄弟：tu-shu-guan / to-sho-kan / do-seo-gwan！",
  },
  {
    id: "cog-ready",
    zh: "准备",
    emoji: "🎒",
    jp: "準備",
    jpReading: "じゅんび (junbi)",
    kr: "준비",
    krReading: "junbi",
    funFact: "日语和韩语读音一模一样，都是 junbi！记住一个直接送另一个！",
  },
  {
    id: "cog-music",
    zh: "音乐",
    emoji: "🎵",
    jp: "音楽",
    jpReading: "おんがく (ongaku)",
    kr: "음악",
    krReading: "eumak",
    funFact: "都来自汉字词「音乐」，听起来自带优雅节奏感～",
  },
  {
    id: "cog-cooking",
    zh: "料理",
    emoji: "🍳",
    jp: "料理",
    jpReading: "りょうり (ryouri)",
    kr: "요리",
    krReading: "yori",
    funFact: "日韩点餐菜单上最高频的汉字词，ryouri ↔ yori！",
  },
  {
    id: "cog-family",
    zh: "家族",
    emoji: "🏡",
    jp: "家族",
    jpReading: "かぞく (kazoku)",
    kr: "가족",
    krReading: "gajok",
    funFact: "kazoku 和 gajok 听感非常接近，都表示温暖的「家人」。",
  },
  {
    id: "cog-time",
    zh: "时间",
    emoji: "⏰",
    jp: "時間",
    jpReading: "じかん (jikan)",
    kr: "시간",
    krReading: "sigan",
    funFact: "看日剧韩剧每天都能听到：jikan（日语）和 sigan（韩语）！",
  },
  {
    id: "cog-promise",
    zh: "约定",
    emoji: "🤙",
    jp: "約束",
    jpReading: "やくそく (yakusoku)",
    kr: "약속",
    krReading: "yaksok",
    funFact: "都写作汉字「约束」，拉钩盖章说好啦：yakusoku / yaksok！",
  },
  {
    id: "cog-coffee",
    zh: "咖啡",
    emoji: "☕",
    jp: "コーヒー",
    jpReading: "koohii",
    kr: "커피",
    krReading: "keopi",
    funFact: "外来词也超好认！去东京和首尔逛街续命必备第一词。",
  },
];
