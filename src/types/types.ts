// 数据库表类型定义

export interface User {
  id: string;
  created_at: string;
}

export interface Goal {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  category: '工作事业' | '学习技能' | '身体健康' | '财务管理' | '个人成长';
  priority: '高' | '中' | '低' | null;
  start_date: string | null;
  end_date: string | null;
  progress: number;
  status: '未开始' | '进行中' | '已完成' | '已暂停';
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  goal_id: string;
  user_id: string;
  title: string;
  description: string | null;
  task_type: '月度' | '每日' | null;
  due_date: string | null;
  status: '待完成' | '进行中' | '已完成';
  created_at: string;
  updated_at: string;
}

export interface GoalHistory {
  id: string;
  goal_id: string;
  user_id: string;
  field_name: string;
  old_value: string | null;
  new_value: string | null;
  reason: string | null;
  created_at: string;
}

export interface Milestone {
  id: string;
  goal_id: string;
  user_id: string;
  title: string;
  description: string | null;
  target_date: string | null;
  is_completed: boolean;
  created_at: string;
}

export interface Action {
  id: string;
  goal_id: string;
  user_id: string;
  action_date: string;
  content: string;
  result: string | null;
  created_at: string;
}

// 扩展类型（用于UI展示）
export interface GoalWithTasks extends Goal {
  tasks?: Task[];
  milestones?: Milestone[];
  actions?: Action[];
}

export interface CategoryStats {
  category: string;
  totalGoals: number;
  completedGoals: number;
  averageProgress: number;
}
