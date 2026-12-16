import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, CheckCircle2, Globe, GraduationCap, Mail, Music2, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { SITE_NAME, SITE_URL } from "@/lib/seoSchema";

export const metadata: Metadata = {
  title: "关于鯨語 KUJIRA · 教学理念、课程体系与联系我们",
  description:
    "了解鯨語 KUJIRA 免费互动日语自学平台的教学方法论：73 节零基础到 JLPT N3 课程、512 场景高频词、原版 MV 逐拍对拍与离线本地隐私架构。",
  keywords: [
    "关于鯨語",
    "KUJIRA 日语学习平台",
    "免费日语自学方法",
    "五十音到 JLPT N3 课程大纲",
    "About Kujira Nihongo",
  ],
  alternates: { canonical: "/about" },
  openGraph: {
    title: "关于鯨語 KUJIRA · 零基础免费日语学习平台",
    description: "73 节免费互动日语课、512 高频实战词、JLPT N5–N3 真题与原版 MV 逐拍跟唱背后的设计理念。",
    url: `${SITE_URL}/about`,
    images: ["/art/scene-coastal-tokyo-800.webp"],
  },
};

const ABOUT_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: "关于鯨語 KUJIRA",
  url: `${SITE_URL}/about`,
  description:
    "鯨語 KUJIRA 免费互动日语学习平台的教学理念、课程架构、音频技术说明与联系方式。",
  mainEntity: {
    "@type": "EducationalOrganization",
    name: SITE_NAME,
    url: SITE_URL,
    email: "hello@wind7.cn",
    sameAs: ["https://wind7.cn"],
  },
};

