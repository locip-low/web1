"use client";

import BuildingLayout from "@/components/BuildingLayout";
import { motion } from "framer-motion";

const entries = [
  {
    date: "2026-05-25",
    mood: "🌙",
    title: "深夜写码",
    content:
      "凌晨两点，窗外只有路灯。写完最后一段 DP 题解，突然觉得这样的生活也不错。代码世界安静而有序，每一行都有它的意义。",
  },
  {
    date: "2026-05-22",
    mood: "☀️",
    title: "重构的快乐",
    content:
      "今天把项目工坊里的一个老项目重构了。删掉了 200 行代码，功能反而更完整。Less is more，这句话在代码里尤其正确。",
  },
  {
    date: "2026-05-18",
    mood: "📖",
    title: "读书笔记",
    content:
      "在读《代码整洁之道》。Martin 说：\"写代码就像写文章，你要为读者（包括未来的自己）着想。\" 深以为然。",
  },
  {
    date: "2026-05-15",
    mood: "🎮",
    title: "像素小镇的想法",
    content:
      "萌生了把个人网站做成游戏世界的想法。为什么不呢？每天在终端和代码中穿梭，不如也让访客在一个温暖的小镇里探索。",
  },
];

export default function DiaryPage() {
  return (
    <BuildingLayout
      title="每日碎碎念"
      icon="☕"
      description="日记 · 随笔 · 深夜想法"
    >
      <div className="space-y-4">
        {entries.map((entry, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
          >
            <div className="flex items-start gap-4">
              <span className="text-2xl">{entry.mood}</span>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-white font-medium">{entry.title}</h3>
                  <span className="text-white/30 text-xs">{entry.date}</span>
                </div>
                <p className="text-white/60 text-sm leading-relaxed">
                  {entry.content}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </BuildingLayout>
  );
}