/*
# 创建年度规划追踪器数据库表

## 1. 新建表

### users表
- `id` (uuid, 主键): 用户唯一标识（UUID）
- `created_at` (timestamptz): 创建时间

### goals表（目标）
- `id` (uuid, 主键): 目标ID
- `user_id` (uuid, 外键): 关联用户
- `title` (text, 非空): 目标标题
- `description` (text): 目标描述
- `category` (text, 非空): 分类（工作事业/学习技能/身体健康/财务管理/个人成长）
- `priority` (text): 优先级（高/中/低）
- `start_date` (date): 开始日期
- `end_date` (date): 结束日期
- `progress` (integer, 默认0): 完成进度（0-100）
- `status` (text, 默认'进行中'): 状态（未开始/进行中/已完成/已暂停）
- `created_at` (timestamptz): 创建时间
- `updated_at` (timestamptz): 更新时间

### tasks表（任务）
- `id` (uuid, 主键): 任务ID
- `goal_id` (uuid, 外键): 关联目标
- `user_id` (uuid, 外键): 关联用户
- `title` (text, 非空): 任务标题
- `description` (text): 任务描述
- `task_type` (text): 任务类型（月度/每日）
- `due_date` (date): 截止日期
- `status` (text, 默认'待完成'): 状态（待完成/进行中/已完成）
- `created_at` (timestamptz): 创建时间
- `updated_at` (timestamptz): 更新时间

### goal_history表（目标修改历史）
- `id` (uuid, 主键): 历史记录ID
- `goal_id` (uuid, 外键): 关联目标
- `user_id` (uuid, 外键): 关联用户
- `field_name` (text): 修改字段名
- `old_value` (text): 旧值
- `new_value` (text): 新值
- `reason` (text): 修改原因
- `created_at` (timestamptz): 修改时间

### milestones表（关键节点）
- `id` (uuid, 主键): 里程碑ID
- `goal_id` (uuid, 外键): 关联目标
- `user_id` (uuid, 外键): 关联用户
- `title` (text, 非空): 里程碑标题
- `description` (text): 描述
- `target_date` (date): 目标日期
- `is_completed` (boolean, 默认false): 是否完成
- `created_at` (timestamptz): 创建时间

### actions表（行动记录）
- `id` (uuid, 主键): 行动记录ID
- `goal_id` (uuid, 外键): 关联目标
- `user_id` (uuid, 外键): 关联用户
- `action_date` (date): 行动日期
- `content` (text, 非空): 行动内容
- `result` (text): 行动结果
- `created_at` (timestamptz): 创建时间

## 2. 安全策略
- 所有表不启用RLS，允许公开访问（匿名用户模式）
- 通过user_id进行数据隔离

## 3. 索引
- 为常用查询字段创建索引以提升性能
*/

-- 创建users表
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now()
);

-- 创建goals表
CREATE TABLE IF NOT EXISTS goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  category text NOT NULL CHECK (category IN ('工作事业', '学习技能', '身体健康', '财务管理', '个人成长')),
  priority text CHECK (priority IN ('高', '中', '低')),
  start_date date,
  end_date date,
  progress integer DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  status text DEFAULT '进行中' CHECK (status IN ('未开始', '进行中', '已完成', '已暂停')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 创建tasks表
CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id uuid NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  task_type text CHECK (task_type IN ('月度', '每日')),
  due_date date,
  status text DEFAULT '待完成' CHECK (status IN ('待完成', '进行中', '已完成')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 创建goal_history表
CREATE TABLE IF NOT EXISTS goal_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id uuid NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  field_name text NOT NULL,
  old_value text,
  new_value text,
  reason text,
  created_at timestamptz DEFAULT now()
);

-- 创建milestones表
CREATE TABLE IF NOT EXISTS milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id uuid NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  target_date date,
  is_completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- 创建actions表
CREATE TABLE IF NOT EXISTS actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id uuid NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  action_date date NOT NULL,
  content text NOT NULL,
  result text,
  created_at timestamptz DEFAULT now()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_goals_user_id ON goals(user_id);
CREATE INDEX IF NOT EXISTS idx_goals_category ON goals(category);
CREATE INDEX IF NOT EXISTS idx_goals_status ON goals(status);
CREATE INDEX IF NOT EXISTS idx_tasks_goal_id ON tasks(goal_id);
CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_goal_history_goal_id ON goal_history(goal_id);
CREATE INDEX IF NOT EXISTS idx_milestones_goal_id ON milestones(goal_id);
CREATE INDEX IF NOT EXISTS idx_actions_goal_id ON actions(goal_id);
CREATE INDEX IF NOT EXISTS idx_actions_action_date ON actions(action_date);

-- 创建更新updated_at的触发器函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 为goals表添加触发器
CREATE TRIGGER update_goals_updated_at
  BEFORE UPDATE ON goals
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 为tasks表添加触发器
CREATE TRIGGER update_tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
