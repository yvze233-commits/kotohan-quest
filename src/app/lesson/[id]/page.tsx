import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ALL_LESSONS, getLesson, getStage } from "@/data/course";
import { LessonPlayer } from "@/components/lesson/LessonPlayer";
import { SITE_NAME, SITE_URL } from "@/lib/seoSchema";

export function generateStaticParams() {
  return ALL_LESSONS.map((l) => ({ id: l.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const lesson = getLesson(id);
  if (!lesson) return {};
  const stage = getStage(lesson.stageId);
  const levelLabel = stage ? stage.title : "日语课程";
  const words = lesson.content?.words?.slice(0, 6).map((w) => w.word) ?? [];
  const grammars = lesson.content?.grammar?.slice(0, 4).map((g) => g.pattern) ?? [];
  const cover = lesson.content?.sceneImage || stage?.cover || "/art/scene-coastal-tokyo-800.webp";

  return {
    title: `第 ${lesson.no} 课：${lesson.title}（${levelLabel}）`,
    description: `${lesson.goal}。约 ${lesson.minutes} 分钟免费互动日语课${
      words.length ? `，重点学习：${words.join("、")}` : ""
    }${grammars.length ? `，核心句型：${grammars.join(" / ")}` : ""}。`,
    keywords: [
      `日语第${lesson.no}课`,
      lesson.title,
      levelLabel,
      "零基础学日语",
      "免费日语课程",
      ...words,
      ...grammars,
    ],
    alternates: { canonical: `/lesson/${lesson.id}` },
    openGraph: {
      title: `第 ${lesson.no} 课：${lesson.title}｜${SITE_NAME}`,
      description: `${lesson.goal}（约 ${lesson.minutes} 分钟免费日语互动课）`,
      url: `${SITE_URL}/lesson/${lesson.id}`,
      images: [cover],
    },
  };
}

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lesson = getLesson(id);
  if (!lesson) notFound();
  const stage = getStage(lesson.stageId);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LearningResource",
        name: `第 ${lesson.no} 课：${lesson.title}`,
        description: lesson.goal,
        url: `${SITE_URL}/lesson/${lesson.id}`,
        inLanguage: ["zh-CN", "ja"],
        isAccessibleForFree: true,
        educationalLevel: stage?.level?.toUpperCase() ?? "BEGINNER",
        timeRequired: `PT${lesson.minutes}M`,
        provider: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "鯨語首页", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "日语语法与课程", item: `${SITE_URL}/grammar` },
          { "@type": "ListItem", position: 3, name: `第 ${lesson.no} 课：${lesson.title}`, item: `${SITE_URL}/lesson/${lesson.id}` },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <LessonPlayer lessonId={id} />
    </>
  );
}
