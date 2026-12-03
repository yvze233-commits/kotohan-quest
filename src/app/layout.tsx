import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "鯨海のうた · 鲸鱼娘的日语海街世界",
  description:
    "打开即进入的纯日语互动海街游乐场：全屏实景探索、2D 物理气泡捕词、海边拉面屋寻物点单、音乐粒子假名画布与可甩动 3D 拍立得图鉴。",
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
