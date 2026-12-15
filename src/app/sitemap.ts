import type { MetadataRoute } from "next";
import { ALL_LESSONS } from "@/data/course";
import { GAL_EPISODES } from "@/data/galgameData";

export const dynamic = "force-static";

const BASE = "https://japan.wind7.cn";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const bilingualPairs: { zh: string; en: string; freq: "daily" | "weekly"; priority: number }[] = [
    { zh: "/", en: "/en", freq: "daily", priority: 1.0 },
    { zh: "/vocab", en: "/en/vocab", freq: "weekly", priority: 0.95 },
    { zh: "/grammar", en: "/en/grammar", freq: "weekly", priority: 0.95 },
    { zh: "/exam", en: "/en/exam", freq: "weekly", priority: 0.95 },
    { zh: "/story", en: "/en/story", freq: "weekly", priority: 0.95 },
    { zh: "/library", en: "/en/library", freq: "weekly", priority: 0.9 },
  ];

  const pairedRoutes: MetadataRoute.Sitemap = bilingualPairs.flatMap(({ zh, en, freq, priority }) => {
    const languages = {
      "zh-CN": `${BASE}${zh}`,
      en: `${BASE}${en}`,
    };
    return [
      { url: `${BASE}${zh}`, lastModified: now, changeFrequency: freq, priority, alternates: { languages } },
      { url: `${BASE}${en}`, lastModified: now, changeFrequency: freq, priority, alternates: { languages } },
    ];
  });

  const extraRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE}/review`, lastModified: now, changeFrequency: "weekly", priority: 0.75 },
    { url: `${BASE}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
    { url: `${BASE}/rig`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
  ];

  const lessonRoutes: MetadataRoute.Sitemap = ALL_LESSONS.map((l) => ({
    url: `${BASE}/lesson/${l.id}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const storyRoutes: MetadataRoute.Sitemap = GAL_EPISODES.map((ep) => ({
    url: `${BASE}/story/${ep.id}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...pairedRoutes, ...extraRoutes, ...lessonRoutes, ...storyRoutes];
}
