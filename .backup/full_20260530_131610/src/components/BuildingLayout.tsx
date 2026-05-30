"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useGameStore } from "@/store/gameStore";
import ErrorBoundary from "./ErrorBoundary";

interface BuildingLayoutProps {
  title: string;
  icon: string;
  description: string;
  children: ReactNode;
}

export default function BuildingLayout({
  title,
  icon,
  description,
  children,
}: BuildingLayoutProps) {
  const router = useRouter();
  const endTransition = useGameStore((s) => s.endTransition);

  useEffect(() => {
    endTransition();
  }, [endTransition]);

  // ESC key to return to town
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") router.push("/");
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [router]);

  return (
    <ErrorBoundary>
      <div className="h-screen overflow-y-auto pb-28 bg-gradient-to-b from-[#1a1a2e] via-[#16213e] to-[#0f3460]">
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="sticky top-0 z-10 bg-[#1a1a2e]/80 backdrop-blur-xl border-b border-white/10"
        >
          <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{icon}</span>
              <div>
                <h1 className="text-white font-bold text-lg">{title}</h1>
                <p className="text-white/40 text-xs">{description}</p>
              </div>
            </div>
            <div className="flex flex-col items-end gap-0.5">
              <Link
                href="/"
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white/70 hover:text-white text-sm transition-all"
              >
                <span>{String.fromCodePoint(0x2190)}</span>
                <span>返回小镇</span>
              </Link>
              <span className="text-white/20 text-[10px]">按 ESC 退出</span>
            </div>
          </div>
        </motion.header>

        <motion.main
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="max-w-4xl mx-auto px-6 py-8 selectable"
        >
          {children}
        </motion.main>

        <footer className="border-t border-white/5 py-6 pb-12">
          <div className="max-w-4xl mx-auto px-6 text-center text-white/20 text-xs">
            像素小镇 · {title} · 随时欢迎回来探索
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  );
}