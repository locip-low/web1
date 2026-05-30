'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function PageTransition() {
  const { isTransitioning, transitionTarget, transitionName, endTransition } =
    useGameStore();
  const router = useRouter();

  useEffect(() => {
    if (isTransitioning && transitionTarget) {
      // Navigate after the zoom animation completes
      const timer = setTimeout(() => {
        router.push(transitionTarget);
        // Don't end transition here - the target page will handle it
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [isTransitioning, transitionTarget, router]);

  return (
    <AnimatePresence>
      {isTransitioning && (
        <motion.div
          key="transition"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="fixed inset-0 z-50 pointer-events-none"
        >
          {/* Dark vignette */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, ease: 'easeInOut' }}
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.7) 70%, rgba(0,0,0,0.95) 100%)',
            }}
          />

          {/* Building name overlay */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <div className="text-center">
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-white/50 text-sm mb-2"
              >
                进入
              </motion.p>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, type: 'spring' }}
                className="text-white text-3xl font-bold tracking-wider"
              >
                {transitionName}
              </motion.h1>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
