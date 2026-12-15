import type { Metadata } from "next";
import { SITE_URL } from "@/lib/seoSchema";

export const metadata: Metadata = {
  title: "SRS 艾宾浩斯遗忘曲线 3D 翻卡日语复习台",
  description:
    "基于艾宾浩斯遗忘曲线算法（SRS）的免费日语 3D 翻卡复习系统，自动追踪五十音与核心词汇记忆临界点，配动漫场景图与离线 3.0 日语原声。",
  keywords: ["艾宾浩斯日语复习", "日语SRS翻卡", "五十音复习卡片", "日语记忆曲线", "Japanese SRS flashcards"],
  alternates: { canonical: "/review" },
  openGraph: {
    title: "SRS 艾宾浩斯日语 3D 翻卡复习台｜鯨語 KUJIRA",
    description: "先回想再翻面，按艾宾浩斯曲线自动排程巩固假名与日语核心词。",
    url: `${SITE_URL}/review`,
    images: ["/art/card-srs-review-800.webp"],
  },
};

export default function ReviewLayout({ children }: { children: React.ReactNode }) {
  return children;
}
