-- 留言板表
CREATE TABLE IF NOT EXISTS messages (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nickname TEXT NOT NULL DEFAULT '路人',
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 启用 RLS
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- 允许任何人读取留言
CREATE POLICY "Anyone can read messages" ON messages
  FOR SELECT USING (true);

-- 允许任何人插入留言（匿名）
CREATE POLICY "Anyone can insert messages" ON messages
  FOR INSERT WITH CHECK (true);

-- 文章表
CREATE TABLE IF NOT EXISTS articles (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  content TEXT NOT NULL DEFAULT '',
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE articles ENABLE ROW LEVEL SECURITY;

-- 任何人可读
CREATE POLICY "Anyone can read articles" ON articles
  FOR SELECT USING (true);

-- 只有认证用户可写
CREATE POLICY "Authenticated can insert articles" ON articles
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated can update articles" ON articles
  FOR UPDATE USING (auth.role() = 'authenticated');