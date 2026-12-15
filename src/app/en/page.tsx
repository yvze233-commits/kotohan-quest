import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Compass, GraduationCap, Headphones, Layers, Library, Music2, Sparkles, Zap } from "lucide-react";
import { EnSeoShell } from "@/components/EnSeoShell";
import { EN_HOME_JSON_LD } from "@/lib/enSeoSchema";

export const metadata: Metadata = {
  title: {
    absolute: "KUJIRA — Learn Japanese Free Online | Kana, 512 Vocab, Grammar & JLPT N5–N3",
  },
};

export default function EnHomePage() {
  const modules = [
    {
      href: "/en/library",
      launch: "/library?lang=en",
      title: "104 Hiragana & Katakana Chart",
      badge: "104 KANA",
      desc: "Master Seion, Dakuon, and Yoon kana with native audio, stroke origins, English mnemonics, and mouth-shape pronunciation tips.",
      icon: Library,
    },
    {
      href: "/en/vocab",
      launch: "/vocab?lang=en",
      title: "512 Japan Survival Vocabulary",
      badge: "16 SCENES",
      desc: "Real Japan travel & daily-life scenes (Konbini, Ramen, Train, Hotel, Izakaya, Campus) with pitch accent and 3-track native 3.0 audio.",
      icon: Zap,
    },
    {
      href: "/en/grammar",
      launch: "/grammar?lang=en",
      title: "Verb Conjugation & Particle Lab",
      badge: "95 PATTERNS",
      desc: "Color-coded 8-form verb & adjective conjugation tables (Godan, Ichidan, Irregular), particle contrasts (wa/ga, ni/de), and 8s rhythm drills.",
      icon: Compass,
    },
    {
      href: "/en/exam",
      launch: "/exam?lang=en",
      title: "Free JLPT N5, N4 & N3 Mock Exams",
      badge: "N5 – N3",
      desc: "Realistic Kanji reading, interactive ★ star-sorting sentence builder, anti-spoiler reading passages, and multi-voice listening exams.",
      icon: GraduationCap,
    },
    {
      href: "/en/story",
      launch: "/story?lang=en",
      title: "Mora-Synced Japanese MV Lyrics",
      badge: "651 BEATS",
      desc: "Sing along beat-by-beat to original J-Pop & anime MVs (MISIA — Everything, EGOIST — Euterpe) with romaji, 0.75× loop, and live grammar notes.",
      icon: Music2,
    },
    {
      href: "/review?lang=en",
      launch: "/review?lang=en",
      title: "SRS Spaced-Repetition Flashcards",
      badge: "3D FLIP",
      desc: "Automated Ebbinghaus spaced-repetition 3D flashcards for every kana and vocabulary item you study—saved locally with zero account required.",
      icon: Layers,
    },
  ];

  const roadmap = [
    { stage: "Stage 1 · Kana", scope: "104 Hiragana & Katakana (Seion, Dakuon, Yoon, Sokuon, Long Vowels)", time: "7–10 days", href: "/lesson/hira-1?lang=en" },
    { stage: "Stage 2 · Pre-N5 Bridge", scope: "Greetings, self-introduction, numbers, time, daily survival phrases", time: "1 week", href: "/vocab?lang=en" },
    { stage: "Stage 3 · JLPT N5", scope: "24 structured lessons covering core verbs, particles, adjectives, dining & transit", time: "4–6 weeks", href: "/exam?lang=en" },
    { stage: "Stage 4 · JLPT N4", scope: "12 intermediate lessons covering て-form, potential, passive, causative & keigo", time: "4–6 weeks", href: "/grammar?lang=en" },
    { stage: "Stage 5 · JLPT N3", scope: "12 upper-intermediate lessons covering nuanced grammar, anime & real-life listening", time: "6–8 weeks", href: "/story?lang=en" },
  ];

  return (
    <EnSeoShell currentPath="/en" zhHref="/" launchHref="/?lang=en" launchLabel="Launch App">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(EN_HOME_JSON_LD) }}
      />

      {/* Hero Section */}
      <section className="rounded-2xl border border-white/15 bg-gradient-to-br from-[#0b1736] via-[#081228] to-[#060d1f] p-6 sm:p-10">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#ffe135]/40 bg-[#ffe135]/15 px-3 py-1 font-mono text-xs font-black text-[#ffe135]">
          <Sparkles className="h-3.5 w-3.5" /> 100% FREE · ZERO LOGIN · 6,893 NATIVE 3.0 AUDIO CLIPS
        </div>
        <h1 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-5xl">
          Learn Japanese Free Online — From Hiragana to JLPT N3
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
          <strong>KUJIRA</strong> is a free, zero-signup interactive Japanese self-study platform built for both desktop
          and mobile browsers. Combine <strong>104 Hiragana &amp; Katakana</strong>, <strong>73 guided lessons</strong>,{" "}
          <strong>512 real-life Japan travel words</strong>, an interactive <strong>verb conjugation &amp; particle lab</strong>,{" "}
          <strong>JLPT N5 / N4 / N3 mock exams</strong>, and <strong>mora-synced Japanese music videos</strong>—powered by{" "}
          <strong>6,893 studio-quality pre-generated Japanese MP3 voices</strong> (zero robotic browser TTS).
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/?lang=en"
            className="inline-flex items-center gap-2 rounded-xl bg-[#ffe135] px-5 py-3 text-sm font-black text-[#050a18] transition-colors hover:bg-white"
          >
            <BookOpen className="h-4 w-4" />
            <span>Start Learning Free (English UI)</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/en/library"
            className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-5 py-3 text-sm font-bold text-white transition-colors hover:border-[#7dd3fc] hover:text-[#7dd3fc]"
          >
            <span>Browse 104 Kana Chart</span>
          </Link>
          <Link
            href="/en/exam"
            className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-5 py-3 text-sm font-bold text-white transition-colors hover:border-[#7dd3fc] hover:text-[#7dd3fc]"
          >
            <span>Try JLPT N5–N3 Mock Exam</span>
          </Link>
        </div>

        {/* Key Numbers Strip */}
        <div className="mt-8 grid grid-cols-2 gap-3 border-t border-white/12 pt-6 sm:grid-cols-4">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <div className="font-mono text-2xl font-black text-[#ffe135]">6,893</div>
            <div className="mt-0.5 text-xs text-slate-300">Native 3.0 MP3 voice clips (174 MB)</div>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <div className="font-mono text-2xl font-black text-[#7dd3fc]">73</div>
            <div className="mt-0.5 text-xs text-slate-300">Structured lessons (Kana → N3)</div>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <div className="font-mono text-2xl font-black text-emerald-300">512</div>
            <div className="mt-0.5 text-xs text-slate-300">Japan travel &amp; daily-life words</div>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <div className="font-mono text-2xl font-black text-rose-300">4 Themes</div>
            <div className="mt-0.5 text-xs text-slate-300">Anime RPG + Stealth Paper/Slate</div>
          </div>
        </div>
      </section>

      {/* 6 Core Study Modules */}
      <section className="mt-10">
        <h2 className="text-xl font-black text-white sm:text-2xl">Everything You Need to Master Japanese in One Place</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.title}
                className="flex flex-col justify-between rounded-2xl border border-white/15 bg-[#081228] p-5 transition-colors hover:border-[#7dd3fc]/60"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/10 text-[#ffe135]">
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                    <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] font-black text-[#7dd3fc]">
                      {m.badge}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-black text-white">{m.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{m.desc}</p>
                </div>
                <div className="mt-4 flex items-center gap-3 pt-2 text-xs font-bold">
                  <Link href={m.href} className="text-[#7dd3fc] hover:underline">
                    Read Guide
                  </Link>
                  <span className="text-white/25">·</span>
                  <Link href={m.launch} className="inline-flex items-center gap-1 text-[#ffe135] hover:underline">
                    Practice Interactive <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Audio Engine Highlight */}
      <section className="mt-10 rounded-2xl border border-[#00d4ff]/30 bg-[#091632] p-6">
        <div className="flex items-start gap-3">
          <Headphones className="mt-1 h-6 w-6 shrink-0 text-[#7dd3fc]" />
          <div>
            <h2 className="text-lg font-black text-white">Studio-Grade 3.0 Japanese Pronunciation — Zero Robotic TTS</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
              Every kana, word, example sentence, verb conjugation, and JLPT exam option on KUJIRA plays a pre-generated
              3.0 native Japanese MP3 clip across three voice registers—<strong>Standard Narrator</strong> (with one-tap{" "}
              <strong>0.65× slow shadowing mode</strong>), <strong>Casual Conversational Japanese</strong>, and{" "}
              <strong>Polite Keigo Japanese</strong>. Millisecond word-sync karaoke highlighting lets you tap any word in
              a sentence to replay from that exact moment.
            </p>
          </div>
        </div>
      </section>

      {/* Curriculum Roadmap Table */}
      <section className="mt-10">
        <h2 className="text-xl font-black text-white sm:text-2xl">Complete Japanese Learning Roadmap (Beginner to JLPT N3)</h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-white/15 bg-[#081228]">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-white/15 bg-white/5 text-slate-200">
                <th className="px-4 py-3 font-black">Stage</th>
                <th className="px-4 py-3 font-black">Curriculum Scope</th>
                <th className="px-4 py-3 font-black">Estimated Pace</th>
                <th className="px-4 py-3 font-black">Start</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-slate-300">
              {roadmap.map((r) => (
                <tr key={r.stage}>
                  <td className="whitespace-nowrap px-4 py-3 font-bold text-white">{r.stage}</td>
                  <td className="px-4 py-3">{r.scope}</td>
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-[#7dd3fc]">{r.time}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <Link href={r.href} className="font-bold text-[#ffe135] hover:underline">
                      Open →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* English FAQ */}
      <section className="mt-10">
        <h2 className="text-xl font-black text-white sm:text-2xl">Frequently Asked Questions</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-white/15 bg-[#081228] p-4">
            <h3 className="text-sm font-black text-[#ffe135]">How long does it take to learn Hiragana &amp; Katakana?</h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Spending 10–15 minutes per day with KUJIRA&apos;s audio chart, visual mnemonics, and SRS flashcards lets most
              beginners read all 104 Hiragana and Katakana characters fluently within 7 to 10 days.
            </p>
          </div>
          <div className="rounded-xl border border-white/15 bg-[#081228] p-4">
            <h3 className="text-sm font-black text-[#ffe135]">Can I use KUJIRA discreetly at work or on the train?</h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Yes! Tap the Theme Switcher in the top bar to switch between Anime RPG themes (P5 / Future Synth) and clean
              Minimal Card modes (<strong>MUJI Paper Light</strong> &amp; <strong>Linear Slate Dark</strong>) with zero anime sprites.
            </p>
          </div>
          <div className="rounded-xl border border-white/15 bg-[#081228] p-4">
            <h3 className="text-sm font-black text-[#ffe135]">Is everything really free with no signup?</h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              100% free. All 73 lessons, 512 vocabulary cards, grammar drills, JLPT N5–N3 mock exams, and 6,893 voice
              clips run directly in your browser and persist progress locally with zero login wall.
            </p>
          </div>
        </div>
      </section>
    </EnSeoShell>
  );
}
