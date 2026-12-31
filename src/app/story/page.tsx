"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Bookmark, Check, ChevronLeft, ChevronRight, Clock, Heart, Lock, Play, Shirt, Sparkles, Volume2 } from "lucide-react";
import {
  GAL_EPISODES,
  GAL_OUTFITS,
  getBondRank,
  highlightGifSrc,
  spriteSrc,
  type GalOutfit,
} from "@/data/galgameData";
import { speakGalgame, speakGalgameVocab } from "@/lib/audio";
import { useHydrated, useProgress } from "@/store/useProgress";
import { isMinimalTheme, useStory } from "@/store/useStory";
import { useI18n } from "@/lib/i18n";
import { locEpisodeSubtitle, locEpisodeSummary, locEpisodeTitle } from "@/data/enContent";
import ChromaGrid, { type ChromaGridItem } from "@/components/ChromaGrid";
import TiltedCard from "@/components/TiltedCard";
import { AnimeLyricStage } from "@/components/story/AnimeLyricStage";

const OUTFIT_KEYS: GalOutfit[] = ["default", "school", "cafe", "yukata"];
const OUTFIT_BG: Record<GalOutfit, string> = {
  default: "/art/galgame/bg/bg-seaside-station.webp",
  school: "/art/galgame/bg/bg-school-gate.webp",
  cafe: "/art/galgame/bg/bg-cafe-seaside.webp",
  yukata: "/art/galgame/bg/bg-shrine-festival.webp",
};

