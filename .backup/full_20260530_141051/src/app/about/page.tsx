"use client";

import BuildingLayout from "@/components/BuildingLayout";
import { motion } from "framer-motion";

const skills = [
  { name: "TypeScript", level: 85 },
  { name: "React / Next.js", level: 80 },
  { name: "Python", level: 75 },
  { name: "算法与数据结构", level: 80 },
  { name: "C++", level: 70 },
  { name: "Rust", level: 30 },
];

const timeline = [
  { year: "2026", event: "搭建像素小镇个人网站" },
  { year: "2025", event: "开始系统整理算法题解" },
  { year: "2024", event: "深入学习前端工程化" },
  { year: "2023", event: "第一次参加 ACM 竞赛" },
  { year: "2022", event: "写下第一行代码" },
];

const contactLinks = [
  {
    label: "GitHub",
    icon: "💻",
    href: "https://github.com",
  },
  {
    label: "Email",
    icon: "📧",
    href: "mailto:hello@example.com",
  },
  {
    label: "Blog",
    icon: "📝",
    href: "/blog",
  },
];

export default function AboutPage() {
  return (
    <BuildingLayout
      title="关于我"
      icon="🏠"
      description="个人介绍 · 技能树 · 时间线"
    >
      <div className="space-y-8">
        {/* Profile */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row items-center md:items-start gap-6 p-6 rounded-2xl bg-white/5 border border-white/10"
        >
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-4xl shadow-xl flex-shrink-0">
            🧑‍💻
          </div>
          <div>
            <h2 className="text-white font-bold text-xl mb-2">
              你好，我是一名开发者
            </h2>
            <p className="text-white/60 text-sm leading-relaxed">
              热爱算法与开源，相信代码可以改变世界。
              喜欢在深夜写代码，在清晨复盘昨天的思路。
              这个像素小镇是我在数字世界中的一片自留地——
              存放题解、笔记、项目和那些不成熟的思考。
              <br />
              欢迎你来探索。
            </p>
          </div>
        </motion.div>

        {/* Skills */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-6 rounded-2xl bg-white/5 border border-white/10"
        >
          <h2 className="text-white font-semibold text-lg mb-4">🌳 技能树</h2>
          <div className="space-y-3">
            {skills.map((skill, i) => (
              <div key={skill.name}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-white/70">{skill.name}</span>
                  <span className="text-white/40">{skill.level}%</span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${skill.level}%` }}
                    transition={{
                      duration: 1,
                      delay: 0.3 + i * 0.1,
                      ease: "easeOut",
                    }}
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500"
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Timeline + Contact */}
        <div className="grid md:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-6 rounded-2xl bg-white/5 border border-white/10"
          >
            <h2 className="text-white font-semibold text-lg mb-4">
              ⏳ 时间线
            </h2>
            <div className="space-y-3">
              {timeline.map((item, i) => (
                <div key={i} className="flex items-center gap-4">
                  <span className="text-amber-400/60 text-sm font-mono w-12 flex-shrink-0">
                    {item.year}
                  </span>
                  <div className="flex-1 relative pl-4 border-l border-white/10 py-1">
                    <span className="absolute left-[-3.5px] top-2 w-2 h-2 rounded-full bg-amber-400/50" />
                    <span className="text-white/60 text-sm">{item.event}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="p-6 rounded-2xl bg-white/5 border border-white/10"
          >
            <h2 className="text-white font-semibold text-lg mb-4">
              📬 联系方式
            </h2>
            <div className="space-y-2">
              {contactLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target={link.href.startsWith("http") ? "_blank" : undefined}
                  rel={
                    link.href.startsWith("http")
                      ? "noopener noreferrer"
                      : undefined
                  }
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-amber-400/30 transition-all group"
                >
                  <span className="text-xl">{link.icon}</span>
                  <span className="text-white/70 text-sm group-hover:text-white transition-colors">
                    {link.label}
                  </span>
                  <span className="ml-auto text-white/20 text-sm group-hover:text-amber-400/50 transition-colors">
                    →
                  </span>
                </a>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </BuildingLayout>
  );
}