'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, useCallback } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';
import { cn, formatDateTime } from '@/lib/utils';
import type { NotificationItem, Paginated } from '@/lib/types';

type NotiResponse = Paginated<NotificationItem> & { unread: number };

export function NotificationBell() {
  const token = useAuthStore((s) => s.accessToken);
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<NotiResponse | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    if (!token) return;
    try {
      const res = await api.get<NotiResponse>('/notifications?limit=8', { token });
      setData(res);
    } catch { /* silent */ }
  }, [token]);

  /* Initial load + poll every 30s */
  useEffect(() => {
    load();
    const id = setInterval(load, 30_000);
    return () => clearInterval(id);
  }, [load]);

  /* Close on outside click */
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  async function markOne(id: string) {
    await api.patch(`/notifications/${id}/read`, undefined, { token });
    load();
  }

  async function markAll() {
    await api.post('/notifications/read-all', undefined, { token });
    load();
  }

  const unread = data?.unread ?? 0;
  const items = data?.items ?? [];

  return (
    <div ref={ref} className="relative">
      {/* Bell button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative btn-ghost h-9 w-9 p-0 flex items-center justify-center"
        aria-label="Мэдэгдэл"
      >
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold grid place-items-center leading-none">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 mt-2 w-80 rounded-xl border border-ink-100 bg-white shadow-elevated z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-ink-100">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-ink-900">Мэдэгдэл</span>
              {unread > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-red-100 text-red-600 text-[10px] font-bold">
                  {unread}
                </span>
              )}
            </div>
            {unread > 0 && (
              <button
                onClick={markAll}
                className="text-[11px] text-brand-600 hover:text-brand-800 font-medium transition-colors"
              >
                Бүгдийг уншсанаар
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-[360px] overflow-y-auto divide-y divide-ink-50">
            {items.length === 0 ? (
              <div className="py-10 text-center">
                <svg className="mx-auto h-8 w-8 text-ink-300 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                <p className="text-sm text-ink-400">Мэдэгдэл алга</p>
              </div>
            ) : (
              items.map((n) => (
                <div
                  key={n._id}
                  onClick={() => { if (!n.read) markOne(n._id); if (n.link) { setOpen(false); } }}
                  className={cn(
                    'flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors',
                    n.read ? 'hover:bg-ink-50' : 'bg-brand-50/40 hover:bg-brand-50/70',
                  )}
                >
                  {/* dot */}
                  <span className={cn(
                    'mt-1.5 h-2 w-2 rounded-full shrink-0',
                    n.read ? 'bg-ink-200' : 'bg-brand-500',
                  )} />
                  <div className="flex-1 min-w-0">
                    {n.link ? (
                      <Link href={n.link} className="block" onClick={() => setOpen(false)}>
                        <p className={cn('text-sm leading-snug', n.read ? 'text-ink-700' : 'text-ink-900 font-medium')}>
                          {n.title}
                        </p>
                        {n.body && <p className="text-xs text-ink-500 mt-0.5 line-clamp-2">{n.body}</p>}
                      </Link>
                    ) : (
                      <>
                        <p className={cn('text-sm leading-snug', n.read ? 'text-ink-700' : 'text-ink-900 font-medium')}>
                          {n.title}
                        </p>
                        {n.body && <p className="text-xs text-ink-500 mt-0.5 line-clamp-2">{n.body}</p>}
                      </>
                    )}
                    <p className="text-[11px] text-ink-400 mt-1">{formatDateTime(n.createdAt)}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-ink-100 px-4 py-2.5">
            <Link
              href="/dashboard/notifications"
              onClick={() => setOpen(false)}
              className="block text-center text-xs font-medium text-ink-600 hover:text-ink-900 transition-colors"
            >
              Бүгдийг харах →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
