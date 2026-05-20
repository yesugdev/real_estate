'use client';

import { create } from 'zustand';
import { useEffect } from 'react';
import { cn } from '@/lib/utils';

type ToastTone = 'success' | 'error' | 'info';
interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

interface ToastState {
  items: ToastItem[];
  push: (message: string, tone?: ToastTone) => void;
  remove: (id: number) => void;
}

export const useToast = create<ToastState>((set) => ({
  items: [],
  push: (message, tone = 'info') => {
    const id = Date.now() + Math.random();
    set((s) => ({ items: [...s.items, { id, message, tone }] }));
    setTimeout(() => set((s) => ({ items: s.items.filter((x) => x.id !== id) })), 4000);
  },
  remove: (id) => set((s) => ({ items: s.items.filter((x) => x.id !== id) })),
}));

export function ToastViewport() {
  const items = useToast((s) => s.items);
  const remove = useToast((s) => s.remove);
  useEffect(() => {}, []);
  return (
    <div className="fixed bottom-6 right-6 z-[60] flex flex-col gap-2">
      {items.map((t) => (
        <div
          key={t.id}
          onClick={() => remove(t.id)}
          className={cn(
            'cursor-pointer rounded-lg px-4 py-3 shadow-elevated text-sm font-medium min-w-[240px] max-w-sm',
            t.tone === 'success' && 'bg-emerald-600 text-white',
            t.tone === 'error' && 'bg-red-600 text-white',
            t.tone === 'info' && 'bg-ink-900 text-white',
          )}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
