import type { Metadata } from "next";
import { SITE_URL } from "@/lib/seoSchema";
import { buildBilingualAlternates } from "@/lib/enSeoSchema";

export const metadata: Metadata = {
  title: "日语五十音 104 音发音图鉴 · 核心词典 · 语法公式 · 日剧动漫台词库",
  description:
    "完整日语五十音图（平假名、片假名、浊音、拗音 104 音点击发音+记忆口诀）、367 词核心日语词典（每词 3 场景例句）、95 条语法公式与 12 场日剧动漫名台词切片免费查询。",
  keywords: [
    "五十音图发音表",
    "平假名片假名对照表",
    "日语104音图鉴",
    "五十音记忆口诀",
    "日语核心词典",
    "日剧动漫台词学日语",
    "hiragana katakana audio chart",
    "Japanese grammar reference",
  ],
  alternates: buildBilingualAlternates("/library", "/en/library", "zh"),
  openGraph: {
    title: "日语五十音 104 音图鉴 & 词句资料库｜鯨語 KUJIRA",
    description: "点击发音的 104 五十音图鉴、核心词典、语法公式与日剧动漫台词库。",
    url: `${SITE_URL}/library`,
    images: ["/art/scene-coastal-tokyo-800.webp"],
  },
};

export default function LibraryLayout({ children }: { children: React.ReactNode }) {
  return children;
}
