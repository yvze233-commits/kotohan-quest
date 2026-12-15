import type { Metadata } from "next";
import { SITE_URL } from "@/lib/seoSchema";
import { buildBilingualAlternates } from "@/lib/enSeoSchema";

export const metadata: Metadata = {
  title: "JLPT N5 / N4 / N3 真题精讲道场 · 文字词汇 · ★星星排序 · 阅读 · 实景听力",
  description:
    "免费在线刷 JLPT N5、JLPT N4、JLPT N3 全仿真日语能力考真题：涵盖文字词汇、交互式★星星排序积木题、防剧透证据句阅读理解与双声优实景听力，每题提供 4 步逐项排雷精讲与自动错题本。",
  keywords: [
    "JLPT N5 真题",
    "JLPT N4 真题",
    "JLPT N3 真题",
    "日语能力考模拟题",
    "JLPT 免费在线刷题",
    "JLPT 听力真题练习",
    "日语星星排序题技巧",
    "JLPT 阅读理解解析",
    "JLPT N5 N4 N3 practice test free",
  ],
  alternates: buildBilingualAlternates("/exam", "/en/exam", "zh"),
  openGraph: {
    title: "JLPT N5 / N4 / N3 真题精讲道场｜鯨語 KUJIRA",
    description: "免费刷 JLPT N5–N3 仿真题：文字词汇、★星星排序、证据句阅读与实景双声优听力。",
    url: `${SITE_URL}/exam`,
    images: ["/art/exam/listen-n5-1.webp"],
  },
};

export default function ExamLayout({ children }: { children: React.ReactNode }) {
  return children;
}
