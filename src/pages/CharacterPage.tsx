// 角色信息页面

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { CharacterCard } from '@/components/character/CharacterCard';
import { CharacterEditDialog } from '@/components/character/CharacterEditDialog';
import { AttributeAllocationDialog } from '@/components/character/AttributeAllocationDialog';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Settings, Edit } from 'lucide-react';
import type { Character, AttributeDisplay, AttributeAllocation } from '@/types/character';
import type { TaskCategory } from '@/types/task';
import {
  getCharacter,
  getAttributeDisplays,
  getAttributeAllocations,
} from '@/db/characterApi';

export function CharacterPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [character, setCharacter] = useState<Character | null>(null);
  const [attributes, setAttributes] = useState<AttributeDisplay[]>([]);
  const [allocations, setAllocations] = useState<AttributeAllocation[]>([]);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [allocationDialogOpen, setAllocationDialogOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<TaskCategory>('personal');

  useEffect(() => {
    loadData();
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

    setLoading(true);
    try {
      const characterData = await getCharacter(user.id);
      if (!characterData) {
        navigate('/character/create');
        return;
      }
      setCharacter(characterData);

      const attributesData = await getAttributeDisplays(characterData.id);
      setAttributes(attributesData);

      const allocationsData = await getAttributeAllocations(characterData.id);
      setAllocations(allocationsData);
    } catch (error) {
      console.error('加载角色数据失败:', error);
      toast({
        title: '加载失败',
        description: error instanceof Error ? error.message : '未知错误',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAllocationDialog = (category: TaskCategory) => {
    setSelectedCategory(category);
    setAllocationDialogOpen(true);
  };

  const categoryLabels: Record<TaskCategory, string> = {
    personal: '个人',
    work: '工作',
    side_project: '副业',
    other: '其他',
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">加载中...</p>
      </div>
    );
  }

  if (!character) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        {/* 头部 */}
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate('/')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回
          </Button>
          <h1 className="text-2xl font-bold">角色信息</h1>
          <Button variant="outline" onClick={() => setEditDialogOpen(true)}>
            <Edit className="w-4 h-4 mr-2" />
            编辑
          </Button>
        </div>

        {/* 角色卡片 */}
        <CharacterCard character={character} attributes={attributes} />

        {/* 属性分配设置 */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">属性分配设置</h2>
          <p className="text-sm text-muted-foreground">
            完成不同分类的任务时，1个属性点将按以下比例分配到各属性
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(['personal', 'work', 'side_project', 'other'] as TaskCategory[]).map((category) => {
              const allocation = allocations.find((a) => a.category === category);
              return (
                <div
                  key={category}
                  className="p-4 rounded-lg glass-effect glass-border hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold">{categoryLabels[category]}任务</h3>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleOpenAllocationDialog(category)}
                    >
                      <Settings className="w-4 h-4 mr-1" />
                      {allocation ? '修改' : '设置'}
                    </Button>
                  </div>
                  {allocation ? (
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">财富</span>
                        <span>{allocation.wealth_percent}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">颜值</span>
                        <span>{allocation.appearance_percent}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">身材</span>
                        <span>{allocation.physique_percent}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">气质</span>
                        <span>{allocation.temperament_percent}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">执行力</span>
                        <span>{allocation.execution_percent}%</span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">未设置</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 角色编辑对话框 */}
      {character && (
        <CharacterEditDialog
          open={editDialogOpen}
          onOpenChange={setEditDialogOpen}
          character={character}
          onSuccess={loadData}
        />
      )}

      {/* 属性分配对话框 */}
      {character && (
        <AttributeAllocationDialog
          open={allocationDialogOpen}
          onOpenChange={setAllocationDialogOpen}
          characterId={character.id}
          category={selectedCategory}
          initialAllocation={allocations.find((a) => a.category === selectedCategory)}
          onSuccess={loadData}
        />
      )}
    </div>
  );
}
