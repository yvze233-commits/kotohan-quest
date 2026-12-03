import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "鲸语社 · Kujira Kotoba — 日韩语海街互动游乐场",
  description:
    "和深海鲸鱼娘一起，在清新治愈的日系海街氛围中边玩边学日语与韩语：韩文拼字工坊、五十音描红道场、听音传送带、同源词连连看与街角情景剧场。",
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
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Noto+Sans+JP:wght@400;500;700;900&family=Noto+Sans+KR:wght@400;500;700;900&family=Noto+Sans+SC:wght@400;500;700;900&family=Shippori+Mincho:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#FBFBF9] text-[#111827] antialiased selection:bg-[#2454E8]/15 selection:text-[#111827]">
        {children}
      </body>
    </html>
  );
}
