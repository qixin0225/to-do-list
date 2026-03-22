// 角色和游戏化系统类型定义

export type Gender = 'male' | 'female' | 'other';
export type AttributeType = 'wealth' | 'appearance' | 'physique' | 'temperament' | 'execution';

export interface Character {
  id: string;
  user_id: string;
  name: string;
  age: number;
  gender: Gender;
  height: number;
  weight: number;
  level: number;
  total_attributes: number;
  break_limit_points: number;
  consecutive_days: number;
  last_completion_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface CharacterAttribute {
  id: string;
  character_id: string;
  attribute_type: AttributeType;
  base_value: number;
  debuff_count: number;
  break_limit_used: number;
  created_at: string;
  updated_at: string;
}

export interface AttributeAllocation {
  id: string;
  character_id: string;
  category: string;
  wealth_percent: number;
  appearance_percent: number;
  physique_percent: number;
  temperament_percent: number;
  execution_percent: number;
  created_at: string;
  updated_at: string;
}

export interface DailyCompletion {
  id: string;
  character_id: string;
  completion_date: string;
  tasks_completed: number;
  created_at: string;
}

export interface CreateCharacterInput {
  name: string;
  age: number;
  gender: Gender;
  height: number;
  weight: number;
}

export interface UpdateCharacterInput {
  name?: string;
  age?: number;
  gender?: Gender;
  height?: number;
  weight?: number;
}

export interface AttributeAllocationInput {
  category: string;
  wealth_percent: number;
  appearance_percent: number;
  physique_percent: number;
  temperament_percent: number;
  execution_percent: number;
}

export interface AttributeDisplay {
  type: AttributeType;
  label: string;
  baseValue: number;
  effectiveValue: number;
  debuffCount: number;
  breakLimitUsed: number;
  growthRate: number;
}
