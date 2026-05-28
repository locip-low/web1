'use client';

import dynamic from 'next/dynamic';
import LeftSidebar from '@/components/LeftSidebar';
import RightSidebar from '@/components/RightSidebar';
import BottomBar from '@/components/BottomBar';
import PageTransition from '@/components/PageTransition';
import MessageBoard from '@/components/MessageBoard';
import VirtualJoystick from '@/components/VirtualJoystick';

const GameCanvas = dynamic(() => import('@/components/GameCanvas'), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 flex items-center justify-center bg-[#1a1a2e]">
      <div className="text-center">
        <div className="text-4xl mb-4 animate-bounce">{String.fromCodePoint(0x1F3D8, 0xFE0F)}</div>
        <p className="text-white/60 text-sm">像素小镇加载中...</p>
      </div>
    </div>
  ),
});

export default function HomePage() {
  return (
    <main className="relative w-full h-full overflow-hidden">
      <GameCanvas />
      <LeftSidebar />
      <RightSidebar />
      <BottomBar />
      <VirtualJoystick />
      <PageTransition />
      <MessageBoard />
    </main>
  );
}