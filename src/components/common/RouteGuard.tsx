// 路由守卫组件

import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

// 公开路由列表（不需要登录即可访问）
const PUBLIC_ROUTES = ['/login'];

export function RouteGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;

    const isPublicRoute = PUBLIC_ROUTES.includes(location.pathname);

    // 未登录且访问非公开路由，跳转到登录页
    if (!user && !isPublicRoute) {
      navigate('/login', { replace: true, state: { from: location.pathname } });
    }

    // 已登录且访问登录页，跳转到主页
    if (user && location.pathname === '/login') {
      const from = (location.state as { from?: string })?.from || '/';
      navigate(from, { replace: true });
    }
  }, [user, loading, location, navigate]);

  // 加载中显示加载状态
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

  return <>{children}</>;
}
