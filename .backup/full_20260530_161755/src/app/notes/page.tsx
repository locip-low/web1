"use client";

import BuildingLayout from "@/components/BuildingLayout";
import { motion } from "framer-motion";

const roadmap = [
  {
    phase: "基础",
    items: ["数据结构", "算法复杂度分析", "排序算法", "基础图论"],
    done: true,
  },
  {
    phase: "进阶",
    items: ["动态规划", "贪心算法", "高级图论", "字符串算法"],
    done: true,
  },
  {
    phase: "精通",
    items: ["线段树", "树状数组", "AC自动机", "网络流"],
    done: false,
  },
  {
    phase: "扩展",
    items: ["系统设计", "分布式系统", "机器学习基础", "编译原理"],
    done: false,
  },
];

const todoList = [
  { text: "完成 LeetCode Hot 100 题解系列", done: false },
  { text: "整理 ACM 模板库", done: true },
  { text: "搭建自动化 CI/CD 部署流程", done: false },
  { text: "学习 Rust 并写一个 CLI 工具", done: false },
  { text: "读完《Designing Data-Intensive Applications》", done: false },
];

export default function NotesPage() {
  return (
    <BuildingLayout
      title="笔记规划室"
      icon="📖"
      description="学习路线 · Roadmap · 技术笔记"
    >
      <div className="grid md:grid-cols-2 gap-6">
        {/* Roadmap */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-5 rounded-2xl bg-white/5 border border-white/10"
        >
          <h2 className="text-white font-semibold text-lg mb-4">
            🗺️ 算法学习路线
          </h2>
          <div className="space-y-3">
            {roadmap.map((phase, i) => (
              <div key={i} className="relative pl-6">
                <div
                  className={`absolute left-0 top-1 w-3 h-3 rounded-full border-2 ${
                    phase.done
                      ? "bg-green-400 border-green-400"
                      : "bg-transparent border-white/30"
                  }`}
                />
                {i < roadmap.length - 1 && (
                  <div
                    className={`absolute left-[5px] top-4 bottom-0 w-[2px] ${
                      phase.done ? "bg-green-400/50" : "bg-white/10"
                    }`}
                  />
                )}
                <h4 className="text-white/80 text-sm font-medium mb-1">
                  {phase.phase}
                </h4>
                <div className="flex flex-wrap gap-1">
                  {phase.items.map((item) => (
                    <span
                      key={item}
                      className="px-2 py-0.5 text-xs rounded-md bg-white/10 text-white/40"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* TODO List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-5 rounded-2xl bg-white/5 border border-white/10"
        >
          <h2 className="text-white font-semibold text-lg mb-4">
            ✅ TODO List
          </h2>
          <div className="space-y-2">
            {todoList.map((item, i) => (
              <div
                key={i}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors"
              >
                <span
                  className={`text-sm ${
                    item.done ? "text-green-400" : "text-white/20"
                  }`}
                >
                  {item.done ? "✓" : "○"}
                </span>
                <span
                  className={`text-sm ${
                    item.done ? "text-white/50 line-through" : "text-white/70"
                  }`}
                >
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </BuildingLayout>
  );
}