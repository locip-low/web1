'use client';

import { useGameStore } from '@/store/gameStore';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

const navItems = [
  { id: 'blog', label: '题解之馆', icon: '📚', route: '/blog' },
  { id: 'diary', label: '每日碎碎念', icon: '☕', route: '/diary' },
  { id: 'projects', label: '项目工坊', icon: '🔧', route: '/projects' },
  { id: 'notes', label: '笔记规划室', icon: '📖', route: '/notes' },
  { id: 'about', label: '关于我', icon: '🏠', route: '/about' },
];

const achievements = [
  { label: '小镇访客', icon: '👋', desc: '初次到访' },
  { label: '探索者', icon: '🗺️', desc: '探索所有建筑' },
];

export default function LeftSidebar() {
  const { nearbyBuilding, gameReady } = useGameStore();

  return (
    <motion.div
      initial={{ x: -300, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="absolute left-4 top-4 bottom-24 w-64 z-20 pointer-events-none"
    >
      <div className="bg-white/15 backdrop-blur-xl border border-white/20 rounded-2xl p-5 h-full overflow-y-auto pointer-events-auto shadow-2xl">
        {/* Avatar & Name */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-xl shadow-lg">
            🧑‍💻
          </div>
          <div>
            <h2 className="text-white font-bold text-sm">开发者</h2>
            <p className="text-white/60 text-xs">像素小镇居民</p>
          </div>
        </div>

        {/* Navigation */}
        <div className="mb-6">
          <h3 className="text-white/50 text-xs uppercase tracking-wider mb-3">
            小镇建筑
          </h3>
          <nav className="space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.id}
                href={item.route}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-all duration-200 ${
                  nearbyBuilding === item.id
                    ? 'bg-amber-400/30 text-amber-200 scale-[1.02]'
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span>{item.label}</span>
                {nearbyBuilding === item.id && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="ml-auto text-xs bg-amber-400/40 px-1.5 py-0.5 rounded"
                  >
                    附近
                  </motion.span>
                )}
              </Link>
            ))}
          </nav>
        </div>

        {/* Achievements */}
        <div>
          <h3 className="text-white/50 text-xs uppercase tracking-wider mb-3">
            成就
          </h3>
          <div className="space-y-2">
            {achievements.map((ach) => (
              <div
                key={ach.label}
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 text-sm"
              >
                <span className="text-lg">{ach.icon}</span>
                <div>
                  <p className="text-white/80 text-xs font-medium">
                    {ach.label}
                  </p>
                  <p className="text-white/40 text-[10px]">{ach.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Game status */}
        <div className="mt-4 pt-4 border-t border-white/10">
          <div className="flex items-center gap-2 text-xs text-white/50">
            <span
              className={`w-2 h-2 rounded-full ${
                gameReady ? 'bg-green-400' : 'bg-yellow-400 animate-pulse'
              }`}
            />
            {gameReady ? '小镇已就绪' : '小镇加载中...'}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
