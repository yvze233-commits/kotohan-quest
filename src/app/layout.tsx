import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "鯨語 · KUJIRA N5 — 从零基础到 JLPT N5 沉浸式日语学习系统",
  description:
    "以沉浸式游戏主界面 + 弹出式专业学习工坊打造的纯日语系统学习网站：104 五十音键盘打字道场、6 单元 N5 核心词库与语法、语境句子拆解与影子跟读、SM-2 科学 SRS 抗遗忘复习中心、实景情景阅读。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Noto+Sans+JP:wght@500;700;900&family=Noto+Sans+SC:wght@400;500;700;900&family=Shippori+Mincho:wght@600;700;800&family=Zen+Maru+Gothic:wght@500;700;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#071525] text-white antialiased overflow-hidden select-none">
        {children}
      </body>
    </html>
  );
}
