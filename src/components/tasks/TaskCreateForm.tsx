// 任务创建表单组件

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Plus, X } from 'lucide-react';
import type { TaskPriority, TaskCategory } from '@/types/task';

interface TaskCreateFormProps {
  currentCategory: TaskCategory | 'all';
  onSubmit: (data: {
    title: string;
    description?: string;
    priority?: TaskPriority;
    category: TaskCategory;
  }) => Promise<void>;
}

const priorityOptions = [
  { value: 'high', label: '优先' },
  { value: 'medium', label: '次优先' },
  { value: 'low', label: '不做也行' },
];

const categoryOptions = [
  { value: 'personal', label: '个人' },
  { value: 'work', label: '工作' },
  { value: 'side_project', label: '副业' },
  { value: 'other', label: '其他' },
];

export function TaskCreateForm({ currentCategory, onSubmit }: TaskCreateFormProps) {
  const [expanded, setExpanded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: '' as TaskPriority | '',
    category: (currentCategory === 'all' ? 'personal' : currentCategory) as TaskCategory,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        title: formData.title.trim(),
        description: formData.description.trim() || undefined,
        priority: formData.priority || undefined,
        category: formData.category,
      });

      // 重置表单
      setFormData({
        title: '',
        description: '',
        priority: '',
        category: currentCategory === 'all' ? 'personal' : currentCategory,
      });
      setExpanded(false);
    } catch (error) {
      console.error('创建任务失败:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && !expanded) {
      e.preventDefault();
      if (formData.title.trim()) {
        handleSubmit(e);
      } else {
        setExpanded(true);
      }
    } else if (e.key === 'Escape') {
      setExpanded(false);
    }
  };

  if (!expanded) {
    return (
      <div className="mb-6">
        <div className="relative">
          <Input
            placeholder="添加任务，按回车创建"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            onFocus={() => setExpanded(true)}
            onKeyDown={handleKeyDown}
            className="pr-10"
          />
          <Plus className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        </div>
      </div>
    );
  }

  return (
    <Card className="mb-6 p-4">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-semibold">创建新任务</h3>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setExpanded(false)}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="space-y-2">
          <Label htmlFor="task-title">任务标题 *</Label>
          <Input
            id="task-title"
            placeholder="输入任务标题"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            onKeyDown={handleKeyDown}
            required
            autoFocus
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="task-priority">优先级</Label>
            <Select
              value={formData.priority}
              onValueChange={(value) =>
                setFormData({ ...formData, priority: value as TaskPriority })
              }
            >
              <SelectTrigger id="task-priority">
                <SelectValue placeholder="选择优先级" />
              </SelectTrigger>
              <SelectContent>
                {priorityOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="task-category">分类 *</Label>
            <Select
              value={formData.category}
              onValueChange={(value) =>
                setFormData({ ...formData, category: value as TaskCategory })
              }
            >
              <SelectTrigger id="task-category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categoryOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="task-description">备注</Label>
          <Textarea
            id="task-description"
            placeholder="添加备注信息（可选）"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={3}
          />
        </div>

        <div className="flex gap-2 justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => setExpanded(false)}
          >
            取消
          </Button>
          <Button type="submit" disabled={isSubmitting || !formData.title.trim()}>
            {isSubmitting ? '创建中...' : '创建任务'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
