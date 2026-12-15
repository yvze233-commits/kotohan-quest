import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "海街学习护照与打卡档案",
  description: "查看你的日语五十音、核心词汇、课程进度、35 天打卡热力图与离线语音播放偏好设置。",
  alternates: { canonical: "/me" },
  robots: {
    index: false,
    follow: true,
  },
};

export default function MeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
