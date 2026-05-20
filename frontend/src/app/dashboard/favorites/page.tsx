'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';
import { mn } from '@/lib/i18n/mn';
import { PropertyCard } from '@/components/property/PropertyCard';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Paginated, Property } from '@/lib/types';

interface Fav {
  _id: string;
  property: Property;
}

export default function FavoritesPage() {
  const token = useAuthStore((s) => s.accessToken);
  const [data, setData] = useState<Paginated<Fav> | null>(null);

  useEffect(() => {
    if (!token) return;
    api.get<Paginated<Fav>>('/favorites?limit=24', { token }).then(setData).catch(() => {});
  }, [token]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-ink-900">{mn.sidebar.favorites}</h1>
        <p className="text-sm text-ink-500">Нийт {data?.total ?? 0} хадгалсан зар</p>
      </header>

      {data && data.items.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {data.items.map((f) => <PropertyCard key={f._id} property={f.property} />)}
        </div>
      ) : (
        <EmptyState
          title="Хадгалсан зар алга"
          description="Сонирхсон зараа нээгээд зүрх дээр дарж хадгалаарай"
        />
      )}
    </div>
  );
}
