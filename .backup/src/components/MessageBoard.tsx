"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/store/gameStore";

interface Message {
  id: number;
  nickname: string;
  content: string;
  created_at: string;
}

export default function MessageBoard() {
  const { messageBoardOpen, closeMessageBoard } = useGameStore();
  const open = messageBoardOpen;
  const onClose = closeMessageBoard;
  const [messages, setMessages] = useState<Message[]>([]);
  const [nickname, setNickname] = useState("");
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  // ESC key to close
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  const fetchMessages = useCallback(async () => {
    try {
      const res = await fetch("/api/messages");
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (open) fetchMessages();
  }, [open, fetchMessages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nickname: nickname.trim() || "路人",
          content: content.trim(),
        }),
      });
      if (res.ok) {
        setNickname("");
        setContent("");
        await fetchMessages();
      } else {
        const data = await res.json();
        setError(data.error || "发送失败");
      }
    } catch {
      setError("网络错误，请稍后再试");
    } finally {
      setSending(false);
    }
  };

  const formatTime = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "刚刚";
    if (mins < 60) return `${mins} 分钟前`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} 小时前`;
    return d.toLocaleDateString("zh-CN");
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-[480px] md:max-h-[80vh] z-50 bg-[#1a1a2e]/95 backdrop-blur-xl border border-white/15 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between p-5 border-b border-white/10">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{String.fromCodePoint(0x1F4CB)}</span>
                <div>
                  <h2 className="text-white font-bold">广场留言板</h2>
                  <p className="text-white/40 text-xs">
                    路过的人留下了 {messages.length} 张便签
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white/60 hover:text-white flex items-center justify-center transition-all"
              >
                {String.fromCodePoint(0x2715)}
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-3 min-h-[200px] max-h-[40vh] md:max-h-[50vh]">
              {messages.length === 0 && (
                <p className="text-white/30 text-sm text-center py-8">
                  还没有留言，来做第一个吧 {String.fromCodePoint(0x2728)}
                </p>
              )}
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="p-3 rounded-xl bg-white/5 border border-white/5"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-amber-300/80 text-xs font-medium">
                      {msg.nickname}
                    </span>
                    <span className="text-white/25 text-[10px]">
                      {formatTime(msg.created_at)}
                    </span>
                  </div>
                  <p className="text-white/70 text-sm leading-relaxed">
                    {msg.content}
                  </p>
                </motion.div>
              ))}
            </div>
            <form onSubmit={handleSubmit} className="p-5 border-t border-white/10 bg-white/[0.02]">
              <div className="flex items-center gap-3 mb-3">
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="你的名字（选填）"
                  maxLength={20}
                  className="flex-1 bg-white/10 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-amber-400/50 transition-colors"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="写点什么..."
                  maxLength={500}
                  required
                  className="flex-1 bg-white/10 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-amber-400/50 transition-colors"
                />
                <button
                  type="submit"
                  disabled={sending || !content.trim()}
                  className="px-4 py-2 rounded-lg bg-amber-500/80 hover:bg-amber-500 text-white text-sm font-medium disabled:opacity-30 transition-all"
                >
                  {sending ? "..." : "留言"}
                </button>
              </div>
              {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
              <p className="text-white/20 text-[10px] mt-2 text-center">
                最多 500 字 · 友善交流 · ESC 关闭
              </p>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}