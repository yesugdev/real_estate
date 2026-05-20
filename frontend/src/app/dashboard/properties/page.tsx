'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { api, qs } from '@/lib/api';
import { mn } from '@/lib/i18n/mn';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { useToast } from '@/components/ui/Toast';
import { PropertyTable } from '@/components/property/PropertyTable';
import type { Paginated, Property } from '@/lib/types';

export default function AdminPropertiesPage() {
  const router = useRouter();
  const token = useAuthStore((s) => s.accessToken);
  const push = useToast((s) => s.push);
  const [data, setData] = useState<Paginated<Property> | null>(null);
  const [filters, setFilters] = useState({ search: '', status: '', listingType: '' });
  const [page, setPage] = useState(1);

  async function load() {
    if (!token) return;
    const res = await api.get<Paginated<Property>>(
      `/properties${qs({ ...filters, page, limit: 20 })}`,
      { token },
    );
    setData(res);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, page]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-ink-900">{mn.sidebar.properties}</h1>
        <p className="text-sm text-ink-500">Нийт {data?.total ?? 0} зар</p>
      </header>

      <div className="grid gap-3 md:grid-cols-[1fr_180px_180px_auto]">
        <Input
          placeholder={mn.filters.search}
          value={filters.search}
          onChange={(e) => setFilters((s) => ({ ...s, search: e.target.value }))}
          onKeyDown={(e) => e.key === 'Enter' && load()}
        />
        <Select
          value={filters.status}
          onChange={(e) => setFilters((s) => ({ ...s, status: e.target.value }))}
          placeholder={mn.filters.any}
          options={Object.entries(mn.property.status).map(([value, label]) => ({ value, label }))}
        />
        <Select
          value={filters.listingType}
          onChange={(e) => setFilters((s) => ({ ...s, listingType: e.target.value }))}
          placeholder={mn.filters.any}
          options={[
            { value: 'sale', label: mn.property.sale },
            { value: 'rent', label: mn.property.rent },
          ]}
        />
        <Button onClick={load}>{mn.filters.apply}</Button>
      </div>

      {data && data.items.length > 0 ? (
        <>
          <PropertyTable
            items={data.items}
            isAdmin
            showAgent
            onEdit={(p) => router.push(`/dashboard/properties/${p._id}/edit`)}
            onDelete={async (p) => {
              if (!confirm(`Устгах: ${p.title}?`)) return;
              await api.delete(`/properties/${p._id}`, { token });
              push('Устгагдлаа', 'success');
              load();
            }}
            onApprove={async (p, approve) => {
              await api.patch(`/properties/${p._id}/approve`, { approve }, { token });
              push(approve ? 'Баталгаажуулсан' : 'Татгалзсан', 'success');
              load();
            }}
            onFeature={async (p) => {
              await api.patch(`/properties/${p._id}/feature`, {}, { token });
              load();
            }}
          />
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      ) : (
        <EmptyState title="Зар алга" />
      )}
    </div>
  );
}
