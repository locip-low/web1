"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

interface Article {
  id: number;
  title: string;
  slug: string;
  content: string;
  tags: string[];
  created_at: string;
}

export default function AdminPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [articles, setArticles] = useState<Article[]>([]);
  const [editing, setEditing] = useState<Article | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });
  }, []);

  useEffect(() => {
    if (session) {
      fetchArticles();
    }
  }, [session]);

  const fetchArticles = async () => {
    const { data } = await supabase
      .from("articles")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setArticles(data);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { data, error: err } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (err) {
      setError(err.message);
    } else {
      setSession(data.session);
    }
    setLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
  };

  const handleSave = async () => {
    if (!title.trim() || !slug.trim() || !content.trim()) {
      setError("标题、slug 和内容都不能为空");
      return;
    }

    setLoading(true);
    setError("");

    const tagArray = tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    if (editing) {
      const { error: err } = await supabase
        .from("articles")
        .update({
          title: title.trim(),
          slug: slug.trim(),
          content: content.trim(),
          tags: tagArray,
          updated_at: new Date().toISOString(),
        })
        .eq("id", editing.id);

      if (err) setError(err.message);
    } else {
      const { error: err } = await supabase
        .from("articles")
        .insert({
          title: title.trim(),
          slug: slug.trim(),
          content: content.trim(),
          tags: tagArray,
        });

      if (err) setError(err.message);
    }

    setLoading(false);
    resetForm();
    fetchArticles();
  };

  const resetForm = () => {
    setEditing(null);
    setTitle("");
    setSlug("");
    setContent("");
    setTags("");
    setError("");
  };

  const startEdit = (article: Article) => {
    setEditing(article);
    setTitle(article.title);
    setSlug(article.slug);
    setContent(article.content);
    setTags(article.tags.join(", "));
  };

  // Login screen
  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#1a1a2e] to-[#0f3460]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm p-8 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl"
        >
          <h1 className="text-white text-xl font-bold mb-2">🔐 管理后台</h1>
          <p className="text-white/40 text-sm mb-6">
            使用邮箱密码登录（在 Supabase 中创建用户）
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="邮箱"
              required
              className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-amber-400/50"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="密码"
              required
              className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-amber-400/50"
            />
            {error && (
              <p className="text-red-400 text-sm">{error}</p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-amber-500/80 hover:bg-amber-500 text-white font-medium disabled:opacity-30 transition-all"
            >
              {loading ? "登录中..." : "登录"}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-white/10">
            <Link
              href="/"
              className="text-white/40 hover:text-white/70 text-sm transition-colors"
            >
              ← 返回小镇
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // Editor screen
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1a1a2e] to-[#0f3460]">
      <header className="sticky top-0 z-10 bg-[#1a1a2e]/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-white font-bold text-lg">📝 文章编辑器</h1>
            <span className="text-white/30 text-xs">
              {session.user.email}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-white/40 hover:text-white/70 text-sm transition-colors"
            >
              返回小镇
            </Link>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white/50 hover:text-white text-sm transition-all"
            >
              退出
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8 grid md:grid-cols-[1fr_300px] gap-6">
        {/* Editor */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <input
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (!editing) {
                setSlug(
                  e.target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, "-")
                    .replace(/^-|-$/g, "")
                );
              }
            }}
            placeholder="文章标题"
            className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white text-lg placeholder-white/30 focus:outline-none focus:border-amber-400/50"
          />
          <div className="flex gap-3">
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="url-slug"
              className="flex-1 bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/30 focus:outline-none focus:border-amber-400/50 font-mono"
            />
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="标签，逗号分隔"
              className="flex-1 bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/30 focus:outline-none focus:border-amber-400/50"
            />
          </div>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Markdown 内容..."
            rows={20}
            className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/30 focus:outline-none focus:border-amber-400/50 font-mono leading-relaxed resize-y"
          />
          {error && (
            <p className="text-red-400 text-sm">{error}</p>
          )}
          <div className="flex gap-3">
            <button
              onClick={handleSave}
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-amber-500/80 hover:bg-amber-500 text-white font-medium disabled:opacity-30 transition-all"
            >
              {loading ? "保存中..." : editing ? "更新文章" : "发布文章"}
            </button>
            {editing && (
              <button
                onClick={resetForm}
                className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white/60 text-sm transition-all"
              >
                取消编辑
              </button>
            )}
          </div>
        </motion.div>

        {/* Article list */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-3"
        >
          <h2 className="text-white/60 text-sm font-medium mb-3">
            已发布 ({articles.length})
          </h2>
          {articles.map((a) => (
            <button
              key={a.id}
              onClick={() => startEdit(a)}
              className="w-full text-left p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-amber-400/20 transition-all"
            >
              <p className="text-white/80 text-sm truncate">{a.title}</p>
              <p className="text-white/30 text-xs mt-1">{a.slug}</p>
            </button>
          ))}
        </motion.div>
      </div>
    </div>
  );
}