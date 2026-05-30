'use client';

import { useEffect, useState } from 'react';
import BuildingLayout from '@/components/BuildingLayout';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

interface Article {
  id: number;
  title: string;
  slug: string;
  tags: string[];
  excerpt?: string;
  content?: string;
  created_at: string;
}

const FALLBACK_POSTS = [
  {
    slug: 'two-sum',
    title: 'LeetCode 1. Two Sum --- 从暴力到哈希表',
    date: '2026-05-20',
    tags: ['LeetCode', '哈希表', '数组'],
    excerpt:
      '一道经典入门题，却蕴含着算法优化的核心思想。从 O(n^2) 到 O(n)，我们真正学会了什么？',
  },
  {
    slug: 'dp-intro',
    title: '动态规划入门：从斐波那契到背包问题',
    date: '2026-05-15',
    tags: ['DP', '动态规划', '入门'],
    excerpt:
      '动态规划不是魔法，是一套系统性的问题分解方法。本文从最简单的例子出发，逐步建立 DP 思维。',
  },
  {
    slug: 'binary-search',
    title: '二分查找的边界艺术',
    date: '2026-05-10',
    tags: ['二分', '基础', '细节'],
    excerpt:
      '为什么你的二分查找总是差 1？深入理解开区间与闭区间，从此不再被边界问题困扰。',
  },
];

export default function BlogPage() {
  const [posts, setPosts] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [useFallback, setUseFallback] = useState(false);

  useEffect(() => {
    async function fetchArticles() {
      try {
        const { data, error } = await supabase
          .from('articles')
          .select('*')
          .order('created_at', { ascending: false });
        if (error || !data || data.length === 0) {
          setUseFallback(true);
        } else {
          setPosts(data);
        }
      } catch {
        setUseFallback(true);
      } finally {
        setLoading(false);
      }
    }
    fetchArticles();
  }, []);

  const displayPosts = useFallback ? FALLBACK_POSTS : posts;

  return (
    <BuildingLayout
      title="题解之馆"
      icon="{String.fromCodePoint(0x1F4DA)}"
      description="算法题解 · OI/ACM · LeetCode"
    >
      {loading ? (
        <div className="text-center py-12">
          <div className="text-4xl mb-4 animate-bounce">{String.fromCodePoint(0x1F4D6)}</div>
          <p className="text-white/40 text-sm">加载文章中...</p>
        </div>
      ) : (
        <div className="space-y-6">
          {displayPosts.map((post, i) => {
            const date = 'created_at' in post && post.created_at
              ? new Date(post.created_at).toLocaleDateString('zh-CN')
              : (post as any).date || '';
            return (
              <motion.article
                key={post.slug}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Link
                  href={'/blog/' + post.slug}
                  className="block p-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-amber-400/30 transition-all group"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h2 className="text-white font-semibold text-lg group-hover:text-amber-200 transition-colors">
                      {post.title}
                    </h2>
                    <span className="text-white/30 text-xs whitespace-nowrap ml-4">
                      {date}
                    </span>
                  </div>
                  <p className="text-white/50 text-sm leading-relaxed mb-3">
                    {(post as any).excerpt || ((post as any).content || '').slice(0, 120) + '...'}
                  </p>
                  {post.tags && post.tags.length > 0 && (
                    <div className="flex gap-2">
                      {post.tags.map((tag: string) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-md bg-white/10 text-white/40 text-xs"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </Link>
              </motion.article>
            );
          })}
        </div>
      )}
    </BuildingLayout>
  );
}