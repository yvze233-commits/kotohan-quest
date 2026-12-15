import type { Metadata } from "next";
import { SITE_URL } from "@/lib/seoSchema";
import { buildBilingualAlternates } from "@/lib/enSeoSchema";

export const metadata: Metadata = {
  title: "日文歌原版 MV 逐拍跟唱（假名/罗马音/谐音）& 海街物语互动日语剧场",
  description:
    "用原版高清日文 MV 逐拍学日语！收录 MISIA《Everything》（48 句 442 拍）与 EGOIST《Euterpe》（24 句 209 拍）音频级精准对拍歌词，支持假名、罗马音、中文谐音、0.75× 慢速单句循环与词法注记，附 8 话海街物语互动日语剧情。",
  keywords: [
    "日文歌学日语",
    "日语歌词罗马音谐音",
    "MISIA Everything 歌词罗马音",
    "MISIA Everything 日语教学",
    "EGOIST Euterpe 歌词罗马音",
    "罪恶王冠 Euterpe 歌词注音",
    "日语逐拍跟唱",
    "动漫日语互动剧情",
    "learn Japanese with songs",
    "Japanese lyrics romaji mora sync",
  ],
  alternates: buildBilingualAlternates("/story", "/en/story", "zh"),
  openGraph: {
    title: "日文歌原版 MV 逐拍跟唱 & 海街物语剧场｜鯨語 KUJIRA",
    description: "MISIA《Everything》与 EGOIST《Euterpe》音频锁拍假名/罗马音/谐音跟唱 + 8 话互动日语剧情。",
    url: `${SITE_URL}/story`,
    images: ["/art/galgame/bg/bg-seaside-station.webp"],
  },
};

export default function StoryLayout({ children }: { children: React.ReactNode }) {
  return children;
}
