"use client";

import { useEffect } from "react";
import { useGameStore } from "@/store/gameStore";

export default function TransitionCleaner() {
  const endTransition = useGameStore((s) => s.endTransition);

  useEffect(() => {
    endTransition();
  }, [endTransition]);

  return null;
}