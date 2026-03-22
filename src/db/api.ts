import { supabase } from './supabase';
import type { Goal, Task, GoalHistory, Milestone, Action } from '@/types/types';

// 用户管理
export const getOrCreateUser = async (userId: string) => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw error;

  if (!data) {
    const { data: newUser, error: createError } = await supabase
      .from('users')
      .insert({ id: userId })
      .select()
      .maybeSingle();

    if (createError) throw createError;
    return newUser;
  }

  return data;
};

// 目标管理
export const getGoals = async (userId: string): Promise<Goal[]> => {
  const { data, error } = await supabase
    .from('goals')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const getGoalById = async (goalId: string): Promise<Goal | null> => {
  const { data, error } = await supabase
    .from('goals')
    .select('*')
    .eq('id', goalId)
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const createGoal = async (goal: Omit<Goal, 'id' | 'created_at' | 'updated_at'>) => {
  const { data, error } = await supabase
    .from('goals')
    .insert(goal)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const updateGoal = async (goalId: string, updates: Partial<Goal>) => {
  const { data, error } = await supabase
    .from('goals')
    .update(updates)
    .eq('id', goalId)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const deleteGoal = async (goalId: string) => {
  const { error } = await supabase
    .from('goals')
    .delete()
    .eq('id', goalId);

  if (error) throw error;
};

// 任务管理
export const getTasks = async (userId: string): Promise<Task[]> => {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const getTasksByGoalId = async (goalId: string): Promise<Task[]> => {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('goal_id', goalId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const createTask = async (task: Omit<Task, 'id' | 'created_at' | 'updated_at'>) => {
  const { data, error } = await supabase
    .from('tasks')
    .insert(task)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const updateTask = async (taskId: string, updates: Partial<Task>) => {
  const { data, error } = await supabase
    .from('tasks')
    .update(updates)
    .eq('id', taskId)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const deleteTask = async (taskId: string) => {
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', taskId);

  if (error) throw error;
};

// 目标历史记录
export const getGoalHistory = async (goalId: string): Promise<GoalHistory[]> => {
  const { data, error } = await supabase
    .from('goal_history')
    .select('*')
    .eq('goal_id', goalId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const createGoalHistory = async (history: Omit<GoalHistory, 'id' | 'created_at'>) => {
  const { data, error } = await supabase
    .from('goal_history')
    .insert(history)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

// 里程碑管理
export const getMilestones = async (goalId: string): Promise<Milestone[]> => {
  const { data, error } = await supabase
    .from('milestones')
    .select('*')
    .eq('goal_id', goalId)
    .order('target_date', { ascending: true });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const createMilestone = async (milestone: Omit<Milestone, 'id' | 'created_at'>) => {
  const { data, error } = await supabase
    .from('milestones')
    .insert(milestone)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const updateMilestone = async (milestoneId: string, updates: Partial<Milestone>) => {
  const { data, error } = await supabase
    .from('milestones')
    .update(updates)
    .eq('id', milestoneId)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const deleteMilestone = async (milestoneId: string) => {
  const { error } = await supabase
    .from('milestones')
    .delete()
    .eq('id', milestoneId);

  if (error) throw error;
};

// 行动记录管理
export const getActions = async (goalId: string): Promise<Action[]> => {
  const { data, error } = await supabase
    .from('actions')
    .select('*')
    .eq('goal_id', goalId)
    .order('action_date', { ascending: false });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const createAction = async (action: Omit<Action, 'id' | 'created_at'>) => {
  const { data, error } = await supabase
    .from('actions')
    .insert(action)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const updateAction = async (actionId: string, updates: Partial<Action>) => {
  const { data, error } = await supabase
    .from('actions')
    .update(updates)
    .eq('id', actionId)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const deleteAction = async (actionId: string) => {
  const { error } = await supabase
    .from('actions')
    .delete()
    .eq('id', actionId);

  if (error) throw error;
};
