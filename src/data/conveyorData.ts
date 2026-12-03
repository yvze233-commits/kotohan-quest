export interface ConveyorItem {
  id: string;
  city: "tokyo" | "seoul";
  native: string;
  reading: string;
  meaning: string;
  emoji: string;
  plateColor: string;
}

export const CONVEYOR_ITEMS: ConveyorItem[] = [
  // Tokyo Conveyor (Sushi & Street Treats)
  {
    id: "tk-sushi",
    city: "tokyo",
    native: "すし",
    reading: "sushi",
    meaning: "寿司",
    emoji: "🍣",
    plateColor: "#FFE2E9",
  },
  {
    id: "tk-ramen",
    city: "tokyo",
    native: "ラーメン",
    reading: "raamen",
    meaning: "拉面",
    emoji: "🍜",
    plateColor: "#FFF3D6",
  },
  {
    id: "tk-matcha",
    city: "tokyo",
    native: "まっちゃ",
    reading: "matcha",
    meaning: "抹茶",
    emoji: "🍵",
    plateColor: "#E4F7ED",
  },
  {
    id: "tk-onigiri",
    city: "tokyo",
    native: "おにぎり",
    reading: "onigiri",
    meaning: "饭团",
    emoji: "🍙",
    plateColor: "#E3EFF9",
  },
  {
    id: "tk-dango",
    city: "tokyo",
    native: "だんご",
    reading: "dango",
    meaning: "三色团子",
    emoji: "🍡",
    plateColor: "#F9E7FF",
  },
  {
    id: "tk-sakura",
    city: "tokyo",
    native: "さくら",
    reading: "sakura",
    meaning: "樱花",
    emoji: "🌸",
    plateColor: "#FFE8F0",
  },
  {
    id: "tk-neko",
    city: "tokyo",
    native: "ねこ",
    reading: "neko",
    meaning: "猫咪",
    emoji: "🐱",
    plateColor: "#FFF5E4",
  },
  {
    id: "tk-arigatou",
    city: "tokyo",
    native: "ありがとう",
    reading: "arigatou",
    meaning: "谢谢",
    emoji: "💌",
    plateColor: "#E8F4FF",
  },

  // Seoul Conveyor (K-Street Food & Everyday Words)
  {
    id: "sl-gimbap",
    city: "seoul",
    native: "김밥",
    reading: "gimbap",
    meaning: "紫菜包饭",
    emoji: "🍙",
    plateColor: "#DFF4F1",
  },
  {
    id: "sl-coffee",
    city: "seoul",
    native: "커피",
    reading: "keopi",
    meaning: "咖啡",
    emoji: "☕",
    plateColor: "#FFE7DA",
  },
  {
    id: "sl-ramyeon",
    city: "seoul",
    native: "라면",
    reading: "ramyeon",
    meaning: "韩式拉面",
    emoji: "🍲",
    plateColor: "#FFF3D6",
  },
  {
    id: "sl-chicken",
    city: "seoul",
    native: "치킨",
    reading: "chikin",
    meaning: "炸鸡",
    emoji: "🍗",
    plateColor: "#FFE5DC",
  },
  {
    id: "sl-sarang",
    city: "seoul",
    native: "사랑",
    reading: "sarang",
    meaning: "爱",
    emoji: "💖",
    plateColor: "#FFE4EC",
  },
  {
    id: "sl-annyeong",
    city: "seoul",
    native: "안녕",
    reading: "annyeong",
    meaning: "你好/再见",
    emoji: "👋",
    plateColor: "#E7F6EA",
  },
  {
    id: "sl-gamsa",
    city: "seoul",
    native: "감사합니다",
    reading: "gamsahamnida",
    meaning: "非常感谢",
    emoji: "🙏",
    plateColor: "#E9F0FF",
  },
  {
    id: "sl-ttuk",
    city: "seoul",
    native: "떡볶이",
    reading: "tteokbokki",
    meaning: "辣炒年糕",
    emoji: "🍢",
    plateColor: "#FFE0D6",
  },
];
