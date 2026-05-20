'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';
import { mn } from '@/lib/i18n/mn';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/components/ui/Toast';
import { formatDate, formatPrice } from '@/lib/utils';
import type { Paginated, Property } from '@/lib/types';

export default function ModerationPage() {
  const token = useAuthStore((s) => s.accessToken);
  const push = useToast((s) => s.push);
  const [data, setData] = useState<Paginated<Property> | null>(null);

  async function load() {
    if (!token) return;
    setData(await api.get('/properties?status=pending&limit=50', { token }));
  }
  useEffect(() => { load(); }, [token]);

  async function act(id: string, approve: boolean) {
    await api.patch(`/properties/${id}/approve`, { approve }, { token });
    push(approve ? 'Баталгаажуулсан' : 'Татгалзсан', 'success');
    load();
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-ink-900">{mn.sidebar.moderation}</h1>
        <p className="text-sm text-ink-500">Баталгаажуулалт хүлээж буй {data?.total ?? 0} зар</p>
      </header>

      {data && data.items.length > 0 ? (
        <div className="space-y-3">
          {data.items.map((p) => {
            const agent = typeof p.agent === 'string' ? null : p.agent;
            return (
              <div key={p._id} className="card p-5 grid md:grid-cols-[120px_1fr_auto] gap-5 items-center">
                <div className="aspect-[4/3] rounded-lg bg-ink-100 overflow-hidden">
                  {p.images[0]?.url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.images[0].url} alt="" className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-base font-semibold text-ink-900">{p.title}</p>
                  <p className="text-xs text-ink-500 mt-0.5">
                    {p.location.district ? `${p.location.district}, ` : ''}{p.location.city}
                  </p>
                  <p className="text-sm text-ink-700 mt-2">
                    {formatPrice(p.price, p.currency)} · {mn.property.types[p.propertyType]} · {formatDate(p.createdAt)}
                  </p>
                  {agent && <p className="text-xs text-ink-500 mt-1">Агент: {agent.fullName}</p>}
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={() => act(p._id, false)}>{mn.property.reject}</Button>
                  <Button onClick={() => act(p._id, true)}>{mn.property.approve}</Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState title="Баталгаажуулах зар алга" description="Бүх зар шалгагдсан байна" />
      )}
    </div>
  );
}
