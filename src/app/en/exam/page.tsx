import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, GraduationCap } from "lucide-react";
import { JLPT_EXAMS } from "@/data/jlptExams";
import { EnSeoShell } from "@/components/EnSeoShell";
import { buildBilingualAlternates, buildEnBreadcrumbJsonLd } from "@/lib/enSeoSchema";
import { SITE_URL } from "@/lib/seoSchema";

export const metadata: Metadata = {
  title: "Free JLPT N5, N4 & N3 Practice Tests Online (Vocab, ★ Star-Sort, Reading & Listening)",
  description:
    "Take free realistic JLPT N5, JLPT N4, and JLPT N3 mock exams online with zero login: kanji reading, interactive ★ star-sorting grammar assembly, evidence-highlighted reading passages, multi-voice Japanese listening comprehension, and 4-step mistake explanations.",
  keywords: [
    "free JLPT N5 practice test",
    "JLPT N4 mock exam online",
    "JLPT N3 practice test with listening",
    "JLPT star sorting grammar practice",
    "JLPT listening practice with script",
    "Japanese Language Proficiency Test free prep",
  ],
  alternates: buildBilingualAlternates("/exam", "/en/exam", "en"),
  openGraph: {
    title: "Free JLPT N5 / N4 / N3 Mock Exam Dojo with Native Listening | KUJIRA",
    description: "Realistic JLPT N5–N3 mock exams with clickable Japanese audio options, ★ star sorting, reading evidence highlights, and full explanations.",
    url: `${SITE_URL}/en/exam`,
    locale: "en_US",
    images: ["/art/exam/listen-n5-1.webp"],
  },
};

export default function EnExamPage() {
  const breadcrumb = buildEnBreadcrumbJsonLd([
    { name: "KUJIRA Home", path: "/en" },
    { name: "Free JLPT N5–N3 Mock Exams", path: "/en/exam" },
  ]);

  return (
    <EnSeoShell currentPath="/en/exam" zhHref="/exam" launchHref="/exam?lang=en" launchLabel="Start Mock Exam">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />

      <section className="p5-shadow-lg relative overflow-hidden border-2 border-white bg-[#081228] p-6 sm:p-8">
        <span className="inline-flex -skew-x-12 items-center border-2 border-[#050a18] bg-[#ffe135] px-3 py-1 font-mono text-xs font-black text-[#050a18] shadow-[2px_2px_0_#ff2e5b]">
          <span className="inline-flex skew-x-12 items-center gap-1.5">
            <GraduationCap className="h-3.5 w-3.5 text-[#ff2e5b]" /> JLPT N5 · N4 · N3 · FREE ONLINE MOCK EXAMS
          </span>
        </span>
        <h1 className="mt-3 text-2xl font-black text-white sm:text-4xl">
          Free JLPT N5, N4 &amp; N3 Practice Tests with Audio &amp; Detailed Explanations
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300">
          Prepare for the Japanese-Language Proficiency Test (JLPT) with exam-authentic question formats. Every mock
          paper includes <strong>Kanji &amp; Vocabulary</strong>, interactive <strong>★ Star-Sorting sentence assembly</strong>,{" "}
          <strong>anti-spoiler Reading Comprehension</strong> (highlighting the exact answer-evidence sentence after
          submission), and <strong>multi-voice JLPT Listening Comprehension</strong> with trap-word breakdowns. Tap any
          Japanese answer choice to hear studio-quality 3.0 native pronunciation.
        </p>
        <div className="mt-5">
          <Link
            href="/exam?lang=en"
            className="inline-flex items-center gap-2 border-2 border-[#050a18] bg-[#ffe135] px-5 py-2.5 font-mono text-sm font-black text-[#050a18] shadow-[3px_3px_0_#ff2e5b] hover:bg-white"
          >
            <span>Launch Interactive JLPT Exam Dojo</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        {JLPT_EXAMS.map((paper) => (
          <article key={paper.id} className="p5-shadow-sm flex flex-col justify-between border-2 border-white/25 bg-[#081228] p-5 transition-colors hover:border-[#ffe135]">
            <div>
              <div className="flex items-center justify-between">
                <span className="bg-[#ffe135] px-2.5 py-0.5 font-mono text-xs font-black text-[#050a18]">
                  JLPT {paper.id}
                </span>
                <span className="font-mono text-xs font-bold text-[#7dd3fc]">
                  {paper.questions.length} Qs · ~{paper.estimatedMin} min
                </span>
              </div>
              <h2 className="mt-3 text-lg font-black text-white">{paper.titleEn}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{paper.subtitleEn}</p>
              <ul className="mt-4 space-y-1.5 border-t border-white/10 pt-3 text-xs text-slate-300">
                {paper.questions.slice(0, 4).map((q, idx) => (
                  <li key={q.id} className="truncate">
                    <span className="font-mono text-[#7dd3fc]">Q{idx + 1}.</span> {q.subTypeEn} — {q.masterclass.ruleTagEn}
                  </li>
                ))}
              </ul>
            </div>
            <Link
              href="/exam?lang=en"
              className="mt-5 inline-flex items-center justify-center gap-1.5 border-2 border-[#ffe135] bg-[#ffe135]/15 py-2 font-mono text-xs font-black text-[#ffe135] hover:bg-[#ffe135] hover:text-[#050a18]"
            >
              <span>Practice JLPT {paper.id} Paper</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </article>
        ))}
      </section>
    </EnSeoShell>
  );
}
