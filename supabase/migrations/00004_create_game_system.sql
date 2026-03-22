-- 创建游戏化系统相关表

-- 性别枚举
CREATE TYPE gender AS ENUM ('male', 'female', 'other');

-- 属性类型枚举
CREATE TYPE attribute_type AS ENUM ('wealth', 'appearance', 'physique', 'temperament', 'execution');

-- 角色表
CREATE TABLE IF NOT EXISTS characters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  age integer NOT NULL CHECK (age > 0 AND age < 150),
  gender gender NOT NULL,
  height integer NOT NULL CHECK (height > 0 AND height < 300),
  weight numeric(5,2) NOT NULL CHECK (weight > 0 AND weight < 500),
  level integer NOT NULL DEFAULT 0,
  total_attributes integer NOT NULL DEFAULT 0,
  break_limit_points integer NOT NULL DEFAULT 0,
  consecutive_days integer NOT NULL DEFAULT 0,
  last_completion_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- 属性表
CREATE TABLE IF NOT EXISTS character_attributes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  character_id uuid NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
  attribute_type attribute_type NOT NULL,
  base_value numeric(10,2) NOT NULL DEFAULT 0,
  debuff_count integer NOT NULL DEFAULT 0 CHECK (debuff_count >= 0 AND debuff_count <= 2),
  break_limit_used integer NOT NULL DEFAULT 0 CHECK (break_limit_used >= 0 AND break_limit_used <= 2),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(character_id, attribute_type)
);

-- 属性分配比例表
CREATE TABLE IF NOT EXISTS attribute_allocations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  character_id uuid NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
  category task_category NOT NULL,
  wealth_percent integer NOT NULL DEFAULT 0 CHECK (wealth_percent >= 0 AND wealth_percent <= 100 AND wealth_percent % 10 = 0),
  appearance_percent integer NOT NULL DEFAULT 0 CHECK (appearance_percent >= 0 AND appearance_percent <= 100 AND appearance_percent % 10 = 0),
  physique_percent integer NOT NULL DEFAULT 0 CHECK (physique_percent >= 0 AND physique_percent <= 100 AND physique_percent % 10 = 0),
  temperament_percent integer NOT NULL DEFAULT 0 CHECK (temperament_percent >= 0 AND temperament_percent <= 100 AND temperament_percent % 10 = 0),
  execution_percent integer NOT NULL DEFAULT 0 CHECK (execution_percent >= 0 AND execution_percent <= 100 AND execution_percent % 10 = 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(character_id, category),
  CHECK (wealth_percent + appearance_percent + physique_percent + temperament_percent + execution_percent = 100)
);

-- 每日完成记录表
CREATE TABLE IF NOT EXISTS daily_completions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  character_id uuid NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
  completion_date date NOT NULL,
  tasks_completed integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(character_id, completion_date)
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_characters_user_id ON characters(user_id);
CREATE INDEX IF NOT EXISTS idx_character_attributes_character_id ON character_attributes(character_id);
CREATE INDEX IF NOT EXISTS idx_attribute_allocations_character_id ON attribute_allocations(character_id);
CREATE INDEX IF NOT EXISTS idx_daily_completions_character_id ON daily_completions(character_id);
CREATE INDEX IF NOT EXISTS idx_daily_completions_date ON daily_completions(completion_date);

-- 启用 RLS
ALTER TABLE characters ENABLE ROW LEVEL SECURITY;
ALTER TABLE character_attributes ENABLE ROW LEVEL SECURITY;
ALTER TABLE attribute_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_completions ENABLE ROW LEVEL SECURITY;

-- RLS 策略
CREATE POLICY "用户可以查看自己的角色" ON characters
  FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE POLICY "用户可以创建自己的角色" ON characters
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

CREATE POLICY "用户可以更新自己的角色" ON characters
  FOR UPDATE TO authenticated USING (user_id = auth.uid());

CREATE POLICY "用户可以查看自己角色的属性" ON character_attributes
  FOR SELECT TO authenticated USING (
    character_id IN (SELECT id FROM characters WHERE user_id = auth.uid())
  );

CREATE POLICY "用户可以创建自己角色的属性" ON character_attributes
  FOR INSERT TO authenticated WITH CHECK (
    character_id IN (SELECT id FROM characters WHERE user_id = auth.uid())
  );

CREATE POLICY "用户可以更新自己角色的属性" ON character_attributes
  FOR UPDATE TO authenticated USING (
    character_id IN (SELECT id FROM characters WHERE user_id = auth.uid())
  );

CREATE POLICY "用户可以查看自己的属性分配" ON attribute_allocations
  FOR SELECT TO authenticated USING (
    character_id IN (SELECT id FROM characters WHERE user_id = auth.uid())
  );

CREATE POLICY "用户可以创建自己的属性分配" ON attribute_allocations
  FOR INSERT TO authenticated WITH CHECK (
    character_id IN (SELECT id FROM characters WHERE user_id = auth.uid())
  );

CREATE POLICY "用户可以更新自己的属性分配" ON attribute_allocations
  FOR UPDATE TO authenticated USING (
    character_id IN (SELECT id FROM characters WHERE user_id = auth.uid())
  );

CREATE POLICY "用户可以查看自己的每日完成记录" ON daily_completions
  FOR SELECT TO authenticated USING (
    character_id IN (SELECT id FROM characters WHERE user_id = auth.uid())
  );

CREATE POLICY "用户可以创建自己的每日完成记录" ON daily_completions
  FOR INSERT TO authenticated WITH CHECK (
    character_id IN (SELECT id FROM characters WHERE user_id = auth.uid())
  );

CREATE POLICY "用户可以更新自己的每日完成记录" ON daily_completions
  FOR UPDATE TO authenticated USING (
    character_id IN (SELECT id FROM characters WHERE user_id = auth.uid())
  );