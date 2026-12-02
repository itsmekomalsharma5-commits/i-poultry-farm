import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/authApi';
import type { Address, User } from '../types';

interface AuthContextValue {
  user: User | null;
  addresses: Address[];
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  adminLogin: (email: string, password: string) => Promise<User>;
  register: (payload: { name: string; email: string; phone: string; password: string }) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem('gf_user');
    try {
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState<boolean>(Boolean(localStorage.getItem('gf_token')));

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem('gf_token');
    if (!token) {
      setUser(null);
      setAddresses([]);
      setLoading(false);
      return;
    }
    try {
      const res = await authApi.getMe();
      setUser(res.user);
      setAddresses(res.addresses || []);
      localStorage.setItem('gf_user', JSON.stringify(res.user));
    } catch {
      localStorage.removeItem('gf_token');
      localStorage.removeItem('gf_user');
      setUser(null);
      setAddresses([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const res = await authApi.login({ email, password });
    localStorage.setItem('gf_token', res.token);
    localStorage.setItem('gf_user', JSON.stringify(res.user));
    setUser(res.user);
    await refreshUser();
    return res.user;
  };

  const adminLogin = async (email: string, password: string) => {
    const res = await authApi.adminLogin({ email, password });
    localStorage.setItem('gf_token', res.token);
    localStorage.setItem('gf_user', JSON.stringify(res.user));
    setUser(res.user);
    return res.user;
  };

  const register = async (payload: { name: string; email: string; phone: string; password: string }) => {
    const res = await authApi.register(payload);
    localStorage.setItem('gf_token', res.token);
    localStorage.setItem('gf_user', JSON.stringify(res.user));
    setUser(res.user);
    return res.user;
  };

  const logout = () => {
    localStorage.removeItem('gf_token');
    localStorage.removeItem('gf_user');
    setUser(null);
    setAddresses([]);
  };

  return (
    <AuthContext.Provider
      value={{ user, addresses, loading, login, adminLogin, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};

