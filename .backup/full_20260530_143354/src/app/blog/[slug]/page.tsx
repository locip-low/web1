'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

interface Article {
  id: number;
  title: string;
  slug: string;
  content: string;
  tags: string[];
  created_at: string;
}

export default function BlogPostPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchArticle() {
      setLoading(true);
      setError('');
      try {
        const { data, error: err } = await supabase
          .from('articles')
          .select('*')
          .eq('slug', slug)
          .single();
        if (err) {
          setError(err.message);
        } else {
          setArticle(data);
        }
      } catch {
        setError('加载失败，请稍后再试');
      } finally {
        setLoading(false);
      }
    }
    fetchArticle();
  }, [slug]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') window.history.back();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#1a1a2e] via-[#16213e] to-[#0f3460] flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4 animate-bounce">{String.fromCodePoint(0x1F4D6)}</div>
          <p className="text-white/40 text-sm">加载文章中...</p>
        </div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#1a1a2e] via-[#16213e] to-[#0f3460] flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">{String.fromCodePoint(0x1F50D)}</div>
          <p className="text-white/60 text-lg mb-2">文章未找到</p>
          <p className="text-white/30 text-sm mb-6">{error || '这篇文章可能已被移除'}</p>
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white/70 hover:text-white text-sm transition-all"
          >
            <span>{String.fromCodePoint(0x2190)}</span>
            <span>返回题解之馆</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-y-auto bg-gradient-to-b from-[#1a1a2e] via-[#16213e] to-[#0f3460]">
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="sticky top-0 z-10 bg-[#1a1a2e]/80 backdrop-blur-xl border-b border-white/10"
      >
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{String.fromCodePoint(0x1F4DA)}</span>
            <div>
              <h1 className="text-white font-bold text-lg">{article.title}</h1>
              <p className="text-white/40 text-xs">
                {new Date(article.created_at).toLocaleDateString('zh-CN')}
              </p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-0.5">
            <Link
              href="/blog"
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white/70 hover:text-white text-sm transition-all"
            >
              <span>←</span>
              <span>返回题解之馆</span>
            </Link>
            <span className="text-white/20 text-[10px]">按 ESC 返回</span>
          </div>
        </div>
      </motion.header>

      <motion.main
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="max-w-4xl mx-auto px-6 py-8 selectable"
      >
        {article.tags && article.tags.length > 0 && (
          <div className="flex gap-2 mb-6">
            {article.tags.map((tag: string) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-md bg-amber-400/10 text-amber-300/70 text-xs border border-amber-400/20"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <article className="prose prose-invert max-w-none">
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
            <pre className="text-white/80 text-sm leading-relaxed whitespace-pre-wrap font-sans">
              {article.content}
            </pre>
          </div>
        </article>
      </motion.main>

      <footer className="border-t border-white/5 py-6 pb-12">
        <div className="max-w-4xl mx-auto px-6 text-center text-white/20 text-xs">
          像素小镇 · 题解之馆 · 随时欢迎回来探索
        </div>
      </footer>
    </div>
  );
}