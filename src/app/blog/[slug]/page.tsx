import { notFound } from "next/navigation";
import Link from "next/link";
import TransitionCleaner from "@/components/TransitionCleaner";
import EscapeHandler from "@/components/EscapeHandler";
import "@/components/TransitionCleaner";

const posts: Record<string, { title: string; date: string; tags: string[]; content: string }> = {
  "two-sum": {
    title: "LeetCode 1. Two Sum — 从暴力到哈希表",
    date: "2026-05-20",
    tags: ["LeetCode", "哈希表", "数组"],
    content: "## 题目描述\n\n给定一个整数数组 nums 和一个整数目标值 target，请你在该数组中找出和为目标值 target 的那两个整数，并返回它们的数组下标。\n\n## 暴力解法 O(n^2)\n\n最直接的想法：双重循环枚举所有数对。\n\n时间复杂度 O(n^2)，空间复杂度 O(1)。\n\n## 哈希表优化 O(n)\n\n核心洞察：遍历数组时，对于每个元素 x，我们需要知道 target - x 是否已经出现过。\n\n时间复杂度 O(n)，空间复杂度 O(n)。\n\n> 不要害怕使用额外空间。在大多数场景下，空间远比时间便宜。\n",
  },
  "dp-intro": {
    title: "动态规划入门：从斐波那契到背包问题",
    date: "2026-05-15",
    tags: ["DP", "动态规划", "入门"],
    content: "## 什么是动态规划\n\n动态规划（Dynamic Programming）是一种通过把原问题分解为相对简单的子问题来求解复杂问题的方法。\n\n核心思想：\n- 最优子结构\n- 重叠子问题\n- 无后效性\n\n## 从斐波那契开始\n\n斐波那契数列：F(0)=0, F(1)=1, F(n)=F(n-1)+F(n-2)\n\n递归会重复计算，DP自底向上只需O(n)。\n\n## DP 解题四步法\n\n1. 确定状态定义\n2. 推导状态转移方程\n3. 确定初始条件和边界\n4. 确定计算顺序\n",
  },
  "binary-search": {
    title: "二分查找的边界艺术",
    date: "2026-05-10",
    tags: ["二分", "基础", "细节"],
    content: "## 为什么二分查找容易出错\n\n二分查找看似简单，但边界条件是最常见的错误来源。\n\n核心问题：你用的是开区间还是闭区间？\n\n## 闭区间写法 [left, right]\n\nwhile (left <= right) — left == right 时区间仍有效。\n\n## 开区间写法 [left, right)\n\nwhile (left < right) — left == right 时区间为空。\n\n> 选定一种区间定义后，全程保持一致。不要混用开闭区间。\n",
  },
};

function renderMarkdown(text: string) {
  return text.split("\n").map((line, i) => {
    const t = line.trim();
    if (!t) return <br key={i} />;
    if (t.startsWith("## ")) return <h2 key={i} className="text-xl font-semibold text-white mt-8 mb-4">{t.slice(3)}</h2>;
    if (t.startsWith("> ")) return <blockquote key={i} className="border-l-2 border-amber-400/50 pl-4 italic text-white/50">{t.slice(2)}</blockquote>;
    if (t.startsWith("- ")) return <li key={i} className="text-white/60 ml-4 list-disc">{t.slice(2)}</li>;
    if (t.match(/^\d+\./)) return <li key={i} className="text-white/60 ml-4 list-decimal">{t.replace(/^\d+\.\s*/, "")}</li>;
    return <p key={i} className="text-white/70">{t}</p>;
  });
}

type Props = { params: Promise<{ slug: string }> };

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = posts[slug];
  if (!post) notFound();

  return (
    <>
      <TransitionCleaner />
      <EscapeHandler to="/blog" />
      <div className="h-screen overflow-y-auto pb-20 bg-gradient-to-b from-[#1a1a2e] via-[#16213e] to-[#0f3460]">
        <header className="sticky top-0 z-10 bg-[#1a1a2e]/80 backdrop-blur-xl border-b border-white/10">
          <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{String.fromCodePoint(0x1F4DA)}</span>
              <div>
                <h1 className="text-white font-bold text-lg">题解之馆</h1>
                <p className="text-white/40 text-xs">算法题解 · 阅读</p>
              </div>
            </div>
            <Link href="/blog" className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white/70 hover:text-white text-sm transition-all">
              <span>{String.fromCodePoint(0x2190)}</span>
              <span>返回列表</span></Link>
            <span className="text-white/20 text-[10px]">按 ESC 退出</span>
          </div>
        </header>
        <main className="max-w-4xl mx-auto px-6 py-8 selectable">
          <article>
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-white mb-3">{post.title}</h1>
              <div className="flex items-center gap-4 text-white/40 text-sm">
                <span>{post.date}</span>
                <span>{"·"}</span>
                <div className="flex gap-2">
                  {post.tags.map((tag: string) => (
                    <span key={tag} className="px-2 py-0.5 rounded-md bg-white/10 text-white/40 text-xs">{tag}</span>
                  ))}
                </div>
              </div>
            </div>
            <div className="text-white/70 leading-relaxed space-y-4">
              {renderMarkdown(post.content)}
            </div>
          </article>
        </main></div></>
  );
}

export async function generateStaticParams() {
  return Object.keys(posts).map((slug) => ({ slug }));
}