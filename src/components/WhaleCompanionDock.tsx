"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Volume2 } from "lucide-react";
import { useKujiraStore } from "@/store/useKujiraStore";
import { playWaterDrop, speakJapanese } from "@/lib/audio";

const WHALE_CHATS = [
  { jp: "きょうの うみは きらきらしてるね！", zh: "今天的海面亮晶晶的呢！" },
  { jp: "あおい くじらを みつけたよ！", zh: "快看，云朵里游着一只蓝鲸鱼！" },
  { jp: "いっしょに にほんごで あそぼう！", zh: "不用背书，一起在海边玩日语吧！" },
  { jp: "ラーメン、おいしそうだね！", zh: "海边小店的拉面看起来超香的！" },
];

export function WhaleCompanionDock() {
  const { whaleJp, whaleLine, soundEnabled, slowSpeech, setWhaleSpeech } = useKujiraStore();

  const handleChat = () => {
    playWaterDrop(2, soundEnabled);
    const pick = WHALE_CHATS[Math.floor(Math.random() * WHALE_CHATS.length)];
    setWhaleSpeech(pick.jp, pick.zh);
    speakJapanese(pick.jp, slowSpeech, soundEnabled);
  };

  return (
    <div className="fixed bottom-20 left-5 z-30 hidden md:flex items-end gap-3 pointer-events-auto max-w-md">
      {/* Floating Whale Girl Portrait Medallion */}
      <motion.button
        type="button"
        onClick={handleChat}
        whileHover={{ scale: 1.07, rotate: -2 }}
        whileTap={{ scale: 0.94 }}
        className="float-gentle relative w-20 h-20 rounded-full overflow-hidden border-2 border-white/85 bg-[#FBFBF9] shadow-[0_12px_30px_rgba(7,21,37,0.45)] shrink-0 cursor-pointer group"
        title="点击听鲸鱼娘说一句日语"
      >
        <img
          src="/art/whale-girl-tokyo.png"
          alt="鲸鱼娘 汐"
          className="w-full h-full object-cover object-top scale-115 group-hover:scale-125 transition-transform duration-300"
        />
      </motion.button>

      {/* Translucent Anime Dialogue Pill */}
      <AnimatePresence mode="wait">
        <motion.div
          key={whaleLine}
          initial={{ opacity: 0, x: -10, scale: 0.95 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: -6 }}
          transition={{ duration: 0.24 }}
          onClick={() => speakJapanese(whaleJp, slowSpeech, soundEnabled)}
          className="px-4 py-3 rounded-2xl rounded-bl-sm bg-[#071525]/76 hover:bg-[#071525]/88 backdrop-blur-xl border border-white/20 text-white shadow-xl cursor-pointer transition max-w-xs"
          title="点击朗读这句日语"
        >
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="font-jp text-xs font-bold text-[#7DD3FC] flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
              {whaleJp}
            </span>
          </div>
          <p className="text-xs text-white/90 leading-relaxed">{whaleLine}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
