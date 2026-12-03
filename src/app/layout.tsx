import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KotoHan Quest · 东京×首尔 日韩语趣味手账游乐场",
  description:
    "治愈手绘手账风在线日韩语互动学习网站：韩文磁吸积木拼字、日文五十音手写道场、回转美食街机传送带、中日韩同源词连连看与街角情景剧场。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" data-city="tokyo" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Jua&family=Noto+Sans+JP:wght@500;700;900&family=Noto+Sans+KR:wght@500;700;900&family=Noto+Sans+SC:wght@500;700;900&family=Zen+Maru+Gothic:wght@500;700;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="journal-bg antialiased selection:bg-[var(--accent-soft)] selection:text-[var(--ink)]">
        {children}
      </body>
    </html>
  );
}
