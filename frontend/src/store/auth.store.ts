'use client';

import { create } from 'zustand';
import { api } from '@/lib/api';
import { session } from '@/lib/session';
import type { User } from '@/lib/types';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  loading: boolean;
  initialized: boolean;
  init: () => void;
  login: (email: string, password: string) => Promise<User>;
  register: (data: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    role?: 'user' | 'agent';
  }) => Promise<User>;
  logout: () => Promise<void>;
  refresh: () => Promise<string | null>;
}

interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  loading: false,
  initialized: false,
  init: () => {
    if (get().initialized) return;
    const u = session.user;
    const t = session.accessToken;
    set({ user: u, accessToken: t, initialized: true });
    // Keep in-memory accessToken in sync when api.ts performs a silent refresh
    if (typeof window !== 'undefined') {
      window.addEventListener('auth:refreshed', (e) => {
        const token = (e as CustomEvent<{ accessToken: string }>).detail.accessToken;
        set({ accessToken: token });
      });
    }
  },
  login: async (email, password) => {
    set({ loading: true });
    try {
      const data = await api.post<AuthResponse>('/auth/login', { email, password });
      session.set(data);
      set({ user: data.user, accessToken: data.accessToken, loading: false });
      return data.user;
    } catch (e) {
      set({ loading: false });
      throw e;
    }
  },
  register: async (payload) => {
    set({ loading: true });
    try {
      const data = await api.post<AuthResponse>('/auth/register', payload);
      session.set(data);
      set({ user: data.user, accessToken: data.accessToken, loading: false });
      return data.user;
    } catch (e) {
      set({ loading: false });
      throw e;
    }
  },
  logout: async () => {
    try {
      await api.post('/auth/logout', undefined, { token: get().accessToken });
    } catch {
      /* ignore */
    }
    session.clear();
    set({ user: null, accessToken: null });
  },
  refresh: async () => {
    const rt = session.refreshToken;
    if (!rt) return null;
    try {
      const data = await api.post<{ accessToken: string; refreshToken: string }>(
        '/auth/refresh',
        { refreshToken: rt },
      );
      const user = get().user;
      if (user) session.set({ ...data, user });
      set({ accessToken: data.accessToken });
      return data.accessToken;
    } catch {
      session.clear();
      set({ user: null, accessToken: null });
      return null;
    }
  },
}));
