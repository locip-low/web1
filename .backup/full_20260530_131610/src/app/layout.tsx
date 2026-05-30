import ErrorBoundary from "@/components/ErrorBoundary";
import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "像素小镇 | Pixel Town",
  description:
    "一个可探索的 RPG 风格个人网站 — 在像素小镇中发现算法题解、项目作品与日常思考。",
  keywords: ["个人网站", "像素", "RPG", "游戏化", "博客", "算法题解"],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="h-full overflow-hidden">
        <ErrorBoundary>{children}</ErrorBoundary>
      </body>
    </html>
  );
}
