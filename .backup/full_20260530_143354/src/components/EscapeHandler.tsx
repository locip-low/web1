"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function EscapeHandler({ to = "/" }: { to?: string }) {
  const router = useRouter();
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") router.push(to);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [router, to]);
  return null;
}
