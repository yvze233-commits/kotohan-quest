import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KotoHan · Interactive Japanese & Korean Playground",
  description:
    "Obsidian cyber-pop interactive Japanese & Korean learning playground featuring real-time Aurora shaders, Spotlight cards, 3D Tilted character showcases, Hangul synthesis, and Kana tracing.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" data-city="tokyo" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,700;12..96,800&family=JetBrains+Mono:wght@400;500;600;700&family=Noto+Sans+JP:wght@500;700;900&family=Noto+Sans+KR:wght@500;700;900&family=Noto+Sans+SC:wght@400;500;700;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#09080f] text-white antialiased selection:bg-[#39C5BB]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
