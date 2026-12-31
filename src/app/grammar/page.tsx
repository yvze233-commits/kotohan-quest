"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Snail,
  Sparkles,
  Volume2,
  Zap,
} from "lucide-react";
import {
  CONJUGATION_ENTRIES,
  PARTICLE_ATLAS,
  type WordGroup,
} from "@/data/grammarLabData";
import { ALL_LESSONS, STAGES } from "@/data/course";
import { sfxTap, speakJapanese } from "@/lib/audio";
import { useI18n } from "@/lib/i18n";
import { useHydrated, useProgress } from "@/store/useProgress";
import { useStory } from "@/store/useStory";
import KaraokeSentence from "@/components/KaraokeSentence";
import { GrammarRhythmBattle } from "@/components/grammar/GrammarRhythmBattle";

type LabTab = "battle" | "conjugate" | "particles" | "roadmap";
type GroupFilter = "all" | WordGroup;

export default function GrammarLabPage() {
  const hydrated = useHydrated();
  const slow = useProgress((s) => s.slowSpeech);
  const toggleSlow = useProgress((s) => s.toggleSlowSpeech);
  const sound = useProgress((s) => s.soundEnabled);
  const completedLessons = useProgress((s) => s.lessons);
  const isVocal = (useStory((s) => s.lobbyUiTheme) ?? "paper") === "vocal";
  const { isEn, pick } = useI18n();

  const [tab, setTab] = useState<LabTab>("battle");
  const [groupFilter, setGroupFilter] = useState<GroupFilter>("all");
  const [selectedId, setSelectedId] = useState<string>(CONJUGATION_ENTRIES[0].id);
  const [activeFormKey, setActiveFormKey] = useState<string>(CONJUGATION_ENTRIES[0].forms[1].key);
  const [roadmapLevel, setRoadmapLevel] = useState<"all" | "bridge" | "n5" | "n4" | "n3">("all");
  const [mParticleIdx, setMParticleIdx] = useState(0);
  const [mRoadmapIdx, setMRoadmapIdx] = useState(0);

  const filteredEntries = useMemo(
    () =>
      groupFilter === "all"
        ? CONJUGATION_ENTRIES
        : CONJUGATION_ENTRIES.filter((e) => e.group === groupFilter),
    [groupFilter]
  );

  const curEntry =
    filteredEntries.find((e) => e.id === selectedId) ?? filteredEntries[0] ?? CONJUGATION_ENTRIES[0];
  const curForm = curEntry.forms.find((f) => f.key === activeFormKey) ?? curEntry.forms[0];

  const allGrammarItems = useMemo(() => {
    const out: {
      level: "bridge" | "n5" | "n4" | "n3";
      lessonId: string;
      lessonNo: number;
      lessonTitle: string;
      done: boolean;
      id: string;
      pattern: string;
      title: string;
      meaning: string;
      structure: string;
      explanation: string;
      examples: { jp: string; kana: string; zh: string }[];
    }[] = [];
    for (const st of STAGES) {
      if (st.level === "zero") continue;
      for (const l of st.lessons) {
        if (l.type !== "vocab" || !l.content?.grammar) continue;
        for (const g of l.content.grammar) {
          out.push({
            level: st.level,
            lessonId: l.id,
            lessonNo: l.no,
            lessonTitle: l.title,
            done: Boolean(completedLessons[l.id]),
            id: g.id,
            pattern: g.pattern,
            title: g.title,
            meaning: g.meaning,
            structure: g.structure,
            explanation: g.explanation,
            examples: g.examples,
          });
        }
      }
    }
    return out;
  }, [completedLessons]);

  const filteredRoadmap = useMemo(
    () =>
      roadmapLevel === "all"
        ? allGrammarItems
        : allGrammarItems.filter((g) => g.level === roadmapLevel),
    [allGrammarItems, roadmapLevel]
  );

  if (!hydrated) {
    return (
      <article className="mx-auto max-w-5xl bg-[#060d1f] px-6 py-10 text-white">
        <h1 className="text-2xl font-black">日语语法变形工坊 & 助词全景对比图（95 条 Pre-N5 到 JLPT N3 语法树）</h1>
        <p className="mt-2 text-sm text-white/75">
          系统拆解日语五段动词、一段动词、サ/カ变动词及い/な形容词 8 态变形（ます形、て形、た形、ない形、可能形、意志形等），配合 は/が、に/で、を/へ 等高频助词避坑对比与 60 秒节奏对战。
        </p>
        <ul className="mt-4 grid grid-cols-2 gap-2 text-xs text-white/80">
          {PARTICLE_ATLAS.map((p) => (
            <li key={p.id}>
              {p.titleZh}（{p.particles.join(" / ")}）：{p.coreRuleZh}
            </li>
          ))}
        </ul>
      </article>
    );
  }

  const mEntryIdx = Math.max(0, filteredEntries.findIndex((e) => e.id === curEntry.id));
  const mParticle = PARTICLE_ATLAS[mParticleIdx % PARTICLE_ATLAS.length] ?? PARTICLE_ATLAS[0];
  const mGrammar = filteredRoadmap[mRoadmapIdx % Math.max(1, filteredRoadmap.length)] ?? filteredRoadmap[0];

  return (
    <>
      {/* ==================== 手机端零滚动语法工坊（< md） ==================== */}
      <div className="study-page study-page--grammar flex h-full flex-col justify-between gap-1.5 overflow-hidden px-3 py-2 md:hidden">
        {/* 4 页签单行条 */}
        <div className="grid shrink-0 grid-cols-4 gap-1">
          {(
            [
              ["battle", pick("节奏对战", "Battle")],
              ["conjugate", pick("变形工坊", "Forms")],
              ["particles", pick("助词对比", "Particles")],
              ["roadmap", pick("语法树", "Tree")],
            ] as [LabTab, string][]
          ).map(([k, label]) => (
            <button
              key={`m-gt-${k}`}
              type="button"
              onClick={() => {
                sfxTap(sound);
                setTab(k);
              }}
              className={`cursor-pointer border py-1.5 text-center text-[11px] font-black ${
                tab === k
                  ? isVocal
                    ? "vocal-chamfer-sm border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                    : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                  : "border-white/20 bg-[#081228] text-white/75"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Tab 内容区（单屏零滚动） */}
        {tab === "battle" && (
          <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
            <GrammarRhythmBattle slow={slow} sound={sound} isVocal={isVocal} />
          </div>
        )}

        {tab === "conjugate" && (
          <div className="flex min-h-0 flex-1 flex-col justify-between gap-1.5 overflow-hidden">
            {/* 词性分组快筛条 */}
            <div className="grid shrink-0 grid-cols-6 gap-1">
              {(
                [
                  ["all", pick("全部", "All")],
                  ["godan", pick("五段", "U-v")],
                  ["ichidan", pick("一段", "Ru-v")],
                  ["irregular", pick("变形", "Irr")],
                  ["iadj", pick("い形", "I-adj")],
                  ["naadj", pick("な形", "Na")],
                ] as [GroupFilter, string][]
              ).map(([g, label]) => (
                <button
                  key={`m-gf-${g}`}
                  type="button"
                  onClick={() => {
                    sfxTap(sound);
                    setGroupFilter(g);
                    const nextList =
                      g === "all" ? CONJUGATION_ENTRIES : CONJUGATION_ENTRIES.filter((e) => e.group === g);
                    if (nextList[0]) {
                      setSelectedId(nextList[0].id);
                      setActiveFormKey(nextList[0].forms[0].key);
                    }
                  }}
                  className={`cursor-pointer border py-1 text-center text-[10px] font-black ${
                    groupFilter === g
                      ? isVocal
                        ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                        : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                      : "border-white/20 bg-[#081228] text-white/70"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* 词卡本体（矮屏浏览器内部安全滚动，绝不重叠） */}
            <div
              className={`no-scrollbar flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto border-2 p-2.5 ${
                isVocal ? "vocal-chamfer border-[#39c5bb] bg-[#061822]/94" : "p5-shadow-sm border-white/85 bg-[#060d1f]/95"
              }`}
            >
              <div className="flex shrink-0 items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className={`px-1.5 py-0.5 font-mono text-[9px] font-black ${isVocal ? "bg-[#39c5bb]/20 text-[#7ef9ff]" : "bg-[#ff2e5b] text-white"}`}>
                      {curEntry.level}
                    </span>
                    <span className="truncate text-[10px] font-black text-[#7dd3fc]">
                      {isEn ? curEntry.groupTagEn : curEntry.groupTagZh}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-baseline gap-1.5">
                    <h2 className="jp text-xl font-black leading-none text-white" lang="ja">
                      {curEntry.dict}
                    </h2>
                    <span className="jp text-xs font-bold text-white/65" lang="ja">({curEntry.kana})</span>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <span className={`text-sm font-black ${isVocal ? "text-[#5cece6]" : "text-[#ffe135]"}`}>
                    {isEn ? curEntry.en : curEntry.zh}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakJapanese(curEntry.kana, slow)}
                    aria-label={pick("播放原形发音", "Play base-form audio")}
                    className="grid h-7 w-7 cursor-pointer place-items-center border border-[#00d4ff]/70 bg-[#00d4ff]/20 text-[#7dd3fc]"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* 8 态 2×4 清晰按钮网格（零省略号 + 自适应撑满 + 矮屏保最小高度） */}
              <div className="grid min-h-[188px] flex-1 grid-cols-2 grid-rows-4 gap-1.5">
                {curEntry.forms.slice(0, 8).map((f) => {
                  const active = f.key === curForm.key;
                  return (
                    <button
                      key={`m-f-${f.key}`}
                      type="button"
                      onClick={() => {
                        setActiveFormKey(f.key);
                        speakJapanese(f.full, slow);
                      }}
                      className={`flex cursor-pointer flex-col items-start justify-center border px-2.5 py-1.5 text-left transition-all ${
                        active
                          ? isVocal
                            ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                            : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                          : "border-white/20 bg-white/[0.04] text-white"
                      }`}
                    >
                      <span className="text-[10px] font-black leading-tight opacity-80">{isEn ? f.labelEn : f.labelZh}</span>
                      <span className="jp mt-0.5 text-[15px] font-black leading-tight" lang="ja">
                        <span>{f.stem}</span>
                        <span className={active ? "underline decoration-2" : isVocal ? "text-[#5cece6]" : "text-[#ffe135]"}>
                          {f.ending}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* 记忆口诀卡片（去除重复“口诀：”前缀） */}
              <div
                className={`shrink-0 border px-2.5 py-2 text-[11px] leading-snug ${
                  isVocal
                    ? "border-[#ff3b9a]/40 bg-[#ff3b9a]/10 text-[#fbcfe8]"
                    : "border-[#ffe135]/45 bg-[#ffe135]/10 text-[#fef08a]"
                }`}
              >
                <span className="mr-1 font-black">💡 {pick("变身口诀", "Hook")}:</span>
                <span className="inline">
                  {(isEn ? curEntry.mnemonicEn : curEntry.mnemonicZh).replace(/^(变身)?口诀[：:]\s*/, "")}
                </span>
              </div>

              {/* 当前变形规则 + 语音例句（紧凑无上下空洞） */}
              <div
                onClick={() => speakJapanese(curForm.exampleJp, slow)}
                className="flex shrink-0 cursor-pointer flex-col justify-center border border-[#00d4ff]/50 bg-[#091632]/90 px-3 py-2.5"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-black text-[#ffe135]">
                  <span className="truncate">
                    [{isEn ? curForm.labelEn : curForm.labelZh}] {isEn ? curForm.ruleEn : curForm.ruleZh}
                  </span>
                  <Volume2 className="h-4 w-4 shrink-0 text-[#7dd3fc]" />
                </div>
                <p className="jp mt-1.5 line-clamp-2 text-sm font-black leading-snug text-white" lang="ja">
                  {curForm.exampleJp}
                </p>
                <p className="jp mt-0.5 line-clamp-1 text-[10px] text-[#7dd3fc]/85" lang="ja">
                  {curForm.exampleKana}
                </p>
                <p className="mt-0.5 line-clamp-1 text-xs text-white/80">
                  {isEn ? curForm.exampleEn : curForm.exampleZh}
                </p>
              </div>
            </div>

            {/* 切换词条 */}
            <div className="flex shrink-0 items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  const prev = filteredEntries[(mEntryIdx - 1 + filteredEntries.length) % filteredEntries.length];
                  if (prev) {
                    setSelectedId(prev.id);
                    setActiveFormKey(prev.forms[0].key);
                  }
                }}
                className="inline-flex cursor-pointer items-center gap-1 border border-white/30 bg-[#081228] px-3 py-1.5 text-xs font-black text-white"
              >
                <ChevronLeft className="h-4 w-4" /> {pick("上一词", "Prev")}
              </button>
              <span className="font-mono text-xs font-black text-white/80">
                {mEntryIdx + 1} / {filteredEntries.length}
              </span>
              <button
                type="button"
                onClick={() => {
                  const next = filteredEntries[(mEntryIdx + 1) % filteredEntries.length];
                  if (next) {
                    setSelectedId(next.id);
                    setActiveFormKey(next.forms[0].key);
                  }
                }}
                className={`inline-flex cursor-pointer items-center gap-1 border px-3 py-1.5 text-xs font-black ${
                  isVocal ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]" : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                }`}
              >
                {pick("下一词", "Next")} <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {tab === "particles" && mParticle && (
          <div className="flex min-h-0 flex-1 flex-col justify-between gap-1.5 overflow-hidden">
            <div
              className={`no-scrollbar flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto border-2 p-3 ${
                isVocal ? "vocal-chamfer border-[#39c5bb] bg-[#061822]/94" : "p5-shadow-sm border-white/85 bg-[#060d1f]/95"
              }`}
            >
              <div className="shrink-0">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-black text-white">{isEn ? mParticle.titleEn : mParticle.titleZh}</h2>
                  <div className="flex gap-1">
                    {mParticle.particles.map((p) => (
                      <span key={p} style={{ backgroundColor: mParticle.accent }} className="jp px-2 py-0.5 text-xs font-black text-[#050a18]" lang="ja">
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs font-semibold text-white/85">
                  {isEn ? mParticle.coreRuleEn : mParticle.coreRuleZh}
                </p>
                <div className="mt-1.5 line-clamp-2 border border-[#ff2e5b]/45 bg-[#ff2e5b]/12 px-2 py-1 text-[11px] font-bold text-[#fda4af]">
                  ⚡ {isEn ? mParticle.trapEn : mParticle.trapZh}
                </div>
              </div>

              <div className="flex flex-1 flex-col gap-2">
                {mParticle.pairs.slice(0, 2).map((pair, pi) => (
                  <button
                    key={pi}
                    type="button"
                    onClick={() => speakJapanese(pair.jp, slow)}
                    className="flex shrink-0 flex-1 cursor-pointer flex-col justify-center border border-white/20 bg-white/[0.05] px-3 py-2.5 text-left active:border-[#ffe135]"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-black text-[#7dd3fc]">
                      <span className="flex items-center gap-1.5">
                        <span
                          style={{ backgroundColor: mParticle.accent }}
                          className="jp px-1.5 py-0.5 text-[10px] font-black text-[#050a18]"
                          lang="ja"
                        >
                          {pair.highlight}
                        </span>
                        <span className="truncate">{isEn ? pair.tagEn : pair.tagZh}</span>
                      </span>
                      <Volume2 className="h-4 w-4 shrink-0" />
                    </div>
                    <div className="jp mt-1.5 text-[15px] font-black leading-snug text-white" lang="ja">{pair.jp}</div>
                    <div className="jp mt-0.5 text-[10px] text-[#7dd3fc]/80" lang="ja">{pair.kana}</div>
                    <div className="mt-0.5 text-xs font-semibold text-white/85">{isEn ? pair.en : pair.zh}</div>
                    <div className="mt-1.5 border-t border-white/10 pt-1.5 text-[11px] leading-snug text-[#fef08a]/95">
                      ▸ {isEn ? pair.noteEn : pair.noteZh}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setMParticleIdx((i) => (i - 1 + PARTICLE_ATLAS.length) % PARTICLE_ATLAS.length)}
                className="inline-flex cursor-pointer items-center gap-1 border border-white/30 bg-[#081228] px-3 py-1.5 text-xs font-black text-white"
              >
                <ChevronLeft className="h-4 w-4" /> {pick("上一组", "Prev")}
              </button>
              <span className="font-mono text-xs font-black text-white/80">
                {mParticleIdx + 1} / {PARTICLE_ATLAS.length}
              </span>
              <button
                type="button"
                onClick={() => setMParticleIdx((i) => (i + 1) % PARTICLE_ATLAS.length)}
                className={`inline-flex cursor-pointer items-center gap-1 border px-3 py-1.5 text-xs font-black ${
                  isVocal ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]" : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                }`}
              >
                {pick("下一组", "Next")} <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {tab === "roadmap" && (
          <div className="flex min-h-0 flex-1 flex-col justify-between gap-1.5 overflow-hidden">
            {/* 级别筛选 */}
            <div className="grid shrink-0 grid-cols-5 gap-1">
              {(["all", "bridge", "n5", "n4", "n3"] as const).map((lv) => (
                <button
                  key={`m-rl-${lv}`}
                  type="button"
                  onClick={() => {
                    setRoadmapLevel(lv);
                    setMRoadmapIdx(0);
                  }}
                  className={`cursor-pointer border py-1 font-mono text-[10px] font-black uppercase ${
                    roadmapLevel === lv
                      ? isVocal
                        ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                        : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                      : "border-white/20 bg-[#081228] text-white/75"
                  }`}
                >
                  {lv === "all" ? pick("全部", "ALL") : lv === "bridge" ? "PRE" : lv}
                </button>
              ))}
            </div>

            {mGrammar && (
              <div
                className={`no-scrollbar flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto border-2 p-3 ${
                  isVocal ? "vocal-chamfer border-[#39c5bb] bg-[#061822]/94" : "p5-shadow-sm border-white/85 bg-[#060d1f]/95"
                }`}
              >
                <div className="shrink-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-black uppercase text-[#7dd3fc]">
                      {mGrammar.level === "bridge" ? "PRE-N5" : mGrammar.level.toUpperCase()} · L.{mGrammar.lessonNo} {mGrammar.lessonTitle}
                    </span>
                    {mGrammar.done && (
                      <span className="bg-emerald-400/20 px-1.5 py-0.5 text-[9px] font-black text-emerald-300">
                        ✓ {pick("已通", "DONE")}
                      </span>
                    )}
                  </div>
                  <h2 className="jp mt-1.5 text-xl font-black leading-tight text-white" lang="ja">{mGrammar.pattern}</h2>
                  <p className={`mt-1 text-sm font-black ${isVocal ? "text-[#5cece6]" : "text-[#ffe135]"}`}>{mGrammar.meaning}</p>
                  {mGrammar.structure && (
                    <div className="mt-1.5 border border-white/20 bg-white/[0.05] px-2.5 py-1 font-mono text-[11px] font-bold text-[#7dd3fc]">
                      {mGrammar.structure}
                    </div>
                  )}
                  {mGrammar.explanation && (
                    <p className="mt-1.5 line-clamp-5 text-xs leading-relaxed text-white/85">
                      {mGrammar.explanation}
                    </p>
                  )}
                </div>

                {/* 最多 2 条可听例句 */}
                <div className="flex min-h-0 flex-1 flex-col gap-2">
                  {mGrammar.examples.slice(0, 2).map((ex, ei) => (
                    <button
                      key={`m-gex-${ei}`}
                      type="button"
                      onClick={() => speakJapanese(ex.jp, slow)}
                      className="flex flex-1 cursor-pointer flex-col justify-center border border-[#00d4ff]/45 bg-[#091632]/90 px-3 py-2 text-left active:border-[#ffe135]"
                    >
                      <div className="flex items-center justify-between text-[10px] font-black text-[#7dd3fc]">
                        <span>{pick(`例句 ${ei + 1} · 点击朗读`, `Example ${ei + 1} · Audio`)}</span>
                        <Volume2 className="h-3.5 w-3.5 shrink-0" />
                      </div>
                      <div className="jp mt-1 text-sm font-black text-white" lang="ja">{ex.jp}</div>
                      <div className="jp text-[10px] text-[#7dd3fc]/80" lang="ja">{ex.kana}</div>
                      <div className="mt-0.5 text-xs text-white/80">{ex.zh}</div>
                    </button>
                  ))}
                </div>

                {/* 底部直达本课 CTA */}
                <Link
                  href={`/lesson/${mGrammar.lessonId}`}
                  className={`flex shrink-0 items-center justify-center gap-1.5 border-2 py-2 text-xs font-black ${
                    isVocal
                      ? "vocal-chamfer-sm border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                      : "border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[2px_2px_0_#ff2e5b]"
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  {pick(`进入第 ${mGrammar.lessonNo} 课完整精讲`, `Open Lesson ${mGrammar.lessonNo} Deep-Dive`)}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}

            <div className="flex shrink-0 items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setMRoadmapIdx((i) => (i - 1 + filteredRoadmap.length) % Math.max(1, filteredRoadmap.length))}
                className="inline-flex cursor-pointer items-center gap-1 border border-white/30 bg-[#081228] px-3 py-1.5 text-xs font-black text-white"
              >
                <ChevronLeft className="h-4 w-4" /> {pick("上一条", "Prev")}
              </button>
              <span className="font-mono text-xs font-black text-white/80">
                {Math.min(mRoadmapIdx + 1, filteredRoadmap.length)} / {filteredRoadmap.length}
              </span>
              <button
                type="button"
                onClick={() => setMRoadmapIdx((i) => (i + 1) % Math.max(1, filteredRoadmap.length))}
                className={`inline-flex cursor-pointer items-center gap-1 border px-3 py-1.5 text-xs font-black ${
                  isVocal ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]" : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                }`}
              >
                {pick("下一条", "Next")} <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ==================== 桌面端完整语法工坊（md+ 原样保留） ==================== */}
      <div className="study-page study-page--grammar mx-auto hidden max-w-6xl px-4 py-6 md:block lg:px-8 lg:py-8">
      {/* 顶栏 */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          {isVocal ? (
            <span className="vocal-chamfer-sm inline-flex items-center gap-1.5 border border-[#39c5bb] bg-[#39c5bb]/18 px-3 py-0.5 font-mono text-[11px] font-black tracking-widest text-[#7ef9ff]">
              <Sparkles className="h-3.5 w-3.5 text-[#ff3b9a]" /> GRAMMAR LAB //{" "}
              {pick("动词变形工坊 · 助词全景图 · 95 语法树", "CONJUGATION LAB · PARTICLE ATLAS · 95 GRAMMAR TREE")}
            </span>
          ) : (
            <span className="p5-shadow-sm inline-flex -skew-x-12 items-center border-2 border-[#050a18] bg-[#ffe135] px-3 py-0.5 font-mono text-[11px] font-black tracking-widest text-[#050a18]">
              <span className="inline-flex skew-x-12 items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 text-[#ff2e5b]" /> GRAMMAR LAB //{" "}
                {pick("语法变形工坊与助词地图", "CONJUGATION & PARTICLE LAB")}
              </span>
            </span>
          )}
          <h1 className="mt-2.5 text-2xl font-black tracking-tight text-white sm:text-4xl">
            {pick("日语语法变形工坊 & 助词全景地图", "Japanese Conjugation Lab & Particle Atlas")}
          </h1>
          <p className="mt-1 text-sm text-white/70">
            {pick(
              `打通日语 70% 核心语法地基：动词/形容词 8 态变色拆解 + 60 秒速刷 + 高频助词对比 + 全站 ${allGrammarItems.length} 条语法主线树。`,
              `Master the core engine of Japanese grammar: 8-form visual conjugation, speed drills, particle contrasts & ${allGrammarItems.length} grammar patterns.`
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleSlow}
            className={`inline-flex cursor-pointer items-center gap-1.5 border px-3 py-1.5 text-xs font-black transition-all ${
              slow
                ? isVocal
                  ? "vocal-chamfer-sm border-[#ff3b9a] bg-[#ff3b9a] text-white"
                  : "-skew-x-12 border-[#050a18] bg-[#ffe135] text-[#050a18]"
                : isVocal
                ? "vocal-chamfer-sm border-[#39c5bb]/50 bg-[#061822] text-[#7ef9ff]"
                : "-skew-x-12 border-white/45 bg-[#081228] text-white"
            }`}
          >
            <span className={isVocal ? "inline-flex items-center gap-1" : "inline-flex skew-x-12 items-center gap-1"}>
              <Snail className="h-3.5 w-3.5" />
              {slow ? pick("0.68× 慢速中", "0.68× Slow") : pick("慢速跟读", "Slow Mode")}
            </span>
          </button>

          <Link
            href="/exam"
            className={`inline-flex items-center gap-1.5 border px-3.5 py-1.5 text-xs font-black transition-transform hover:-translate-y-0.5 ${
              isVocal
                ? "vocal-chamfer-sm border-[#ff3b9a] bg-[#ff3b9a] text-white"
                : "p5-shadow-sm -skew-x-12 border-2 border-[#050a18] bg-[#ff2e5b] text-white hover:bg-[#ffe135] hover:text-[#050a18]"
            }`}
          >
            <span className={isVocal ? "inline-flex items-center gap-1" : "inline-flex skew-x-12 items-center gap-1"}>
              {pick("去 JLPT 真题检验 →", "Test in JLPT Dojo →")}
            </span>
          </Link>
        </div>
      </div>

      {/* 4 大工坊功能切换 Tab（主动节奏对战 + 自由探索查表并存） */}
      <div className="mt-5 flex flex-wrap gap-2">
        {(
          [
            ["battle", "", pick("主动对战 · 变形与助词", "Rhythm Battle (Active)")],
            ["conjugate", "", pick("动词与形容词变形实验室", "Conjugation Lab")],
            ["particles", "", pick("核心助词全景对比图", "Particle Contrast Atlas")],
            ["roadmap", "", pick(`全站语法主线树（${allGrammarItems.length}）`, `Full Grammar Tree (${allGrammarItems.length})`)],
          ] as [LabTab, string, string][]
        ).map(([k, icon, label]) => {
          const active = tab === k;
          return (
            <button
              key={k}
              type="button"
              onClick={() => {
                sfxTap(sound);
                setTab(k);
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 border-2 px-4 py-2 text-xs font-black transition-all sm:text-sm ${
                active
                  ? isVocal
                    ? "vocal-chamfer-sm border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                    : "border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[3px_3px_0_#ff2e5b]"
                  : "border-white/25 bg-[#081228]/85 text-white/80 hover:border-white hover:text-white"
              }`}
            >
              {icon && <span>{icon}</span>}
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* ==================== TAB 0：⚡ 方案 3 · 节奏暴击变形 & 助词主动对战 ==================== */}
      {tab === "battle" && (
        <GrammarRhythmBattle slow={slow} sound={sound} isVocal={isVocal} />
      )}

      {/* ==================== TAB 1：动词 / 形容词变形实验室 ==================== */}
      {tab === "conjugate" && (
        <div className="mt-5 grid gap-5 lg:grid-cols-[290px_1fr]">
          {/* 左：分类筛选 + 示范词列表 */}
          <div
            className={`border-2 p-4 backdrop-blur-xl ${
              isVocal
                ? "vocal-chamfer border-[#39c5bb]/50 bg-[#061822]/90"
                : "p5-shadow border-white/30 bg-[#081228]/95"
            }`}
          >
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ["all", pick("全部", "All")],
                  ["godan", pick("五段", "Godan")],
                  ["ichidan", pick("一段", "Ichidan")],
                  ["irregular", pick("サ/カ变", "Irreg")],
                  ["iadj", pick("い形", "i-Adj")],
                  ["naadj", pick("な形", "na-Adj")],
                ] as [GroupFilter, string][]
              ).map(([g, label]) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setGroupFilter(g);
                    const next =
                      g === "all"
                        ? CONJUGATION_ENTRIES[0]
                        : CONJUGATION_ENTRIES.find((e) => e.group === g);
                    if (next) {
                      setSelectedId(next.id);
                      setActiveFormKey(next.forms[0].key);
                    }
                  }}
                  className={`cursor-pointer border px-2 py-1 text-[11px] font-black ${
                    groupFilter === g
                      ? "border-[#00d4ff] bg-[#00d4ff] text-[#050a18]"
                      : "border-white/20 bg-white/[0.05] text-white/75 hover:border-white/50"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="mt-3 space-y-2">
              {filteredEntries.map((entry) => {
                const active = entry.id === curEntry.id;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(entry.id);
                      setActiveFormKey(entry.forms[1]?.key ?? entry.forms[0].key);
                      speakJapanese(entry.dict, slow);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 border p-3 text-left transition-all ${
                      active
                        ? isVocal
                          ? "vocal-chamfer-sm border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                          : "border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[3px_3px_0_#ff2e5b]"
                        : "border-white/15 bg-white/[0.04] text-white hover:border-white/45"
                    }`}
                  >
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="jp text-lg font-black" lang="ja">
                          {entry.dict}
                        </span>
                        <span className={`jp text-xs font-bold ${active ? "opacity-80" : "text-[#7dd3fc]"}`} lang="ja">
                          {entry.kana}
                        </span>
                      </div>
                      <div className={`mt-0.5 text-[11px] font-bold ${active ? "opacity-85" : "text-white/65"}`}>
                        {isEn ? `${entry.en} · ${entry.groupTagEn}` : `${entry.zh} · ${entry.groupTagZh}`}
                      </div>
                    </div>
                    <Volume2 className="h-4 w-4 shrink-0 opacity-75" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* 右：词尾变色变形矩阵 + 实景逐词高亮例句 */}
          <div
            className={`border-2 p-5 backdrop-blur-xl sm:p-6 ${
              isVocal
                ? "vocal-chamfer vocal-glow-teal border-[#39c5bb] bg-[#061822]/94"
                : "p5-shadow-lg border-white bg-[#060d1f]/96"
            }`}
          >
            {/* 原形头 + 口诀条 */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/15 pb-4">
              <div>
                <span className="inline-block bg-[#00d4ff]/20 px-2.5 py-0.5 text-[11px] font-black text-[#7dd3fc]">
                  {isEn ? curEntry.groupTagEn : curEntry.groupTagZh} · {curEntry.level}
                </span>
                <div className="mt-1.5 flex items-baseline gap-3">
                  <h2 className="jp text-3xl font-black text-white sm:text-4xl" lang="ja">
                    {curEntry.dict}
                  </h2>
                  <span className="jp text-base font-bold text-[#7dd3fc]" lang="ja">
                    {curEntry.kana}
                  </span>
                  <span className="text-lg font-black text-[#ffe135]">{isEn ? curEntry.en : curEntry.zh}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => speakJapanese(curEntry.dict, slow)}
                className="inline-flex cursor-pointer items-center gap-1.5 border border-[#00d4ff] bg-[#00d4ff]/20 px-3 py-1.5 text-xs font-black text-[#7dd3fc] hover:bg-[#00d4ff] hover:text-[#050a18]"
              >
                <Volume2 className="h-4 w-4" /> {pick("听原形发音", "Hear Base")}
              </button>
            </div>

            <div className="mt-3 border border-[#ffe135]/40 bg-[#ffe135]/12 px-3.5 py-2.5 text-xs font-bold text-[#fef08a]">
              💡 {isEn ? curEntry.mnemonicEn : curEntry.mnemonicZh}
            </div>

            {/* 8 态词尾变色卡片网格 */}
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {curEntry.forms.map((f) => {
                const active = f.key === curForm.key;
                return (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => {
                      setActiveFormKey(f.key);
                      const speakWord = f.full.replace(/\s*\+\s*名词/g, "").trim();
                      speakJapanese(speakWord, slow);
                    }}
                    className={`group flex cursor-pointer flex-col justify-between border-2 p-3 text-left transition-all ${
                      active
                        ? isVocal
                          ? "vocal-chamfer-sm border-[#7ef9ff] bg-[#39c5bb]/22 shadow-[0_0_20px_rgba(57,197,187,0.3)]"
                          : "-translate-y-0.5 border-[#ffe135] bg-[#162347] shadow-[3px_3px_0_#ffe135]"
                        : "border-white/18 bg-white/[0.04] hover:border-white/55 hover:bg-white/[0.08]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-[10px] font-black text-white/65">
                      <span>{isEn ? f.labelEn : f.labelZh}</span>
                      <Volume2 className="h-3.5 w-3.5 text-[#7dd3fc] opacity-75 group-hover:opacity-100" />
                    </div>
                    <div className="jp mt-2 text-xl font-black tracking-tight" lang="ja">
                      <span className="text-white">{f.stem}</span>
                      <span className="rounded bg-[#ff2e5b]/30 px-1 text-[#ffe135] ring-1 ring-[#ffe135]/50">
                        {f.ending}
                      </span>
                    </div>
                    <div className="jp mt-1 text-[11px] font-semibold text-[#7dd3fc]/85" lang="ja">
                      {f.kana}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 当前选中形态的变形公式 + 逐词高亮原声例句 */}
            <div
              onClick={() => speakJapanese(curForm.exampleJp, slow)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  speakJapanese(curForm.exampleJp, slow);
                }
              }}
              className="mt-5 cursor-pointer border-2 border-[#00d4ff]/55 bg-[#091632]/95 p-4 transition-all hover:border-[#ffe135]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#ffe135]">
                  ✨ {isEn ? curForm.labelEn : curForm.labelZh} · {isEn ? curForm.ruleEn : curForm.ruleZh}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#00d4ff]/20 px-2.5 py-0.5 text-[11px] font-black text-[#7dd3fc]">
                  <Volume2 className="h-3.5 w-3.5" /> {pick("点击整卡听逐词高亮原声", "Tap for synced voice")}
                </span>
              </div>
              <p className="jp mt-2.5 text-lg font-black leading-relaxed text-white sm:text-xl" lang="ja">
                <KaraokeSentence text={curForm.exampleJp} altMatchText={curForm.exampleKana} role="narrator" />
              </p>
              <p className="jp mt-1 text-xs font-semibold text-[#7dd3fc]/85" lang="ja">
                {curForm.exampleKana}
              </p>
              <p className="mt-1 text-sm font-bold text-white/80">
                {isEn ? curForm.exampleEn : curForm.exampleZh}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 3：核心助词全景对比图 ==================== */}
      {tab === "particles" && (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {PARTICLE_ATLAS.map((card) => (
            <article
              key={card.id}
              className={`border-2 p-5 backdrop-blur-xl ${
                isVocal
                  ? "vocal-chamfer border-[#39c5bb]/45 bg-[#061822]/92"
                  : "p5-shadow border-white/30 bg-[#081228]/95"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-black text-white sm:text-lg">
                  {isEn ? card.titleEn : card.titleZh}
                </h2>
                <div className="flex items-center gap-1.5">
                  {card.particles.map((p) => (
                    <span
                      key={p}
                      style={{ backgroundColor: card.accent }}
                      className="jp px-2 py-0.5 text-xs font-black text-[#050a18]"
                      lang="ja"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>

              <p className="mt-2.5 text-xs leading-relaxed font-semibold text-white/85">
                <Compass className="mr-1 inline h-3.5 w-3.5 text-[#7dd3fc]" />
                {isEn ? card.coreRuleEn : card.coreRuleZh}
              </p>

              <div className="mt-2.5 flex items-start gap-1.5 border border-[#ff2e5b]/45 bg-[#ff2e5b]/12 px-3 py-2 text-[11px] font-bold text-[#fda4af]">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{isEn ? card.trapEn : card.trapZh}</span>
              </div>

              <div className="mt-3 space-y-2">
                {card.pairs.map((pair, pi) => (
                  <div
                    key={pi}
                    onClick={() => speakJapanese(pair.jp, slow)}
                    className="flex cursor-pointer items-start justify-between gap-2 border border-white/14 bg-white/[0.05] p-3 transition-colors hover:border-[#ffe135] hover:bg-white/[0.09]"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="inline-block bg-white/12 px-2 py-0.5 text-[10px] font-black text-[#7dd3fc]">
                        {isEn ? pair.tagEn : pair.tagZh}
                      </span>
                      <div className="jp mt-1 text-sm font-black text-white sm:text-base" lang="ja">
                        <KaraokeSentence text={pair.jp} altMatchText={pair.kana} role="narrator" />
                      </div>
                      <div className="mt-0.5 text-xs font-semibold text-white/78">
                        {isEn ? pair.en : pair.zh}
                      </div>
                      <div className="mt-0.5 text-[11px] text-white/55">
                        {isEn ? pair.noteEn : pair.noteZh}
                      </div>
                    </div>
                    <Volume2 className="mt-1 h-4 w-4 shrink-0 text-[#7dd3fc]" />
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* ==================== TAB 4：全站 95 语法主线树（Pre-N5 → N3） ==================== */}
      {tab === "roadmap" && (
        <div className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ["all", pick(`全部 (${allGrammarItems.length})`, `All (${allGrammarItems.length})`)],
                  ["bridge", "Pre-N5"],
                  ["n5", "JLPT N5"],
                  ["n4", "JLPT N4"],
                  ["n3", "JLPT N3"],
                ] as const
              ).map(([lv, label]) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setRoadmapLevel(lv)}
                  className={`cursor-pointer border px-3 py-1 text-xs font-black ${
                    roadmapLevel === lv
                      ? "border-[#ffe135] bg-[#ffe135] text-[#050a18]"
                      : "border-white/25 bg-[#081228] text-white/75 hover:border-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <span className="text-xs font-bold text-white/60">
              {pick(
                `共覆盖 ${ALL_LESSONS.length} 节完整课程 · 点击任意语法直达本课精讲`,
                `Linked across all ${ALL_LESSONS.length} lessons — tap any card to open its lesson`
              )}
            </span>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {filteredRoadmap.map((g) => (
              <div
                key={g.id}
                className={`flex flex-col justify-between border p-4 backdrop-blur-xl ${
                  g.done
                    ? "border-ok/55 bg-ok/[0.08]"
                    : "border-white/18 bg-[#081228]/90"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-black uppercase text-[#7dd3fc]">
                      {g.level === "bridge" ? "PRE-N5" : g.level.toUpperCase()} · L.{g.lessonNo}
                    </span>
                    <Link
                      href={`/lesson/${g.lessonId}`}
                      className="inline-flex items-center gap-1 text-[11px] font-black text-[#ffe135] hover:underline"
                    >
                      <BookOpen className="h-3 w-3" /> {pick("去本课精讲", "Open Lesson")}
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                  <div className="jp mt-1 text-base font-black text-white" lang="ja">
                    {g.pattern}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-white/72">{g.meaning}</p>
                </div>

                {g.examples[0] && (
                  <div
                    onClick={() => speakJapanese(g.examples[0].jp, slow)}
                    className="mt-3 flex cursor-pointer items-center justify-between gap-2 border border-white/12 bg-white/[0.04] px-3 py-2 hover:border-[#00d4ff]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="jp text-xs font-bold text-white" lang="ja">
                        <KaraokeSentence text={g.examples[0].jp} altMatchText={g.examples[0].kana} role="narrator" />
                      </div>
                      <div className="text-[11px] text-white/60">{g.examples[0].zh}</div>
                    </div>
                    <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#7dd3fc]" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      </div>
    </>
  );
}
