'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { api, qs } from '@/lib/api';
import { mn } from '@/lib/i18n/mn';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { useToast } from '@/components/ui/Toast';
import { formatDate, initials } from '@/lib/utils';
import type { Paginated, Role, User } from '@/lib/types';

const roleTone: Record<Role, 'danger' | 'brand' | 'info'> = {
  admin: 'danger',
  agent: 'brand',
  user: 'info',
};

export default function UsersAdminPage() {
  const token = useAuthStore((s) => s.accessToken);
  const push = useToast((s) => s.push);
  const [data, setData] = useState<Paginated<User> | null>(null);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ search: '', role: '' });

  async function load() {
    if (!token) return;
    setData(await api.get(`/users${qs({ ...filters, page, limit: 20 })}`, { token }));
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [token, page]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-ink-900">{mn.sidebar.users}</h1>
        <p className="text-sm text-ink-500">Нийт {data?.total ?? 0} хэрэглэгч</p>
      </header>

      <div className="grid gap-3 md:grid-cols-[1fr_180px_auto]">
        <Input
          placeholder={mn.filters.search}
          value={filters.search}
          onChange={(e) => setFilters((s) => ({ ...s, search: e.target.value }))}
          onKeyDown={(e) => e.key === 'Enter' && load()}
        />
        <Select
          value={filters.role}
          onChange={(e) => setFilters((s) => ({ ...s, role: e.target.value }))}
          placeholder={mn.filters.any}
          options={[
            { value: 'admin', label: mn.roles.admin },
            { value: 'agent', label: mn.roles.agent },
            { value: 'user', label: mn.roles.user },
          ]}
        />
        <Button onClick={load}>{mn.filters.apply}</Button>
      </div>

      {data && data.items.length > 0 ? (
        <>
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs text-ink-500 uppercase tracking-wide">
                <tr className="border-b border-ink-100">
                  <th className="text-left px-4 py-3 font-medium">Хэрэглэгч</th>
                  <th className="text-left px-4 py-3 font-medium">Имэйл</th>
                  <th className="text-left px-4 py-3 font-medium">Үүрэг</th>
                  <th className="text-left px-4 py-3 font-medium">Төлөв</th>
                  <th className="text-left px-4 py-3 font-medium">Бүртгүүлсэн</th>
                  <th className="text-right px-4 py-3 font-medium">{mn.common.actions}</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((u) => (
                  <tr key={u.id} className="table-row">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="h-8 w-8 rounded-full bg-ink-900 text-white grid place-items-center text-xs font-semibold">
                          {initials(u.fullName)}
                        </span>
                        <div>
                          <p className="text-sm font-medium text-ink-900">{u.fullName}</p>
                          {u.phone && <p className="text-xs text-ink-500">{u.phone}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink-700">{u.email}</td>
                    <td className="px-4 py-3"><Badge tone={roleTone[u.role]}>{mn.roles[u.role]}</Badge></td>
                    <td className="px-4 py-3">
                      <Badge tone={u.isActive ? 'success' : 'neutral'}>
                        {u.isActive ? 'Идэвхтэй' : 'Идэвхгүй'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-ink-500">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        className="btn-ghost"
                        onClick={async () => {
                          await api.patch(`/users/${u.id}`, { isActive: !u.isActive }, { token });
                          push('Шинэчилсэн', 'success');
                          load();
                        }}
                      >
                        {u.isActive ? 'Идэвхгүйжүүлэх' : 'Идэвхжүүлэх'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      ) : (
        <EmptyState title="Хэрэглэгч алга" />
      )}
    </div>
  );
}
