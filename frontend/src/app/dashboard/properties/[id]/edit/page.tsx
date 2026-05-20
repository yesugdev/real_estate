'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';
import { PropertyForm } from '@/components/property/PropertyForm';
import { mn } from '@/lib/i18n/mn';
import type { Property } from '@/lib/types';

export default function EditPropertyPage() {
  const { id } = useParams<{ id: string }>();
  const token = useAuthStore((s) => s.accessToken);
  const [data, setData] = useState<Property | null>(null);

  useEffect(() => {
    if (!token || !id) return;
    api.get<Property>(`/properties/${id}`, { token }).then(setData).catch(() => {});
  }, [token, id]);

  if (!data) return <div className="text-sm text-ink-500">{mn.common.loading}</div>;

  return (
    <div className="space-y-6 max-w-4xl">
      <header>
        <h1 className="text-2xl font-semibold text-ink-900">Зар засах</h1>
        <p className="text-sm text-ink-500 truncate">{data.title}</p>
      </header>
      <PropertyForm initial={data} />
    </div>
  );
}
