export type GalCharId = "shio" | "phoebe";

export type GalOutfit = "default" | "school" | "cafe" | "yukata";

export type GalWeather = "none" | "sakura" | "sunbeam" | "rain" | "sunset" | "fireworks" | "stars";

export type ShioExpr = "smile" | "happy" | "shy" | "surprised" | "think" | "pout" | "cry";
export type PhoebeExpr = "smile" | "happy" | "shy" | "surprised" | "explain" | "pout" | "cheer";
export type GalExpr = ShioExpr | PhoebeExpr;

export interface StageChar {
  char: GalCharId;
  expr: GalExpr;
  outfit?: GalOutfit;
}

export interface VocabPin {
  jp: string;
  kana: string;
  zh: string;
  note?: string;
}

export interface GrammarCard {
  pattern: string;
  meaning: string;
  tip: string;
}

export interface GalChoiceOption {
  id: string;
  jp: string;
  kana: string;
  zh: string;
  quality: "best" | "ok" | "retry";
  affinity?: { char: GalCharId; delta: number };
  reaction: {
    speaker: GalCharId;
    expr: GalExpr;
    jp: string;
    kana: string;
    zh: string;
    tip: string;
  };
}

export interface ExploreHotspot {
  id: string;
  /** 百分比坐标 0~100 */
  x: number;
  y: number;
  label: string;
  speaker: GalCharId;
  expr: GalExpr;
  jp: string;
  kana: string;
  zh: string;
  lineJp: string;
  lineKana: string;
  lineZh: string;
  note: string;
}

export interface QuizOption {
  id: string;
  text: string;
  reading?: string;
  correct: boolean;
  feedback: string;
}

export type GalNode =
  | {
      type: "line";
      id: string;
      speaker: GalCharId | "narrator" | "player";
      bg?: string;
      weather?: GalWeather;
      outfitNotice?: string;
      left?: StageChar | null;
      right?: StageChar | null;
      jp?: string;
      kana?: string;
      zh: string;
      styleBadge?: "动漫口语" | "礼貌体" | "敬语实战" | "潜台词" | "心声独白" | "换装时刻";
      vocab?: VocabPin[];
      grammar?: GrammarCard;
    }
  | {
      type: "compare";
      id: string;
      bg?: string;
      weather?: GalWeather;
      outfit?: GalOutfit;
      title: string;
      meaning: string;
      shio: { expr: ShioExpr; jp: string; kana: string; tag: string };
      phoebe: { expr: PhoebeExpr; jp: string; kana: string; tag: string };
      takeaway: string;
    }
  | {
      type: "choice";
      id: string;
      bg?: string;
      weather?: GalWeather;
      left?: StageChar | null;
      right?: StageChar | null;
      badge: string;
      prompt: string;
      blindListen?: { speaker: GalCharId; jp: string; kana: string; zh: string };
      options: GalChoiceOption[];
    }
  | {
      type: "build";
      id: string;
      bg?: string;
      weather?: GalWeather;
      left?: StageChar | null;
      right?: StageChar | null;
      badge: string;
      prompt: string;
      targetZh: string;
      targetJp: string;
      targetKana: string;
      tokens: { t: string; zh: string }[];
      affinity: { char: GalCharId; delta: number };
      reaction: {
        speaker: GalCharId;
        expr: GalExpr;
        jp: string;
        kana: string;
        zh: string;
        tip: string;
      };
    }
  | {
      type: "quiz";
      id: string;
      bg?: string;
      weather?: GalWeather;
      left?: StageChar | null;
      right?: StageChar | null;
      badge: string;
      prompt: string;
      sentenceBefore: string;
      sentenceAfter: string;
      sentenceZh: string;
      hint: string;
      options: QuizOption[];
      affinity: { char: GalCharId; delta: number };
      reaction: {
        speaker: GalCharId;
        expr: GalExpr;
        jp: string;
        kana: string;
        zh: string;
        tip: string;
      };
    }
  | {
      type: "explore";
      id: string;
      bg: string;
      weather?: GalWeather;
      left?: StageChar | null;
      right?: StageChar | null;
      badge: string;
      prompt: string;
      hotspots: ExploreHotspot[];
      affinity: { char: GalCharId; delta: number };
    };

