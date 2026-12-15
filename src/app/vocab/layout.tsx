import type { Metadata } from "next";
import { SITE_URL } from "@/lib/seoSchema";
import { buildBilingualAlternates } from "@/lib/enSeoSchema";

export const metadata: Metadata = {
  title: "高频常用日语 512 词 · 16 大日本旅游生活实战场景词场",
  description:
    "免费背诵 512 个高频实用日语词汇，覆盖便利店、拉面屋、电车交通、动漫二次元、酒店、药妆逛街、居酒屋、职场敬语等 16 大日本真实场景。每词配动漫插画、声调核与旁白/口语/礼貌 3 轨离线日语原声，支持盲听切词与极速连斩。",
  keywords: [
    "日语常用词汇",
    "日本旅游必备日语",
    "日语高频词512",
    "便利店日语",
    "拉面点餐日语",
    "日本电车日语",
    "日语声调核",
    "日语日常口语",
    "daily Japanese vocabulary",
    "Japan travel Japanese phrases",
  ],
  alternates: buildBilingualAlternates("/vocab", "/en/vocab", "zh"),
  openGraph: {
    title: "高频常用日语 512 词 · 16 大日本旅游生活实战场景｜鯨語 KUJIRA",
    description: "512 个日本真实场景高频日语词 + 动漫插画 + 3 轨离线 3.0 日语原声，免费即开即练。",
    url: `${SITE_URL}/vocab`,
    images: ["/art/vocab/pack-ramen.webp"],
  },
};

export default function VocabLayout({ children }: { children: React.ReactNode }) {
  return children;
}
