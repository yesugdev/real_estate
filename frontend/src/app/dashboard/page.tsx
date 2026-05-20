'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';
import { mn } from '@/lib/i18n/mn';
import { StatCard } from '@/components/ui/Card';
import { formatNumber } from '@/lib/utils';

interface AdminStats {
  total: number;
  active: number;
  pending: number;
  featured: number;
}
interface UserStats {
  total: number;
  agents: number;
  users: number;
  admins: number;
}
interface AgentStats {
  total: number;
  active: number;
  pending: number;
  sold: number;
  rented: number;
  views: number;
  inquiries: number;
}
interface PipelineStats {
  [k: string]: number;
}

export default function DashboardOverview() {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.accessToken);
  const [adminProps, setAdminProps] = useState<AdminStats | null>(null);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [agentStats, setAgentStats] = useState<AgentStats | null>(null);
  const [pipeline, setPipeline] = useState<PipelineStats | null>(null);

  useEffect(() => {
    if (!token || !user) return;
    if (user.role === 'admin') {
      api.get<AdminStats>('/properties/stats/global', { token }).then(setAdminProps).catch(() => {});
      api.get<UserStats>('/users/stats', { token }).then(setUserStats).catch(() => {});
    } else if (user.role === 'agent') {
      api.get<AgentStats>('/properties/stats/agent', { token }).then(setAgentStats).catch(() => {});
      api.get<PipelineStats>('/leads/pipeline', { token }).then(setPipeline).catch(() => {});
    }
  }, [token, user]);

  if (!user) return null;

  if (user.role === 'admin') {
    return (
      <div className="space-y-6">
        <header>
          <h1 className="text-2xl font-semibold text-ink-900">{mn.dashboard.overview}</h1>
          <p className="text-sm text-ink-500">Платформын ерөнхий үзүүлэлтүүд</p>
        </header>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label={mn.dashboard.totalListings} value={formatNumber(adminProps?.total ?? 0)} />
          <StatCard label={mn.dashboard.activeListings} value={formatNumber(adminProps?.active ?? 0)} />
          <StatCard label={mn.dashboard.pendingListings} value={formatNumber(adminProps?.pending ?? 0)} hint="Баталгаажуулалт хүлээж буй" />
          <StatCard label="Онцлох" value={formatNumber(adminProps?.featured ?? 0)} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label={mn.dashboard.totalUsers} value={formatNumber(userStats?.total ?? 0)} />
          <StatCard label={mn.dashboard.totalAgents} value={formatNumber(userStats?.agents ?? 0)} />
          <StatCard label={mn.roles.user} value={formatNumber(userStats?.users ?? 0)} />
          <StatCard label={mn.roles.admin} value={formatNumber(userStats?.admins ?? 0)} />
        </div>
      </div>
    );
  }

  if (user.role === 'agent') {
    return (
      <div className="space-y-6">
        <header>
          <h1 className="text-2xl font-semibold text-ink-900">{mn.dashboard.overview}</h1>
          <p className="text-sm text-ink-500">Таны зарын идэвх, lead pipeline</p>
        </header>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label={mn.sidebar.myListings} value={formatNumber(agentStats?.total ?? 0)} />
          <StatCard label={mn.dashboard.activeListings} value={formatNumber(agentStats?.active ?? 0)} />
          <StatCard label={mn.dashboard.totalViews} value={formatNumber(agentStats?.views ?? 0)} />
          <StatCard label={mn.dashboard.totalInquiries} value={formatNumber(agentStats?.inquiries ?? 0)} />
        </div>
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-ink-900 mb-4">{mn.dashboard.leadPipeline}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {Object.entries(mn.lead.stages).map(([k, label]) => (
              <div key={k} className="rounded-lg border border-ink-100 p-3 bg-ink-50/50">
                <p className="text-[10px] uppercase tracking-wider text-ink-500">{label}</p>
                <p className="mt-1 text-xl font-semibold text-ink-900">{pipeline?.[k] ?? 0}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-ink-900">{mn.dashboard.welcome}</h1>
        <p className="text-sm text-ink-500">Хадгалсан зарууд, илгээсэн inquiry-үүдээ хянана уу</p>
      </header>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label={mn.sidebar.favorites} value="—" />
        <StatCard label={mn.dashboard.totalInquiries} value="—" />
        <StatCard label="Үзсэн зар" value="—" />
      </div>
    </div>
  );
}