export interface GalEpisode {
  id: string;
  no: number;
  level: "N5" | "N4" | "N4+" | "N3" | "N3+";
  title: string;
  subtitle: string;
  summary: string;
  cover: string;
  accent: string;
  featuredOutfit: GalOutfit;
  estimatedMin: number;
  skills: string[];
  rewardCg: {
    id: string;
    title: string;
    caption: string;
    image: string;
    char: GalCharId;
  };
  nodes: GalNode[];
}

export const GAL_OUTFITS: Record<
  GalOutfit,
  {
    id: GalOutfit;
    name: string;
    shortName: string;
    emoji: string;
    badgeBg: string;
    accent: string;
    shioDesc: string;
    phoebeDesc: string;
    scenes: string;
    previewLine: Record<GalCharId, { jp: string; kana: string; zh: string }>;
  }
> = {
  default: {
    id: "default",
    name: "海街经典日常装",
    shortName: "经典日常",
    emoji: "🐳",
    badgeBg: "bg-brand text-white",
    accent: "#2563eb",
    shioDesc: "海军蓝星辰女仆裙 + 白围裙小鲸鱼刺绣",
    phoebeDesc: "海蓝波浪遮阳帽 + 白色水手礼服",
    scenes: "车站初遇 · 海岸漫步 · 雨夜归途",
    previewLine: {
      shio: {
        jp: "こんにちは、私は汐だよ！海街の案内は任せてね！",
        kana: "こんにちは、わたしはしおだよ！うみまちのあんないはまかせてね！",
        zh: "你好呀，我叫汐哦！海街的向导就包在我身上吧！",
      },
      phoebe: {
        jp: "はじめまして、フィービーと申します。素敵な一日にしましょうね。",
        kana: "はじめまして、ふぃーびーともうします。すてきないちにちにしましょうね。",
        zh: "初次见面，我叫菲比。一起度过美好的一天吧。",
      },
    },
  },
  school: {
    id: "school",
    name: "海街学园制服",
    shortName: "学园制服",
    emoji: "🎀",
    badgeBg: "bg-[#f59e0b] text-white",
    accent: "#f59e0b",
    shioDesc: "清爽蓝白海街夏季水手服 + 天空蓝领巾",
    phoebeDesc: "海军蓝学院西装外套 + 紫罗兰领结与贝雷帽",
    scenes: "樱花校门 · 临海教室 · 橘色天台",
    previewLine: {
      shio: {
        jp: "セーラー服に着替えたよ！放課後は屋上で特訓しよっか！",
        kana: "せーらーふくにきがえたよ！ほうかごはおくじょうでとっくんしよっか！",
        zh: "换上水手服啦！放学后去天台特训吧！",
      },
      phoebe: {
        jp: "制服に着替えると、気持ちが引き締まりますね。今日の授業も頑張りましょう。",
        kana: "せいふくにきがえると、きもちがひきしまりますね。きょうのじゅぎょうもがんばりましょう。",
        zh: "一换上校服，精神就振作起来了呢。今天的课程也一起加油吧。",
      },
    },
  },
  cafe: {
    id: "cafe",
    name: "海风咖啡师私服",
    shortName: "咖啡私服",
    emoji: "☕",
    badgeBg: "bg-[#10b981] text-white",
    accent: "#10b981",
    shioDesc: "奶油针织衫 + 海蓝条纹咖啡围裙与小贝雷帽",
    phoebeDesc: "奶茶色复古洋果子蕾丝围裙 + 蝴蝶结发饰",
    scenes: "海边拉面屋 · 海风咖啡馆 · 雨夜古书店",
    previewLine: {
      shio: {
        jp: "いらっしゃいませー！汐特製ブレンド、飲んでみてね！",
        kana: "いらっしゃいませー！しおとくせいぶれんど、のんでみてね！",
        zh: "欢迎光临——！尝尝汐特调的海风咖啡吧！",
      },
      phoebe: {
        jp: "お待たせいたしました。淹れたての珈琲をどうぞごゆっくり。",
        kana: "おまたせいたしました。いれたてのこーひーをどうぞごゆっくり。",
        zh: "让您久等了。请慢慢享用新鲜手冲的咖啡。",
      },
    },
  },
  yukata: {
    id: "yukata",
    name: "夏祭海风浴衣",
    shortName: "夏祭浴衣",
    emoji: "🎆",
    badgeBg: "bg-[#ec4899] text-white",
    accent: "#ec4899",
    shioDesc: "深海浪花鲸鱼浴衣 + 柠檬黄腰带与团扇",
    phoebeDesc: "淡紫紫阳花蕾丝浴衣 + 天蓝丝带腰封",
    scenes: "神社夏祭屋台 · 海湾烟花大会 · 星空栈桥",
    previewLine: {
      shio: {
        jp: "えへへ、浴衣似合ってるかな？今夜は花火いっぱい見ようね！",
        kana: "えへへ、ゆかたにあってるかな？こんやははなびいっぱいみようね！",
        zh: "嘿嘿，浴衣合身吗？今晚我们一起看好多好多烟花吧！",
      },
      phoebe: {
        jp: "夏の夜風が気持ちいいですね。浴衣姿、少し照れてしまいます。",
        kana: "なつのよかぜがきもちいいですね。ゆかたすがた、すこしてれてしまいます。",
        zh: "夏夜的晚风真舒服呀。穿浴衣的样子，稍微有点不好意思呢。",
      },
    },
  },
};

