// 侧边栏组件

import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  CheckCircle2,
  ListTodo,
  User,
  Briefcase,
  Lightbulb,
  MoreHorizontal,
  UserCircle,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { TaskCategory } from '@/types/task';

interface SidebarProps {
  currentCategory: TaskCategory | 'all';
  onCategoryChange: (category: TaskCategory | 'all') => void;
  taskCounts: {
    all: number;
    personal: number;
    work: number;
    side_project: number;
    other: number;
  };
  collapsed: boolean;
  onToggleCollapse: () => void;
}

const categories = [
  { id: 'all' as const, label: '全部任务', icon: ListTodo },
  { id: 'personal' as const, label: '个人', icon: User },
  { id: 'work' as const, label: '工作', icon: Briefcase },
  { id: 'side_project' as const, label: '副业', icon: Lightbulb },
  { id: 'other' as const, label: '其他', icon: MoreHorizontal },
];

export function Sidebar({
  currentCategory,
  onCategoryChange,
  taskCounts,
  collapsed,
  onToggleCollapse,
}: SidebarProps) {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('退出登录失败:', error);
    }
  };

  return (
    <div
      className={`flex flex-col h-full glass-effect glass-border border-r border-sidebar-border transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 border-b border-sidebar-border">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-6 h-6 text-sidebar-primary" />
            <h1 className="text-lg font-semibold text-sidebar-foreground">简洁任务清单</h1>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleCollapse}
          className="text-sidebar-foreground hover:bg-sidebar-accent"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </Button>
      </div>

      {/* 分类导航 */}
      <ScrollArea className="flex-1 p-2">
        <div className="space-y-1">
          {categories.map((category) => {
            const Icon = category.icon;
            const count = taskCounts[category.id];
            const isActive = currentCategory === category.id;

            return (
              <Button
                key={category.id}
                variant={isActive ? 'default' : 'ghost'}
                className={`w-full justify-start ${
                  collapsed ? 'px-2' : 'px-3'
                } ${
                  isActive
                    ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                }`}
                onClick={() => onCategoryChange(category.id)}
              >
                <Icon className={`${collapsed ? 'w-5 h-5' : 'w-4 h-4 mr-2'} shrink-0`} />
                {!collapsed && (
                  <>
                    <span className="flex-1 text-left">{category.label}</span>
                    {count > 0 && (
                      <Badge
                        variant={isActive ? 'secondary' : 'outline'}
                        className="ml-auto"
                      >
                        {count}
                      </Badge>
                    )}
                  </>
                )}
              </Button>
            );
          })}
        </div>
      </ScrollArea>

      {/* 底部用户信息 */}
      <div className="p-4 border-t border-sidebar-border space-y-2">
        {!collapsed && (
          <>
            <div className="mb-3">
              <p className="text-sm font-medium text-sidebar-foreground truncate">
                {profile?.email}
              </p>
              <p className="text-xs text-sidebar-foreground/60">
                {profile?.role === 'admin' ? '管理员' : '用户'}
              </p>
            </div>
            <Separator className="mb-3" />
          </>
        )}
        
        {/* 角色信息按钮 */}
        <Button
          variant="ghost"
          className={`w-full ${
            collapsed ? 'px-2' : 'justify-start'
          } text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground`}
          onClick={() => navigate('/character')}
        >
          <UserCircle className={`${collapsed ? 'w-5 h-5' : 'w-4 h-4 mr-2'} shrink-0`} />
          {!collapsed && <span>角色信息</span>}
        </Button>

        {/* 退出登录按钮 */}
        <Button
          variant="ghost"
          className={`w-full ${
            collapsed ? 'px-2' : 'justify-start'
          } text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground`}
          onClick={handleSignOut}
        >
          <LogOut className={`${collapsed ? 'w-5 h-5' : 'w-4 h-4 mr-2'} shrink-0`} />
          {!collapsed && <span>退出登录</span>}
        </Button>
      </div>
    </div>
  );
}
