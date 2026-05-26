'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { supabase, isMockSupabase } from '../lib/supabase';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  email: string;
  isSandbox?: boolean;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Safely read the cached mock user from localStorage.
 * Returns null if not found or parse fails.
 */
function getCachedMockUser(): User | null {
  try {
    const cached = localStorage.getItem('mock_user_session');
    if (cached) return JSON.parse(cached);
  } catch (e) {
    // Silently ignore parse errors
  }
  return null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Always initialize to defaults to avoid SSR/client hydration mismatch.
  // localStorage is read only inside useEffect (client-only).
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    let subscription: any = null;

    // Force resolve loading state after timeout to prevent indefinite hanging
    // on slow/failed Supabase connections or mock credentials.
    const timeoutId = setTimeout(() => {
      if (!mountedRef.current) return;
      setLoading(prev => {
        if (prev) {
          // Loading still hasn't resolved — force fallback
          const cachedUser = getCachedMockUser();
          if (cachedUser) {
            setUser(cachedUser);
          }
          return false;
        }
        return prev;
      });
    }, 1500);

    async function initAuth() {
      try {
        if (!supabase || !supabase.auth) {
          throw new Error('Supabase client is not available');
        }

        const { data: { session } } = await supabase.auth.getSession();
        
        if (!mountedRef.current) return;
        clearTimeout(timeoutId);

        if (session?.user) {
          setUser({ id: session.user.id, email: session.user.email || '', isSandbox: false });
        } else {
          // Fallback: check mock local session
          const cachedUser = getCachedMockUser();
          if (cachedUser) {
            setUser(cachedUser);
          }
        }
        setLoading(false);
      } catch (err) {
        if (!mountedRef.current) return;
        clearTimeout(timeoutId);
        // Supabase is unreachable — use local sandbox fallback
        const cachedUser = getCachedMockUser();
        if (cachedUser) {
          setUser(cachedUser);
        }
        setLoading(false);
      }

      // Listen to real auth state changes (only if supabase is available)
      try {
        if (supabase && supabase.auth) {
          const { data } = supabase.auth.onAuthStateChange((_event, session) => {
            if (!mountedRef.current) return;
            if (session?.user) {
              setUser({ id: session.user.id, email: session.user.email || '', isSandbox: false });
            } else {
              const cachedUser = getCachedMockUser();
              if (cachedUser) {
                setUser(cachedUser);
              } else {
                setUser(null);
              }
            }
            setLoading(false);
          });
          subscription = data?.subscription;
        }
      } catch (e) {
        // Auth state listener registration failed — non-critical
      }
    }

    initAuth();

    return () => {
      mountedRef.current = false;
      clearTimeout(timeoutId);
      if (subscription && typeof subscription.unsubscribe === 'function') {
        subscription.unsubscribe();
      } else if (typeof subscription === 'function') {
        subscription();
      }
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      setLoading(true);
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      
      if (error) {
        // Distinguish between network errors and auth errors
        const isNetworkError = error.message?.includes('fetch') || 
                               error.message?.includes('network') ||
                               error.message?.includes('Failed to fetch') ||
                               error.message?.includes('aborted') ||
                               error.status === 0;
        
        if (isNetworkError || isMockSupabase) {
          // Supabase is unreachable — fall back to sandbox mode
          const mockUser = { id: 'mock-usr-123', email, isSandbox: true };
          localStorage.setItem('mock_user_session', JSON.stringify(mockUser));
          setUser(mockUser);
          return { success: true };
        }
        
        // Real auth error (wrong password, user not found, etc.)
        return { success: false, error: error.message || 'Authentication failed. Please check your credentials.' };
      }

      if (data.user) {
        setUser({ id: data.user.id, email: data.user.email || '', isSandbox: false });
      }
      return { success: true };
    } catch (err: any) {
      // Network-level failure (fetch aborted, DNS failure, etc.)
      if (isMockSupabase) {
        const mockUser = { id: 'mock-usr-123', email, isSandbox: true };
        localStorage.setItem('mock_user_session', JSON.stringify(mockUser));
        setUser(mockUser);
        return { success: true };
      }
      return { success: false, error: err.message || 'Connection failed. Please try again.' };
    } finally {
      setLoading(false);
    }
  }, []);

  const signup = useCallback(async (email: string, password: string) => {
    try {
      setLoading(true);
      const { data, error } = await supabase.auth.signUp({ email, password });
      
      if (error) {
        const isNetworkError = error.message?.includes('fetch') || 
                               error.message?.includes('network') ||
                               error.message?.includes('Failed to fetch') ||
                               error.message?.includes('aborted') ||
                               error.status === 0;
        
        if (isNetworkError || isMockSupabase) {
          const mockUser = { id: 'mock-usr-123', email, isSandbox: true };
          localStorage.setItem('mock_user_session', JSON.stringify(mockUser));
          setUser(mockUser);
          return { success: true };
        }
        
        return { success: false, error: error.message || 'Registration failed. Please try again.' };
      }
      
      if (data.user) {
        setUser({ id: data.user.id, email: data.user.email || '', isSandbox: false });
      }
      return { success: true };
    } catch (err: any) {
      if (isMockSupabase) {
        const mockUser = { id: 'mock-usr-123', email, isSandbox: true };
        localStorage.setItem('mock_user_session', JSON.stringify(mockUser));
        setUser(mockUser);
        return { success: true };
      }
      return { success: false, error: err.message || 'Connection failed. Please try again.' };
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      // Sign-out failure is non-critical
    }
    localStorage.removeItem('mock_user_session');
    localStorage.removeItem('connected_store');
    setUser(null);
    setLoading(false);
    router.push('/login');
  }, [router]);

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
