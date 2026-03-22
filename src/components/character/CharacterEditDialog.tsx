// 角色编辑对话框

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { updateCharacter } from '@/db/characterApi';
import type { Character, Gender } from '@/types/character';

interface CharacterEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  character: Character;
  onSuccess: () => void;
}

export function CharacterEditDialog({
  open,
  onOpenChange,
  character,
  onSuccess,
}: CharacterEditDialogProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: character.name,
    age: character.age.toString(),
    gender: character.gender,
    height: character.height.toString(),
    weight: character.weight.toString(),
  });

  useEffect(() => {
    setFormData({
      name: character.name,
      age: character.age.toString(),
      gender: character.gender,
      height: character.height.toString(),
      weight: character.weight.toString(),
    });
  }, [character]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 表单验证
    if (!formData.name.trim()) {
      toast({
        title: '请输入角色姓名',
        variant: 'destructive',
      });
      return;
    }

    const age = Number.parseInt(formData.age);
    if (!age || age <= 0 || age >= 150) {
      toast({
        title: '请输入有效的年龄（1-149）',
        variant: 'destructive',
      });
      return;
    }

    const height = Number.parseInt(formData.height);
    if (!height || height <= 0 || height >= 300) {
      toast({
        title: '请输入有效的身高（1-299cm）',
        variant: 'destructive',
      });
      return;
    }

    const weight = Number.parseFloat(formData.weight);
    if (!weight || weight <= 0 || weight >= 500) {
      toast({
        title: '请输入有效的体重（0.01-499.99kg）',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await updateCharacter(character.id, {
        name: formData.name.trim(),
        age,
        gender: formData.gender,
        height,
        weight,
      });

      toast({
        title: '更新成功',
        description: '角色信息已更新',
      });

      onSuccess();
      onOpenChange(false);
    } catch (error) {
      console.error('更新角色失败:', error);
      toast({
        title: '更新失败',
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
          <DialogTitle>编辑角色信息</DialogTitle>
          <DialogDescription>修改角色的基本信息</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-name">角色姓名 *</Label>
            <Input
              id="edit-name"
              placeholder="请输入角色姓名"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              maxLength={50}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-age">年龄 *</Label>
              <Input
                id="edit-age"
                type="number"
                placeholder="年龄"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                min="1"
                max="149"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-gender">性别 *</Label>
              <Select
                value={formData.gender}
                onValueChange={(value) =>
                  setFormData({ ...formData, gender: value as Gender })
                }
              >
                <SelectTrigger id="edit-gender">
                  <SelectValue placeholder="选择性别" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">男</SelectItem>
                  <SelectItem value="female">女</SelectItem>
                  <SelectItem value="other">其他</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-height">身高 (cm) *</Label>
              <Input
                id="edit-height"
                type="number"
                placeholder="身高"
                value={formData.height}
                onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                min="1"
                max="299"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-weight">体重 (kg) *</Label>
              <Input
                id="edit-weight"
                type="number"
                step="0.01"
                placeholder="体重"
                value={formData.weight}
                onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                min="0.01"
                max="499.99"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              取消
            </Button>
            <Button type="submit" disabled={isSubmitting} className="flex-1">
              {isSubmitting ? '保存中...' : '保存'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
