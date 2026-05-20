'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';
import { mn } from '@/lib/i18n/mn';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatDateTime } from '@/lib/utils';
import { cn } from '@/lib/utils';
import type { NotificationItem, Paginated } from '@/lib/types';

export default function NotificationsPage() {
  const token = useAuthStore((s) => s.accessToken);
  const [data, setData] = useState<(Paginated<NotificationItem> & { unread: number }) | null>(null);

  async function load() {
    if (!token) return;
    const res = await api.get<Paginated<NotificationItem> & { unread: number }>('/notifications', { token });
    setData(res);
  }
  useEffect(() => { load(); }, [token]);

  async function markRead(id: string) {
    await api.patch(`/notifications/${id}/read`, undefined, { token });
    load();
  }
  async function markAll() {
    await api.post('/notifications/read-all', undefined, { token });
    load();
  }

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900">{mn.sidebar.notifications}</h1>
          <p className="text-sm text-ink-500">{data?.unread ?? 0} уншаагүй</p>
        </div>
        <Button variant="secondary" onClick={markAll}>Бүгдийг уншсанаар</Button>
      </header>

      {data && data.items.length > 0 ? (
        <div className="card divide-y divide-ink-100">
          {data.items.map((n) => (
            <div
              key={n._id}
              className={cn('p-4 flex items-start gap-3 hover:bg-ink-50/50 cursor-pointer', !n.read && 'bg-brand-50/30')}
              onClick={() => !n.read && markRead(n._id)}
            >
              <div className={cn('mt-1 h-2 w-2 rounded-full shrink-0', n.read ? 'bg-ink-200' : 'bg-brand-500')} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-ink-900">{n.title}</p>
                {n.body && <p className="text-sm text-ink-600 mt-0.5">{n.body}</p>}
                <p className="text-xs text-ink-400 mt-1">{formatDateTime(n.createdAt)}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="Мэдэгдэл алга" />
      )}
    </div>
  );
}
