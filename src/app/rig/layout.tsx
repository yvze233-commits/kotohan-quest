import type { Metadata } from "next";
import { SITE_URL } from "@/lib/seoSchema";

export const metadata: Metadata = {
  title: "2.5D 动漫看板娘 WebGL 实时动作与日语口型工坊",
  description:
    "纯前端 60fps WebGL 2.5D 动漫立绘物理引擎与日语声波对口型实时工坊，支持分层 PSD 预览、表情动作切换与 Seed-TTS 3.0 日语配音演示。",
  keywords: ["2.5D 动漫立绘", "Live2D WebGL", "日语声波对口型", "鲸鱼娘汐", "Anime 2.5D Rig"],
  alternates: { canonical: "/rig" },
  openGraph: {
    title: "2.5D 动漫看板娘实时动作与日语口型工坊｜鯨語 KUJIRA",
    description: "60fps WebGL 2.5D 动漫立绘物理引擎与实时日语口型同步测试台。",
    url: `${SITE_URL}/rig`,
    images: ["/art/galgame/bg/bg-rainy-bookstore.webp"],
  },
};

export default function RigLayout({ children }: { children: React.ReactNode }) {
  return children;
}
