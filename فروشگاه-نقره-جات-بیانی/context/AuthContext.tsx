import React, { createContext, useState, useContext, ReactNode, useCallback, useMemo, useEffect } from 'react';
import { User } from '../types';

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  login: (email: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }): React.ReactNode => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Check session storage on initial load
    try {
      const storedUser = sessionStorage.getItem('bayaniUser');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from session storage", error);
      sessionStorage.removeItem('bayaniUser');
    }
  }, []);

  const login = useCallback((email: string) => {
    // For demonstration, create a mock user.
    // In a real app, you would fetch user data from an API.
    const mockUser: User = {
      id: `user-${Date.now()}`,
      name: 'کاربر مهمان', // Guest User
      email: email,
    };
    sessionStorage.setItem('bayaniUser', JSON.stringify(mockUser));
    setUser(mockUser);
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem('bayaniUser');
    setUser(null);
  }, []);

  const value = useMemo(() => ({
    isAuthenticated: !!user,
    user,
    login,
    logout,
  }), [user, login, logout]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
