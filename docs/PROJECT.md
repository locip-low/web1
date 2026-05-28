# Pixel Town (像素小镇) — 项目总览文档

## 项目简介

一个星露谷风格的 2D 像素 RPG 个人网站。用户控制角色在地图中移动，靠近建筑按 E 键进入对应内容页面。不是传统导航栏，而是"可探索的游戏世界"。

## 技术栈

- **前端框架**: Next.js 16 + React + TypeScript
- **游戏引擎**: Phaser.js 3 (2D 渲染)
- **样式**: TailwindCSS
- **动画**: Framer Motion
- **状态管理**: Zustand
- **后端**: Supabase (留言板、文章存储)
- **部署**: Vercel

## 项目位置

D:\vibecoding\web1

## 功能总览

| 功能 | 状态 | 说明 |
|------|------|------|
| 像素小镇地图 + 角色移动 | ✅ | WASD/方向键/手机摇杆 |
| 5栋建筑靠近按 E 进入 | ✅ | 镜头推进过渡动画 |
| 5个内容页面 | ✅ | 博客/日记/项目/笔记/关于我 |
| ESC 返回小镇 | ✅ | 所有场馆支持 ESC 退出 |
| 毛玻璃 UI 三面板 | ✅ | 左导航/右动态/底控制 |
| 广场留言板 | ✅ | Supabase 后端，匿名留言 |
| 在线文章编辑器 | ✅ | /admin 路由，Supabase Auth |
| 粒子效果 | ✅ | 萤火虫、动态水波 |
| 返回小镇保留上次位置 | ✅ | Zustand 持久化坐标 |
| 真实像素素材替换 | 🔄 进行中 | 替换程序绘制的几何体 |

## 环境变量 (.env.local)

`
NEXT_PUBLIC_SUPABASE_URL=https://xpktlcqfjvwqwbljyktz.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhwa3RsY3FmanZ3cXdibGp5a3R6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk3MTg4ODEsImV4cCI6MjA5NTI5NDg4MX0.I0B9CziWofDgJUMM9MKeL3bsHI0hcUaFq5BMIxNwH0w
`

## 核心文件结构

`
D:\vibecoding\web1\
├── src/
│   ├── app/
│   │   ├── page.tsx              # 首页（Phaser 地图 + UI Overlay）
│   │   ├── layout.tsx            # 根布局
│   │   ├── blog/page.tsx         # 题解之馆（博客页）
│   │   ├── diary/page.tsx        # 每日碎碎念（日记页）
│   │   ├── projects/page.tsx     # 项目工坊
│   │   ├── notes/page.tsx        # 笔记规划室
│   │   ├── about/page.tsx        # 关于我
│   │   ├── admin/page.tsx        # 在线文章编辑器
│   │   └── api/
│   │       ├── messages/route.ts # 留言板 API
│   │       └── articles/route.ts # 文章 API
│   ├── components/
│   │   ├── GameCanvas.tsx        # Phaser 游戏画布包装
│   │   ├── LeftSidebar.tsx       # 左侧毛玻璃导航
│   │   ├── RightSidebar.tsx      # 右侧动态面板
│   │   ├── BottomBar.tsx         # 底部控制提示
│   │   ├── BuildingLayout.tsx    # 场馆内容页共享布局（含 ESC 返回）
│   │   ├── MessageBoard.tsx      # 广场留言板弹窗
│   │   └── MobileControls.tsx    # 手机虚拟摇杆
│   ├── game/
│   │   ├── GameScene.ts          # Phaser 主场景（★ 核心文件）
│   │   ├── Player.ts             # 玩家角色类
│   │   ├── Buildings.ts          # 建筑配置（坐标、名称、路由）
│   │   └── Particles.ts          # 粒子效果（萤火虫）
│   └── store/
│       └── gameStore.ts          # Zustand 全局状态
├── public/
│   └── sprites/                  # ★ 像素素材目录
│       ├── map_ground.png        # 完整地图底图 (1600×1280)
│       ├── player.png            # 玩家角色精灵图
│       ├── blog.png              # 题解之馆
│       ├── diary.png             # 每日碎碎念
│       ├── projects.png          # 项目工坊
│       ├── notes.png             # 笔记规划室
│       └── about.png             # 关于我
├── supabase/
│   └── migrations/
│       └── 001_init.sql          # 数据库初始化
└── docs/
    └── PROJECT.md                # 本文档
`

## 地图布局（建筑坐标）

地图为 1600×1280 像素。玩家出生在中央十字路口广场。

| 建筑 | 文件名 | 地图位置 | 路由 |
|------|--------|----------|------|
| 题解之馆 | blog.png | 左上（瀑布左下方，高地） | /blog |
| 每日碎碎念 | diary.png | 右上（近溪流，暖色路灯旁） | /diary |
| 项目工坊 | projects.png | 左下（近码头小船） | /projects |
| 笔记规划室 | notes.png | 右下（近湖湾和木桥） | /notes |
| 关于我 | about.png | 底部中央（近河，路牌旁） | /about |

## 交互系统

1. **WASD / 方向键** 移动角色
2. **靠近建筑** → 建筑高亮 + 显示 [E] 提示
3. **按 E** → 镜头推进 → 黑场过渡 → 跳转内容页
4. **ESC** → 从内容页返回小镇（保留上次位置）
5. **手机** → 虚拟摇杆 + 点击移动

## 关键通信机制

GameScene (Phaser) ↔ React 通过 Zustand store 通信：
- useGameStore.getState() 在 Phaser 中直接读写 store
- 
earbyBuilding 状态驱动 UI 显示交互提示
- lastPlayerX/Y 保存退出位置，下次进入恢复

## 当前阶段：美工替换

正在将程序绘制的几何体（Graphics API）替换为真实像素素材。

**已完成：**
- 用户生成了地图底图 map_ground.png (3.1MB)
- 用户生成了五栋建筑（中文文件名）
- 用户生成了玩家角色 player.jpg

**待处理：**
- player.jpg 需转换为 PNG 透明背景（JPG 不支持透明）
- 建筑文件需重命名为英文
- 需检查所有图片尺寸是否匹配代码中的坐标
- 修改 GameScene.ts 加载图片素材
- 可能需压缩大尺寸图片

## Supabase 数据库

### messages 表
`sql
CREATE TABLE messages (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nickname TEXT DEFAULT '路人',
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
`

### articles 表
`sql
CREATE TABLE articles (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  content TEXT DEFAULT '',
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
`

## 运行命令

`ash
# 开发
npx next dev

# 构建
npx next build

# 部署到 Vercel
vercel --prod
`

## 已知问题

1. player.jpg 格式不对，需 PNG + 透明背景
2. 建筑文件名是中文，代码中引用的是英文名
3. 地图左下角建筑可能被底部导航栏遮挡

---

*最后更新: 2026-05-28*
