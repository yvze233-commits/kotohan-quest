export interface GlossToken {
  text: string;
  reading: string;
  meaning: string;
}

export interface ScenarioChoice {
  id: string;
  native: string;
  reading: string;
  meaning: string;
  isBest: boolean;
  npcReaction: string;
  npcMood: "delighted" | "amused";
  explanation: string;
}

export interface ScenarioStep {
  id: string;
  npcName: string;
  npcRole: string;
  npcEmoji: string;
  sceneTag: string;
  promptNative: string;
  tokens: GlossToken[];
  promptTranslation: string;
  choices: ScenarioChoice[];
}

export interface StreetScenario {
  id: string;
  city: "tokyo" | "seoul";
  title: string;
  subtitle: string;
  shopEmoji: string;
  steps: ScenarioStep[];
}

export const STREET_SCENARIOS: StreetScenario[] = [
  {
    id: "tokyo-ramen-shop",
    city: "tokyo",
    title: "下北泽 · 深夜温暖拉面屋",
    subtitle: "用自然日语向拉面大叔点一碗招牌豚骨拉面",
    shopEmoji: "🍜",
    steps: [
      {
        id: "tk-step-1",
        npcName: "健太店长",
        npcRole: "暖帘拉面屋主理人",
        npcEmoji: "👨‍🍳",
        sceneTag: "推开暖帘",
        promptNative: "いらっしゃいませ！ご注文は？",
        tokens: [
          { text: "いらっしゃいませ", reading: "irasshaimase", meaning: "欢迎光临！" },
          { text: "ご注文", reading: "go-chuumon", meaning: "点单（敬语）" },
          { text: "は？", reading: "wa?", meaning: "……是（什么呢）？" },
        ],
        promptTranslation: "欢迎光临！请问要点些什么呢？",
        choices: [
          {
            id: "c1",
            native: "ラーメンを ひとつ ください！",
            reading: "raamen o hitotsu kudasai!",
            meaning: "请给我来一碗拉面！",
            isBest: true,
            npcReaction: "はいよ！热腾腾的招牌拉面马上来～「ひとつ」用在点单超地道！",
            npcMood: "delighted",
            explanation: "「〇〇をください」是日本点单万能句型，ひとつ = 一份/一个。",
          },
          {
            id: "c2",
            native: "ねこを ひとつ ください！",
            reading: "neko o hitotsu kudasai!",
            meaning: "请给我来一只猫咪！",
            isBest: false,
            npcReaction: "哈哈哈哈！小店只卖拉面不卖招财猫哦～再来试一次吧！",
            npcMood: "amused",
            explanation: "ねこ (neko) 是猫咪，拉面是 ラーメン (raamen) 哦！",
          },
        ],
      },
      {
        id: "tk-step-2",
        npcName: "健太店长",
        npcRole: "递上热腾腾的拉面",
        npcEmoji: "🍜",
        sceneTag: "开动时刻",
        promptNative: "お待たせしました！どうぞ！",
        tokens: [
          { text: "お待たせしました", reading: "omatase shimashita", meaning: "久等了！" },
          { text: "どうぞ", reading: "douzo", meaning: "请用！" },
        ],
        promptTranslation: "让您久等了！请慢用！",
        choices: [
          {
            id: "c3",
            native: "いただきます！",
            reading: "itadakimasu!",
            meaning: "那我开动啦！",
            isBest: true,
            npcReaction: "哇，双手合十说「いただきます」太有礼貌了！送你一颗溏心蛋 🥚",
            npcMood: "delighted",
            explanation: "日本用餐前必说 いただきます，吃饱后说 ごちそうさまでした。",
          },
          {
            id: "c4",
            native: "おやすみなさい！",
            reading: "oyasuminasai!",
            meaning: "晚安！",
            isBest: false,
            npcReaction: "哎呀还没吃面怎么就先睡着啦？哈哈，开动前应该说另一句哦！",
            npcMood: "amused",
            explanation: "おやすみなさい 是睡觉前说的“晚安”。",
          },
        ],
      },
    ],
  },
  {
    id: "seoul-cafe-shop",
    city: "seoul",
    title: "圣水洞 · 阳光手冲咖啡馆",
    subtitle: "用韩语丝滑点一杯首尔灵魂饮料——冰美式",
    shopEmoji: "☕",
    steps: [
      {
        id: "sl-step-1",
        npcName: "智媛咖啡师",
        npcRole: "圣水洞人气咖啡师",
        npcEmoji: "👩‍🎨",
        sceneTag: "柜台点单",
        promptNative: "안녕하세요! 주문 도와드릴까요?",
        tokens: [
          { text: "안녕하세요", reading: "annyeonghaseyo", meaning: "您好！" },
          { text: "주문", reading: "jumun", meaning: "点单（汉字词：注文）" },
          { text: "도와드릴까요?", reading: "dowadeurilkkayo?", meaning: "需要帮您点单吗？" },
        ],
        promptTranslation: "您好！请问可以为您点单了吗？",
        choices: [
          {
            id: "s1",
            native: "아이스 커피 주세요!",
            reading: "aiseu keopi juseyo!",
            meaning: "请给我一杯冰咖啡！",
            isBest: true,
            npcReaction: "네~ 马上为您现萃一杯冰美式！在首尔说「주세요」走遍天下都不怕！",
            npcMood: "delighted",
            explanation: "「〇〇 주세요 (juseyo)」= 请给我〇〇，是韩国旅行最高频金句！",
          },
          {
            id: "s2",
            native: "도서관 주세요!",
            reading: "doseogwan juseyo!",
            meaning: "请给我一座图书馆！",
            isBest: false,
            npcReaction: "噗嗤！虽然我们店里书架挺多，但整座图书馆装不进外带杯里呀～",
            npcMood: "amused",
            explanation: "도서관 (doseogwan) 是“图书馆”，咖啡是 커피 (keopi) 哦！",
          },
        ],
      },
      {
        id: "sl-step-2",
        npcName: "智媛咖啡师",
        npcRole: "递上冰爽咖啡与饼干",
        npcEmoji: "🧋",
        sceneTag: "收下饮品",
        promptNative: "여기 있습니다! 맛있게 드세요!",
        tokens: [
          { text: "여기 있습니다", reading: "yeogi isseumnida", meaning: "给您（在这里）！" },
          { text: "맛있게", reading: "masitge", meaning: "美味地" },
          { text: "드세요", reading: "deuseyo", meaning: "请享用！" },
        ],
        promptTranslation: "您的咖啡好啦！请慢用！",
        choices: [
          {
            id: "s3",
            native: "감사합니다!",
            reading: "gamsahamnida!",
            meaning: "非常感谢！",
            isBest: true,
            npcReaction: "发音超标准！祝你在圣水洞度过超棒的午后时光～ ✨",
            npcMood: "delighted",
            explanation: "감사합니다 (gamsahamnida) 是最礼貌通用的“谢谢”。",
          },
          {
            id: "s4",
            native: "안녕히 주무세요!",
            reading: "annyeonghi jumuseyo!",
            meaning: "祝您晚安好梦！",
            isBest: false,
            npcReaction: "刚喝完冰美式精神着呢，怎么就晚安啦？试试道谢吧～",
            npcMood: "amused",
            explanation: "안녕히 주무세요 是对长辈或礼貌说“晚安”。",
          },
        ],
      },
    ],
  },
];