export const GAL_CHARACTERS: Record<
  GalCharId,
  {
    name: string;
    jpName: string;
    role: string;
    accent: string;
    badgeBg: string;
    voiceSpeaker: string;
    defaultExpr: GalExpr;
  }
> = {
  shio: {
    name: "鲸鱼娘 · 汐",
    jpName: "しお",
    role: "动漫口语担当",
    accent: "#2563eb",
    badgeBg: "bg-brand text-white",
    voiceSpeaker: "multi_female_tuanzi_v3_uranus_bigtts",
    defaultExpr: "smile",
  },
  phoebe: {
    name: "菲比",
    jpName: "フィービー",
    role: "礼貌敬语担当",
    accent: "#7c3aed",
    badgeBg: "bg-[#7c3aed] text-white",
    voiceSpeaker: "multi_female_shirou_v3_uranus_bigtts",
    defaultExpr: "smile",
  },
};

export function getBondRank(points: number): { level: number; title: string; nextAt: number; pct: number } {
  const tiers = [
    { level: 1, min: 0, nextAt: 25, title: "初识邻居" },
    { level: 2, min: 25, nextAt: 60, title: "海街好友" },
    { level: 3, min: 60, nextAt: 110, title: "默契搭档" },
    { level: 4, min: 110, nextAt: 170, title: "心动挚友" },
    { level: 5, min: 170, nextAt: 240, title: "永恒海街羁绊" },
  ];
  let cur = tiers[0];
  for (const t of tiers) {
    if (points >= t.min) cur = t;
  }
  const span = Math.max(1, cur.nextAt - cur.min);
  const pct = Math.min(100, Math.round(((points - cur.min) / span) * 100));
  return { level: cur.level, title: cur.title, nextAt: cur.nextAt, pct };
}

const AVAILABLE_OUTFIT_EXPRS: Record<GalCharId, Record<GalOutfit, string[]>> = {
  shio: {
    default: ["smile", "happy", "shy", "surprised", "think", "pout", "cry"],
    school: ["smile", "happy", "surprised"],
    cafe: ["smile", "happy", "shy"],
    yukata: ["smile", "happy", "shy"],
  },
  phoebe: {
    default: ["smile", "happy", "shy", "surprised", "explain", "pout", "cheer"],
    school: ["smile", "shy", "explain"],
    cafe: ["smile", "happy", "explain"],
    yukata: ["smile", "happy", "shy"],
  },
};

/** 场景与固定服装严格绑定：什么场景穿什么服装，沉浸不穿帮 */
export const SCENE_OUTFIT_MAP: Record<string, GalOutfit> = {
  "/art/galgame/bg/bg-seaside-station.webp": "default",
  "/art/galgame/bg/bg-coast-road.webp": "default",
  "/art/galgame/bg/bg-ramen-warm.webp": "default",
  "/art/galgame/bg/bg-konbini-dusk.webp": "default",
  "/art/galgame/bg/bg-rainy-bookstore.webp": "default",
  "/art/galgame/bg/bg-izakaya-lantern.webp": "default",
  "/art/galgame/bg/bg-school-gate.webp": "school",
  "/art/galgame/bg/bg-classroom-noon.webp": "school",
  "/art/galgame/bg/bg-rooftop-sunset.webp": "school",
  "/art/galgame/bg/bg-enoden-night.webp": "school",
  "/art/galgame/bg/bg-cafe-seaside.webp": "cafe",
  "/art/galgame/bg/bg-shrine-festival.webp": "yukata",
  "/art/galgame/bg/bg-fireworks-harbor.webp": "yukata",
  "/art/galgame/bg/bg-starry-pier.webp": "yukata",
};

