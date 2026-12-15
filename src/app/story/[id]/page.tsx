import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { GAL_EPISODES, getGalEpisode } from "@/data/galgameData";
import { GalgamePlayer } from "@/components/story/GalgamePlayer";
import { SITE_NAME, SITE_URL } from "@/lib/seoSchema";

export function generateStaticParams() {
  return GAL_EPISODES.map((ep) => ({ id: ep.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const ep = getGalEpisode(id);
  if (!ep) return {};
  return {
    title: `海街物语 第 ${ep.no} 话：${ep.title}（${ep.level} 互动日语剧情）`,
    description: `${ep.subtitle} — ${ep.summary} 实战掌握 ${ep.skills.join("、")}，约 ${ep.estimatedMin} 分钟双声优日语沉浸剧场。`,
    keywords: [
      `海街物语第${ep.no}话`,
      ep.title,
      `${ep.level} 日语情景对话`,
      "动漫互动学日语",
      "Galgame 学日语",
      ...ep.skills,
    ],
    alternates: { canonical: `/story/${ep.id}` },
    openGraph: {
      title: `海街物语 第 ${ep.no} 话：${ep.title}｜${SITE_NAME}`,
      description: ep.summary,
      url: `${SITE_URL}/story/${ep.id}`,
      images: [ep.cover],
    },
  };
}

export default async function StoryEpisodePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ep = getGalEpisode(id);
  if (!ep) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LearningResource",
        name: `海街物语 第 ${ep.no} 话：${ep.title}`,
        description: ep.summary,
        url: `${SITE_URL}/story/${ep.id}`,
        image: `${SITE_URL}${ep.cover}`,
        inLanguage: ["zh-CN", "ja"],
        isAccessibleForFree: true,
        educationalLevel: ep.level,
        timeRequired: `PT${ep.estimatedMin}M`,
        teaches: ep.skills,
        provider: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "鯨語首页", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "音漫解析与海街剧场", item: `${SITE_URL}/story` },
          { "@type": "ListItem", position: 3, name: `第 ${ep.no} 话：${ep.title}`, item: `${SITE_URL}/story/${ep.id}` },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <GalgamePlayer episodeId={ep.id} />
    </>
  );
}
