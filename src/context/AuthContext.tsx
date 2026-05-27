import React, { createContext, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { AuthAPI, setToken } from '../services/api';

interface User {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  role: 'wholesaler' | 'retailer' | 'admin';
  business_name?: string;
  trust_score: number;
  kyc_status: string;
  state?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (login: string, password: string) => Promise<void>;
  register: (payload: any) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser]     = useState<User | null>(null);
  const [token, setTokenState] = useState<string | null>(null);
  const [loading, setLoading]  = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const stored = await SecureStore.getItemAsync('credpal_token');
        if (stored) {
          setToken(stored);
          setTokenState(stored);
          const res = await AuthAPI.me();
          setUser(res.data);
        }
      } catch {
        await SecureStore.deleteItemAsync('credpal_token');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = async (loginStr: string, password: string) => {
    const res = await AuthAPI.login(loginStr, password);
    const { token: t, user: u } = res.data;
    await SecureStore.setItemAsync('credpal_token', t);
    setToken(t);
    setTokenState(t);
    setUser(u);
  };

  const register = async (payload: any) => {
    const res = await AuthAPI.register(payload);
    const { token: t, user: u } = res.data;
    await SecureStore.setItemAsync('credpal_token', t);
    setToken(t);
    setTokenState(t);
    setUser(u);
  };

  const logout = async () => {
    try { await AuthAPI.logout(); } catch {}
    await SecureStore.deleteItemAsync('credpal_token');
    setToken(null);
    setTokenState(null);
    setUser(null);
  };

  const refreshUser = async () => {
    const res = await AuthAPI.me();
    setUser(res.data);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