export function getOutfitForScene(bg: string, fallback: GalOutfit = "default"): GalOutfit {
  return SCENE_OUTFIT_MAP[bg] ?? fallback;
}

export interface SceneMeta {
  jp: string;
  zh: string;
  time: string;
  atmosphere: string;
}

/** 14 张实景舞台的日系地标与时间气候铭牌 */
export const SCENE_META_MAP: Record<string, SceneMeta> = {
  "/art/galgame/bg/bg-seaside-station.webp": {
    jp: "汐見町・海辺の無人駅",
    zh: "汐见町海边小站",
    time: "09:30 · 春日晴空",
    atmosphere: "🌸 海风樱雪",
  },
  "/art/galgame/bg/bg-coast-road.webp": {
    jp: "太平洋沿いの海街坂道",
    zh: "海街临海坡道",
    time: "10:15 · 碧海微风",
    atmosphere: "🌊 铁道与海浪",
  },
  "/art/galgame/bg/bg-ramen-warm.webp": {
    jp: "夕暮れの海辺ラーメン屋",
    zh: "海边暖灯拉面屋",
    time: "17:45 · 橘色黄昏",
    atmosphere: "🍜 酱油高汤飘香",
  },
  "/art/galgame/bg/bg-konbini-dusk.webp": {
    jp: "街角のコンビニ「ウミマート」",
    zh: "暮色街角便利店",
    time: "19:20 · 华灯初上",
    atmosphere: "🏪 夜间实战听力",
  },
  "/art/galgame/bg/bg-rainy-bookstore.webp": {
    jp: "雨夜の古書店「海鳴堂」",
    zh: "雨夜古书店",
    time: "20:15 · 梅雨之夜",
    atmosphere: "🌧 窗外霓虹细雨",
  },
  "/art/galgame/bg/bg-izakaya-lantern.webp": {
    jp: "赤提灯の小巷居酒屋",
    zh: "红灯笼小巷居酒屋",
    time: "21:00 · 暖灯微醺",
    atmosphere: "🏮 职场寒暄演练",
  },
  "/art/galgame/bg/bg-school-gate.webp": {
    jp: "汐見高校・桜坂の校門",
    zh: "樱花坡道校门",
    time: "08:25 · 迟到警报",
    atmosphere: "🌸 樱花吹雪",
  },
  "/art/galgame/bg/bg-classroom-noon.webp": {
    jp: "海が見える二階の教室",
    zh: "临海二楼教室",
    time: "11:50 · 午休前夕",
    atmosphere: "☀️ 白纱窗帘海风",
  },
  "/art/galgame/bg/bg-rooftop-sunset.webp": {
    jp: "放課後の夕焼け屋上",
    zh: "放学后的夕阳天台",
    time: "16:55 · 橘色余晖",
    atmosphere: "🌅 金色云海",
  },
  "/art/galgame/bg/bg-enoden-night.webp": {
    jp: "夜の江ノ電・海沿い車内",
    zh: "夜行海滨电车",
    time: "20:40 · 归途车窗",
    atmosphere: "🚃 铁轨灯光流影",
  },
  "/art/galgame/bg/bg-cafe-seaside.webp": {
    jp: "潮風カフェ「クジラ珈琲」",
    zh: "海风咖啡馆",
    time: "14:30 · 午后阳光",
    atmosphere: "☕ 手冲香气弥漫",
  },
  "/art/galgame/bg/bg-shrine-festival.webp": {
    jp: "海見神社の夏祭り屋台",
    zh: "海见神社夏祭屋台",
    time: "19:40 · 夏夜祭典",
    atmosphere: "🏮 灯笼与太鼓",
  },
  "/art/galgame/bg/bg-fireworks-harbor.webp": {
    jp: "汐見港・夏夜の花火大会",
    zh: "海湾夏夜烟花大会",
    time: "20:30 · 盛夏高潮",
    atmosphere: "🎆 满天花火倒影",
  },
  "/art/galgame/bg/bg-starry-pier.webp": {
    jp: "満天の星空・海街桟橋",
    zh: "星空海街栈桥",
    time: "21:30 · 静谧星海",
    atmosphere: "✨ 银河海浪轻语",
  },
};

