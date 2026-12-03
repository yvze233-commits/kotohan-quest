import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "鯨語 · KUJIRA N5 — 零基础到 JLPT N5 日语系统学习台",
  description:
    "采用 React Bits 官方组件打造的日语系统学习网站：Q版鲸鱼娘陪伴、104 五十音打字道场、6 单元 N5 词库与语法、语境句子工坊、SM-2 SRS 复习中心与海街情景阅读。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" data-theme="dark" style={{ colorScheme: "dark" }} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=IBM+Plex+Mono:wght@400;500;600&family=Noto+Sans+JP:wght@500;700;900&family=Noto+Sans+SC:wght@400;500;700;900&family=Shippori+Mincho:wght@600;700;800&family=Zen+Maru+Gothic:wght@500;700;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#0d0b10] text-[#f4f4f5] antialiased selection:bg-sky-500/30 selection:text-sky-100">
        {children}
      </body>
    </html>
  );
}
