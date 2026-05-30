"use client";

import { motion, AnimatePresence } from "framer-motion";

interface NPCDialogProps {
  open: boolean;
  npcName: string;
  text: string;
  onClose: () => void;
}

export default function NPCDialog({ open, npcName, text, onClose }: NPCDialogProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="absolute bottom-28 left-1/2 -translate-x-1/2 z-30 pointer-events-auto"
        >
          <div className="bg-[#1a1a2e]/95 backdrop-blur-xl border border-amber-400/30 rounded-2xl px-6 py-4 shadow-2xl max-w-sm text-center">
            <p className="text-amber-300/80 text-xs font-medium mb-1">
              {npcName}
            </p>
            <p className="text-white/80 text-sm leading-relaxed">{text}</p>
            <div className="mt-3 flex items-center justify-center gap-2">
              <span className="text-white/30 text-[10px]">按 E 继续</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
