'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { api, qs } from '@/lib/api';
import { mn } from '@/lib/i18n/mn';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { useToast } from '@/components/ui/Toast';
import { PropertyTable } from '@/components/property/PropertyTable';
import type { Paginated, Property } from '@/lib/types';

export default function MyListingsPage() {
  const router = useRouter();
  const token = useAuthStore((s) => s.accessToken);
  const push = useToast((s) => s.push);
  const [data, setData] = useState<Paginated<Property> | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  async function load() {
    if (!token) return;
    const res = await api.get<Paginated<Property>>(
      `/properties/mine${qs({ search, page, limit: 20 })}`,
      { token },
    );
    setData(res);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, page]);

  const onDelete = async (p: Property) => {
    if (!confirm(`"${p.title}" зарыг устгах уу?`)) return;
    await api.delete(`/properties/${p._id}`, { token });
    push('Зар устгагдлаа', 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900">{mn.sidebar.myListings}</h1>
          <p className="text-sm text-ink-500">Нийт {data?.total ?? 0} зар</p>
        </div>
        <Link href="/dashboard/properties/new" className="btn-primary">{mn.property.addNew}</Link>
      </header>

      <div className="flex items-center gap-2">
        <Input
          placeholder={mn.filters.search}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && load()}
          className="max-w-sm"
        />
        <Button variant="secondary" onClick={load}>{mn.common.search}</Button>
      </div>

      {data && data.items.length > 0 ? (
        <>
          <PropertyTable
            items={data.items}
            onEdit={(p) => router.push(`/dashboard/properties/${p._id}/edit`)}
            onDelete={onDelete}
          />
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      ) : (
        <EmptyState
          title="Танай зар алга"
          description="Эхний зараа нэмж эхлүүлээрэй."
          action={<Link href="/dashboard/properties/new" className="btn-primary">{mn.property.addNew}</Link>}
        />
      )}
    </div>
  );
}
