// 任务分类分组组件

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TaskItem } from './TaskItem';
import { User, Briefcase, Lightbulb, MoreHorizontal } from 'lucide-react';
import type { Task, TaskCategory } from '@/types/task';

interface TaskCategoryGroupProps {
  category: TaskCategory;
  tasks: Task[];
  onToggleComplete: (taskId: string, isCompleted: boolean) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
}

const categoryConfig: Record<
  TaskCategory,
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  personal: { label: '个人', icon: User },
  work: { label: '工作', icon: Briefcase },
  side_project: { label: '副业', icon: Lightbulb },
  other: { label: '其他', icon: MoreHorizontal },
};

export function TaskCategoryGroup({
  category,
  tasks,
  onToggleComplete,
  onEdit,
  onDelete,
}: TaskCategoryGroupProps) {
  if (tasks.length === 0) return null;

  const config = categoryConfig[category];
  const Icon = config.icon;

  return (
    <Card className="rounded-3xl overflow-hidden glass-effect glass-border shadow-lg hover:shadow-xl transition-shadow">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-3 text-base">
          <Icon className="w-5 h-5 text-primary" />
          <span className="font-semibold">{config.label}</span>
          <span className="text-sm text-muted-foreground ml-auto font-normal">
            {tasks.length} 个任务
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {tasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            onToggleComplete={onToggleComplete}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </CardContent>
    </Card>
  );
}
