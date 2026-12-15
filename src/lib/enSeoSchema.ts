import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "@/lib/seoSchema";

/**
 * Generates Google/Bing-compliant canonical + bidirectional hreflang alternates
 * (zh-CN, en, and x-default) for paired Chinese & English routes.
 */
export function buildBilingualAlternates(
  zhPath: string,
  enPath: string,
  currentLang: "zh" | "en"
): NonNullable<Metadata["alternates"]> {
  const canonical = currentLang === "en" ? enPath : zhPath;
  return {
    canonical,
    languages: {
      "zh-CN": `${SITE_URL}${zhPath}`,
      en: `${SITE_URL}${enPath}`,
      "x-default": `${SITE_URL}${enPath}`,
    },
  };
}

export const EN_GLOBAL_KEYWORDS: string[] = [
  "learn Japanese free online",
  "free Japanese learning website",
  "hiragana katakana chart with audio",
  "Japanese 104 kana chart mnemonics",
  "JLPT N5 practice test free",
  "JLPT N4 mock exam online",
  "JLPT N3 study guide free",
  "Japanese verb conjugation lab",
  "Godan vs Ichidan verb conjugation chart",
  "Japanese particles wa vs ga ni vs de",
  "Japan travel survival Japanese phrases",
  "512 essential Japanese vocabulary audio",
  "learn Japanese with anime songs",
  "Japanese mora sync karaoke lyrics",
  "Japanese pitch accent vocabulary",
  "spaced repetition Japanese flashcards SRS",
];

export const EN_HOME_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/en#website`,
      url: `${SITE_URL}/en`,
      name: "KUJIRA — Free Interactive Japanese Learning Platform (Zero to JLPT N3)",
      alternateName: ["KUJIRA Nihongo", "鯨語 KUJIRA"],
      description:
        "Learn Japanese free online with zero login: 104 Hiragana & Katakana audio chart, 73 structured lessons from Pre-N5 to JLPT N3, 512 Japan survival vocabulary words with 6,893 native 3.0 Japanese voice clips, verb conjugation lab, JLPT N5–N3 mock exams, and mora-synced Japanese MV lyrics.",
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "Course",
      "@id": `${SITE_URL}/en#course`,
      name: "KUJIRA Free Japanese Course: Hiragana & Katakana to JLPT N3",
      description:
        "Complete free online Japanese curriculum featuring 104 interactive kana with mnemonics, 73 guided lessons, 512 real-life Japan vocabulary words across 16 scenarios, 8-form verb & adjective conjugation drills, JLPT N5/N4/N3 mock exams with listening audio, and spaced repetition flashcards.",
      url: `${SITE_URL}/en`,
      provider: {
        "@type": "EducationalOrganization",
        name: SITE_NAME,
        url: SITE_URL,
      },
      isAccessibleForFree: true,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
        category: "Free",
      },
      inLanguage: "en",
      educationalLevel: ["Beginner", "JLPT N5", "JLPT N4", "JLPT N3"],
      teaches: [
        "All 104 Japanese Hiragana and Katakana characters (Seion, Dakuon, Yoon)",
        "512 high-frequency Japan travel and daily-life vocabulary words with pitch accent",
        "Japanese Godan, Ichidan, and irregular verb 8-form conjugations and core particles",
        "JLPT N5, N4, and N3 vocabulary, star-sorting grammar, reading, and listening exams",
        "Mora-by-mora Japanese song lyrics singing with romaji and grammar notes",
      ],
      hasCourseInstance: {
        "@type": "CourseInstance",
        courseMode: "online",
        courseWorkload: "PT10M",
        inLanguage: "en",
      },
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/en#faq`,
      mainEntity: [
        {
          "@type": "Question",
          name: "How can complete beginners learn Japanese for free online?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Start with KUJIRA's 4-step free roadmap: (1) Master all 104 Hiragana and Katakana characters in 7–10 days using the audio & mnemonic chart; (2) Learn 512 practical Japan travel & daily-life words across 16 real-world scenarios with 3-track native audio; (3) Practice 8-form verb conjugations, particle contrasts, and 73 structured lessons; (4) Test yourself with free JLPT N5, N4, and N3 mock exams and mora-synced Japanese music videos.",
          },
        },
        {
          "@type": "Question",
          name: "Does KUJIRA use robotic browser TTS or real pre-generated Japanese voices?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "KUJIRA never relies on robotic browser speech synthesis. It includes 6,893 studio-quality pre-generated 3.0 native Japanese MP3 voice clips (174.7 MB) across three distinct voice styles—standard narrator (with 0.65x slow mode), casual conversational Japanese, and polite real-life Japanese—with word-level karaoke highlighting.",
          },
        },
        {
          "@type": "Question",
          name: "Do I need an account or subscription to practice JLPT N5, N4, and N3?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No account, login, or payment is required. All 73 lessons, 512 vocabulary cards, grammar conjugation drills, JLPT N5–N3 mock exams, and spaced-repetition flashcards are 100% free and save your progress locally in your browser.",
          },
        },
      ],
    },
  ],
};

export function buildEnBreadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}
