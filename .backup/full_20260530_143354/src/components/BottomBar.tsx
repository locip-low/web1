'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { BUILDINGS } from '@/game/Buildings';
import { useState, useEffect } from 'react';

export default function BottomBar() {
  const { nearbyBuilding, gameReady } = useGameStore();
  const [showTutorial, setShowTutorial] = useState(true);

  const isBoard = nearbyBuilding === "board";
  const building = nearbyBuilding && nearbyBuilding !== "board"
    ? BUILDINGS.find((b) => b.id === nearbyBuilding)
    : null;

  useEffect(() => {
    if (showTutorial) {
      const timer = setTimeout(() => setShowTutorial(false), 8000);
      return () => clearTimeout(timer);
    }
  }, [showTutorial]);

  return (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut', delay: 0.3 }}
      className="absolute bottom-4 left-4 right-4 z-20 pointer-events-none"
    >
      <div className="max-w-2xl mx-auto pointer-events-auto">
        {/* Interaction prompt */}
        <AnimatePresence mode="wait">
          {building || isBoard ? (
            <motion.div
              key="interact"
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10, opacity: 0 }}
              className="bg-white/15 backdrop-blur-xl border border-amber-400/40 rounded-2xl px-6 py-3 text-center shadow-2xl"
            >
              <div className="flex items-center justify-center gap-3">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="bg-amber-400/30 rounded-lg px-3 py-1.5"
                >
                  <span className="text-amber-200 font-bold text-sm">E</span>
                </motion.div>
                <span className="text-white/90 text-sm">
                  {isBoard ? "打开留言板" : "进入 " + (building?.displayName || "")}
                </span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="controls"
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10, opacity: 0 }}
              className="bg-white/10 backdrop-blur-lg border border-white/10 rounded-2xl px-6 py-2.5 text-center"
            >
              {showTutorial && gameReady ? (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-white/50 text-xs"
                >
                  💡 使用 <KeyBadge>W</KeyBadge>
                  <KeyBadge>A</KeyBadge>
                  <KeyBadge>S</KeyBadge>
                  <KeyBadge>D</KeyBadge>
                  移动角色，靠近建筑后按 <KeyBadge>E</KeyBadge> 进入
                </motion.p>
              ) : (
                <div className="flex items-center justify-center gap-4">
                  <div className="flex flex-col items-center gap-0.5">
                    <KeyBadge>W</KeyBadge>
                    <div className="flex gap-0.5">
                      <KeyBadge>A</KeyBadge>
                      <KeyBadge>S</KeyBadge>
                      <KeyBadge>D</KeyBadge>
                    </div>
                  </div>
                  <span className="text-white/30 text-xs">移动</span>
                  <span className="text-white/10">|</span>
                  <KeyBadge>E</KeyBadge>
                  <span className="text-white/30 text-xs">互动</span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function KeyBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center justify-center w-6 h-6 mx-0.5 rounded-md bg-white/15 border border-white/20 text-white/70 text-[10px] font-mono font-bold">
      {children}
    </span>
  );
}
