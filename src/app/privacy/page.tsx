import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Database, Lock, Mail, ShieldCheck } from "lucide-react";
import { SITE_NAME, SITE_URL } from "@/lib/seoSchema";

export const metadata: Metadata = {
  title: "隐私政策与本地数据声明",
  description:
    "鯨語 KUJIRA 严格奉行隐私优先原则：无需注册账号、不向服务器上传个人学习数据、无第三方追踪 Cookie，所有学习进度仅保存在你的本地浏览器中。",
  alternates: { canonical: "/privacy" },
  openGraph: {
    title: "隐私政策与本地数据声明｜鯨語 KUJIRA",
    description: "免注册、零追踪、100% 本地浏览器保存学习进度。",
    url: `${SITE_URL}/privacy`,
  },
};

export default function PrivacyPage() {
  return (
    <div className="h-full overflow-y-auto px-4 py-5 md:h-auto md:overflow-visible md:py-8">
      <article className="mx-auto max-w-3xl space-y-5 text-white">
        <header className="p5-shadow-lg relative overflow-hidden border-2 border-white/85 bg-[#060d1f]/95 p-5 backdrop-blur-xl md:p-7">
          <div className="p5-halftone pointer-events-none absolute inset-0 opacity-18" />
          <div className="relative z-10">
            <span className="inline-flex -skew-x-12 items-center border-2 border-[#050a18] bg-[#00d4ff] px-2.5 py-0.5 font-mono text-[11px] font-black text-[#050a18] shadow-[2px_2px_0_#ff2e5b]">
              <span className="inline-flex skew-x-12 items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" /> PRIVACY POLICY // 隐私政策
              </span>
            </span>
            <h1 className="mt-3 text-2xl font-black tracking-tight text-white md:text-3xl">
              鯨語 KUJIRA 隐私政策与本地数据保护声明
            </h1>
            <p className="mt-2 font-mono text-xs text-white/65">生效与最近更新日期：2026 年 12 月 7 日</p>
          </div>
        </header>

        <section className="p5-shadow-sm space-y-4 border-2 border-white/25 bg-[#081228]/95 p-5 text-sm leading-relaxed text-white/85">
          <div>
            <h2 className="flex items-center gap-2 text-base font-black text-[#ffe135]">
              <Lock className="h-4 w-4" /> 1. 免注册与零个人身份收集
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-white/80">
              使用鯨語 KUJIRA（{SITE_URL}）无需注册账号，我们不会收集你的姓名、手机号、邮箱、地理位置或任何个人身份识别信息（PII）。
            </p>
          </div>

          <div>
            <h2 className="flex items-center gap-2 text-base font-black text-[#ffe135]">
              <Database className="h-4 w-4" /> 2. 学习进度 100% 存储于你的设备本地
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-white/80">
              你的课程完成状态、SRS 艾宾浩斯复习间隔、常用词掌握勾选、JLPT 错题本、主题偏好与语言选择全部保存在浏览器本地 <code>localStorage</code> 中，绝不会上传至任何远程数据库。你可以随时在 <Link href="/me" className="text-[#7dd3fc] underline">学习档案页（/me）</Link> 点击「重置学习进度」或清理浏览器缓存彻底删除本地记录。
            </p>
          </div>

          <div>
            <h2 className="text-base font-black text-[#ffe135]">3. 本地媒体导入与离线语音</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-white/80">
              在音漫解析舞台或 2.5D 工坊中，你选择的本地视频、音频或 PSD 文件仅通过浏览器本地对象 URL（<code>Blob URL</code>）在你的设备内存中解析播放，绝不会上传到服务器。
            </p>
          </div>

          <div>
            <h2 className="text-base font-black text-[#ffe135]">4. 联系我们</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-white/80">
              如对本隐私声明或数据安全有任何疑问，请发送邮件至{" "}
              <a href="mailto:hello@wind7.cn" className="text-[#7dd3fc] underline">
                hello@wind7.cn
              </a>
              ，或查看 <Link href="/about" className="text-[#7dd3fc] underline">关于鯨語 KUJIRA</Link>。
            </p>
          </div>
        </section>

        <footer className="flex items-center justify-between border-t border-white/15 pt-4 text-xs text-white/65">
          <Link href="/" className="inline-flex items-center gap-1 hover:text-[#ffe135]">
            <ArrowLeft className="h-3.5 w-3.5" /> 返回鯨語首页
          </Link>
          <a href="mailto:hello@wind7.cn" className="inline-flex items-center gap-1 hover:text-[#7dd3fc]">
            <Mail className="h-3.5 w-3.5" /> hello@wind7.cn
          </a>
          <span>© 2026 {SITE_NAME}</span>
        </footer>
      </article>
    </div>
  );
}