export function getSceneMeta(bg: string): SceneMeta {
  return (
    SCENE_META_MAP[bg] ?? {
      jp: "汐見町・海街ステージ",
      zh: "海街物语舞台",
      time: "日常篇章",
      atmosphere: "🌊 海风轻拂",
    }
  );
}

function resolveExprInPool(char: GalCharId, expr: GalExpr, outfit: GalOutfit): string {
  const pool = AVAILABLE_OUTFIT_EXPRS[char][outfit] ?? AVAILABLE_OUTFIT_EXPRS[char].default;
  if (pool.includes(expr)) return expr;
  if (expr === "cheer" || expr === "happy") return pool.includes("happy") ? "happy" : "smile";
  if (expr === "pout" || expr === "cry" || expr === "surprised") {
    return pool.includes("surprised") ? "surprised" : pool.includes("shy") ? "shy" : "smile";
  }
  if (expr === "think" || expr === "explain") {
    return pool.includes("explain") ? "explain" : pool.includes("shy") ? "shy" : "smile";
  }
  return "smile";
}

/** 静态高清立绘路径（平时对话/静止使用，清晰锐利绝不抽搐） */
export function spriteSrc(char: GalCharId, expr: GalExpr, outfit: GalOutfit = "default"): string {
  const picked = resolveExprInPool(char, expr, outfit);
  if (outfit === "default") {
    return `/art/galgame/${char}-${picked}.webp`;
  }
  return `/art/galgame/${char}-${outfit}-${picked}.webp`;
}

/**
 * 特定高光场景触发的高帧率（25fps · 30帧 · loop: 1 单次演出）透明动作 GIF 映射。
 * 仅在关键登场/换装/欢呼/惊吓/答对喝彩等特定时刻播放一次并稳稳定格！
 */
export function highlightGifSrc(
  char: GalCharId,
  expr: GalExpr,
  outfit: GalOutfit,
  reason: "debut" | "outfit" | "celebrate" | "shock" | "shy"
): string | null {
  if (char === "shio") {
    if (outfit === "yukata") return "/art/galgame/anim/shio-yukata-fan.gif";
    if (outfit === "cafe") return "/art/galgame/anim/shio-cafe-serve.gif";
    if (outfit === "school") {
      if (reason === "shock" || expr === "surprised") return "/art/galgame/anim/shio-school-dash.gif";
      return "/art/galgame/anim/shio-school-jump.gif";
    }
    if (reason === "shock" || expr === "surprised") return "/art/galgame/anim/shio-shock.gif";
    if (reason === "shy" || expr === "shy") return "/art/galgame/anim/shio-giggle.gif";
    if (reason === "celebrate" || expr === "happy") return "/art/galgame/anim/shio-jump.gif";
    return "/art/galgame/anim/shio-wave.gif";
  } else {
    if (outfit === "yukata") return "/art/galgame/anim/phoebe-yukata-lantern.gif";
    if (outfit === "cafe") return "/art/galgame/anim/phoebe-cafe-pour.gif";
    if (outfit === "school") return "/art/galgame/anim/phoebe-school-point.gif";
    if (reason === "celebrate" || expr === "happy" || expr === "cheer") return "/art/galgame/anim/phoebe-clap.gif";
    if (expr === "explain") return "/art/galgame/anim/phoebe-note.gif";
    return "/art/galgame/anim/phoebe-bow.gif";
  }
}

export function getExprEmote(expr: GalExpr): { icon: string; bg: string } | null {
  switch (expr) {
    case "happy":
    case "cheer":
      return { icon: "★", bg: "bg-brand text-sun" };
    case "shy":
      return { icon: "💕", bg: "bg-[#ec4899] text-white" };
    case "surprised":
      return { icon: "!?", bg: "bg-[#ef4444] text-white" };
    case "think":
    case "explain":
      return { icon: "💡", bg: "bg-[#2563eb] text-white" };
    case "pout":
      return { icon: "💢", bg: "bg-[#f97316] text-white" };
    case "cry":
      return { icon: "💧", bg: "bg-[#0ea5e9] text-white" };
    default:
      return { icon: "♪", bg: "bg-white text-brand" };
  }
}