export default function StoryHubPage() {
  const hydrated = useHydrated();
  const router = useRouter();
  const slow = useProgress((s) => s.slowSpeech);
  const { affinity, completedEpisodes, unlockedCgs, savedVocab, lobbyUiTheme } = useStory();
  const { locale, pick } = useI18n();
  const isVocal = (lobbyUiTheme ?? "paper") === "vocal";
  const isMinimal = isMinimalTheme(lobbyUiTheme);
  const [previewOutfit, setPreviewOutfit] = useState<GalOutfit>("yukata");
  const [hubTab, setHubTab] = useState<"anime" | "galgame">("anime");
  const [mobileEpIdx, setMobileEpIdx] = useState(0);

  if (!hydrated) {
    return (
      <article className="study-page study-page--story mx-auto max-w-5xl bg-[#060d1f] px-6 py-10 text-white">
        <h1 className="text-2xl font-black">日文歌原版 MV 逐拍跟唱舞台（假名/罗马音/谐音）& 海街物语 8 话互动日语剧场</h1>
        <p className="mt-2 text-sm text-white/75">
          收录 MISIA《Everything》（48 句 442 拍）与 EGOIST《Euterpe》（24 句 209 拍）音频级精准锁拍原版高清 MV，支持假名注音、罗马音、中文谐音、0.75× 慢速单句循环与词法精讲，以及 8 话海街物语双声优互动日语剧情。
        </p>
        <ul className="mt-4 grid grid-cols-2 gap-2 text-xs text-white/80">
          {GAL_EPISODES.map((ep) => (
            <li key={ep.id}>
              第 {ep.no} 话 {ep.title}（{ep.level}）：{ep.subtitle}
            </li>
          ))}
        </ul>
      </article>
    );
  }

  if (hubTab === "anime") {
    return <AnimeLyricStage onSwitchToGalgame={() => setHubTab("galgame")} />;
  }

  const doneCount = Object.keys(completedEpisodes).length;
  const nextEp = GAL_EPISODES.find((ep) => !completedEpisodes[ep.id]) ?? GAL_EPISODES[0];
  const shioRank = getBondRank(affinity.shio);
  const phoebeRank = getBondRank(affinity.phoebe);

  const epItems: ChromaGridItem[] = GAL_EPISODES.map((ep) => {
    const done = Boolean(completedEpisodes[ep.id]);
    const outfitInfo = GAL_OUTFITS[ep.featuredOutfit];
    return {
      id: ep.id,
      image: ep.cover,
      title: pick(`第 ${ep.no} 话 · ${ep.title}`, `Ep.${ep.no} · ${locEpisodeTitle(ep.id, ep.title, locale)}`),
      subtitle: locEpisodeSubtitle(ep.id, ep.subtitle, locale),
      badge: done ? pick("✓ 已通关", "✓ Cleared") : outfitInfo.shortName,
      badgeColor: done ? "#10b981" : ep.accent,
      meta: ep.level,
      borderColor: ep.accent,
      gradient: `linear-gradient(145deg, ${ep.accent}24, rgba(12, 23, 51, 0.94))`,
      lit: done || ep.id === nextEp.id,
      active: ep.id === nextEp.id,
      footer: (
        <div className="space-y-1.5">
          <p className="line-clamp-2 text-xs leading-relaxed text-white/75">
            {locEpisodeSummary(ep.id, ep.summary, locale)}
          </p>
          <div className="flex flex-wrap items-center gap-1">
            <span className="inline-flex items-center gap-0.5 rounded-md bg-brand/25 px-1.5 py-0.5 text-[10px] font-bold text-[#7dd3fc]">
              <Clock className="h-2.5 w-2.5" /> {ep.estimatedMin}分 · {ep.nodes.length}幕
            </span>
            {ep.skills.slice(0, 3).map((sk) => (
              <span key={sk} className="jp rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-white/75" lang="ja">
                {sk}
              </span>
            ))}
          </div>
        </div>
      ),
    };
  });

  const activeOutfitMeta = GAL_OUTFITS[previewOutfit];
  const mEp = GAL_EPISODES[mobileEpIdx % GAL_EPISODES.length] ?? GAL_EPISODES[0];
  const mEpDone = Boolean(completedEpisodes[mEp.id]);

  return (
    <>
      {/* ==================== 移动端单屏海街物语章节翻页卡（零上下滚动） ==================== */}
      <div className="workspace-story-hub study-page study-page--story flex h-full flex-col justify-between gap-2 overflow-hidden px-3 py-2 md:hidden">
        <div className="workspace-story-hub-toolbar flex shrink-0 items-center justify-between gap-2">
          <span
            className={`px-2 py-0.5 font-mono text-[10px] font-black ${
              isVocal ? "bg-[#39c5bb] text-[#05141c]" : "bg-[#ffe135] text-[#050a18]"
            }`}
          >
            {pick(`海街剧场 · ${doneCount}/${GAL_EPISODES.length}`, `STORY · ${doneCount}/${GAL_EPISODES.length}`)}
          </span>
          <button
            type="button"
            onClick={() => setHubTab("anime")}
            className={`cursor-pointer border px-2.5 py-1 text-[11px] font-black ${
              isVocal
                ? "vocal-chamfer-sm border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                : "border-[#050a18] bg-[#ffe135] text-[#050a18]"
            }`}
          >
            {pick("返回音漫 MV", "Back to MV")}
          </button>
        </div>

        {/* 居中全屏章节视觉卡 */}
        <div
          className={`workspace-story-hub-card relative flex min-h-0 flex-1 flex-col overflow-hidden border-2 ${
            isVocal ? "vocal-chamfer border-[#39c5bb] bg-[#061822]" : "p5-shadow border-white bg-[#060d1f]"
          }`}
        >
          <div className="relative h-[44%] w-full shrink-0 overflow-hidden bg-black">
            <img src={mEp.cover} alt={mEp.title} className="study-story-art h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060d1f] via-transparent to-black/30" />
            <span
              className="absolute left-2.5 top-2.5 px-2 py-0.5 font-mono text-[10px] font-black text-[#050a18]"
              style={{ backgroundColor: mEpDone ? "#10b981" : mEp.accent }}
            >
              {mEpDone ? pick("✓ 已通关", "✓ CLEARED") : `${mEp.level} · EP.${mEp.no}`}
            </span>
          </div>

          <div className="flex min-h-0 flex-1 flex-col justify-between p-3.5">
            <div>
              <h2 className="text-lg font-black text-white">
                {pick(`第 ${mEp.no} 话 · ${mEp.title}`, `Ep.${mEp.no} · ${locEpisodeTitle(mEp.id, mEp.title, locale)}`)}
              </h2>
              <p className={`mt-0.5 text-xs font-bold ${isVocal ? "text-[#7ef9ff]" : "text-[#00d4ff]"}`}>
                {locEpisodeSubtitle(mEp.id, mEp.subtitle, locale)}
              </p>
              <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-white/80">
                {locEpisodeSummary(mEp.id, mEp.summary, locale)}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1">
                {mEp.skills.slice(0, 4).map((sk) => (
                  <span key={sk} className="jp border border-white/20 bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-white/85" lang="ja">
                    {sk}
                  </span>
                ))}
              </div>
            </div>

            <Link
              href={`/story/${mEp.id}`}
              className={`mt-2 flex w-full items-center justify-center gap-2 border-2 py-2.5 text-sm font-black ${
                isVocal
                  ? "vocal-chamfer-sm border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                  : "border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[3px_3px_0_#ff2e5b]"
              }`}
            >
              <Play className="h-4 w-4 fill-current" />
              {pick(`进入第 ${mEp.no} 话互动剧情`, `Play Episode ${mEp.no}`)}
            </Link>
          </div>
        </div>

        {/* 底部翻页器 */}
        <div className="workspace-story-hub-pager flex shrink-0 items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setMobileEpIdx((i) => (i - 1 + GAL_EPISODES.length) % GAL_EPISODES.length)}
            className="inline-flex cursor-pointer items-center gap-1 border border-white/30 bg-[#081228] px-3 py-1.5 text-xs font-black text-white"
          >
            <ChevronLeft className="h-4 w-4" /> {pick("上一话", "Prev")}
          </button>
          <span className="font-mono text-xs font-black text-white/80">
            {mobileEpIdx + 1} / {GAL_EPISODES.length}
          </span>
          <button
            type="button"
            onClick={() => setMobileEpIdx((i) => (i + 1) % GAL_EPISODES.length)}
            className="inline-flex cursor-pointer items-center gap-1 border border-white/30 bg-[#081228] px-3 py-1.5 text-xs font-black text-white"
          >
            {pick("下一话", "Next")} <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="study-page study-page--story mx-auto hidden max-w-6xl space-y-8 px-4 py-6 md:block lg:px-8 lg:py-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={
            isVocal
              ? "vocal-chamfer-sm inline-flex items-center gap-1.5 border border-[#39c5bb]/55 bg-[#061822]/90 px-3 py-1 font-mono text-xs font-black text-[#7ef9ff]"
              : "-skew-x-12 inline-flex items-center border-2 border-white/70 bg-[#060d1f] px-3 py-1 font-mono text-xs font-black text-[#ffe135]"
          }
        >
          <span className={isVocal ? "" : "inline-block skew-x-12"}>
            {pick("海街物语 · 8 话互动剧场", "SEA-TOWN STORY · 8 EPISODES")}
          </span>
        </span>
        <button
          type="button"
          onClick={() => setHubTab("anime")}
          className={
            isVocal
              ? "vocal-chamfer-sm inline-flex cursor-pointer items-center gap-1.5 border border-[#7ef9ff] bg-[#39c5bb] px-4 py-1.5 text-xs font-black text-[#05141c] transition-all hover:bg-[#7ef9ff]"
              : "p5-shadow-sm inline-flex cursor-pointer -skew-x-12 items-center border-2 border-[#050a18] bg-[#ffe135] px-4 py-1.5 text-xs font-black text-[#050a18] transition-all hover:-translate-y-0.5 hover:bg-white"
          }
        >
          <span className={isVocal ? "inline-flex items-center gap-1.5" : "inline-flex skew-x-12 items-center gap-1.5"}>
            {pick("返回音漫逐拍跟唱舞台（原版 MV）", "Back to Anime Music Stage")}
          </span>
        </button>
      </div>
      {/* 双女主海街物语 Galgame 主题头图 */}
      <section
        className={`relative overflow-hidden ${
          isVocal
            ? "vocal-chamfer vocal-glow-teal border border-[#39c5bb] bg-[#061822]"
            : "p5-shadow-lg border-2 border-white bg-[#060d1f]"
        }`}
      >
        <img
          src="/art/galgame/bg/bg-seaside-station.webp"
          alt=""
          className="study-story-art study-story-hero-art absolute inset-0 h-full w-full object-cover opacity-75"
          draggable={false}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#060d1f]/95 via-[#060d1f]/75 to-[#060d1f]/45" />

        <div className="relative grid items-center gap-6 p-6 sm:p-8 lg:grid-cols-[1.15fr_1fr]">
          <div className="text-white">
            <span
              className={
                isVocal
                  ? "vocal-chamfer-sm inline-flex items-center gap-1.5 bg-[#39c5bb] px-3 py-1 font-mono text-xs font-black text-[#05141c]"
                  : "-skew-x-12 inline-flex items-center border-2 border-[#050a18] bg-[#ffe135] px-3 py-1 font-mono text-xs font-black text-[#050a18]"
              }
            >
              <span className={isVocal ? "inline-flex items-center gap-1.5" : "inline-flex skew-x-12 items-center gap-1.5"}>
                <Sparkles className="h-3.5 w-3.5" />{" "}
                {pick("第一视角日语互动剧场", "INTERACTIVE JAPANESE STORY THEATER")}
              </span>
            </span>
            <h1 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">
              {pick("鲸语・海街物语", "KUJIRA · Sea-Town Story")}
            </h1>
            <p className="mt-2.5 max-w-md text-sm leading-relaxed text-white/82">
              {pick(
                "全 8 话长篇连载 · 14 幅海街动画实景 · 4 套场景固定服饰 & 25fps 高光动作演出。内置语境词句精讲、东京高低音调曲线与 Seed-TTS 3.0 情绪双声优！",
                "8 voiced episodes · 14 coastal anime backdrops · 4 themed outfits & 25fps action GIFs with Japanese pitch-accent curves and emotional AI voice acting."
              )}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link href={`/story/${nextEp.id}`} className="btn btn-primary h-12 px-6 text-sm sm:text-base">
                <Play className="h-4 w-4 fill-current" />
                {doneCount === 0
                  ? pick(`开始第 1 话：${nextEp.title}`, `Start Ep.1: ${locEpisodeTitle(nextEp.id, nextEp.title, locale)}`)
                  : pick(`继续第 ${nextEp.no} 话：${nextEp.title}`, `Continue Ep.${nextEp.no}: ${locEpisodeTitle(nextEp.id, nextEp.title, locale)}`)}
              </Link>
              <span className="border border-white/25 bg-[#060d1f]/75 px-3.5 py-1.5 font-mono text-xs font-bold text-white">
                {pick(
                  `已通关 ${doneCount} / ${GAL_EPISODES.length} 话 · CG ${unlockedCgs.length} / ${GAL_EPISODES.length}`,
                  `Cleared ${doneCount}/${GAL_EPISODES.length} · CG ${unlockedCgs.length}/${GAL_EPISODES.length}`
                )}
              </span>
            </div>
          </div>

          {/* 右侧：双女主羁绊卡 */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => speakGalgame("shio", GAL_OUTFITS.default.previewLine.shio.kana, slow)}
              className={`keep-dark group flex cursor-pointer flex-col items-center border-2 p-3.5 text-center text-white backdrop-blur-xl transition-all hover:-translate-y-1 ${
                isVocal
                  ? "vocal-chamfer-sm border-[#39c5bb]/60 bg-[#061822]/85 hover:border-[#7ef9ff]"
                  : "p5-shadow-sm border-white/45 bg-[#060d1f]/85 hover:border-[#00d4ff]"
              }`}
            >
              <img
                src={spriteSrc("shio", "smile", "default")}
                alt="鲸鱼娘 · 汐"
                className="study-story-sprite animate-float h-28 w-auto object-contain drop-shadow-lg sm:h-32"
              />
              <div className="mt-1.5 flex items-center gap-1 text-sm font-black">
                <span>鲸鱼娘 · 汐</span>
                <Volume2 className="h-3.5 w-3.5 text-[#7dd3fc] transition-transform group-hover:scale-125" />
              </div>
              <span className="mt-0.5 bg-[#00d4ff] px-2 py-0.5 font-mono text-[10px] font-black text-[#050a18]">
                Lv.{shioRank.level} {shioRank.title}
              </span>
              <div className="mt-2 w-full space-y-1">
                <div className="inline-flex items-center gap-1 font-mono text-xs font-black text-[#7dd3fc]">
                  <Heart className="h-3.5 w-3.5 fill-current" /> 好感度 {affinity.shio}
                </div>
                <div className="h-1.5 w-full overflow-hidden bg-white/18">
                  <div className="h-full bg-[#00d4ff]" style={{ width: `${shioRank.pct}%` }} />
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => speakGalgame("phoebe", GAL_OUTFITS.default.previewLine.phoebe.kana, slow)}
              className={`keep-dark group flex cursor-pointer flex-col items-center border-2 p-3.5 text-center text-white backdrop-blur-xl transition-all hover:-translate-y-1 ${
                isVocal
                  ? "vocal-chamfer-sm border-[#ff3b9a]/60 bg-[#061822]/85 hover:border-[#ff85c0]"
                  : "p5-shadow-sm border-white/45 bg-[#060d1f]/85 hover:border-[#c084fc]"
              }`}
            >
              <img
                src={spriteSrc("phoebe", "smile", "default")}
                alt="菲比"
                className="study-story-sprite animate-float h-28 w-auto object-contain drop-shadow-lg sm:h-32"
              />
              <div className="mt-1.5 flex items-center gap-1 text-sm font-black">
                <span>菲比</span>
                <Volume2 className="h-3.5 w-3.5 text-[#d8b4fe] transition-transform group-hover:scale-125" />
              </div>
              <span className="mt-0.5 bg-[#a855f7] px-2 py-0.5 font-mono text-[10px] font-black text-white">
                Lv.{phoebeRank.level} {phoebeRank.title}
              </span>
              <div className="mt-2 w-full space-y-1">
                <div className="inline-flex items-center gap-1 font-mono text-xs font-black text-[#d8b4fe]">
                  <Heart className="h-3.5 w-3.5 fill-current" /> 好感度 {affinity.phoebe}
                </div>
                <div className="h-1.5 w-full overflow-hidden bg-white/18">
                  <div className="h-full bg-[#c084fc]" style={{ width: `${phoebeRank.pct}%` }} />
                </div>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* 纪念 CG 3D 收藏相册（TiltedCard） */}
      <section>
        <div className="mb-3.5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-black text-white">纪念场景收藏图鉴</h2>
            <p className="text-xs text-white/65">通关对应话数即可解锁专属海街场景卡。</p>
          </div>
          <span className="border-2 border-[#ffe135]/60 bg-[#ffe135]/15 px-3 py-1 font-mono text-xs font-black text-[#ffe135]">
            {unlockedCgs.length} / {GAL_EPISODES.length} UNLOCKED
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {GAL_EPISODES.map((ep) => {
            const unlocked = unlockedCgs.includes(ep.rewardCg.id);
            if (!unlocked) {
              return (
                <Link
                  key={ep.rewardCg.id}
                  href={`/story/${ep.id}`}
                  className="group relative flex h-40 flex-col items-center justify-center overflow-hidden border-2 border-dashed border-white/25 bg-[#081228]/90 p-4 text-center transition-all hover:border-[#ffe135]"
                >
                  <Lock className="h-6 w-6 text-white/45 group-hover:text-[#ffe135]" />
                  <div className="mt-2 text-sm font-black text-white/88">第 {ep.no} 话通关解锁</div>
                  <div className="mt-0.5 line-clamp-1 text-xs text-white/55">{ep.rewardCg.title}</div>
                </Link>
              );
            }
            return (
              <TiltedCard
                key={ep.rewardCg.id}
                imageSrc={ep.rewardCg.image}
                altText={ep.rewardCg.title}
                captionText={`第 ${ep.no} 话纪念 CG`}
                rotateAmplitude={isMinimal ? 2 : 10}
                scaleOnHover={1.03}
                className="study-story-tilt h-40 w-full"
                innerClassName="keep-dark p5-shadow-sm overflow-hidden border-2 border-white/60 bg-ink"
                overlayContent={
                  <>
                    <div className="absolute inset-0 bg-gradient-to-t from-[#060d1f]/94 via-[#060d1f]/25 to-transparent" />
                    <div className="absolute right-3 top-3 grid h-6 w-6 place-items-center bg-emerald-400 text-[#050a18]">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </div>
                    <div className="absolute inset-x-3.5 bottom-3 text-left text-white">
                      <div className="text-xs font-black">{ep.rewardCg.title}</div>
                      <div className="line-clamp-1 text-[10px] text-white/80">{ep.rewardCg.caption}</div>
                    </div>
                  </>
                }
              />
            );
          })}
        </div>
      </section>

      {/* 剧情生词本（含空态引导） */}
      <section
        className={`p-5 ${
          isVocal
            ? "vocal-chamfer border border-[#39c5bb]/45 bg-[#061822]/92"
            : "p5-shadow border-2 border-white/30 bg-[#060d1f]/95"
        }`}
      >
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-black text-white">
            <Bookmark className="h-4 w-4 text-[#ffe135]" /> 剧情生词本（{savedVocab.length}）
          </div>
          <span className="text-[11px] font-semibold text-white/55">在剧场左下/右下词卡点击收藏按钮自动收入</span>
        </div>

        {savedVocab.length > 0 ? (
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {savedVocab.map((v) => (
              <button
                key={v.jp}
                type="button"
                onClick={() => speakGalgameVocab(v.kana, slow)}
                className="flex cursor-pointer items-center justify-between gap-2 border-2 border-white/18 bg-[#081228] px-3.5 py-2.5 text-left transition-colors hover:border-[#ffe135]"
              >
                <div className="min-w-0">
                  <div className="flex items-baseline gap-1.5">
                    <span className="jp text-base font-black text-white" lang="ja">
                      {v.jp}
                    </span>
                    <span className="jp text-[11px] text-[#7dd3fc]" lang="ja">
                      {v.kana}
                    </span>
                  </div>
                  <div className="text-xs font-black text-[#ffe135]">{v.zh}</div>
                </div>
                <Volume2 className="h-4 w-4 shrink-0 text-[#7dd3fc]" />
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-between gap-3 border-2 border-dashed border-white/20 bg-[#081228]/70 px-4 py-5 text-center sm:flex-row sm:text-left">
            <p className="text-xs leading-relaxed text-white/75">
              还没有收藏剧情生词。进入任意一话海街物语，点击右下角「词库」或精讲弹窗右上角的书签按钮即可永久收录！
            </p>
            <Link
              href={`/story/${nextEp.id}`}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 border-2 border-[#050a18] bg-[#ffe135] px-4 font-mono text-xs font-black text-[#050a18] shadow-[2px_2px_0_#ff2e5b] hover:bg-white"
            >
              <Play className="h-3.5 w-3.5 fill-current" /> 去剧场收藏
            </Link>
          </div>
        )}
      </section>

      {/* 海街场景服饰与动态动作图鉴 */}
      <section
        className={`overflow-hidden ${
          isVocal
            ? "vocal-chamfer border border-[#39c5bb]/45 bg-[#061822]/92"
            : "p5-shadow-lg border-2 border-white/35 bg-[#060d1f]/95"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-white/15 px-5 py-4 sm:px-6">
          <div>
            <div className="flex items-center gap-2 text-lg font-black text-white">
              <Shirt className="h-5 w-5 text-[#ff3b9a]" /> 海街场景服饰 & 动态动作图鉴
            </div>
            <p className="text-xs text-white/62">
              每套服饰均与对应剧情场景严格绑定、自动登场不穿帮；点选标签可预览动态 GIF 动作并试听高情感台词。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {OUTFIT_KEYS.map((ok) => {
              const info = GAL_OUTFITS[ok];
              const active = previewOutfit === ok;
              return (
                <button
                  key={ok}
                  type="button"
                  onClick={() => setPreviewOutfit(ok)}
                  className={`cursor-pointer border px-3 py-1.5 text-xs font-black transition-all ${
                    active
                      ? isVocal
                        ? "border-[#7ef9ff] bg-[#39c5bb] text-[#05141c]"
                        : "border-[#050a18] bg-[#ffe135] text-[#050a18] shadow-[2px_2px_0_#ff2e5b]"
                      : "border-white/20 bg-[#081228] text-white/80 hover:border-white/50 hover:text-white"
                  }`}
                >
                  {info.shortName}
                </button>
              );
            })}
          </div>
        </div>

        <div className="keep-dark relative overflow-hidden">
          <img
            key={previewOutfit}
            src={OUTFIT_BG[previewOutfit]}
            alt=""
            className="study-story-art study-story-outfit-art absolute inset-0 h-full w-full object-cover transition-opacity duration-500"
            draggable={false}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060d1f]/92 via-[#060d1f]/45 to-[#060d1f]/30" />

          <div className="relative grid items-end gap-4 p-5 sm:grid-cols-[1fr_1fr_0.95fr] sm:p-6">
            <button
              type="button"
              onClick={() => speakGalgame("shio", activeOutfitMeta.previewLine.shio.kana, slow)}
              className="group flex cursor-pointer flex-col items-center border-2 border-white/35 bg-[#060d1f]/70 p-3 text-center text-white backdrop-blur-md transition-all hover:-translate-y-1 hover:border-[#00d4ff]"
            >
              <img
                key={`shio-${previewOutfit}`}
                src={highlightGifSrc("shio", "happy", previewOutfit, "outfit") ?? spriteSrc("shio", "happy", previewOutfit)}
                alt={`汐 - ${activeOutfitMeta.name}`}
                className="study-story-sprite h-36 w-auto object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.45)] sm:h-44"
              />
              <div className="mt-2 flex items-center gap-1 text-xs font-black text-[#7dd3fc]">
                <span>鲸鱼娘 · 汐</span>
                <Volume2 className="h-3.5 w-3.5 transition-transform group-hover:scale-125" />
              </div>
              <p className="mt-0.5 text-[11px] text-white/80">{activeOutfitMeta.shioDesc}</p>
            </button>

            <button
              type="button"
              onClick={() => speakGalgame("phoebe", activeOutfitMeta.previewLine.phoebe.kana, slow)}
              className="group flex cursor-pointer flex-col items-center border-2 border-white/35 bg-[#060d1f]/70 p-3 text-center text-white backdrop-blur-md transition-all hover:-translate-y-1 hover:border-[#c084fc]"
            >
              <img
                key={`phoebe-${previewOutfit}`}
                src={highlightGifSrc("phoebe", "happy", previewOutfit, "outfit") ?? spriteSrc("phoebe", "happy", previewOutfit)}
                alt={`菲比 - ${activeOutfitMeta.name}`}
                className="study-story-sprite h-36 w-auto object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.45)] sm:h-44"
              />
              <div className="mt-2 flex items-center gap-1 text-xs font-black text-[#d8b4fe]">
                <span>菲比</span>
                <Volume2 className="h-3.5 w-3.5 transition-transform group-hover:scale-125" />
              </div>
              <p className="mt-0.5 text-[11px] text-white/80">{activeOutfitMeta.phoebeDesc}</p>
            </button>

            <div className="flex flex-col justify-between border-2 border-white/35 bg-[#060d1f]/88 p-4 text-left text-white backdrop-blur-xl">
              <div>
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 font-mono text-[11px] font-black text-white"
                  style={{ backgroundColor: activeOutfitMeta.accent }}
                >
                  {activeOutfitMeta.name}
                </span>
                <div className="mt-2 text-xs font-bold text-[#7dd3fc]">固定出场场景：{activeOutfitMeta.scenes}</div>
                <div className="mt-2.5 space-y-1.5 border border-white/15 bg-white/[0.07] p-2.5 text-[11px]">
                  <div className="jp font-bold text-white" lang="ja">
                    「{activeOutfitMeta.previewLine.shio.jp}」
                  </div>
                  <div className="text-white/75">{activeOutfitMeta.previewLine.shio.zh}</div>
                </div>
              </div>

              <div className="mt-3 border-l-2 border-[#ffe135] bg-white/[0.06] px-3 py-2 text-[11px] text-white/85">
                剧情进入对应场景时自动切换本套服饰与专属动态动作 GIF，无需手动更换。
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8 话长篇连续剧 ChromaGrid 章节选择墙 */}
      <section>
        <div className="mb-3.5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-black text-white">海街物语 · 全 8 话沉浸剧集</h2>
            <p className="text-xs text-white/65">
              从 N5 樱花海站一路推进到 N3+ 星空栈桥大结局，涵盖场景探索、语体对比、语法小考、生肉盲听与开口造句！
            </p>
          </div>
          <span className="border border-[#00d4ff]/50 bg-[#00d4ff]/15 px-3 py-1 font-mono text-xs font-black text-[#7dd3fc]">
            点击任意章节立即开演
          </span>
        </div>

        <div className="study-story-grid">
          <ChromaGrid
            items={epItems}
            columnsClassName="grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
            cardHeightClassName="h-40"
            radius={300}
            spotlightGrayscale={true}
            onItemClick={(item) => router.push(`/story/${item.id}`)}
          />
        </div>
      </section>
      </div>
    </>
  );
}
