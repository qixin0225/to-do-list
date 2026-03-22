-- 添加"其他"分类到任务分类枚举
ALTER TYPE task_category ADD VALUE IF NOT EXISTS 'other';