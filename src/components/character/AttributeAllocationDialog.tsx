// 属性分配设置对话框

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { setAttributeAllocation } from '@/db/characterApi';
import type { TaskCategory } from '@/types/task';
import type { AttributeAllocationInput } from '@/types/character';

interface AttributeAllocationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  characterId: string;
  category: TaskCategory;
  initialAllocation?: AttributeAllocationInput;
  onSuccess: () => void;
}

const categoryLabels: Record<TaskCategory, string> = {
  personal: '个人',
  work: '工作',
  side_project: '副业',
  other: '其他',
};

const attributeLabels = {
  wealth: '财富',
  appearance: '颜值',
  physique: '身材',
  temperament: '气质',
  execution: '执行力',
};

export function AttributeAllocationDialog({
  open,
  onOpenChange,
  characterId,
  category,
  initialAllocation,
  onSuccess,
}: AttributeAllocationDialogProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [allocation, setAllocation] = useState({
    wealth_percent: 20,
    appearance_percent: 20,
    physique_percent: 20,
    temperament_percent: 20,
    execution_percent: 20,
  });

  useEffect(() => {
    if (initialAllocation) {
      setAllocation({
        wealth_percent: initialAllocation.wealth_percent,
        appearance_percent: initialAllocation.appearance_percent,
        physique_percent: initialAllocation.physique_percent,
        temperament_percent: initialAllocation.temperament_percent,
        execution_percent: initialAllocation.execution_percent,
      });
    }
  }, [initialAllocation]);

  const total =
    allocation.wealth_percent +
    allocation.appearance_percent +
    allocation.physique_percent +
    allocation.temperament_percent +
    allocation.execution_percent;

  const handleSliderChange = (key: keyof typeof allocation, value: number[]) => {
    setAllocation({ ...allocation, [key]: value[0] });
  };

  const handleSubmit = async () => {
    if (total !== 100) {
      toast({
        title: '分配比例错误',
        description: '所有属性的分配比例总和必须为100%',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await setAttributeAllocation(characterId, {
        category,
        ...allocation,
      });

      toast({
        title: '设置成功',
        description: `已设置${categoryLabels[category]}任务的属性分配比例`,
      });

      onSuccess();
      onOpenChange(false);
    } catch (error) {
      console.error('设置属性分配失败:', error);
      toast({
        title: '设置失败',
        description: error instanceof Error ? error.message : '未知错误',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>设置属性分配 - {categoryLabels[category]}</DialogTitle>
          <DialogDescription>
            完成{categoryLabels[category]}任务时，1个属性点将按以下比例分配到各属性
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {Object.entries(attributeLabels).map(([key, label]) => (
            <div key={key} className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>{label}</Label>
                <span className="text-sm font-semibold text-primary">
                  {allocation[`${key}_percent` as keyof typeof allocation]}%
                </span>
              </div>
              <Slider
                value={[allocation[`${key}_percent` as keyof typeof allocation]]}
                onValueChange={(value) =>
                  handleSliderChange(`${key}_percent` as keyof typeof allocation, value)
                }
                min={0}
                max={100}
                step={10}
                className="w-full"
              />
            </div>
          ))}

          <div className="flex items-center justify-between p-3 rounded-lg bg-muted">
            <span className="font-medium">总计</span>
            <span
              className={`text-lg font-bold ${total === 100 ? 'text-primary' : 'text-destructive'}`}
            >
              {total}%
            </span>
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
            取消
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting || total !== 100} className="flex-1">
            {isSubmitting ? '保存中...' : '保存'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
