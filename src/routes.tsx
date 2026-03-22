import { lazy } from 'react';
import type { ReactNode } from 'react';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const MainPage = lazy(() => import('./pages/MainPage'));
const CharacterCreatePage = lazy(() => import('./pages/CharacterCreatePage').then(m => ({ default: m.CharacterCreatePage })));
const CharacterPage = lazy(() => import('./pages/CharacterPage').then(m => ({ default: m.CharacterPage })));

interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
}

const routes: RouteConfig[] = [
  {
    name: '登录',
    path: '/login',
    element: <LoginPage />,
  },
  {
    name: '创建角色',
    path: '/character/create',
    element: <CharacterCreatePage />,
  },
  {
    name: '角色信息',
    path: '/character',
    element: <CharacterPage />,
  },
  {
    name: '主页',
    path: '/',
    element: <MainPage />,
  },
];

export default routes;