// 角色信息卡片组件

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { User, TrendingUp, Zap } from 'lucide-react';
import type { Character, AttributeDisplay } from '@/types/character';

interface CharacterCardProps {
  character: Character;
  attributes: AttributeDisplay[];
}

const genderLabels = {
  male: '男',
  female: '女',
  other: '其他',
};

export function CharacterCard({ character, attributes }: CharacterCardProps) {
  const nextLevelProgress = (character.total_attributes % 30) / 30 * 100;

  return (
    <Card className="glass-effect glass-border shadow-lg">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="w-6 h-6 text-primary" />
            </div>
            <div>
              <CardTitle className="text-xl">{character.name}</CardTitle>
              <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                <span>{genderLabels[character.gender]}</span>
                <span>•</span>
                <span>{character.age}岁</span>
                <span>•</span>
                <span>{character.height}cm</span>
                <span>•</span>
                <span>{character.weight}kg</span>
              </div>
            </div>
          </div>
          <Badge variant="secondary" className="text-lg px-3 py-1">
            Lv.{character.level}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* 等级进度 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              <span className="font-medium">升级进度</span>
            </div>
            <span className="text-muted-foreground">
              {character.total_attributes % 30}/30
            </span>
          </div>
          <Progress value={nextLevelProgress} className="h-2" />
        </div>

        {/* 破限点 */}
        <div className="flex items-center justify-between p-3 rounded-lg bg-primary/5 border border-primary/20">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            <span className="font-medium">破限点</span>
          </div>
          <span className="text-2xl font-bold text-primary">
            {character.break_limit_points}
          </span>
        </div>

        {/* 连续完成天数 */}
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">连续完成</span>
          <span className="font-semibold">
            {character.consecutive_days} 天
            {character.consecutive_days >= 30 && (
              <span className="text-primary ml-1">🔥</span>
            )}
          </span>
        </div>

        {/* 五大属性 */}
        <div className="space-y-3">
          <h4 className="font-semibold text-sm">五大属性</h4>
          {attributes.map((attr) => (
            <div key={attr.type} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">{attr.label}</span>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">
                    {attr.effectiveValue.toFixed(2)}
                  </span>
                  {attr.debuffCount > 0 && (
                    <Badge
                      variant={attr.debuffCount > attr.breakLimitUsed ? 'destructive' : 'secondary'}
                      className="text-xs"
                    >
                      {attr.growthRate * 100}%
                    </Badge>
                  )}
                </div>
              </div>
              <Progress value={(attr.effectiveValue % 10) * 10} className="h-1.5" />
              {attr.debuffCount > attr.breakLimitUsed && (
                <p className="text-xs text-muted-foreground">
                  负面Buff × {attr.debuffCount - attr.breakLimitUsed}
                </p>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
