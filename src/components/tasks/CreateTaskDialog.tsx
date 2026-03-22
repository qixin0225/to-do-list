import { useState } from 'react';
import { useUser } from '@/contexts/UserContext';
import { createTask } from '@/db/api';
import { Goal } from '@/types/types';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';
import { Plus } from 'lucide-react';

interface CreateTaskDialogProps {
  onSuccess?: () => void;
  goals: Goal[];
  defaultGoalId?: string;
}

interface TaskFormData {
  goal_id: string;
  title: string;
  description: string;
  task_type: '月度' | '每日' | '';
  due_date: string;
}

const CreateTaskDialog = ({ onSuccess, goals, defaultGoalId }: CreateTaskDialogProps) => {
  const { userId } = useUser();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<TaskFormData>({
    defaultValues: {
      goal_id: defaultGoalId || '',
      title: '',
      description: '',
      task_type: '',
      due_date: '',
    },
  });

  const onSubmit = async (data: TaskFormData) => {
    if (!userId) {
      toast({
        title: '错误',
        description: '用户未初始化',
        variant: 'destructive',
      });
      return;
    }

    try {
      setIsSubmitting(true);
      await createTask({
        goal_id: data.goal_id,
        user_id: userId,
        title: data.title,
        description: data.description || null,
        task_type: data.task_type || null,
        due_date: data.due_date || null,
        status: '待完成',
      });

      toast({
        title: '成功',
        description: '任务创建成功',
      });

      form.reset({ goal_id: defaultGoalId || '' });
      setOpen(false);
      onSuccess?.();
    } catch (error) {
      console.error('创建任务失败:', error);
      toast({
        title: '错误',
        description: '创建任务失败，请重试',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="mr-2 h-4 w-4" />
          添加任务
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>创建新任务</DialogTitle>
          <DialogDescription>
            为目标添加具体的执行任务
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="goal_id"
              rules={{ required: '请选择关联目标' }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>关联目标 *</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="选择目标" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {goals.map(goal => (
                        <SelectItem key={goal.id} value={goal.id}>
                          {goal.title} ({goal.category})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="title"
              rules={{ required: '请输入任务标题' }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>任务标题 *</FormLabel>
                  <FormControl>
                    <Input placeholder="例如：完成需求文档" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>任务描述</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="详细描述任务内容..." 
                      className="min-h-[80px]"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="task_type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>任务类型</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="选择类型" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="月度">月度</SelectItem>
                        <SelectItem value="每日">每日</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="due_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>截止日期</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isSubmitting}
              >
                取消
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? '创建中...' : '创建任务'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateTaskDialog;
