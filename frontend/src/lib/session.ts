'use client';

import type { User } from './types';

const ACCESS_KEY = 'realestate.access';
const REFRESH_KEY = 'realestate.refresh';
const USER_KEY = 'realestate.user';

export const session = {
  get accessToken() {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(ACCESS_KEY);
  },
  get refreshToken() {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(REFRESH_KEY);
  },
  get user(): User | null {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  },
  set(payload: { accessToken: string; refreshToken: string; user: User }) {
    localStorage.setItem(ACCESS_KEY, payload.accessToken);
    localStorage.setItem(REFRESH_KEY, payload.refreshToken);
    localStorage.setItem(USER_KEY, JSON.stringify(payload.user));
    document.cookie = `re_role=${payload.user.role}; path=/; max-age=2592000; samesite=lax`;
    document.cookie = `re_auth=1; path=/; max-age=2592000; samesite=lax`;
  },
  updateUser(user: User) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    document.cookie = `re_role=${user.role}; path=/; max-age=2592000; samesite=lax`;
  },
  clear() {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_KEY);
    document.cookie = 're_auth=; path=/; max-age=0';
    document.cookie = 're_role=; path=/; max-age=0';
  },
};
