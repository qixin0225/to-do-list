// 主应用页面

import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Sidebar } from '@/components/tasks/Sidebar';
import { TaskCreateForm } from '@/components/tasks/TaskCreateForm';
import { TaskItem } from '@/components/tasks/TaskItem';
import { TaskCategoryGroup } from '@/components/tasks/TaskCategoryGroup';
import { TaskEditDialog } from '@/components/tasks/TaskEditDialog';
import { CompletedSection } from '@/components/tasks/CompletedSection';
import { FilterBar } from '@/components/tasks/FilterBar';
import { CharacterCard } from '@/components/character/CharacterCard';
import { Button } from '@/components/ui/button';
import { Menu } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  toggleTaskComplete,
  getTaskStats,
} from '@/db/taskApi';
import {
  getCharacter,
  getAttributeDisplays,
  getAttributeAllocations,
  addAttributePoints,
  recordDailyCompletion,
} from '@/db/characterApi';
import type { Task, TaskCategory, TaskPriority, CreateTaskInput } from '@/types/task';
import type { Character, AttributeDisplay, AttributeAllocation } from '@/types/character';

export default function MainPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentCategory, setCurrentCategory] = useState<TaskCategory | 'all'>('all');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [deletedTask, setDeletedTask] = useState<{ task: Task; timeoutId: NodeJS.Timeout } | null>(null);

  // 角色系统状态
  const [character, setCharacter] = useState<Character | null>(null);
  const [attributes, setAttributes] = useState<AttributeDisplay[]>([]);
  const [allocations, setAllocations] = useState<AttributeAllocation[]>([]);

  // 加载任务和角色数据
  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  // 根据角色性别设置主题色
  useEffect(() => {
    if (character) {
      const root = document.documentElement;
      root.setAttribute('data-gender', character.gender);
    }
  }, [character]);

  const loadData = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      
      // 加载角色信息
      const characterData = await getCharacter(user.id);
      if (!characterData) {
        // 如果没有角色，跳转到创建角色页面
        navigate('/character/create');
        return;
      }
      setCharacter(characterData);

      // 加载属性
      const attributesData = await getAttributeDisplays(characterData.id);
      setAttributes(attributesData);

      // 加载属性分配设置
      const allocationsData = await getAttributeAllocations(characterData.id);
      setAllocations(allocationsData);

      // 加载任务
      const data = await getTasks(user.id);
      setTasks(data);
    } catch (error) {
      console.error('加载数据失败:', error);
      toast({
        title: '加载失败',
        description: '无法加载数据',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  // 计算任务统计
  const taskCounts = useMemo(() => {
    const pending = tasks.filter((t) => !t.is_completed);
    return {
      all: pending.length,
      personal: pending.filter((t) => t.category === 'personal').length,
      work: pending.filter((t) => t.category === 'work').length,
      side_project: pending.filter((t) => t.category === 'side_project').length,
      other: pending.filter((t) => t.category === 'other').length,
    };
  }, [tasks]);

  // 筛选任务
  const filteredTasks = useMemo(() => {
    let filtered = tasks;

    // 按分类筛选
    if (currentCategory !== 'all') {
      filtered = filtered.filter((t) => t.category === currentCategory);
    }

    // 按搜索关键词筛选
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.title.toLowerCase().includes(query) ||
          t.description?.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [tasks, currentCategory, searchQuery]);

  // 分离待办和已完成任务
  const pendingTasks = filteredTasks.filter((t) => !t.is_completed);
  const completedTasks = filteredTasks.filter((t) => t.is_completed);

  // 按分类分组待办任务（仅在"全部任务"视图下使用）
  const groupedPendingTasks = useMemo(() => {
    if (currentCategory !== 'all') return null;

    return {
      personal: pendingTasks.filter((t) => t.category === 'personal'),
      work: pendingTasks.filter((t) => t.category === 'work'),
      side_project: pendingTasks.filter((t) => t.category === 'side_project'),
      other: pendingTasks.filter((t) => t.category === 'other'),
    };
  }, [currentCategory, pendingTasks]);

  // 创建任务
  const handleCreateTask = async (input: CreateTaskInput) => {
    if (!user) return;

    try {
      const newTask = await createTask(user.id, input);
      setTasks([newTask, ...tasks]);
      toast({
        title: '创建成功',
        description: '任务已添加到列表',
      });
    } catch (error) {
      console.error('创建任务失败:', error);
      toast({
        title: '创建失败',
        description: '无法创建任务，请重试',
        variant: 'destructive',
      });
      throw error;
    }
  };

  // 更新任务
  const handleUpdateTask = async (
    taskId: string,
    input: {
      title?: string;
      description?: string;
      priority?: TaskPriority | null;
      category?: TaskCategory;
    }
  ) => {
    try {
      const updatedTask = await updateTask(taskId, input);
      setTasks(tasks.map((t) => (t.id === taskId ? updatedTask : t)));
      toast({
        title: '更新成功',
        description: '任务已更新',
      });
    } catch (error) {
      console.error('更新任务失败:', error);
      toast({
        title: '更新失败',
        description: '无法更新任务，请重试',
        variant: 'destructive',
      });
      throw error;
    }
  };

  // 切换任务完成状态
  const handleToggleComplete = async (taskId: string, isCompleted: boolean) => {
    if (!user || !character) return;

    try {
      // 如果是完成任务，先检查属性分配设置
      if (isCompleted) {
        const task = tasks.find((t) => t.id === taskId);
        if (task) {
          // 检查是否已设置该分类的属性分配
          const hasAllocation = allocations.some((a) => a.category === task.category);
          
          if (!hasAllocation) {
            const categoryLabels = {
              personal: '个人',
              work: '工作',
              side_project: '副业',
              other: '其他',
            };
            toast({
              title: '请先设置属性分配',
              description: `完成${categoryLabels[task.category]}任务前，请先在角色页面设置属性分配比例`,
              variant: 'destructive',
            });
            return;
          }
        }
      }

      const updatedTask = await toggleTaskComplete(taskId, isCompleted);
      setTasks(tasks.map((t) => (t.id === taskId ? updatedTask : t)));

      // 如果是完成任务，增加属性点
      if (isCompleted) {
        const task = tasks.find((t) => t.id === taskId);
        if (task) {
          try {
            // 增加属性点
            await addAttributePoints(character.id, task.category);

            // 记录每日完成
            await recordDailyCompletion(character.id, new Date().toISOString().split('T')[0]);

            // 重新加载角色数据
            const updatedCharacter = await getCharacter(user.id);
            if (updatedCharacter) setCharacter(updatedCharacter);

            const updatedAttributes = await getAttributeDisplays(character.id);
            setAttributes(updatedAttributes);

            toast({
              title: '任务完成！',
              description: '获得1个属性点 ✨',
            });
          } catch (error) {
            console.error('增加属性点失败:', error);
            toast({
              title: '属性增加失败',
              description: error instanceof Error ? error.message : '未知错误',
              variant: 'destructive',
            });
          }
        }
      }
    } catch (error) {
      console.error('更新任务状态失败:', error);
      toast({
        title: '操作失败',
        description: '无法更新任务状态',
        variant: 'destructive',
      });
    }
  };

  // 删除任务
  const handleDeleteTask = async (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    // 清除之前的撤销定时器
    if (deletedTask) {
      clearTimeout(deletedTask.timeoutId);
    }

    // 立即从列表中移除
    setTasks(tasks.filter((t) => t.id !== taskId));

    // 设置5秒后真正删除
    const timeoutId = setTimeout(async () => {
      try {
        await deleteTask(taskId);
        setDeletedTask(null);
      } catch (error) {
        console.error('删除任务失败:', error);
        // 删除失败，恢复任务
        setTasks((prev) => [...prev, task]);
        toast({
          title: '删除失败',
          description: '无法删除任务，请重试',
          variant: 'destructive',
        });
      }
    }, 5000);

    setDeletedTask({ task, timeoutId });

    // 显示撤销提示
    toast({
      title: '任务已删除',
      description: '5秒内可撤销',
      action: (
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleUndoDelete()}
        >
          撤销
        </Button>
      ),
    });
  };

  // 撤销删除
  const handleUndoDelete = () => {
    if (!deletedTask) return;

    clearTimeout(deletedTask.timeoutId);
    setTasks((prev) => [...prev, deletedTask.task]);
    setDeletedTask(null);

    toast({
      title: '已撤销',
      description: '任务已恢复',
    });
  };

  // 编辑任务
  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setEditDialogOpen(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
          <p className="mt-4 text-muted-foreground">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      {/* 桌面侧边栏 */}
      <div className="hidden lg:block">
        <Sidebar
          currentCategory={currentCategory}
          onCategoryChange={setCurrentCategory}
          taskCounts={taskCounts}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      </div>

      {/* 移动端侧边栏 */}
      <Sheet>
        <SheetTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="lg:hidden fixed top-4 left-4 z-50"
          >
            <Menu className="w-5 h-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="p-0 w-64">
          <Sidebar
            currentCategory={currentCategory}
            onCategoryChange={setCurrentCategory}
            taskCounts={taskCounts}
            collapsed={false}
            onToggleCollapse={() => {}}
          />
        </SheetContent>
      </Sheet>

      {/* 主内容区 */}
      <div className="flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto p-6 lg:p-8">
          {/* 角色信息卡片 - 仅在全部任务视图显示 */}
          {currentCategory === 'all' && character && (
            <div className="mb-6">
              <CharacterCard character={character} attributes={attributes} />
            </div>
          )}

          <div className="mb-6">
            <h2 className="text-2xl font-bold text-foreground mb-2">
              {currentCategory === 'all'
                ? '全部任务'
                : currentCategory === 'personal'
                  ? '个人任务'
                  : currentCategory === 'work'
                    ? '工作任务'
                    : currentCategory === 'side_project'
                      ? '副业任务'
                      : '其他任务'}
            </h2>
            <p className="text-muted-foreground">
              {taskCounts[currentCategory]} 个待办任务
            </p>
          </div>

          {/* 任务创建表单 */}
          <TaskCreateForm
            currentCategory={currentCategory}
            onSubmit={handleCreateTask}
          />

          {/* 筛选栏 */}
          <FilterBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />

          {/* 待办任务列表 */}
          {pendingTasks.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">
                {searchQuery
                  ? '未找到相关任务'
                  : '暂无待办任务'}
              </p>
              {!searchQuery && (
                <p className="text-sm text-muted-foreground">
                  点击上方输入框添加第一条任务
                </p>
              )}
            </div>
          ) : currentCategory === 'all' && groupedPendingTasks ? (
            // 全部任务视图：按分类分组显示（两行两列布局）
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <TaskCategoryGroup
                category="personal"
                tasks={groupedPendingTasks.personal}
                onToggleComplete={handleToggleComplete}
                onEdit={handleEditTask}
                onDelete={handleDeleteTask}
              />
              <TaskCategoryGroup
                category="work"
                tasks={groupedPendingTasks.work}
                onToggleComplete={handleToggleComplete}
                onEdit={handleEditTask}
                onDelete={handleDeleteTask}
              />
              <TaskCategoryGroup
                category="side_project"
                tasks={groupedPendingTasks.side_project}
                onToggleComplete={handleToggleComplete}
                onEdit={handleEditTask}
                onDelete={handleDeleteTask}
              />
              <TaskCategoryGroup
                category="other"
                tasks={groupedPendingTasks.other}
                onToggleComplete={handleToggleComplete}
                onEdit={handleEditTask}
                onDelete={handleDeleteTask}
              />
            </div>
          ) : (
            // 单个分类视图：列表显示
            <div className="space-y-2">
              {pendingTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onToggleComplete={handleToggleComplete}
                  onEdit={handleEditTask}
                  onDelete={handleDeleteTask}
                />
              ))}
            </div>
          )}

          {/* 已完成任务区域 */}
          <CompletedSection
            tasks={completedTasks}
            onToggleComplete={handleToggleComplete}
            onEdit={handleEditTask}
            onDelete={handleDeleteTask}
          />
        </div>
      </div>

      {/* 编辑对话框 */}
      <TaskEditDialog
        task={editingTask}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        onSubmit={handleUpdateTask}
      />
    </div>
  );
}
