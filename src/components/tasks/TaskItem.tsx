// 任务项组件

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Trash2, Edit } from 'lucide-react';
import type { Task, TaskPriority } from '@/types/task';

interface TaskItemProps {
  task: Task;
  onToggleComplete: (taskId: string, isCompleted: boolean) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
}

// 优先级背景色配置（更鲜艳的色彩）
const priorityBgConfig: Record<TaskPriority, string> = {
  high: 'bg-gradient-to-r from-red-50 to-red-100 border-red-200 hover:border-red-300 hover:shadow-md',
  medium: 'bg-gradient-to-r from-amber-50 to-amber-100 border-amber-200 hover:border-amber-300 hover:shadow-md',
  low: 'bg-gradient-to-r from-slate-100 to-slate-200 border-slate-300 hover:border-slate-400 hover:shadow-md',
};

export function TaskItem({ task, onToggleComplete, onEdit, onDelete }: TaskItemProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // 根据优先级获取背景色类名
  const getBgClassName = () => {
    if (task.is_completed) {
      return 'bg-muted/50 border-muted opacity-60';
    }
    if (task.priority) {
      return priorityBgConfig[task.priority];
    }
    return 'bg-gradient-to-r from-white to-gray-50 border-border hover:border-primary/50 hover:shadow-md';
  };

  const handleDelete = () => {
    setIsDeleting(true);
    setTimeout(() => {
      onDelete(task.id);
    }, 300);
  };

  return (
    <div
      className={`group flex items-start gap-3 p-5 rounded-xl border transition-all hover-lift glass-border ${getBgClassName()} ${
        isDeleting ? 'slide-out-animate' : ''
      } ${task.is_completed ? 'fade-completed' : ''}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 复选框 */}
      <Checkbox
        checked={task.is_completed}
        onCheckedChange={(checked) => onToggleComplete(task.id, checked as boolean)}
        className="mt-1"
      />

      {/* 任务内容 */}
      <div className="flex-1 min-w-0">
        {/* 任务标题 */}
        <button
          type="button"
          onClick={() => onEdit(task)}
          className={`w-full text-left font-medium transition-all ${
            task.is_completed
              ? 'line-through text-muted-foreground'
              : 'text-foreground hover:text-primary'
          }`}
          style={{ fontWeight: 500 }}
        >
          {task.title}
        </button>

        {/* 备注 */}
        {task.description && (
          <p className="text-sm mt-2 text-muted-foreground leading-relaxed">
            {task.description}
          </p>
        )}
      </div>

      {/* 操作按钮 */}
      <div
        className={`flex gap-1 transition-opacity ${
          isHovered ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onEdit(task)}
          className="h-8 w-8 hover:bg-primary/10"
        >
          <Edit className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleDelete}
          className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
