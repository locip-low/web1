"use client";

import BuildingLayout from "@/components/BuildingLayout";
import { motion } from "framer-motion";

const projects = [
  {
    name: "PixelTown",
    description: "这个网站本身——一个游戏化的个人主页，用 Phaser.js 驱动 2D 像素地图。",
    tech: ["Next.js", "Phaser.js", "TypeScript", "TailwindCSS"],
    status: "building",
    link: "https://github.com",
  },
  {
    name: "AlgoVault",
    description: "算法题解仓库，收录 LeetCode / Codeforces / OI 题目的详细解析。",
    tech: ["Markdown", "TypeScript", "MDX"],
    status: "done",
    link: "https://github.com",
  },
  {
    name: "NoteCraft",
    description: "基于 Markdown 的个人知识管理系统，支持双向链接和标签分类。",
    tech: ["Next.js", "Supabase", "MDX"],
    status: "planning",
    link: "https://github.com",
  },
];

const statusMap: Record<string, { label: string; color: string }> = {
  building: { label: "开发中", color: "bg-yellow-400" },
  done: { label: "已完成", color: "bg-green-400" },
  planning: { label: "规划中", color: "bg-blue-400" },
};

export default function ProjectsPage() {
  return (
    <BuildingLayout
      title="项目工坊"
      icon="🔧"
      description="开源项目 · Demo · 实验作品"
    >
      <div className="space-y-4">
        {projects.map((proj, i) => (
          <motion.a
            key={proj.name}
            href={proj.link}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="block p-5 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-amber-400/30 transition-all group"
          >
            <div className="flex items-start justify-between mb-2">
              <h3 className="text-white font-semibold group-hover:text-amber-200 transition-colors">
                {proj.name}
              </h3>
              <span
                className={`px-2 py-0.5 rounded-full text-xs text-white/80 ${
                  statusMap[proj.status].color
                } bg-opacity-20`}
              >
                {statusMap[proj.status].label}
              </span>
            </div>
            <p className="text-white/50 text-sm leading-relaxed mb-3">
              {proj.description}
            </p>
            <div className="flex gap-2">
              {proj.tech.map((t) => (
                <span
                  key={t}
                  className="px-2 py-0.5 rounded-md bg-white/10 text-white/40 text-xs font-mono"
                >
                  {t}
                </span>
              ))}
            </div>
          </motion.a>
        ))}
      </div>
    </BuildingLayout>
  );
}