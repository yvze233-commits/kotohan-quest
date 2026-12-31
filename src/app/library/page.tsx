"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Clapperboard, LayoutGrid, List, Search, Sparkles, Volume2, X } from "lucide-react";
import { ALL_KANA, DAKUON_LIST, KanaEntry, SEION_LIST, YOON_LIST } from "@/data/gojuonFull";
import { ALL_GRAMMAR, ALL_LESSONS, ALL_WORDS, getItem, kataId, type StudyItem } from "@/data/course";
import { DRAMA_GENRES, DRAMA_SCENES, type DramaGenre, type DramaSceneCard } from "@/data/dramaScenes";
import { getKanaCardVisual } from "@/data/kanaArt";
import { getKanaScene } from "@/data/kanaScenes";
import { getEnKanaScene } from "@/data/enKanaScenes";
import { getKanaMnemonic } from "@/data/kanaMnemonics";
import { getWordArt } from "@/data/wordArt";
import { locLessonTitle, locPos, locWordMeaning } from "@/data/enContent";
import { isMastered } from "@/lib/srs";
import { speakJapanese } from "@/lib/audio";
import { useI18n } from "@/lib/i18n";
import { useHydrated, useProgress } from "@/store/useProgress";
import { useStory } from "@/store/useStory";
import { SpeakButton } from "@/components/SpeakButton";
import { HighlightText } from "@/components/WhaleCompanion";
import { WordScenarioDeck } from "@/components/WordScenarioDeck";
import TiltedCard from "@/components/TiltedCard";
import ChromaGrid, { type ChromaGridItem } from "@/components/ChromaGrid";
import KaraokeSentence from "@/components/KaraokeSentence";

type Tab = "kana" | "words" | "grammar" | "scenes";

const EN_GENRE: Record<DramaGenre, string> = {
  青春校园番: "School Anime",
  都市职场剧: "Office Drama",
  治愈日常剧: "Slice of Life",
  纯爱恋爱剧: "Romance",
  悬疑推理剧: "Mystery",
  热血冒险番: "Shonen Action",
};

