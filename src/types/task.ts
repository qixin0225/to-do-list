// 任务管理相关类型定义

export type TaskPriority = 'high' | 'medium' | 'low';
export type TaskCategory = 'personal' | 'work' | 'side_project' | 'other';
export type UserRole = 'user' | 'admin';

export interface Profile {
  id: string;
  email: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  priority: TaskPriority | null;
  category: TaskCategory;
  is_completed: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  priority?: TaskPriority;
  category: TaskCategory;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  priority?: TaskPriority | null;
  category?: TaskCategory;
  is_completed?: boolean;
  completed_at?: string | null;
}

export interface TaskFilters {
  category?: TaskCategory | 'all';
  priorities?: TaskPriority[];
  search?: string;
}

export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
  byCategory: {
    personal: number;
    work: number;
    side_project: number;
    other: number;
  };
}
