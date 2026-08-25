import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { UserProfile } from '../types';
import { DEMO_USER_ID } from '../lib/mockData';

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  isDemoMode: boolean;
  login: (email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  register: (email: string, password?: string, fullName?: string) => Promise<{ success: boolean; error?: string }>;
  loginAsDemo: () => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);

  useEffect(() => {
    // Check saved demo user in localStorage
    const savedDemo = localStorage.getItem('food_diary_demo_user');
    if (savedDemo) {
      try {
        setUser(JSON.parse(savedDemo));
        setIsDemoMode(true);
        setIsLoading(false);
        return;
      } catch (e) {
        localStorage.removeItem('food_diary_demo_user');
      }
    }

    if (isSupabaseConfigured) {
      // Check active Supabase session
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email || '',
            full_name: session.user.user_metadata?.full_name,
            avatar_url: session.user.user_metadata?.avatar_url,
          });
          setIsDemoMode(false);
        }
        setIsLoading(false);
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email || '',
            full_name: session.user.user_metadata?.full_name,
            avatar_url: session.user.user_metadata?.avatar_url,
          });
          setIsDemoMode(false);
        } else if (!isDemoMode) {
          setUser(null);
        }
      });

      return () => {
        subscription.unsubscribe();
      };
    } else {
      // Default to demo user if Supabase is not yet configured so user has immediate working experience
      const demoUser: UserProfile = {
        id: DEMO_USER_ID,
        email: 'foodie@fooddiary.vn',
        full_name: 'Food Enthusiast',
        avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      };
      setUser(demoUser);
      setIsDemoMode(true);
      setIsLoading(false);
    }
  }, [isDemoMode]);

  const login = async (email: string, password?: string) => {
    if (!isSupabaseConfigured) {
      loginAsDemo();
      return { success: true };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password: password || '',
      });

      if (error) return { success: false, error: error.message };

      if (data.user) {
        setUser({
          id: data.user.id,
          email: data.user.email || '',
          full_name: data.user.user_metadata?.full_name,
          avatar_url: data.user.user_metadata?.avatar_url,
        });
        setIsDemoMode(false);
        localStorage.removeItem('food_diary_demo_user');
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Lỗi đăng nhập' };
    }
  };

  const register = async (email: string, password?: string, fullName?: string) => {
    if (!isSupabaseConfigured) {
      loginAsDemo();
      return { success: true };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password: password || '',
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (error) return { success: false, error: error.message };

      if (data.user) {
        setUser({
          id: data.user.id,
          email: data.user.email || '',
          full_name: fullName,
        });
        setIsDemoMode(false);
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Lỗi đăng ký' };
    }
  };

  const loginAsDemo = () => {
    const demoUser: UserProfile = {
      id: DEMO_USER_ID,
      email: 'demo@fooddiary.vn',
      full_name: 'Food Enthusiast (Demo)',
      avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    };
    setUser(demoUser);
    setIsDemoMode(true);
    localStorage.setItem('food_diary_demo_user', JSON.stringify(demoUser));
  };

  const logout = async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem('food_diary_demo_user');
    setUser(null);
    setIsDemoMode(false);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, isDemoMode, login, register, loginAsDemo, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
