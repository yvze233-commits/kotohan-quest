import type { Metadata } from "next";
import { SITE_URL } from "@/lib/seoSchema";
import { buildBilingualAlternates, EN_GLOBAL_KEYWORDS } from "@/lib/enSeoSchema";

export const metadata: Metadata = {
  title: {
    default: "KUJIRA — Learn Japanese Free Online | Kana, 512 Vocab, Grammar & JLPT N5–N3",
    template: "%s | KUJIRA Free Japanese",
  },
  description:
    "Free interactive Japanese learning platform with zero login: 104 Hiragana & Katakana audio chart, 73 lessons from zero to JLPT N3, 512 Japan travel words with 6,893 native 3.0 MP3 voice clips, verb conjugation lab, JLPT N5–N3 mock exams, and mora-synced MV lyrics.",
  keywords: EN_GLOBAL_KEYWORDS,
  alternates: buildBilingualAlternates("/", "/en", "en"),
  openGraph: {
    title: "KUJIRA — Learn Japanese Free Online (Hiragana to JLPT N3)",
    description:
      "6,893 native Japanese audio clips, 104 kana chart, 512 travel words, verb conjugation lab, JLPT N5–N3 mock exams & mora-synced songs — 100% free, zero signup.",
    url: `${SITE_URL}/en`,
    siteName: "KUJIRA",
    locale: "en_US",
    alternateLocale: ["zh_CN", "ja_JP"],
    type: "website",
    images: [
      {
        url: "/art/scene-coastal-tokyo-800.webp",
        width: 800,
        height: 450,
        alt: "KUJIRA Free Interactive Japanese Learning Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "KUJIRA — Free Interactive Japanese Learning (Zero to JLPT N3)",
    description:
      "104 Kana chart, 512 survival words, 6,893 native audio clips, verb conjugation lab & free JLPT N5–N3 mock exams.",
    images: ["/art/scene-coastal-tokyo-800.webp"],
  },
};

export default function EnLayout({ children }: { children: React.ReactNode }) {
  return children;
}