export default function AboutPage() {
  return (
    <div className="h-full overflow-y-auto px-4 py-5 md:h-auto md:overflow-visible md:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ABOUT_JSON_LD) }} />

      <article className="mx-auto max-w-4xl space-y-6 text-white">
        <header className="p5-shadow-lg relative overflow-hidden border-2 border-white/85 bg-[#060d1f]/95 p-5 backdrop-blur-xl md:p-7">
          <div className="p5-halftone pointer-events-none absolute inset-0 opacity-18" />
          <div className="relative z-10">
            <span className="inline-flex -skew-x-12 items-center border-2 border-[#050a18] bg-[#ffe135] px-2.5 py-0.5 font-mono text-[11px] font-black text-[#050a18] shadow-[2px_2px_0_#ff2e5b]">
              <span className="inline-flex skew-x-12 items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#ff2e5b]" /> ABOUT KUJIRA // 关于鯨語
              </span>
            </span>
            <h1 className="mt-3 text-2xl font-black tracking-tight text-white md:text-3xl">
              关于鯨語 KUJIRA — 让零基础学习者每天 10 分钟真正开口说日语
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-white/85">
              鯨語 KUJIRA（japan.wind7.cn）是一个面向中文与英文学习者的免费互动日语自学平台，无需注册账号、无广告弹窗干扰，所有学习进度与复习记录均安全保存在你的本地浏览器中。我们将语言学中的艾宾浩斯遗忘曲线（SRS）、真实日本生活语境、JLPT 考纲拆解与动漫/原版日文 MV 逐拍节拍引擎结合，帮助你从五十音图一路系统进阶到 JLPT N3。
            </p>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-2">
          <div className="border border-white/20 bg-[#081228]/90 p-5">
            <h2 className="flex items-center gap-2 text-lg font-black text-[#ffe135]">
              <BookOpen className="h-5 w-5" /> 四大核心教学原则
            </h2>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-white/82">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00d4ff]" />
                <span><strong>真声与真实语境优先</strong>：全站 512 个高频生活词均配 16:9 专属插画及旁白/口语/礼貌 3 轨离线日语原声，避免机械朗读与孤立背词。</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00d4ff]" />
                <span><strong>视觉化拆解语法难点</strong>：通过动词/形容词 8 态变色拆解、核心助词避坑对比与 60 秒节奏暴击，解决初级到中级最易卡壳的变形与助词问题。</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00d4ff]" />
                <span><strong>考级实战与趣味输入并重</strong>：一方面提供 JLPT N5/N4/N3 仿真题与 4 步名师排雷解析，另一方面用原版日文 MV 逐拍注音跟唱与海街互动剧场保持长期学习动力。</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00d4ff]" />
                <span><strong>隐私友好与全端零负担</strong>：100% 本地存储，电脑端沉浸双栏大屏、手机端一屏零上下滚动，随时打开即学。</span>
              </li>
            </ul>
          </div>

          <div className="border border-white/20 bg-[#081228]/90 p-5">
            <h2 className="flex items-center gap-2 text-lg font-black text-[#00d4ff]">
              <GraduationCap className="h-5 w-5" /> 全站开放内容统计
            </h2>
            <table className="mt-3 w-full border-collapse text-xs text-white/85">
              <tbody>
                <tr className="border-b border-white/12">
                  <td className="py-2 font-bold">系统互动课程</td>
                  <td className="py-2 text-right font-mono font-black text-[#ffe135]">73 课（五十音 → N3）</td>
                </tr>
                <tr className="border-b border-white/12">
                  <td className="py-2 font-bold">日本生活实战场景词</td>
                  <td className="py-2 text-right font-mono font-black text-[#ffe135]">16 场景 · 512 词</td>
                </tr>
                <tr className="border-b border-white/12">
                  <td className="py-2 font-bold">结构化语法主线树</td>
                  <td className="py-2 text-right font-mono font-black text-[#ffe135]">95 条核心语法</td>
                </tr>
                <tr className="border-b border-white/12">
                  <td className="py-2 font-bold">JLPT 仿真真题道场</td>
                  <td className="py-2 text-right font-mono font-black text-[#ffe135]">N5 / N4 / N3 全题型</td>
                </tr>
                <tr className="border-b border-white/12">
                  <td className="py-2 font-bold">原版 MV 逐拍精听</td>
                  <td className="py-2 text-right font-mono font-black text-[#ffe135]">72 句 · 651 实测拍点</td>
                </tr>
                <tr>
                  <td className="py-2 font-bold">互动海街剧情剧场</td>
                  <td className="py-2 text-right font-mono font-black text-[#ffe135]">8 话双声优沉浸章节</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="border border-white/20 bg-[#081228]/90 p-5">
          <h2 className="flex items-center gap-2 text-lg font-black text-white">
            <Mail className="h-5 w-5 text-[#ffe135]" /> 联系与反馈（Contact）
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-white/80">
            如果你在学习中发现任何假名注音、例句翻译、JLPT 解析勘误或功能建议，欢迎随时联系我们：
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-bold">
            <a
              href="mailto:hello@wind7.cn"
              className="inline-flex items-center gap-1.5 border border-[#00d4ff]/60 bg-[#00d4ff]/15 px-3 py-1.5 text-[#7dd3fc] hover:bg-[#00d4ff] hover:text-[#050a18]"
            >
              <Mail className="h-3.5 w-3.5" /> hello@wind7.cn
            </a>
            <a
              href="https://wind7.cn"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 border border-white/25 bg-white/10 px-3 py-1.5 text-white hover:border-white"
            >
              <Globe className="h-3.5 w-3.5" /> wind7.cn 主站
            </a>
            <Link
              href="/privacy"
              className="inline-flex items-center gap-1.5 border border-white/25 bg-white/10 px-3 py-1.5 text-white hover:border-[#ffe135] hover:text-[#ffe135]"
            >
              <ShieldCheck className="h-3.5 w-3.5" /> 隐私政策与本地数据声明
            </Link>
          </div>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-4 text-xs text-white/65">
          <div className="flex flex-wrap gap-3">
            <Link href="/vocab" className="inline-flex items-center gap-1 hover:text-[#ffe135]">
              <Zap className="h-3.5 w-3.5" /> 高频常用词
            </Link>
            <Link href="/grammar" className="hover:text-[#ffe135]">语法变形工坊</Link>
            <Link href="/exam" className="hover:text-[#ffe135]">JLPT 真题</Link>
            <Link href="/story" className="inline-flex items-center gap-1 hover:text-[#ffe135]">
              <Music2 className="h-3.5 w-3.5" /> 音漫解析
            </Link>
            <Link href="/library" className="hover:text-[#ffe135]">五十音图鉴</Link>
          </div>
          <span>© 2026 {SITE_NAME} · 更新于 2026-12-07</span>
        </footer>
      </article>
    </div>
  );
}
