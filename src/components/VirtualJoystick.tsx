'use client';

import { useRef, useCallback, useEffect, useState } from 'react';
import { useGameStore } from '@/store/gameStore';
import { motion } from 'framer-motion';

// We'll access the game scene through a global ref
let joystickMoveCallback: ((dx: number, dy: number) => void) | null = null;

export function setJoystickCallback(cb: (dx: number, dy: number) => void) {
  joystickMoveCallback = cb;
}

export default function VirtualJoystick() {
  const [isMobile, setIsMobile] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const touchingRef = useRef(false);
  const touchIdRef = useRef<number | null>(null);
  const { nearbyBuilding, isTransitioning } = useGameStore();

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(
        'ontouchstart' in window || navigator.maxTouchPoints > 0
      );
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleMove = useCallback(
    (clientX: number, clientY: number) => {
      if (!containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const maxDist = rect.width / 2;

      let dx = clientX - centerX;
      let dy = clientY - centerY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist > maxDist) {
        dx = (dx / dist) * maxDist;
        dy = (dy / dist) * maxDist;
      }

      const normalizedDx = dx / maxDist;
      const normalizedDy = dy / maxDist;

      if (knobRef.current) {
        knobRef.current.style.transform = `translate(${dx}px, ${dy}px)`;
      }

      joystickMoveCallback?.(normalizedDx, normalizedDy);
    },
    []
  );

  const handleEnd = useCallback(() => {
    touchingRef.current = false;
    touchIdRef.current = null;
    if (knobRef.current) {
      knobRef.current.style.transform = 'translate(0px, 0px)';
    }
    joystickMoveCallback?.(0, 0);
  }, []);

  // Tap to interact (for E key)
  const handleTap = useCallback(() => {
    const store = useGameStore.getState();
    if (store.nearbyBuilding && !store.isTransitioning) {
      // Access scene ref somehow... 
      // We'll emit a custom event that GameCanvas listens for
      window.dispatchEvent(new CustomEvent('game-interact'));
    }
  }, []);

  if (!isMobile) return null;

  return (
    <div className="absolute bottom-28 left-0 right-0 z-30 pointer-events-none">
      <div className="flex items-end justify-between px-6 pointer-events-auto">
        {/* Joystick */}
        <div
          ref={containerRef}
          className="relative w-28 h-28 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center"
          onTouchStart={(e) => {
            const touch = e.touches[0];
            touchingRef.current = true;
            touchIdRef.current = touch.identifier;
            handleMove(touch.clientX, touch.clientY);
          }}
          onTouchMove={(e) => {
            if (!touchingRef.current) return;
            for (let i = 0; i < e.touches.length; i++) {
              if (e.touches[i].identifier === touchIdRef.current) {
                handleMove(e.touches[i].clientX, e.touches[i].clientY);
                return;
              }
            }
          }}
          onTouchEnd={handleEnd}
          onTouchCancel={handleEnd}
        >
          {/* Outer ring */}
          <div className="w-20 h-20 rounded-full border-2 border-white/15 flex items-center justify-center">
            {/* Inner knob */}
            <div
              ref={knobRef}
              className="w-10 h-10 rounded-full bg-white/30 backdrop-blur-sm border border-white/40 shadow-lg transition-transform duration-75"
              style={{ transform: 'translate(0px, 0px)' }}
            />
          </div>
          {/* Direction markers */}
          <span className="absolute top-3 text-white/20 text-xs">▲</span>
          <span className="absolute bottom-3 text-white/20 text-xs">▼</span>
          <span className="absolute left-3 text-white/20 text-xs">◄</span>
          <span className="absolute right-3 text-white/20 text-xs">►</span>
        </div>

        {/* Interact button */}
        {nearbyBuilding && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onTouchStart={handleTap}
            className="w-16 h-16 rounded-full bg-amber-400/30 backdrop-blur-md border-2 border-amber-400/50 flex items-center justify-center text-amber-200 text-xl font-bold shadow-lg shadow-amber-400/20 active:scale-90 transition-transform"
          >
            E
          </motion.button>
        )}
      </div>
    </div>
  );
}
