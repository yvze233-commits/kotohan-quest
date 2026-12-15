import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { GLOBAL_JSON_LD, GLOBAL_SEO_KEYWORDS, SITE_NAME, SITE_URL } from "@/lib/seoSchema";
import { buildBilingualAlternates } from "@/lib/enSeoSchema";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "鯨語 KUJIRA — 零基础免费学日语｜五十音 · 512常用词 · 语法变形 · JLPT N5–N3 真题",
    template: "%s｜鯨語 KUJIRA 免费日语学习",
  },
  description:
    "免费零基础日语自学平台：104 五十音图、73 节 N5–N3 互动课、16 场景 512 常用词、动词变形工坊、JLPT 真题精讲与原版日文 MV 逐拍跟唱。",
  keywords: GLOBAL_SEO_KEYWORDS,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  icons: {
    icon: [{ url: "/art/chibi-welcome.webp", type: "image/webp" }],
    apple: [{ url: "/art/chibi-welcome.webp" }],
  },
  alternates: buildBilingualAlternates("/", "/en", "zh"),
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  },
  verification: {
    google: "ODvtFIFE7cWChCJ9VZR8To_NbrPnlS1aYMOarWXYGyQ",
    other: {
      "bytedance-verification-code": "sXtROmPzKzmz9zUtHhSj",
      sogou_site_verification: "XkwZJyMYsE",
    },
  },
  openGraph: {
    title: "鯨語 KUJIRA — 零基础免费学日语｜五十音到 JLPT N3 全链路互动平台",
    description:
      "每天 10 分钟免费学日语：五十音图鉴、512 高频场景词、动词变形工坊、JLPT N5–N3 真题道场与原版日文 MV 逐拍跟唱。",
    url: SITE_URL,
    siteName: SITE_NAME,
    images: [
      {
        url: "/art/scene-coastal-tokyo-800.webp",
        width: 800,
        height: 450,
        alt: "鯨語 KUJIRA 零基础免费学日语海街舞台",
      },
    ],
    locale: "zh_CN",
    alternateLocale: ["en_US", "ja_JP"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "鯨語 KUJIRA — 零基础免费学日语（五十音 → JLPT N3）",
    description:
      "免费互动日语自学平台：五十音、512 场景词、语法变形、JLPT N5–N3 真题与原版 MV 逐拍跟唱。",
    images: ["/art/scene-coastal-tokyo-800.webp"],
  },
};

export const viewport: Viewport = {
  themeColor: "#060d1f",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <head>
        <link rel="llms" href="/llms.txt" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(GLOBAL_JSON_LD) }}
        />
      </head>
      <body className="min-h-dvh antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
