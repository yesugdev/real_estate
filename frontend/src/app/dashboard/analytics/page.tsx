'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';
import { mn } from '@/lib/i18n/mn';
import { StatCard } from '@/components/ui/Card';
import { formatNumber } from '@/lib/utils';

export default function AnalyticsPage() {
  const token = useAuthStore((s) => s.accessToken);
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === 'admin';

  const [props, setProps] = useState<any>(null);
  const [users, setUsers] = useState<any>(null);
  const [mine, setMine] = useState<any>(null);

  useEffect(() => {
    if (!token) return;
    if (isAdmin) {
      api.get('/properties/stats/global', { token }).then(setProps).catch(() => {});
      api.get('/users/stats', { token }).then(setUsers).catch(() => {});
    } else {
      api.get('/properties/stats/agent', { token }).then(setMine).catch(() => {});
    }
  }, [token, isAdmin]);

  if (!isAdmin) {
    // Agent personal analytics
    return (
      <div className="space-y-6">
        <header>
          <h1 className="text-2xl font-semibold text-ink-900">Миний аналитик</h1>
          <p className="text-sm text-ink-500">Зарын гүйцэтгэлийн тойм</p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label={mn.dashboard.totalListings} value={formatNumber(mine?.total ?? 0)} />
          <StatCard label={mn.dashboard.activeListings} value={formatNumber(mine?.active ?? 0)} />
          <StatCard label={mn.dashboard.pendingListings} value={formatNumber(mine?.pending ?? 0)} />
          <StatCard label={mn.dashboard.soldCount} value={formatNumber(mine?.sold ?? 0)} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard label={mn.dashboard.totalViews} value={formatNumber(mine?.views ?? 0)} />
          <StatCard label={mn.dashboard.totalInquiries} value={formatNumber(mine?.inquiries ?? 0)} />
          <StatCard label={mn.dashboard.rentedCount} value={formatNumber(mine?.rented ?? 0)} />
        </div>
      </div>
    );
  }

  // Admin global analytics
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-ink-900">{mn.sidebar.analytics}</h1>
        <p className="text-sm text-ink-500">Платформын ерөнхий үзүүлэлт</p>
      </header>

      <section>
        <h2 className="text-sm font-medium text-ink-700 mb-3">Үл хөдлөх</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label={mn.dashboard.totalListings} value={formatNumber(props?.total ?? 0)} />
          <StatCard label={mn.dashboard.activeListings} value={formatNumber(props?.active ?? 0)} />
          <StatCard label={mn.dashboard.pendingListings} value={formatNumber(props?.pending ?? 0)} />
          <StatCard label="Онцлох" value={formatNumber(props?.featured ?? 0)} />
        </div>
      </section>

      <section>
        <h2 className="text-sm font-medium text-ink-700 mb-3">Хэрэглэгчид</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label={mn.dashboard.totalUsers} value={formatNumber(users?.total ?? 0)} />
          <StatCard label={mn.dashboard.totalAgents} value={formatNumber(users?.agents ?? 0)} />
          <StatCard label={mn.roles.user} value={formatNumber(users?.users ?? 0)} />
          <StatCard label={mn.roles.admin} value={formatNumber(users?.admins ?? 0)} />
        </div>
      </section>
    </div>
  );
}
