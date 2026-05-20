'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';
import { mn } from '@/lib/i18n/mn';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatDateTime } from '@/lib/utils';

interface Log {
  _id: string;
  action: string;
  entity?: string;
  entityId?: string;
  user?: { fullName: string; email: string; role: string };
  createdAt: string;
}

export default function ActivityLogPage() {
  const token = useAuthStore((s) => s.accessToken);
  const [items, setItems] = useState<Log[]>([]);

  useEffect(() => {
    if (!token) return;
    api.get<{ items: Log[] }>('/activity-logs?limit=100', { token })
      .then((d) => setItems(d.items))
      .catch(() => {});
  }, [token]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-ink-900">{mn.sidebar.activity}</h1>
        <p className="text-sm text-ink-500">Сүүлийн системийн үйл ажиллагаа</p>
      </header>

      {items.length > 0 ? (
        <div className="card">
          <table className="w-full text-sm">
            <thead className="text-xs text-ink-500 uppercase tracking-wide">
              <tr className="border-b border-ink-100">
                <th className="text-left px-4 py-3 font-medium">Үйлдэл</th>
                <th className="text-left px-4 py-3 font-medium">Хэрэглэгч</th>
                <th className="text-left px-4 py-3 font-medium">Объект</th>
                <th className="text-left px-4 py-3 font-medium">Огноо</th>
              </tr>
            </thead>
            <tbody>
              {items.map((l) => (
                <tr key={l._id} className="table-row">
                  <td className="px-4 py-3 font-medium">{l.action}</td>
                  <td className="px-4 py-3 text-ink-700">{l.user?.fullName ?? '—'}</td>
                  <td className="px-4 py-3 text-ink-500">{l.entity ?? '—'}</td>
                  <td className="px-4 py-3 text-ink-500">{formatDateTime(l.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="Лог алга" />
      )}
    </div>
  );
}
