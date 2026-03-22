// 角色和游戏化系统 API

import { supabase } from '@/db/supabase';
import type {
  Character,
  CharacterAttribute,
  AttributeAllocation,
  CreateCharacterInput,
  UpdateCharacterInput,
  AttributeAllocationInput,
  AttributeType,
  AttributeDisplay,
} from '@/types/character';

/**
 * 获取用户角色
 */
export async function getCharacter(userId: string): Promise<Character | null> {
  const { data, error } = await supabase
    .from('characters')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

/**
 * 创建角色
 */
export async function createCharacter(
  userId: string,
  input: CreateCharacterInput
): Promise<Character> {
  const { data, error } = await supabase
    .from('characters')
    .insert({
      user_id: userId,
      ...input,
    })
    .select()
    .single();

  if (error) throw error;
  if (!data) throw new Error('创建角色失败');

  // 初始化五大属性
  const attributes: AttributeType[] = ['wealth', 'appearance', 'physique', 'temperament', 'execution'];
  for (const attrType of attributes) {
    await supabase.from('character_attributes').insert({
      character_id: data.id,
      attribute_type: attrType,
      base_value: 0,
      debuff_count: 0,
      break_limit_used: 0,
    });
  }

  return data;
}

/**
 * 更新角色信息
 */
export async function updateCharacter(
  characterId: string,
  input: UpdateCharacterInput
): Promise<Character> {
  const { data, error } = await supabase
    .from('characters')
    .update({
      ...input,
      updated_at: new Date().toISOString(),
    })
    .eq('id', characterId)
    .select()
    .single();

  if (error) throw error;
  if (!data) throw new Error('更新角色失败');
  return data;
}

/**
 * 获取角色属性
 */
export async function getCharacterAttributes(
  characterId: string
): Promise<CharacterAttribute[]> {
  const { data, error } = await supabase
    .from('character_attributes')
    .select('*')
    .eq('character_id', characterId)
    .order('attribute_type');

  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

/**
 * 获取属性分配设置
 */
export async function getAttributeAllocations(
  characterId: string
): Promise<AttributeAllocation[]> {
  const { data, error } = await supabase
    .from('attribute_allocations')
    .select('*')
    .eq('character_id', characterId);

  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

/**
 * 设置属性分配比例
 */
export async function setAttributeAllocation(
  characterId: string,
  input: AttributeAllocationInput
): Promise<AttributeAllocation> {
  // 验证比例总和为100
  const total =
    input.wealth_percent +
    input.appearance_percent +
    input.physique_percent +
    input.temperament_percent +
    input.execution_percent;

  if (total !== 100) {
    throw new Error('属性分配比例总和必须为100%');
  }

  // 验证每个比例都是10的倍数
  const percents = [
    input.wealth_percent,
    input.appearance_percent,
    input.physique_percent,
    input.temperament_percent,
    input.execution_percent,
  ];

  for (const percent of percents) {
    if (percent % 10 !== 0) {
      throw new Error('属性分配比例必须是10的倍数');
    }
  }

  const { data, error } = await supabase
    .from('attribute_allocations')
    .upsert(
      {
        character_id: characterId,
        ...input,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: 'character_id,category',
      }
    )
    .select()
    .single();

  if (error) throw error;
  if (!data) throw new Error('设置属性分配失败');
  return data;
}

/**
 * 计算属性的有效增长率
 */
function calculateGrowthRate(debuffCount: number, breakLimitUsed: number): number {
  const effectiveDebuff = Math.max(0, debuffCount - breakLimitUsed);
  
  if (effectiveDebuff === 0) return 1.0; // 100%
  if (effectiveDebuff === 1) return 0.5; // 50%
  return 0.25; // 25% (两次debuff)
}

/**
 * 计算属性的有效值
 */
function calculateEffectiveValue(
  baseValue: number,
  debuffCount: number,
  breakLimitUsed: number
): number {
  let effectiveValue = 0;
  let currentValue = 0;
  let currentDebuff = 0;
  let currentBreakLimit = breakLimitUsed;

  while (currentValue < baseValue) {
    const remaining = baseValue - currentValue;
    const nextThreshold = (currentDebuff + 1) * 10;
    const pointsToThreshold = nextThreshold - effectiveValue;

    if (remaining <= pointsToThreshold) {
      const growthRate = calculateGrowthRate(currentDebuff, currentBreakLimit);
      effectiveValue += remaining * growthRate;
      break;
    }

    const growthRate = calculateGrowthRate(currentDebuff, currentBreakLimit);
    currentValue += pointsToThreshold / growthRate;
    effectiveValue = nextThreshold;
    currentDebuff++;

    if (currentDebuff > debuffCount) break;
    if (currentBreakLimit > 0) currentBreakLimit--;
  }

  return Math.floor(effectiveValue * 100) / 100;
}

/**
 * 获取角色属性展示信息
 */
export async function getAttributeDisplays(
  characterId: string
): Promise<AttributeDisplay[]> {
  const attributes = await getCharacterAttributes(characterId);

  const attributeLabels: Record<AttributeType, string> = {
    wealth: '财富',
    appearance: '颜值',
    physique: '身材',
    temperament: '气质',
    execution: '执行力',
  };

  return attributes.map((attr) => ({
    type: attr.attribute_type,
    label: attributeLabels[attr.attribute_type],
    baseValue: attr.base_value,
    effectiveValue: calculateEffectiveValue(
      attr.base_value,
      attr.debuff_count,
      attr.break_limit_used
    ),
    debuffCount: attr.debuff_count,
    breakLimitUsed: attr.break_limit_used,
    growthRate: calculateGrowthRate(attr.debuff_count, attr.break_limit_used),
  }));
}

/**
 * 完成任务时增加属性点
 */
export async function addAttributePoints(
  characterId: string,
  category: string
): Promise<void> {
  // 获取该分类的属性分配设置
  const { data: allocation, error: allocError } = await supabase
    .from('attribute_allocations')
    .select('*')
    .eq('character_id', characterId)
    .eq('category', category)
    .maybeSingle();

  if (allocError) throw allocError;
  if (!allocation) {
    throw new Error('请先设置该分类的属性分配比例');
  }

  // 获取当前属性
  const attributes = await getCharacterAttributes(characterId);

  // 计算每个属性应该增加的点数
  const increments = {
    wealth: allocation.wealth_percent / 100,
    appearance: allocation.appearance_percent / 100,
    physique: allocation.physique_percent / 100,
    temperament: allocation.temperament_percent / 100,
    execution: allocation.execution_percent / 100,
  };

  // 更新每个属性
  for (const attr of attributes) {
    const increment = increments[attr.attribute_type as AttributeType];
    if (increment === 0) continue;

    const newBaseValue = attr.base_value + increment;
    const newDebuffCount = Math.min(2, Math.floor(newBaseValue / 10));

    await supabase
      .from('character_attributes')
      .update({
        base_value: newBaseValue,
        debuff_count: newDebuffCount,
        updated_at: new Date().toISOString(),
      })
      .eq('id', attr.id);
  }

  // 更新角色总属性和等级
  const { data: character } = await supabase
    .from('characters')
    .select('*')
    .eq('id', characterId)
    .single();

  if (character) {
    const newTotalAttributes = character.total_attributes + 1;
    const newLevel = Math.floor(newTotalAttributes / 30);
    const newBreakLimitPoints =
      character.break_limit_points + (newLevel > character.level ? 1 : 0);

    await supabase
      .from('characters')
      .update({
        total_attributes: newTotalAttributes,
        level: newLevel,
        break_limit_points: newBreakLimitPoints,
        updated_at: new Date().toISOString(),
      })
      .eq('id', characterId);
  }
}

/**
 * 使用破限点
 */
export async function useBreakLimitPoint(
  characterId: string,
  attributeType: AttributeType
): Promise<void> {
  const { data: character } = await supabase
    .from('characters')
    .select('break_limit_points')
    .eq('id', characterId)
    .single();

  if (!character || character.break_limit_points <= 0) {
    throw new Error('破限点不足');
  }

  const { data: attr } = await supabase
    .from('character_attributes')
    .select('*')
    .eq('character_id', characterId)
    .eq('attribute_type', attributeType)
    .single();

  if (!attr) throw new Error('属性不存在');

  if (attr.break_limit_used >= attr.debuff_count) {
    throw new Error('该属性无需使用破限点');
  }

  // 更新属性
  await supabase
    .from('character_attributes')
    .update({
      break_limit_used: attr.break_limit_used + 1,
      updated_at: new Date().toISOString(),
    })
    .eq('id', attr.id);

  // 扣除破限点
  await supabase
    .from('characters')
    .update({
      break_limit_points: character.break_limit_points - 1,
      updated_at: new Date().toISOString(),
    })
    .eq('id', characterId);
}

/**
 * 记录每日完成情况
 */
export async function recordDailyCompletion(
  characterId: string,
  date: string
): Promise<void> {
  const { data, error } = await supabase
    .from('daily_completions')
    .upsert(
      {
        character_id: characterId,
        completion_date: date,
        tasks_completed: 1,
      },
      {
        onConflict: 'character_id,completion_date',
      }
    )
    .select()
    .single();

  if (error) throw error;

  // 检查连续完成天数
  await updateConsecutiveDays(characterId);
}

/**
 * 更新连续完成天数
 */
async function updateConsecutiveDays(characterId: string): Promise<void> {
  const { data: completions } = await supabase
    .from('daily_completions')
    .select('completion_date')
    .eq('character_id', characterId)
    .order('completion_date', { ascending: false })
    .limit(31);

  if (!completions || completions.length === 0) return;

  let consecutiveDays = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < completions.length; i++) {
    const expectedDate = new Date(today);
    expectedDate.setDate(today.getDate() - i);
    const completionDate = new Date(completions[i].completion_date);
    completionDate.setHours(0, 0, 0, 0);

    if (completionDate.getTime() === expectedDate.getTime()) {
      consecutiveDays++;
    } else {
      break;
    }
  }

  // 如果连续30天，奖励破限点
  const { data: character } = await supabase
    .from('characters')
    .select('*')
    .eq('id', characterId)
    .single();

  if (character) {
    const bonusPoints = Math.floor(consecutiveDays / 30) - Math.floor(character.consecutive_days / 30);

    await supabase
      .from('characters')
      .update({
        consecutive_days: consecutiveDays,
        break_limit_points: character.break_limit_points + bonusPoints,
        last_completion_date: new Date().toISOString().split('T')[0],
        updated_at: new Date().toISOString(),
      })
      .eq('id', characterId);
  }
}
