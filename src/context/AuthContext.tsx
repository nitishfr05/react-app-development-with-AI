import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { logoutUser, subscribeToAuthChanges } from '../services/authService';
import type { User } from '../types/auth';
import { AuthContext, type AuthContextValue } from './useAuth';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((nextUser) => {
      setUser(nextUser);
      setAuthLoading(false);
    });

    return unsubscribe;
  }, []);

  const logout = useCallback(async () => {
    await logoutUser();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      authLoading,
      logout,
    }),
    [user, authLoading, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
