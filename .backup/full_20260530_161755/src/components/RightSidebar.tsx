"use client";

import { motion } from "framer-motion";
import { useGameStore } from "@/store/gameStore";
import { BUILDINGS } from "@/game/Buildings";
import { useState, useEffect } from "react";

const recentPosts = [
  { title: "动态规划入门指南", date: "3天前", tag: "算法" },
  { title: "深夜写码随想", date: "1周前", tag: "日记" },
  { title: "我的 Neovim 配置", date: "2周前", tag: "工具" },
];

const quotes = [
  { text: "代码是写给人看的，顺便能在机器上运行。", author: "Harold Abelson" },
  { text: "简单是可靠的先决条件。", author: "Edsger Dijkstra" },
  { text: "先让代码能工作，再让它优雅。", author: "Kent Beck" },
];

export default function RightSidebar() {
  const { nearbyBuilding } = useGameStore();
  const [dailyQuote, setDailyQuote] = useState(quotes[0]);

  // Pick a random quote client-side only to avoid hydration mismatch
  useEffect(() => {
    setDailyQuote(quotes[Math.floor(Math.random() * quotes.length)]);
  }, []);

  const nearbyBld = nearbyBuilding
    ? BUILDINGS.find((b) => b.id === nearbyBuilding)
    : null;

  return (
    <motion.div
      initial={{ x: 300, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut", delay: 0.15 }}
      className="absolute right-4 top-4 bottom-24 w-64 z-20 pointer-events-none"
    >
      <div className="bg-white/15 backdrop-blur-xl border border-white/20 rounded-2xl p-5 h-full overflow-y-auto pointer-events-auto shadow-2xl">
        {/* Current Status */}
        <div className="mb-5">
          <h3 className="text-white/50 text-xs uppercase tracking-wider mb-3">
            当前位置
          </h3>
          {nearbyBld ? (
            <motion.div
              key={nearbyBld.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-amber-400/20 border border-amber-400/30 rounded-xl p-3"
            >
              <p className="text-amber-200 text-sm font-medium">
                {"📍 "}{nearbyBld.displayName}
              </p>
              <p className="text-amber-200/60 text-xs mt-1">
                {nearbyBld.description}
              </p>
            </motion.div>
          ) : (
            <p className="text-white/40 text-sm px-3">漫步在中央广场...</p>
          )}
        </div>

        {/* Recent Updates */}
        <div className="mb-5">
          <h3 className="text-white/50 text-xs uppercase tracking-wider mb-3">
            最近更新
          </h3>
          <div className="space-y-2">
            {recentPosts.map((post) => (
              <div
                key={post.title}
                className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
              >
                <p className="text-white/80 text-xs font-medium truncate">
                  {post.title}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-white/30 text-[10px]">{post.date}</span>
                  <span className="text-white/20 text-[10px]">·</span>
                  <span className="text-amber-300/60 text-[10px]">
                    {post.tag}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Daily Quote */}
        <div className="mb-5">
          <h3 className="text-white/50 text-xs uppercase tracking-wider mb-3">
            今日一句
          </h3>
          <div className="bg-white/5 rounded-xl p-3 border-l-2 border-amber-400/50">
            <p className="text-white/70 text-xs italic leading-relaxed">
              {'"'}{dailyQuote.text}{'"'}
            </p>
            <p className="text-white/40 text-[10px] mt-2 text-right">
              — {dailyQuote.author}
            </p>
          </div>
        </div>

        {/* Project Status */}
        <div>
          <h3 className="text-white/50 text-xs uppercase tracking-wider mb-3">
            项目状态
          </h3>
          <div className="space-y-2">
            <StatusItem label="PixelTown" status="building" />
            <StatusItem label="AlgoVault" status="done" />
            <StatusItem label="NoteCraft" status="planning" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function StatusItem({
  label,
  status,
}: {
  label: string;
  status: "building" | "done" | "planning";
}) {
  const colors = {
    building: { dot: "bg-yellow-400", text: "开发中" },
    done: { dot: "bg-green-400", text: "已完成" },
    planning: { dot: "bg-blue-400", text: "规划中" },
  };
  const c = colors[status];

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 text-xs">
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      <span className="text-white/70">{label}</span>
      <span className="text-white/30 ml-auto">{c.text}</span>
    </div>
  );
}