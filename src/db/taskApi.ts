// 任务管理数据库 API

import { supabase } from './supabase';
import type { Task, CreateTaskInput, UpdateTaskInput, TaskCategory } from '@/types/task';

/**
 * 获取当前用户的所有任务
 */
export async function getTasks(userId: string): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('user_id', userId)
    .order('is_completed', { ascending: true })
    .order('priority', { ascending: true, nullsFirst: false })
    .order('created_at', { ascending: false });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

/**
 * 根据分类获取任务
 */
export async function getTasksByCategory(
  userId: string,
  category: TaskCategory
): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('user_id', userId)
    .eq('category', category)
    .order('is_completed', { ascending: true })
    .order('priority', { ascending: true, nullsFirst: false })
    .order('created_at', { ascending: false });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

/**
 * 创建新任务
 */
export async function createTask(
  userId: string,
  input: CreateTaskInput
): Promise<Task> {
  const { data, error } = await supabase
    .from('tasks')
    .insert({
      user_id: userId,
      title: input.title,
      description: input.description || null,
      priority: input.priority || null,
      category: input.category,
    })
    .select()
    .single();

  if (error) throw error;
  if (!data) throw new Error('创建任务失败');
  return data;
}

/**
 * 更新任务
 */
export async function updateTask(
  taskId: string,
  input: UpdateTaskInput
): Promise<Task> {
  const updateData: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (input.title !== undefined) updateData.title = input.title;
  if (input.description !== undefined) updateData.description = input.description || null;
  if (input.priority !== undefined) updateData.priority = input.priority;
  if (input.category !== undefined) updateData.category = input.category;
  if (input.is_completed !== undefined) {
    updateData.is_completed = input.is_completed;
    updateData.completed_at = input.is_completed ? new Date().toISOString() : null;
  }

  const { data, error } = await supabase
    .from('tasks')
    .update(updateData)
    .eq('id', taskId)
    .select()
    .single();

  if (error) throw error;
  if (!data) throw new Error('更新任务失败');
  return data;
}

/**
 * 删除任务
 */
export async function deleteTask(taskId: string): Promise<void> {
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', taskId);

  if (error) throw error;
}

/**
 * 标记任务完成/未完成
 */
export async function toggleTaskComplete(
  taskId: string,
  isCompleted: boolean
): Promise<Task> {
  return updateTask(taskId, {
    is_completed: isCompleted,
    completed_at: isCompleted ? new Date().toISOString() : null,
  });
}

/**
 * 获取任务统计信息
 */
export async function getTaskStats(userId: string) {
  const tasks = await getTasks(userId);
  
  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.is_completed).length,
    pending: tasks.filter(t => !t.is_completed).length,
    byCategory: {
      personal: tasks.filter(t => t.category === 'personal' && !t.is_completed).length,
      work: tasks.filter(t => t.category === 'work' && !t.is_completed).length,
      side_project: tasks.filter(t => t.category === 'side_project' && !t.is_completed).length,
      other: tasks.filter(t => t.category === 'other' && !t.is_completed).length,
    },
  };

  return stats;
}
