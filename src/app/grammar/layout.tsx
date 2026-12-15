import type { Metadata } from "next";
import { SITE_URL } from "@/lib/seoSchema";
import { buildBilingualAlternates } from "@/lib/enSeoSchema";

export const metadata: Metadata = {
  title: "日语语法变形工坊 & 助词全景对比图（95 条 N5–N3 核心语法）",
  description:
    "系统攻克日语动词与形容词 8 态变形（五段动词、一段动词、サ/カ变、て形/た形/ない形/可能形）与高频助词对比（は/が、に/で、を/へ），内置 60 秒语法节奏对战与完整 95 条 Pre-N5 到 JLPT N3 语法树。",
  keywords: [
    "日语语法大全",
    "日语动词变形表",
    "五段动词一段动词变形",
    "日语て形变形规则",
    "日语ない形た形",
    "日语助词は和が的区别",
    "日语に和で的区别",
    "JLPT N5 N4 N3 语法汇总",
    "Japanese verb conjugation chart",
    "Japanese particles guide",
  ],
  alternates: buildBilingualAlternates("/grammar", "/en/grammar", "zh"),
  openGraph: {
    title: "日语动词变形工坊 & 助词全景对比图｜鯨語 KUJIRA",
    description: "8 态变色拆解动词变形 + 高频助词避坑对比 + 95 条 N5–N3 核心语法树。",
    url: `${SITE_URL}/grammar`,
    images: ["/art/scene-coastal-tokyo-800.webp"],
  },
};

export default function GrammarLayout({ children }: { children: React.ReactNode }) {
  return children;
}