export default function LibraryPage() {
  const [tab, setTab] = useState<Tab>("kana");
  const [mKanaGroup, setMKanaGroup] = useState<"seion" | "dakuon" | "yoon">("seion");
  const [mKanaPage, setMKanaPage] = useState(0);
  const [mSelectedKanaId, setMSelectedKanaId] = useState<string>(SEION_LIST[0]?.id ?? ALL_KANA[0].id);
  const [mWordIdx, setMWordIdx] = useState(0);
  const [mGramIdx, setMGramIdx] = useState(0);
  const [mSceneIdx, setMSceneIdx] = useState(0);
  const hydrated = useHydrated();
  const { pick } = useI18n();
  const slow = useProgress((s) => s.slowSpeech);
  const isVocal = (useStory((s) => s.lobbyUiTheme) ?? "paper") === "vocal";

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get("tab");
    if (t === "kana" || t === "words" || t === "grammar" || t === "scenes") setTab(t);
  }, []);

  const tabs: [Tab, string, string][] = [
    ["kana", "01", pick("五十音 104", "Kana 104")],
    ["words", "02", pick(`词典 ${ALL_WORDS.length}`, `Words ${ALL_WORDS.length}`)],
    ["grammar", "03", pick(`语法 ${ALL_GRAMMAR.length}`, `Grammar ${ALL_GRAMMAR.length}`)],
    ["scenes", "04", pick(`影视动漫 ${DRAMA_SCENES.length}`, `Scenes ${DRAMA_SCENES.length}`)],
  ];

  const mKanaPool = mKanaGroup === "seion" ? SEION_LIST : mKanaGroup === "dakuon" ? DAKUON_LIST : YOON_LIST;
  const KANA_PAGE_SIZE = 12;
  const kanaPageCount = Math.max(1, Math.ceil(mKanaPool.length / KANA_PAGE_SIZE));
  const safeMKanaPage = mKanaPage % kanaPageCount;
  const mKanaSlice = mKanaPool.slice(safeMKanaPage * KANA_PAGE_SIZE, (safeMKanaPage + 1) * KANA_PAGE_SIZE);
  const mSelectedKana = mKanaPool.find((k) => k.id === mSelectedKanaId) ?? mKanaSlice[0] ?? ALL_KANA[0];
  const mSelectedMnemonic = getKanaMnemonic(mSelectedKana.romaji, mSelectedKana.hiragana, mSelectedKana.katakana);
  const mWord = ALL_WORDS[mWordIdx % ALL_WORDS.length] ?? ALL_WORDS[0];
  const mGram = ALL_GRAMMAR[mGramIdx % ALL_GRAMMAR.length] ?? ALL_GRAMMAR[0];
  const mScene = DRAMA_SCENES[mSceneIdx % DRAMA_SCENES.length] ?? DRAMA_SCENES[0];

  return (
    <>
      {/* ==================== 手机端零滚动资料图鉴（< md） ==================== */}
      <div className="flex h-full flex-col justify-between gap-1.5 overflow-hidden px-3 py-2 md:hidden">
        {/* 4 页签单行条 */}
        <div className="grid shrink-0 grid-cols-4 gap-1">
          {tabs.map(([k, , label]) => (
            <button
              key={`m-lib-${k}`}
              type="button"
              onClick={() => setTab(k)}
              className={`cursor-pointer truncate border px-1 py-1.5 text-center text-[11px] font-black ${
                tab === k
                  ? isVocal
                    ? "vocal-chamfer-sm border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                    : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                  : "border-white/20 bg-[#081228] text-white/75"
              }`}
            >
              {label.split(" ")[0]}
            </button>
          ))}
        </div>

        {tab === "kana" && (
          <div className="flex min-h-0 flex-1 flex-col justify-between gap-1.5 overflow-hidden">
            {/* 清音 / 浊音 / 拗音快切 */}
            <div className="grid shrink-0 grid-cols-3 gap-1">
              {(
                [
                  ["seion", pick(`清音 ${SEION_LIST.length}`, `Seion ${SEION_LIST.length}`)],
                  ["dakuon", pick(`浊音 ${DAKUON_LIST.length}`, `Dakuon ${DAKUON_LIST.length}`)],
                  ["yoon", pick(`拗音 ${YOON_LIST.length}`, `Yoon ${YOON_LIST.length}`)],
                ] as const
              ).map(([g, label]) => (
                <button
                  key={`m-kg-${g}`}
                  type="button"
                  onClick={() => {
                    setMKanaGroup(g);
                    setMKanaPage(0);
                    const first = g === "seion" ? SEION_LIST[0] : g === "dakuon" ? DAKUON_LIST[0] : YOON_LIST[0];
                    if (first) setMSelectedKanaId(first.id);
                  }}
                  className={`cursor-pointer border py-1 text-center text-[10px] font-black ${
                    mKanaGroup === g
                      ? isVocal
                        ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                        : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                      : "border-white/20 bg-[#081228] text-white/75"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* 选中假名助记大卡（含字源 + 象形记忆 + 口型发音，点击格子即更新+发音） */}
            <div
              onClick={() => speakJapanese(mSelectedKana.hiragana, slow)}
              className={`shrink-0 cursor-pointer border-2 p-3 ${
                isVocal
                  ? "vocal-chamfer border-[#39c5bb] bg-[#061822]/95"
                  : "p5-shadow-sm border-white/85 bg-[#060d1f]/95"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center border-2 ${
                    isVocal ? "border-[#7ef9ff] bg-[#39c5bb]/20" : "border-[#ffe135] bg-[#ffe135]/15"
                  }`}
                >
                  <span className="jp text-3xl font-black leading-none text-white" lang="ja">
                    {mSelectedKana.hiragana}
                  </span>
                  <span className={`mt-0.5 font-mono text-[10px] font-black ${isVocal ? "text-[#7ef9ff]" : "text-[#ffe135]"}`}>
                    {mSelectedKana.romaji}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="jp border border-white/25 bg-white/10 px-1.5 py-0.5 text-xs font-black text-white" lang="ja">
                        片 {mSelectedKana.katakana}
                      </span>
                      <span className="text-[10px] font-bold text-[#7dd3fc]">{mSelectedKana.row}</span>
                      <span className="bg-[#ffe135]/20 px-1.5 py-0.5 text-[10px] font-black text-[#ffe135]">
                        字源·{mSelectedMnemonic.hiraOrigin}
                      </span>
                    </div>
                    <Volume2 className="h-4 w-4 shrink-0 text-[#7dd3fc]" />
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-white/90">
                    ✨ {pick(mSelectedMnemonic.hiraStoryZh, mSelectedMnemonic.hiraStoryEn) || mSelectedKana.tip}
                  </p>
                </div>
              </div>
              <div className="mt-2 line-clamp-1 border-t border-white/12 pt-1.5 text-[10px] font-semibold text-[#7dd3fc]">
                👄 {pick("口型", "Mouth")}: {pick(mSelectedMnemonic.mouthZh, mSelectedMnemonic.mouthEn)}
              </div>
            </div>

            {/* 4×3 假名格子网格（三行撑满，矮屏安全兜底） */}
            <div className="no-scrollbar grid min-h-0 flex-1 grid-cols-4 grid-rows-3 gap-1.5 overflow-y-auto">
              {mKanaSlice.map((k) => {
                const active = k.id === mSelectedKana.id;
                return (
                  <button
                    key={`mk-${k.id}`}
                    type="button"
                    onClick={() => {
                      setMSelectedKanaId(k.id);
                      speakJapanese(k.hiragana, slow);
                    }}
                    className={`flex cursor-pointer flex-col items-center justify-center border py-2 transition-all ${
                      active
                        ? isVocal
                          ? "vocal-chamfer-sm border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                          : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                        : isVocal
                        ? "vocal-chamfer-sm border-[#39c5bb]/40 bg-[#061822]/90 text-white"
                        : "border-white/25 bg-[#081228]/95 text-white"
                    }`}
                  >
                    <div className="flex items-baseline gap-1">
                      <span className="jp text-lg font-black leading-none" lang="ja">{k.hiragana}</span>
                      <span className={`jp text-[11px] font-bold ${active ? "opacity-75" : "text-white/50"}`} lang="ja">
                        {k.katakana}
                      </span>
                    </div>
                    <span
                      className={`mt-0.5 font-mono text-[10px] font-black ${
                        active ? "text-current" : isVocal ? "text-[#7ef9ff]" : "text-[#ffe135]"
                      }`}
                    >
                      {k.romaji}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="flex shrink-0 items-center justify-between">
              <button
                type="button"
                onClick={() => setMKanaPage((p) => (p - 1 + kanaPageCount) % kanaPageCount)}
                className="inline-flex cursor-pointer items-center gap-1 border border-white/30 bg-[#081228] px-3 py-1.5 text-xs font-black text-white"
              >
                <ChevronLeft className="h-4 w-4" /> {pick("上一页", "Prev")}
              </button>
              <span className="font-mono text-xs font-black text-white/80">
                {safeMKanaPage + 1} / {kanaPageCount}
              </span>
              <button
                type="button"
                onClick={() => setMKanaPage((p) => (p + 1) % kanaPageCount)}
                className={`inline-flex cursor-pointer items-center gap-1 border px-3 py-1.5 text-xs font-black ${
                  isVocal ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]" : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                }`}
              >
                {pick("下一页", "Next")} <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {tab === "words" && mWord && (
          <div className="flex min-h-0 flex-1 flex-col justify-between gap-1.5 overflow-hidden">
            <div
              className={`flex min-h-0 flex-1 flex-col overflow-hidden border-2 ${
                isVocal ? "vocal-chamfer border-[#39c5bb] bg-[#061822]/94" : "p5-shadow-sm border-white/85 bg-[#060d1f]/95"
              }`}
            >
              {/* 全宽 16:9 实景插画横幅（矮屏弹性缩放） */}
              <div className="relative h-[23dvh] min-h-[108px] max-h-[180px] w-full shrink-0 overflow-hidden bg-ink">
                <img src={getWordArt(mWord.id)} alt={mWord.word} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060d1f] via-[#060d1f]/35 to-transparent" />
                <span className="absolute left-2.5 top-2 border border-white/30 bg-[#060d1f]/85 px-2 py-0.5 text-[10px] font-black text-[#7dd3fc]">
                  {mWord.pos} · {mWord.romaji}
                </span>
                <div className="absolute inset-x-3 bottom-2 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="jp truncate text-2xl font-black leading-none text-white drop-shadow" lang="ja">
                      {mWord.word}
                    </h2>
                    <div className="jp mt-1 text-xs font-bold text-[#7dd3fc]" lang="ja">{mWord.kana}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakJapanese(mWord.kana, slow)}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1 border-2 px-2.5 py-1.5 text-xs font-black ${
                      isVocal ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]" : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                    }`}
                  >
                    <Volume2 className="h-3.5 w-3.5" /> {pick("朗读", "Speak")}
                  </button>
                </div>
              </div>

              <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-3">
                <div className="shrink-0">
                  <div className={`text-xl font-black ${isVocal ? "text-[#5cece6]" : "text-[#ffe135]"}`}>
                    {mWord.zh}
                  </div>
                  {mWord.note && (
                    <div className="mt-2 border border-[#ffe135]/40 bg-[#ffe135]/10 px-3 py-2 text-xs leading-relaxed text-[#fef08a]">
                      💡 {mWord.note}
                    </div>
                  )}
                </div>

                {mWord.example && (
                  <button
                    type="button"
                    onClick={() => mWord.example && speakJapanese(mWord.example.jp, slow)}
                    className="flex shrink-0 flex-1 cursor-pointer flex-col justify-center border border-[#00d4ff]/45 bg-[#091632]/90 p-3 text-left active:border-[#ffe135]"
                  >
                    <div className="flex items-center justify-between text-[11px] font-black text-[#7dd3fc]">
                      <span>{pick("点击听实景例句", "Tap for Example Audio")}</span>
                      <Volume2 className="h-4 w-4" />
                    </div>
                    <div className="jp mt-1.5 text-base font-black leading-snug text-white" lang="ja">{mWord.example.jp}</div>
                    <div className="jp mt-1 text-xs text-[#7dd3fc]/85" lang="ja">{mWord.example.kana}</div>
                    <div className="mt-1 text-xs font-semibold text-white/85">{mWord.example.zh}</div>
                  </button>
                )}
              </div>
            </div>
            <div className="flex shrink-0 items-center justify-between">
              <button
                type="button"
                onClick={() => setMWordIdx((i) => (i - 1 + ALL_WORDS.length) % ALL_WORDS.length)}
                className="inline-flex cursor-pointer items-center gap-1 border border-white/30 bg-[#081228] px-3 py-1.5 text-xs font-black text-white"
              >
                <ChevronLeft className="h-4 w-4" /> {pick("上一词", "Prev")}
              </button>
              <span className="font-mono text-xs font-black text-white/80">
                {mWordIdx + 1} / {ALL_WORDS.length}
              </span>
              <button
                type="button"
                onClick={() => setMWordIdx((i) => (i + 1) % ALL_WORDS.length)}
                className={`inline-flex cursor-pointer items-center gap-1 border px-3 py-1.5 text-xs font-black ${
                  isVocal ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]" : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                }`}
              >
                {pick("下一词", "Next")} <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {tab === "grammar" && mGram && (
          <div className="flex min-h-0 flex-1 flex-col justify-between gap-1.5 overflow-hidden">
            <div
              className={`no-scrollbar flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto border-2 p-3 ${
                isVocal ? "vocal-chamfer border-[#39c5bb] bg-[#061822]/94" : "p5-shadow-sm border-white/85 bg-[#060d1f]/95"
              }`}
            >
              <div className="shrink-0">
                <h2 className="jp text-xl font-black text-white" lang="ja">{mGram.pattern}</h2>
                <p className={`mt-1 text-sm font-black ${isVocal ? "text-[#5cece6]" : "text-[#ffe135]"}`}>{mGram.meaning}</p>
                {mGram.structure && (
                  <div className="mt-1.5 border border-white/20 bg-white/[0.05] px-2.5 py-1 font-mono text-[11px] font-bold text-[#7dd3fc]">
                    {mGram.structure}
                  </div>
                )}
                {mGram.explanation && (
                  <p className="mt-1.5 line-clamp-3 text-[11px] leading-relaxed text-white/82">
                    {mGram.explanation}
                  </p>
                )}
              </div>
              <div className="flex min-h-0 flex-1 flex-col justify-center gap-1.5">
                {mGram.examples.slice(0, 2).map((ex, ei) => (
                  <button
                    key={`m-lib-gex-${ei}`}
                    type="button"
                    onClick={() => speakJapanese(ex.jp, slow)}
                    className="cursor-pointer border border-[#00d4ff]/45 bg-[#091632]/90 px-2.5 py-2 text-left active:border-[#ffe135]"
                  >
                    <div className="flex items-center justify-between text-[10px] font-black text-[#7dd3fc]">
                      <span>{pick(`例句 ${ei + 1} · 点击朗读`, `Example ${ei + 1} · Audio`)}</span>
                      <Volume2 className="h-3.5 w-3.5" />
                    </div>
                    <div className="jp mt-0.5 line-clamp-1 text-sm font-black text-white" lang="ja">{ex.jp}</div>
                    <div className="line-clamp-1 text-[11px] text-white/75">{ex.zh}</div>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex shrink-0 items-center justify-between">
              <button
                type="button"
                onClick={() => setMGramIdx((i) => (i - 1 + ALL_GRAMMAR.length) % ALL_GRAMMAR.length)}
                className="inline-flex cursor-pointer items-center gap-1 border border-white/30 bg-[#081228] px-3 py-1.5 text-xs font-black text-white"
              >
                <ChevronLeft className="h-4 w-4" /> {pick("上一条", "Prev")}
              </button>
              <span className="font-mono text-xs font-black text-white/80">
                {mGramIdx + 1} / {ALL_GRAMMAR.length}
              </span>
              <button
                type="button"
                onClick={() => setMGramIdx((i) => (i + 1) % ALL_GRAMMAR.length)}
                className={`inline-flex cursor-pointer items-center gap-1 border px-3 py-1.5 text-xs font-black ${
                  isVocal ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]" : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                }`}
              >
                {pick("下一条", "Next")} <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {tab === "scenes" && mScene && (
          <div className="flex min-h-0 flex-1 flex-col justify-between gap-1.5 overflow-hidden">
            <div
              className={`flex min-h-0 flex-1 flex-col overflow-hidden border-2 ${
                isVocal ? "vocal-chamfer border-[#39c5bb] bg-[#061822]/94" : "p5-shadow-sm border-white/85 bg-[#060d1f]/95"
              }`}
            >
              <div className="relative h-[20dvh] min-h-[104px] max-h-[164px] w-full shrink-0 overflow-hidden bg-[#0a1632]">
                <img src={mScene.image} alt={mScene.title} className="block h-full w-full object-cover object-center" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060d1f] via-[#060d1f]/20 to-transparent" />
                <div className="absolute left-2 top-2 flex items-center gap-1">
                  <span className="bg-[#060d1f]/85 px-2 py-0.5 text-[10px] font-black text-[#ffe135]">
                    {mScene.genre}
                  </span>
                  <span className="bg-[#ff2e5b] px-1.5 py-0.5 font-mono text-[10px] font-black text-white">
                    {mScene.level}
                  </span>
                </div>
                <div className="absolute inset-x-2.5 bottom-2">
                  <h2 className="truncate text-sm font-black text-white drop-shadow">{mScene.title}</h2>
                  <p className="truncate text-[10px] text-white/80">{mScene.setting}</p>
                </div>
              </div>
              <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-2.5">
                {/* 2 句完整对话连听（不截断、矮屏绝不重叠） */}
                <div className="flex flex-1 flex-col gap-1.5">
                  {mScene.lines.slice(0, 2).map((ln, li) => (
                    <button
                      key={`m-sl-${li}`}
                      type="button"
                      onClick={() => speakJapanese(ln.jp, slow)}
                      className="flex shrink-0 flex-1 cursor-pointer flex-col justify-center border border-[#00d4ff]/40 bg-[#091632]/90 px-2.5 py-1.5 text-left active:border-[#ffe135]"
                    >
                      <div className="flex items-center justify-between text-[10px] font-black text-[#7dd3fc]">
                        <span>{ln.speaker} · {pick("点击播台词", "Play")}</span>
                        <Volume2 className="h-3.5 w-3.5 shrink-0" />
                      </div>
                      <div className="jp mt-0.5 line-clamp-2 text-[13px] font-black leading-snug text-white" lang="ja">{ln.jp}</div>
                      <div className="mt-0.5 line-clamp-1 text-[11px] text-white/75">{ln.zh}</div>
                    </button>
                  ))}
                </div>
                {/* 拆词关键词芯片 */}
                {mScene.breakdowns.length > 0 && (
                  <div className="flex shrink-0 flex-wrap gap-1">
                    {mScene.breakdowns.slice(0, 3).map((b, bi) => (
                      <span
                        key={`m-sb-${bi}`}
                        className="border border-white/20 bg-white/[0.06] px-2 py-0.5 text-[10px] font-bold text-white/90"
                      >
                        <span className="jp text-[#ffe135]" lang="ja">{b.expr}</span> · {b.meaning}
                      </span>
                    ))}
                  </div>
                )}
                <p className="shrink-0 line-clamp-2 border-t border-white/12 pt-1.5 text-[11px] leading-snug text-white/80">
                  ✨ {mScene.nuance}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center justify-between">
              <button
                type="button"
                onClick={() => setMSceneIdx((i) => (i - 1 + DRAMA_SCENES.length) % DRAMA_SCENES.length)}
                className="inline-flex cursor-pointer items-center gap-1 border border-white/30 bg-[#081228] px-3 py-1.5 text-xs font-black text-white"
              >
                <ChevronLeft className="h-4 w-4" /> {pick("上一幕", "Prev")}
              </button>
              <span className="font-mono text-xs font-black text-white/80">
                {mSceneIdx + 1} / {DRAMA_SCENES.length}
              </span>
              <button
                type="button"
                onClick={() => setMSceneIdx((i) => (i + 1) % DRAMA_SCENES.length)}
                className={`inline-flex cursor-pointer items-center gap-1 border px-3 py-1.5 text-xs font-black ${
                  isVocal ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]" : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                }`}
              >
                {pick("下一幕", "Next")} <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ==================== 桌面端完整资料库（md+ 原样保留） ==================== */}
      <div className="mx-auto hidden max-w-6xl px-4 py-7 md:block lg:px-8 lg:py-9">
      {/* 双主题动漫游戏风页头 */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          {isVocal ? (
            <span className="vocal-chamfer-sm inline-flex items-center gap-1.5 border border-[#39c5bb] bg-[#39c5bb]/18 px-3 py-0.5 font-mono text-[11px] font-black tracking-widest text-[#7ef9ff]">
              <Sparkles className="h-3.5 w-3.5 text-[#ff3b9a]" /> LYRIC CODEX // {pick("五十音 · 词典 · 语法 · 剧场", "KANA · WORDS · GRAMMAR · SCENES")}
            </span>
          ) : (
            <span className="p5-shadow-sm inline-flex -skew-x-12 items-center border-2 border-[#050a18] bg-[#ffe135] px-3 py-0.5 font-mono text-[11px] font-black tracking-widest text-[#050a18]">
              <span className="inline-flex skew-x-12 items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#ff2e5b]" /> CODEX // {pick("五十音 · 词典 · 语法 · 剧场", "KANA · WORDS · GRAMMAR · SCENES")}
              </span>
            </span>
          )}
          <h1 className="mt-2.5 text-2xl font-black tracking-tight text-white sm:text-4xl">
            {pick("词句资料图鉴", "Japanese Codex & Library")}
          </h1>
          <p className="mt-1 text-sm text-white/68">
            {pick(
              "104 音图鉴、255 词 × 3 场景实景语音、51 句型公式与 12 场日剧动漫切片。",
              "104 visual kana cards, 255 words × 3 real-life audio scenarios, 51 grammar formulas & 12 anime/drama scenes."
            )}
          </p>
        </div>

        {/* 4 刀锋/全息页签切换 */}
        <div className="flex flex-wrap items-center gap-1.5">
          {tabs.map(([k, no, label]) => {
            const active = tab === k;
            if (isVocal) {
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setTab(k)}
                  className={`vocal-chamfer-sm relative cursor-pointer border px-3.5 py-2 text-xs font-black transition-all sm:text-sm ${
                    active
                      ? "vocal-glow-teal -translate-y-0.5 border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                      : "border-[#39c5bb]/40 bg-[#061822]/90 text-white/80 hover:border-[#7ef9ff] hover:text-[#7ef9ff]"
                  }`}
                >
                  <span className={`mr-1.5 font-mono text-[10px] ${active ? "text-[#05141c]/70" : "text-[#ff3b9a]"}`}>
                    {no}
                  </span>
                  {label}
                  {active && <span className="absolute inset-x-2 bottom-0 h-[2px] bg-[#ff3b9a]" />}
                </button>
              );
            }
            return (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`-skew-x-12 cursor-pointer border-2 px-3.5 py-2 text-xs font-black transition-all sm:text-sm ${
                  active
                    ? "-translate-y-0.5 border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[4px_4px_0_#ff2e5b]"
                    : "border-white/45 bg-[#081228] text-white/85 shadow-[3px_3px_0_#050a18] hover:-translate-y-0.5 hover:border-white hover:text-white"
                }`}
              >
                <span className="inline-flex skew-x-12 items-baseline gap-1.5">
                  <span className={`font-mono text-[10px] ${active ? "text-[#ff2e5b]" : "text-[#00d4ff]"}`}>{no}</span>
                  <span>{label}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-7">
        {tab === "kana" && <KanaChart hydrated={hydrated} isVocal={isVocal} />}
        {tab === "words" && <WordList hydrated={hydrated} isVocal={isVocal} />}
        {tab === "grammar" && <GrammarList isVocal={isVocal} />}
        {tab === "scenes" && <DramaSceneLibrary isVocal={isVocal} />}
      </div>
      </div>
    </>
  );
}

const SEION_GRID: (string | null)[][] = [
  ["a", "i", "u", "e", "o"],
  ["ka", "ki", "ku", "ke", "ko"],
  ["sa", "shi", "su", "se", "so"],
  ["ta", "chi", "tsu", "te", "to"],
  ["na", "ni", "nu", "ne", "no"],
  ["ha", "hi", "fu", "he", "ho"],
  ["ma", "mi", "mu", "me", "mo"],
  ["ya", null, "yu", null, "yo"],
  ["ra", "ri", "ru", "re", "ro"],
  ["wa", null, null, null, "wo"],
  ["n", null, null, null, null],
];

function KanaChart({ hydrated, isVocal }: { hydrated: boolean; isVocal: boolean }) {
  const [script, setScript] = useState<"hira" | "kata">("hira");
  const [selected, setSelected] = useState<KanaEntry>(SEION_LIST[0]);
  const records = useProgress((s) => s.records);
  const slow = useProgress((s) => s.slowSpeech);
  const { isEn, pick } = useI18n();
  const byRomaji = useMemo(() => new Map(SEION_LIST.map((k) => [k.romaji, k])), []);

  const status = (k: KanaEntry) => {
    if (!hydrated) return "none";
    const r = records[script === "hira" ? k.id : kataId(k)];
    return isMastered(r) ? "mastered" : r ? "learned" : "none";
  };

  const selectKana = (k: KanaEntry) => {
    setSelected(k);
    speakJapanese(script === "hira" ? k.hiragana : k.katakana, slow);
  };

  const vis = getKanaCardVisual(selected.romaji, 0);
  const scene = getKanaScene(selected.romaji);
  const enScene = isEn ? getEnKanaScene(selected.romaji) : undefined;
  const mne = isEn ? getKanaMnemonic(selected.romaji, selected.hiragana, selected.katakana) : undefined;
  const activeGlyph = script === "hira" ? selected.hiragana : selected.katakana;

  const Cell = ({ k }: { k: KanaEntry }) => {
    const st = status(k);
    const ch = script === "hira" ? k.hiragana : k.katakana;
    const isSel = selected.id === k.id;

    if (isVocal) {
      return (
        <button
          type="button"
          onClick={() => selectKana(k)}
          className={`vocal-chamfer-sm relative flex h-16 cursor-pointer flex-col items-center justify-center border transition-all duration-150 sm:h-[74px] ${
            isSel
              ? "vocal-glow-teal -translate-y-0.5 scale-[1.04] border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
              : st === "mastered"
              ? "border-[#39c5bb]/70 bg-[#39c5bb]/20 text-white hover:border-[#7ef9ff]"
              : st === "learned"
              ? "border-[#ff3b9a]/60 bg-[#ff3b9a]/16 text-white hover:border-[#ff85c0]"
              : "border-[#39c5bb]/28 bg-[#061822]/85 text-white hover:-translate-y-0.5 hover:border-[#7ef9ff] hover:bg-[#0a2533]"
          }`}
        >
          <span className={`jp font-black leading-none ${ch.length > 1 ? "text-base sm:text-lg" : "text-xl sm:text-2xl"}`} lang="ja">
            {ch}
          </span>
          <span className={`mt-1 font-mono text-[10px] font-bold ${isSel ? "text-[#05141c]/80" : "text-[#7ef9ff]/75"}`}>
            {k.romaji}
          </span>
          {isSel && <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#ff3b9a]" />}
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={() => selectKana(k)}
        className={`relative flex h-16 cursor-pointer flex-col items-center justify-center border-2 transition-all duration-150 sm:h-[74px] ${
          isSel
            ? "-translate-y-1 scale-[1.04] border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[4px_4px_0_#ff2e5b]"
            : st === "mastered"
            ? "border-[#34d399]/75 bg-[#0c2924] text-white shadow-[2px_2px_0_#050a18] hover:-translate-y-0.5 hover:border-[#34d399]"
            : st === "learned"
            ? "border-[#00d4ff]/65 bg-[#0b203d] text-white shadow-[2px_2px_0_#050a18] hover:-translate-y-0.5 hover:border-[#00d4ff]"
            : "border-white/20 bg-[#081228]/92 text-white shadow-[2px_2px_0_#050a18] hover:-translate-y-0.5 hover:border-white hover:bg-[#112147]"
        }`}
      >
        <span className={`jp font-black leading-none ${ch.length > 1 ? "text-base sm:text-lg" : "text-xl sm:text-2xl"}`} lang="ja">
          {ch}
        </span>
        <span className={`mt-1 font-mono text-[10px] font-black ${isSel ? "text-[#ff2e5b]" : "text-white/55"}`}>
          {k.romaji}
        </span>
      </button>
    );
  };

  const Inspector = (
    <div
      className={
        isVocal
          ? "vocal-chamfer vocal-glow-teal relative overflow-hidden border border-[#39c5bb] bg-[#061822]/94 backdrop-blur-xl"
          : "p5-shadow-cyan relative overflow-hidden border-2 border-white bg-[#060d1f]/96"
      }
    >
      {isVocal && <div className="vocal-prism-bar h-[3px] w-full" />}
      {vis.src && (
        <div className="p-2.5 pb-0">
          <TiltedCard
            imageSrc={vis.src}
            altText={`${activeGlyph} (${selected.romaji})`}
            captionText={
              vis.wordKana
                ? `${vis.wordKana} · ${isEn ? vis.wordEn : vis.wordZh}`
                : `${activeGlyph} (${selected.romaji})`
            }
            rotateAmplitude={9}
            scaleOnHover={1.03}
            className="h-36 w-full sm:h-40 lg:h-48"
            innerClassName={`overflow-hidden border bg-ink shadow-md ${
              isVocal ? "vocal-chamfer-sm border-[#39c5bb]/60" : "border-2 border-white/75"
            }`}
            overlayContent={
              <>
                <div className="absolute inset-0 bg-gradient-to-t from-ink/92 via-ink/35 to-transparent" />
                <div className="absolute inset-x-3.5 top-3 flex items-center justify-between">
                  <span
                    className={
                      isVocal
                        ? "vocal-chamfer-sm border border-[#39c5bb]/65 bg-[#061822]/85 px-2.5 py-0.5 text-[11px] font-black text-[#7ef9ff]"
                        : "-skew-x-12 border border-white bg-[#060d1f] px-2.5 py-0.5 text-[11px] font-black text-[#ffe135]"
                    }
                  >
                    <span className={isVocal ? "" : "inline-block skew-x-12"}>{selected.row}</span>
                  </span>
                  <div className="pointer-events-auto">
                    <SpeakButton text={activeGlyph} size="sm" />
                  </div>
                </div>
                <div className="absolute inset-x-4 bottom-3 flex items-end justify-between text-white">
                  <div className="flex items-baseline gap-2.5">
                    <span className="jp text-5xl font-black leading-none [text-shadow:0_2px_12px_rgba(15,27,61,.75)]" lang="ja">
                      {activeGlyph}
                    </span>
                    <span className={`font-mono text-xl font-black ${isVocal ? "text-[#5cece6]" : "text-[#ffe135]"}`}>
                      {selected.romaji}
                    </span>
                  </div>
                  <span
                    className={`jp px-2.5 py-0.5 text-xs font-black ${
                      isVocal ? "bg-[#ff3b9a] text-white" : "bg-white text-[#050a18]"
                    }`}
                    lang="ja"
                  >
                    {script === "hira" ? `${pick("片", "Kata")} ${selected.katakana}` : `${pick("平", "Hira")} ${selected.hiragana}`}
                  </span>
                </div>
              </>
            }
          />
        </div>
      )}

      <div className="space-y-3 p-4">
        {vis.wordKana && (
          <button
            type="button"
            onClick={() => speakJapanese(vis.wordKana!, slow)}
            className={`flex w-full cursor-pointer items-center justify-between border px-3 py-2 text-sm font-black text-white transition-all ${
              isVocal
                ? "vocal-chamfer-sm border-[#39c5bb]/50 bg-[#39c5bb]/12 hover:bg-[#39c5bb] hover:text-[#05141c]"
                : "border-white/35 bg-white/[0.06] hover:border-[#ffe135] hover:bg-[#ffe135] hover:text-[#050a18]"
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Volume2 className="h-4 w-4" />
              <span className="jp" lang="ja">
                {vis.wordKana}
              </span>
            </span>
            <span className="text-xs font-bold opacity-80">{isEn ? vis.wordEn : vis.wordZh}</span>
          </button>
        )}

        <p className="text-xs leading-relaxed text-white/70">
          {pick("发音提示：", "Pronunciation: ")}
          {isEn ? mne?.mouthEn ?? selected.tip : scene?.pronunciation ?? selected.tip}
        </p>

        {scene?.lines && (
          <div className="space-y-2 border-t border-white/15 pt-3">
            <div className="flex items-center gap-1.5 text-xs font-black text-white">
              <Clapperboard className={`h-3.5 w-3.5 ${isVocal ? "text-[#39c5bb]" : "text-[#00d4ff]"}`} />
              <span>{pick("动漫 · 日剧台词", "Anime & Drama Quotes")}</span>
            </div>
            {scene.lines.map((line, li) => {
              const enLine = enScene?.lines[li];
              return (
              <div
                key={line.jp}
                onClick={() => speakJapanese(line.kana, slow)}
                className={`flex cursor-pointer items-start gap-2 border p-2.5 transition-colors ${
                  isVocal
                    ? "vocal-chamfer-sm border-[#39c5bb]/35 bg-[#39c5bb]/[0.07] hover:border-[#7ef9ff]"
                    : "border-white/20 bg-white/[0.05] hover:border-[#00d4ff] hover:bg-white/[0.1]"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <span
                    className={`inline-block px-1.5 py-0.5 text-[10px] font-black ${
                      isVocal ? "bg-[#ff3b9a]/25 text-[#ff85c0]" : "bg-[#00d4ff]/20 text-[#00d4ff]"
                    }`}
                  >
                    {enLine ? enLine.tag : line.tag}
                  </span>
                  <div className="jp mt-0.5 text-sm font-black text-white" lang="ja">
                    <KaraokeSentence
                      text={line.jp}
                      altMatchText={line.kana}
                      role="narrator"
                      fallbackNode={<HighlightText text={line.jp} targets={[selected.hiragana, selected.katakana]} />}
                    />
                  </div>
                  <div className="text-xs text-white/65">{enLine ? enLine.en : line.zh}</div>
                </div>
                <SpeakButton text={line.kana} size="sm" />
              </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_348px]">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1.5">
            {(["hira", "kata"] as const).map((s) => {
              const active = script === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setScript(s)}
                  className={
                    isVocal
                      ? `vocal-chamfer-sm jp cursor-pointer border px-4 py-1.5 text-sm font-black transition-all ${
                          active
                            ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                            : "border-[#39c5bb]/40 bg-[#061822] text-white/75 hover:text-[#7ef9ff]"
                        }`
                      : `-skew-x-12 jp cursor-pointer border-2 px-4 py-1.5 text-sm font-black transition-all ${
                          active
                            ? "border-[#050a18] bg-white text-[#050a18] shadow-[3px_3px_0_#00d4ff]"
                            : "border-white/40 bg-[#081228] text-white/75 hover:border-white hover:text-white"
                        }`
                  }
                  lang="ja"
                >
                  <span className={isVocal ? "" : "inline-block skew-x-12"}>
                    {s === "hira" ? pick("ひらがな 平假名", "ひらがな Hiragana") : pick("カタカナ 片假名", "カタカナ Katakana")}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex gap-3 text-xs font-bold text-white/70">
            <span className="flex items-center gap-1.5">
              <i className={`h-3 w-3 ${isVocal ? "bg-[#ff3b9a]" : "bg-[#00d4ff]"}`} /> {pick("学过", "Studied")}
            </span>
            <span className="flex items-center gap-1.5">
              <i className={`h-3 w-3 ${isVocal ? "bg-[#39c5bb]" : "bg-[#34d399]"}`} /> {pick("已掌握", "Mastered")}
            </span>
          </div>
        </div>

        <div className="mt-4 lg:hidden">{Inspector}</div>

        <h3 className="mt-6 mb-2.5 flex items-center gap-2 text-sm font-black text-white">
          <span className={`h-3.5 w-1 ${isVocal ? "bg-[#39c5bb]" : "bg-[#ffe135]"}`} />
          {pick("清音（46）", "Basic Seion (46)")}
        </h3>
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
          {SEION_GRID.flat().map((r, i) => (r ? <Cell key={r} k={byRomaji.get(r)!} /> : <div key={`e${i}`} />))}
        </div>

        <h3 className="mt-8 mb-2.5 flex items-center gap-2 text-sm font-black text-white">
          <span className={`h-3.5 w-1 ${isVocal ? "bg-[#ff3b9a]" : "bg-[#00d4ff]"}`} />
          {pick("浊音与半浊音（25）", "Voiced Dakuon & Handakuon (25)")}
        </h3>
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
          {DAKUON_LIST.map((k) => (
            <Cell key={k.id} k={k} />
          ))}
        </div>

        <h3 className="mt-8 mb-2.5 flex items-center gap-2 text-sm font-black text-white">
          <span className={`h-3.5 w-1 ${isVocal ? "bg-[#5cece6]" : "bg-[#ff2e5b]"}`} />
          {pick("拗音（33）", "Combo Yoon (33)")}
        </h3>
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          {YOON_LIST.map((k) => (
            <Cell key={k.id} k={k} />
          ))}
        </div>
      </div>

      <aside className="hidden lg:block">
        <div className="sticky top-20">{Inspector}</div>
      </aside>
    </div>
  );
}

const POS_FILTERS = ["全部", "名词", "动词", "い形容词", "な形容词", "寒暄", "副词"];
const POS_COLOR: Record<string, string> = {
  名词: "#3b82f6",
  动词: "#10b981",
  い形容词: "#f59e0b",
  な形容词: "#ec4899",
  寒暄: "#8b5cf6",
  副词: "#06b6d4",
};

function WordList({ hydrated, isVocal }: { hydrated: boolean; isVocal: boolean }) {
  const [q, setQ] = useState("");
  const [pos, setPos] = useState("全部");
  const [view, setView] = useState<"list" | "gallery">("list");
  const [picked, setPicked] = useState<StudyItem | null>(null);
  const pickedRef = useRef<HTMLDivElement>(null);
  const records = useProgress((s) => s.records);
  const slow = useProgress((s) => s.slowSpeech);
  const { locale, pick } = useI18n();

  const openPicked = (w: StudyItem) => {
    setPicked(w);
    speakJapanese(w.speak, slow);
    requestAnimationFrame(() => {
      pickedRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  };

  const groups = useMemo(() => {
    const kw = q.trim().toLowerCase();
    return ALL_LESSONS.filter((l) => l.type === "vocab")
      .map((l) => ({
        lesson: l,
        words: (l.content?.words ?? [])
          .map((w) => getItem(w.id)!)
          .filter(
            (w) =>
              (pos === "全部" || w.word?.pos === pos) &&
              (!kw ||
                w.front.includes(kw) ||
                w.reading.includes(kw) ||
                w.meaning.toLowerCase().includes(kw) ||
                locWordMeaning(w.id, w.meaning, "en").toLowerCase().includes(kw) ||
                w.romaji.toLowerCase().includes(kw))
          ),
      }))
      .filter((g) => g.words.length > 0);
  }, [q, pos]);

  const flatWords = useMemo(() => groups.flatMap((g) => g.words), [groups]);

  const galleryItems: ChromaGridItem[] = useMemo(
    () =>
      flatWords.map((w) => {
        const r = hydrated ? records[w.id] : undefined;
        const mastered = isMastered(r);
        const learned = Boolean(r);
        const color = POS_COLOR[w.word?.pos ?? ""] ?? "#3b82f6";
        return {
          id: w.id,
          image: getWordArt(w.id),
          title: w.front,
          subtitle: locWordMeaning(w.id, w.meaning, locale),
          badge: locPos(w.word?.pos, locale),
          meta: mastered
            ? pick("已掌握", "Mastered")
            : learned
            ? pick("已学", "Studied")
            : w.front !== w.reading
            ? w.reading
            : undefined,
          borderColor: mastered ? "#10b981" : color,
          gradient: `linear-gradient(145deg, ${color}24, rgba(12, 23, 51, 0.94))`,
          lit: learned || mastered,
          active: picked?.id === w.id,
        };
      }),
    [flatWords, hydrated, records, picked?.id, locale, pick]
  );

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label
          className={`flex flex-1 items-center gap-2.5 border-2 px-4 py-2.5 transition-colors ${
            isVocal
              ? "vocal-chamfer-sm border-[#39c5bb]/55 bg-[#061822]/90 focus-within:border-[#7ef9ff]"
              : "p5-shadow-sm border-white/60 bg-[#081228] focus-within:border-[#ffe135]"
          }`}
        >
          <Search className={`h-5 w-5 ${isVocal ? "text-[#39c5bb]" : "text-[#00d4ff]"}`} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={pick("搜索中文、英文、假名或罗马音", "Search English, Chinese, kana, or romaji...")}
            className="w-full bg-transparent text-[15px] text-white outline-none placeholder:text-white/45"
          />
        </label>

        <div className="inline-flex shrink-0 self-start gap-1.5 sm:self-auto">
          {(["list", "gallery"] as const).map((v) => {
            const active = view === v;
            return (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={
                  isVocal
                    ? `vocal-chamfer-sm inline-flex cursor-pointer items-center gap-1.5 border px-3.5 py-2 text-xs font-black ${
                        active
                          ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                          : "border-[#39c5bb]/40 bg-[#061822] text-white/75 hover:text-[#7ef9ff]"
                      }`
                    : `-skew-x-12 inline-flex cursor-pointer items-center border-2 px-3.5 py-2 text-xs font-black ${
                        active
                          ? "border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[3px_3px_0_#ff2e5b]"
                          : "border-white/45 bg-[#081228] text-white/80 hover:border-white"
                      }`
                }
              >
                <span className={isVocal ? "inline-flex items-center gap-1.5" : "inline-flex skew-x-12 items-center gap-1.5"}>
                  {v === "list" ? <List className="h-3.5 w-3.5" /> : <LayoutGrid className="h-3.5 w-3.5" />}
                  {v === "list" ? pick("列表", "List") : pick("插画收集墙", "Art Wall")}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto pb-1">
        {POS_FILTERS.map((f) => {
          const active = pos === f;
          return (
            <button
              key={f}
              type="button"
              onClick={() => setPos(f)}
              className={
                isVocal
                  ? `vocal-chamfer-sm shrink-0 cursor-pointer border px-3 py-1 text-xs font-black transition-colors ${
                      active
                        ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                        : "border-[#39c5bb]/35 bg-[#061822]/85 text-white/75 hover:border-[#7ef9ff]"
                    }`
                  : `-skew-x-12 shrink-0 cursor-pointer border-2 px-3 py-1 text-xs font-black transition-colors ${
                      active
                        ? "border-[#050a18] bg-white text-[#050a18] shadow-[2px_2px_0_#00d4ff]"
                        : "border-white/30 bg-[#081228] text-white/75 hover:border-white"
                    }`
              }
            >
              <span className={isVocal ? "" : "inline-block skew-x-12"}>{locPos(f, locale)}</span>
            </button>
          );
        })}
      </div>

      {picked && (
        <div
          ref={pickedRef}
          className={`animate-pop mt-5 scroll-mt-24 p-4 backdrop-blur-xl sm:p-5 ${
            isVocal
              ? "vocal-chamfer vocal-glow-teal border border-[#39c5bb] bg-[#061822]/96"
              : "p5-shadow-sun border-2 border-white bg-[#060d1f]/98"
          }`}
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/12 pb-3.5">
            <div className="flex min-w-0 items-center gap-3.5">
              {getWordArt(picked.id) && (
                <img
                  src={getWordArt(picked.id)}
                  alt=""
                  className={`h-14 w-14 shrink-0 border-2 object-cover shadow-sm ${
                    isVocal ? "vocal-chamfer-sm border-[#39c5bb]" : "border-white"
                  }`}
                />
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="jp text-2xl font-black text-white" lang="ja">
                    {picked.front}
                  </span>
                  {picked.front !== picked.reading && (
                    <span className={`jp text-xs font-bold ${isVocal ? "text-[#7ef9ff]" : "text-[#00d4ff]"}`} lang="ja">
                      {picked.reading}
                    </span>
                  )}
                  <span
                    className={`px-2 py-0.5 text-[11px] font-black ${
                      isVocal ? "bg-[#ff3b9a]/25 text-[#ff85c0]" : "bg-[#00d4ff]/20 text-[#00d4ff]"
                    }`}
                  >
                    {locPos(picked.word?.pos, locale)}
                  </span>
                  <span className={`text-base font-black ${isVocal ? "text-[#5cece6]" : "text-[#ffe135]"}`}>
                    {locWordMeaning(picked.id, picked.meaning, locale)}
                  </span>
                </div>
                <div className="mt-0.5 font-mono text-xs font-semibold text-white/55">{picked.romaji}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <SpeakButton text={picked.speak} size="sm" />
              <button
                type="button"
                onClick={() => setPicked(null)}
                aria-label={pick("收起详情", "Close detail")}
                className="grid h-8 w-8 cursor-pointer place-items-center border border-white/25 bg-white/10 text-white/80 hover:bg-white hover:text-[#050a18]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <WordScenarioDeck item={picked} />
        </div>
      )}

      {view === "gallery" ? (
        <div className="mt-5">
          <p className="mb-3 text-xs font-medium text-white/65">
            {pick(
              "✨ 收集墙模式：已学词卡永久点亮，未学词卡随鼠标聚光灯扫过显彩；点击任意插画展开 3 大真实场景教学与语音。",
              "✨ Art Wall: Learned words stay illuminated; hover to spotlight unlearned art and click any card to open 3 real-life audio scenarios."
            )}
          </p>

          <ChromaGrid
            items={galleryItems}
            columnsClassName="grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
            cardHeightClassName="aspect-square"
            radius={280}
            spotlightGrayscale={true}
            onItemClick={(item) => {
              const found = flatWords.find((w) => w.id === item.id);
              if (found) openPicked(found);
            }}
          />
          {flatWords.length === 0 && (
            <p className="py-12 text-center text-white/55">{pick(`没有找到「${q}」相关的单词`, `No words matching "${q}"`)}</p>
          )}
        </div>
      ) : (
        <div className="mt-6 space-y-7">
          {groups.map(({ lesson, words }) => (
            <section key={lesson.id}>
              <h3 className="mb-3 flex items-center gap-2 text-sm font-black text-white">
                <span
                  className={
                    isVocal
                      ? "vocal-chamfer-sm bg-[#39c5bb] px-2 py-0.5 font-mono text-xs font-black text-[#05141c]"
                      : "-skew-x-12 bg-[#ffe135] px-2 py-0.5 font-mono text-xs font-black text-[#050a18]"
                  }
                >
                  <span className={isVocal ? "" : "inline-block skew-x-12"}>
                    {pick(`第 ${lesson.no} 课`, `L.${String(lesson.no).padStart(2, "0")}`)}
                  </span>
                </span>
                <span>{locLessonTitle(lesson.id, lesson.title, locale)}</span>
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {words.map((w) => {
                  const r = hydrated ? records[w.id] : undefined;
                  const art = getWordArt(w.id);
                  const active = picked?.id === w.id;
                  return (
                    <div
                      key={w.id}
                      onClick={() => openPicked(w)}
                      className={`group flex cursor-pointer items-center gap-3.5 border p-3 transition-all ${
                        isVocal
                          ? `vocal-chamfer-sm ${
                              active
                                ? "vocal-glow-teal border-[#7ef9ff] bg-[#0a2733]"
                                : "border-[#39c5bb]/32 bg-[#061822]/88 hover:-translate-y-0.5 hover:border-[#7ef9ff]"
                            }`
                          : `border-2 ${
                              active
                                ? "border-[#ffe135] bg-[#102046] shadow-[4px_4px_0_#ff2e5b]"
                                : "border-white/20 bg-[#081228]/92 shadow-[3px_3px_0_#050a18] hover:-translate-y-0.5 hover:border-white"
                            }`
                      }`}
                    >
                      {art ? (
                        <img
                          src={art}
                          alt=""
                          className="h-16 w-16 shrink-0 border border-white/25 object-cover shadow-sm transition-transform duration-200 group-hover:scale-105"
                          draggable={false}
                        />
                      ) : (
                        <div className="grid h-16 w-16 shrink-0 place-items-center bg-white/10 text-lg font-black text-white/60">
                          {w.front.slice(0, 1)}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="jp text-lg font-black text-white" lang="ja">
                            {w.front}
                          </span>
                          {w.front !== w.reading && (
                            <span className={`jp text-xs font-semibold ${isVocal ? "text-[#7ef9ff]" : "text-[#00d4ff]"}`} lang="ja">
                              {w.reading}
                            </span>
                          )}
                          <span
                            className={`ml-auto h-2 w-2 rotate-45 ${
                              isMastered(r) ? "bg-[#34d399]" : r ? "bg-[#00d4ff]" : "bg-white/20"
                            }`}
                          />
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5">
                          <span className="bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-white/75">
                            {locPos(w.word?.pos, locale)}
                          </span>
                          <span className={`truncate text-sm font-black ${isVocal ? "text-[#5cece6]" : "text-[#ffe135]"}`}>
                            {locWordMeaning(w.id, w.meaning, locale)}
                          </span>
                          <span
                            className={`ml-auto shrink-0 px-1.5 py-0.5 font-mono text-[10px] font-black ${
                              isVocal ? "bg-[#39c5bb]/22 text-[#7ef9ff]" : "bg-[#00d4ff]/20 text-[#00d4ff]"
                            }`}
                          >
                            {pick("3场景", "3 SCENES")}
                          </span>
                        </div>
                        {w.exampleJp && (
                          <div className="jp mt-1 truncate text-xs text-white/55" lang="ja">
                            {w.exampleJp}
                          </div>
                        )}
                      </div>
                      <SpeakButton text={w.speak} size="sm" />
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
          {groups.length === 0 && (
            <p className="py-12 text-center text-white/55">{pick(`没有找到「${q}」相关的单词`, `No words matching "${q}"`)}</p>
          )}
        </div>
      )}
    </div>
  );
}

function GrammarList({ isVocal }: { isVocal: boolean }) {
  const slow = useProgress((s) => s.slowSpeech);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {ALL_GRAMMAR.map((g, idx) => {
        const parts = g.structure
          .split(/\s*\+\s*/)
          .map((s) => s.trim())
          .filter(Boolean);
        return (
          <article
            key={g.id}
            className={
              isVocal
                ? "vocal-chamfer overflow-hidden border border-[#39c5bb]/45 bg-[#061822]/92 shadow-[0_12px_30px_rgba(0,0,0,0.4)]"
                : "p5-shadow overflow-hidden border-2 border-white/25 bg-[#081228]/95"
            }
          >
            <div className={isVocal ? "vocal-prism-bar h-1" : "h-1.5 bg-gradient-to-r from-[#ff2e5b] via-[#ffe135] to-[#00d4ff]"} />
            <div className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className={`jp text-xl font-black ${isVocal ? "text-[#5cece6]" : "text-[#ffe135]"}`} lang="ja">
                    {g.pattern}
                  </div>
                  <div className="mt-0.5 font-bold text-white">{g.title}</div>
                </div>
                <span className="border border-white/20 bg-white/[0.06] px-2 py-0.5 font-mono text-[11px] font-black text-white/70">
                  #{String(idx + 1).padStart(2, "0")}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-1">
                {parts.map((p, i) => (
                  <span key={i} className="inline-flex items-center gap-1">
                    <span
                      className={`jp border px-2 py-0.5 text-xs font-extrabold ${
                        isVocal
                          ? "border-[#39c5bb]/45 bg-[#39c5bb]/16 text-[#7ef9ff]"
                          : "border-[#00d4ff]/45 bg-[#00d4ff]/14 text-[#7dd3fc]"
                      }`}
                      lang="ja"
                    >
                      {p}
                    </span>
                    {i < parts.length - 1 && <span className="text-[10px] font-bold text-white/45">+</span>}
                  </span>
                ))}
              </div>

              <p className="mt-3 text-sm leading-relaxed text-white/78">{g.explanation}</p>
              <div className="mt-3 space-y-2">
                {g.examples.map((ex) => (
                  <div
                    key={ex.jp}
                    onClick={() => speakJapanese(ex.kana, slow)}
                    className={`flex cursor-pointer items-center gap-2 border px-3 py-2 transition-colors ${
                      isVocal
                        ? "vocal-chamfer-sm border-[#39c5bb]/30 bg-[#39c5bb]/[0.06] hover:border-[#7ef9ff]"
                        : "border-white/16 bg-white/[0.05] hover:border-[#ffe135]"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="jp text-[15px] font-bold text-white" lang="ja">
                        <KaraokeSentence text={ex.jp} altMatchText={ex.kana} role="narrator" />
                      </div>
                      <div className="text-xs text-white/60">{ex.zh}</div>
                    </div>
                    <SpeakButton text={ex.kana} size="sm" />
                  </div>
                ))}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

const GENRE_THEME: Record<DramaGenre, { border: string; gradient: string }> = {
  青春校园番: { border: "#f59e0b", gradient: "linear-gradient(145deg, rgba(245,158,11,0.22), rgba(12,23,51,0.95))" },
  都市职场剧: { border: "#3b82f6", gradient: "linear-gradient(145deg, rgba(59,130,246,0.22), rgba(12,23,51,0.95))" },
  治愈日常剧: { border: "#10b981", gradient: "linear-gradient(145deg, rgba(16,185,129,0.22), rgba(12,23,51,0.95))" },
  纯爱恋爱剧: { border: "#ec4899", gradient: "linear-gradient(145deg, rgba(236,72,153,0.22), rgba(12,23,51,0.95))" },
  悬疑推理剧: { border: "#8b5cf6", gradient: "linear-gradient(145deg, rgba(139,92,246,0.22), rgba(12,23,51,0.95))" },
  热血冒险番: { border: "#ef4444", gradient: "linear-gradient(145deg, rgba(239,68,68,0.22), rgba(12,23,51,0.95))" },
};

function DramaSceneLibrary({ isVocal }: { isVocal: boolean }) {
  const slow = useProgress((s) => s.slowSpeech);
  const { isEn, pick } = useI18n();
  const [genre, setGenre] = useState<"全部" | DramaGenre>("全部");
  const [lvl, setLvl] = useState<"全部" | "N5" | "N4" | "N3">("全部");
  const [activeScene, setActiveScene] = useState<DramaSceneCard | null>(null);

  useEffect(() => {
    if (!activeScene) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveScene(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeScene]);

  const filtered = DRAMA_SCENES.filter(
    (s) => (genre === "全部" || s.genre === genre) && (lvl === "全部" || s.level === lvl)
  );

  const chromaItems: ChromaGridItem[] = filtered.map((sc) => {
    const theme = GENRE_THEME[sc.genre];
    const firstLine = sc.lines[0];
    return {
      id: sc.id,
      image: sc.image,
      title: sc.title,
      subtitle: sc.setting,
      badge: `🎬 ${isEn ? EN_GENRE[sc.genre] : sc.genre}`,
      badgeColor: theme.border,
      meta: sc.level,
      borderColor: theme.border,
      gradient: theme.gradient,
      active: activeScene?.id === sc.id,
      footer: (
        <div className="space-y-1.5">
          {firstLine && (
            <p className="jp line-clamp-1 text-xs font-bold text-white" lang="ja">
              「{firstLine.jp}」
            </p>
          )}
          <div className="flex items-center justify-between text-[11px] font-bold text-white/60">
            <span>
              {pick(
                `${sc.breakdowns.length} 个口语拆解 · ${sc.lines.length} 句原声`,
                `${sc.breakdowns.length} notes · ${sc.lines.length} audio lines`
              )}
            </span>
            <span className={isVocal ? "text-[#5cece6]" : "text-[#ffe135]"}>{pick("点开精讲 →", "Inspect →")}</span>
          </div>
        </div>
      ),
    };
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(["全部", ...DRAMA_GENRES] as ("全部" | DramaGenre)[]).map((g) => {
            const active = genre === g;
            return (
              <button
                key={g}
                type="button"
                onClick={() => setGenre(g)}
                className={
                  isVocal
                    ? `vocal-chamfer-sm cursor-pointer border px-3 py-1 text-xs font-black transition-colors ${
                        active
                          ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                          : "border-[#39c5bb]/35 bg-[#061822]/85 text-white/75 hover:border-[#7ef9ff]"
                      }`
                    : `-skew-x-12 cursor-pointer border-2 px-3 py-1 text-xs font-black transition-colors ${
                        active
                          ? "border-[#050a18] bg-[#ffe135] text-[#050a18]"
                          : "border-white/30 bg-[#081228] text-white/75 hover:border-white"
                      }`
                }
              >
                <span className={isVocal ? "" : "inline-block skew-x-12"}>
                  {g === "全部" ? pick("全部", "All") : isEn ? EN_GENRE[g] : g}
                </span>
              </button>
            );
          })}
        </div>

        <div className="inline-flex gap-1">
          {(["全部", "N5", "N4", "N3"] as const).map((lv) => {
            const active = lvl === lv;
            return (
              <button
                key={lv}
                type="button"
                onClick={() => setLvl(lv)}
                className={`cursor-pointer border px-2.5 py-1 font-mono text-xs font-black ${
                  active
                    ? isVocal
                      ? "border-[#ff3b9a] bg-[#ff3b9a] text-white"
                      : "border-[#ff2e5b] bg-[#ff2e5b] text-white"
                    : "border-white/25 bg-[#081228] text-white/70 hover:text-white"
                }`}
              >
                {lv === "全部" ? pick("全部", "ALL") : lv}
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-3 text-xs font-medium text-white/60">
        {pick(
          "🎬 聚光灯选片墙：鼠标移过点亮对应剧照，点击任意海报展开完整双语对白、口语变形拆解与潜台词精讲。",
          "🎬 Spotlight Scene Wall: Hover to illuminate scenes and click any poster for full voiced dialogue & spoken breakdowns."
        )}
      </p>

      <div className="mt-4">
        <ChromaGrid
          items={chromaItems}
          columnsClassName="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
          cardHeightClassName="h-48"
          radius={320}
          spotlightGrayscale={true}
          onItemClick={(item) => {
            const sc = filtered.find((s) => s.id === item.id);
            if (sc) {
              setActiveScene(sc);
              if (sc.lines[0]) speakJapanese(sc.lines[0].kana, slow);
            }
          }}
        />
      </div>

      {filtered.length === 0 && (
        <p className="py-12 text-center text-sm text-white/55">
          {pick("该组合下暂无场景素材，试试切换「全部」。", "No scenes under this filter — try switching to All.")}
        </p>
      )}

      {activeScene && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveScene(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#040918]/80 p-4 backdrop-blur-md"
        >
          <article
            onClick={(e) => e.stopPropagation()}
            className={`animate-pop flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden text-white backdrop-blur-2xl ${
              isVocal
                ? "vocal-chamfer vocal-glow-teal border border-[#39c5bb] bg-[#061822]/96"
                : "p5-shadow-lg border-2 border-white bg-[#060d1f]/98"
            }`}
          >
            <div className="relative h-48 shrink-0 overflow-hidden bg-ink sm:h-56">
              <img src={activeScene.image} alt="" className="h-full w-full object-cover" draggable={false} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060d1f] via-[#060d1f]/40 to-[#060d1f]/20" />
              <div className="absolute inset-x-4 top-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 border border-white/30 bg-[#060d1f]/85 px-3 py-1 text-xs font-black text-white">
                    <Clapperboard className="h-3.5 w-3.5 text-[#00d4ff]" />{" "}
                    {isEn ? EN_GENRE[activeScene.genre] : activeScene.genre}
                  </span>
                  <span
                    className="px-2.5 py-1 font-mono text-xs font-black text-white"
                    style={{ backgroundColor: GENRE_THEME[activeScene.genre].border }}
                  >
                    {activeScene.level}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveScene(null)}
                  aria-label={pick("关闭剧场", "Close")}
                  className="grid h-9 w-9 cursor-pointer place-items-center border border-white/40 bg-[#060d1f]/80 text-white hover:bg-white hover:text-[#050a18]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="absolute inset-x-5 bottom-4 text-white">
                <h3 className="text-xl font-black leading-snug sm:text-2xl">{activeScene.title}</h3>
                <p className="mt-0.5 text-xs text-white/80">{activeScene.setting}</p>
              </div>
            </div>

            <div className="space-y-4 overflow-y-auto p-5 sm:p-6 [scrollbar-color:rgba(255,255,255,0.2)_transparent] [scrollbar-width:thin]">
              <div className="space-y-2.5">
                {activeScene.lines.map((line, i) => (
                  <div
                    key={i}
                    onClick={() => speakJapanese(line.kana, slow)}
                    className="flex cursor-pointer items-start gap-3 border border-white/15 bg-white/[0.05] p-3.5 transition-colors hover:border-[#00d4ff] hover:bg-white/[0.1]"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="text-xs font-extrabold text-[#7dd3fc]">{line.speaker}</span>
                      <div className="jp mt-0.5 text-base font-bold leading-snug text-white" lang="ja">
                        <KaraokeSentence text={line.jp} altMatchText={line.kana} role="narrator" autoScroll />
                      </div>
                      <div className="mt-1 text-xs font-medium text-white/65">{line.zh}</div>
                    </div>
                    <SpeakButton text={line.kana} size="sm" className="mt-0.5" />
                  </div>
                ))}
              </div>

              <div>
                <div className="mb-2 text-xs font-extrabold text-white/60">
                  {pick("口语变形 & 关键表达", "Spoken Contractions & Key Phrases")}
                </div>
                <div className="flex flex-wrap gap-2">
                  {activeScene.breakdowns.map((b) => (
                    <span key={b.expr} className="border border-white/18 bg-white/[0.06] px-3 py-1.5 text-xs">
                      <span className="jp font-black text-[#ffe135]" lang="ja">
                        {b.expr}
                      </span>
                      <span className="ml-1.5 font-medium text-white/80">{b.meaning}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3 border border-white/15 bg-white/[0.05] p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex-1 text-xs leading-relaxed text-white/78">
                  <Sparkles className="mr-1 inline h-3.5 w-3.5 text-[#ffe135]" />
                  {activeScene.nuance}
                </p>
                {activeScene.lessonId && (
                  <Link
                    href={`/lesson/${activeScene.lessonId}`}
                    className="btn btn-primary h-10 shrink-0 px-4 text-xs"
                  >
                    {pick("去练这课", "Practice Lesson")} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
