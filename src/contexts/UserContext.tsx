import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { getOrCreateUser } from '@/db/api';

interface UserContextType {
  userId: string | null;
  isLoading: boolean;
}

const UserContext = createContext<UserContextType>({
  userId: null,
  isLoading: true,
});

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser必须在UserProvider内使用');
  }
  return context;
};

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [userId, setUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initUser = async () => {
      try {
        // 从localStorage获取或创建UUID
        let storedUserId = localStorage.getItem('annual_planner_user_id');
        
        if (!storedUserId) {
          storedUserId = crypto.randomUUID();
          localStorage.setItem('annual_planner_user_id', storedUserId);
        }

        // 确保用户在数据库中存在
        await getOrCreateUser(storedUserId);
        setUserId(storedUserId);
      } catch (error) {
        console.error('初始化用户失败:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initUser();
  }, []);

  return (
    <UserContext.Provider value={{ userId, isLoading }}>
      {children}
    </UserContext.Provider>
  );
};
