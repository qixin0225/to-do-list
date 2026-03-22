// 角色创建页面

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { createCharacter } from '@/db/characterApi';
import type { Gender } from '@/types/character';
import { Sparkles } from 'lucide-react';

export function CharacterCreatePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: '' as Gender | '',
    height: '',
    weight: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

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

    if (!formData.gender) {
      toast({
        title: '请选择性别',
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
      await createCharacter(user.id, {
        name: formData.name.trim(),
        age,
        gender: formData.gender,
        height,
        weight,
      });

      toast({
        title: '角色创建成功！',
        description: '开始你的成长之旅吧',
      });

      navigate('/');
    } catch (error) {
      console.error('创建角色失败:', error);
      toast({
        title: '创建角色失败',
        description: error instanceof Error ? error.message : '未知错误',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background via-background to-primary/5">
      <Card className="w-full max-w-md glass-effect glass-border shadow-xl">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl">创建你的角色</CardTitle>
          <CardDescription>开启属性成长之旅</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">角色姓名 *</Label>
              <Input
                id="name"
                placeholder="请输入角色姓名"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                maxLength={50}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="age">年龄 *</Label>
                <Input
                  id="age"
                  type="number"
                  placeholder="年龄"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  min="1"
                  max="149"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="gender">性别 *</Label>
                <Select
                  value={formData.gender}
                  onValueChange={(value) =>
                    setFormData({ ...formData, gender: value as Gender })
                  }
                >
                  <SelectTrigger id="gender">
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
                <Label htmlFor="height">身高 (cm) *</Label>
                <Input
                  id="height"
                  type="number"
                  placeholder="身高"
                  value={formData.height}
                  onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                  min="1"
                  max="299"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="weight">体重 (kg) *</Label>
                <Input
                  id="weight"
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

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? '创建中...' : '创建角色'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
