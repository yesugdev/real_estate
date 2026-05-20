'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { api, qs, assetUrl } from '@/lib/api';
import { mn } from '@/lib/i18n/mn';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { useToast } from '@/components/ui/Toast';
import { initials, cn } from '@/lib/utils';
import type { User } from '@/lib/types';

// ── Types ─────────────────────────────────────────────────────────────────────
interface AgentEnriched extends User {
  stats: { totalListings: number; activeListings: number; closedDeals: number; rating: number };
}

interface VerificationRequest {
  _id: string;
  agent: User;
  licenseNumber: string;
  agencyName?: string;
  bio?: string;
  message?: string;
  idCardUrl?: string;
  status: 'pending' | 'approved' | 'rejected';
  adminNote?: string;
  createdAt: string;
}

// ── Agent card ─────────────────────────────────────────────────────────────────
function AgentCard({
  agent,
  vReq,
  onVerify,
  onRevoke,
  onClick,
  actioning,
}: {
  agent: AgentEnriched;
  vReq?: VerificationRequest;
  onVerify: () => void;
  onRevoke: () => void;
  onClick: () => void;
  actioning: boolean;
}) {
  const hasPending = vReq?.status === 'pending';

  return (
    <div
      className="card p-5 flex flex-col gap-4 cursor-pointer hover:shadow-elevated transition-shadow"
      onClick={onClick}
    >
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 rounded-full bg-ink-900 text-white grid place-items-center font-semibold overflow-hidden shrink-0">
          {agent.agentProfile?.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={assetUrl(agent.agentProfile.avatarUrl)} alt="" className="h-full w-full object-cover" />
          ) : (
            <span>{initials(agent.fullName)}</span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-semibold text-ink-900 truncate">{agent.fullName}</p>
            {agent.isVerified && <VerifiedBadge size="sm" />}
            {hasPending && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-700">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                Хүсэлт ирсэн
              </span>
            )}
          </div>
          <p className="text-xs text-ink-500 truncate">{agent.agentProfile?.agencyName ?? agent.email}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 text-center border-y border-ink-100 py-3">
        <div>
          <p className="text-base font-semibold text-ink-900">{agent.stats.totalListings}</p>
          <p className="text-[10px] uppercase text-ink-400 tracking-wide">Зар</p>
        </div>
        <div>
          <p className="text-base font-semibold text-ink-900">{agent.stats.closedDeals}</p>
          <p className="text-[10px] uppercase text-ink-400 tracking-wide">Хаасан</p>
        </div>
        <div>
          <p className="text-base font-semibold text-ink-900">
            {agent.stats.rating > 0 ? agent.stats.rating.toFixed(1) : '—'}
          </p>
          <p className="text-[10px] uppercase text-ink-400 tracking-wide">Үнэлгээ</p>
        </div>
      </div>

      {/* Action button */}
      <button
        type="button"
        disabled={actioning}
        onClick={(e) => { e.stopPropagation(); agent.isVerified ? onRevoke() : onVerify(); }}
        className={cn(
          'w-full rounded-lg border py-2 text-xs font-medium transition-colors disabled:opacity-60',
          agent.isVerified
            ? 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100'
            : hasPending
              ? 'border-brand-300 bg-brand-600 text-white hover:bg-brand-700'
              : 'border-ink-200 bg-ink-50 text-ink-600 hover:bg-ink-100',
        )}
      >
        {actioning
          ? mn.common.loading
          : agent.isVerified
            ? mn.verify.revokeAction
            : hasPending
              ? 'Хүсэлт харах'
              : mn.verify.verifyAction}
      </button>
    </div>
  );
}

// ── Verification modal ─────────────────────────────────────────────────────────
function VerificationModal({
  agent,
  vReq,
  onClose,
  onApprove,
  onReject,
  actioning,
}: {
  agent: AgentEnriched;
  vReq?: VerificationRequest;
  onClose: () => void;
  onApprove: (note: string) => void;
  onReject: (note: string) => void;
  actioning: boolean;
}) {
  const [note, setNote] = useState('');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-ink-100">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-ink-900 text-white grid place-items-center font-semibold text-sm overflow-hidden">
              {agent.agentProfile?.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={assetUrl(agent.agentProfile.avatarUrl)} alt="" className="h-full w-full object-cover" />
              ) : (
                initials(agent.fullName)
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-ink-900">{agent.fullName}</p>
                {agent.isVerified && <VerifiedBadge size="sm" />}
              </div>
              <p className="text-xs text-ink-500">{agent.email}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="text-ink-400 hover:text-ink-700">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Agent stats */}
          <div className="grid grid-cols-3 gap-3 text-center bg-ink-50 rounded-xl p-4">
            <div>
              <p className="text-lg font-semibold text-ink-900">{agent.stats.totalListings}</p>
              <p className="text-[10px] uppercase text-ink-400 tracking-wide">Нийт зар</p>
            </div>
            <div>
              <p className="text-lg font-semibold text-ink-900">{agent.stats.closedDeals}</p>
              <p className="text-[10px] uppercase text-ink-400 tracking-wide">Хаасан</p>
            </div>
            <div>
              <p className="text-lg font-semibold text-ink-900">
                {agent.stats.rating > 0 ? agent.stats.rating.toFixed(1) : '—'}
              </p>
              <p className="text-[10px] uppercase text-ink-400 tracking-wide">Үнэлгээ</p>
            </div>
          </div>

          {/* Verification request details */}
          {vReq ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-ink-900">Баталгаажуулалтын хүсэлт</p>
                <StatusPill status={vReq.status} />
              </div>

              <Row label="Лицензийн дугаар" value={vReq.licenseNumber} />
              {vReq.agencyName && <Row label="Агентлагын нэр" value={vReq.agencyName} />}
              {vReq.bio && <Row label="Танилцуулга" value={vReq.bio} />}
              {vReq.message && (
                <div>
                  <p className="text-xs text-ink-500 mb-1">Мессеж</p>
                  <p className="text-sm text-ink-800 bg-ink-50 rounded-lg p-3 leading-relaxed">{vReq.message}</p>
                </div>
              )}
              {vReq.idCardUrl && (
                <div>
                  <p className="text-xs text-ink-500 mb-1">Бичиг баримт</p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={assetUrl(vReq.idCardUrl)}
                    alt="ID"
                    className="w-full rounded-lg border border-ink-100 object-cover max-h-48"
                  />
                </div>
              )}
              {vReq.adminNote && (
                <div className="rounded-lg bg-amber-50 border border-amber-200 p-3">
                  <p className="text-xs font-medium text-amber-700 mb-1">Админы тэмдэглэл</p>
                  <p className="text-sm text-amber-800">{vReq.adminNote}</p>
                </div>
              )}
              <p className="text-[11px] text-ink-400">
                Илгээсэн: {new Date(vReq.createdAt).toLocaleString('mn-MN')}
              </p>
            </div>
          ) : (
            <div className="rounded-lg bg-ink-50 p-4 text-sm text-ink-500 text-center">
              Баталгаажуулалтын хүсэлт ирээгүй байна
            </div>
          )}

          {/* Admin note input */}
          {vReq?.status === 'pending' && (
            <div>
              <label className="text-xs text-ink-500 mb-1 block">Тэмдэглэл (заавал биш)</label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                placeholder="Хүсэлтийн талаарх тэмдэглэл..."
                className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm text-ink-800 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
              />
            </div>
          )}
        </div>

        {/* Footer actions */}
        {vReq?.status === 'pending' && (
          <div className="flex gap-3 px-6 py-4 border-t border-ink-100">
            <Button
              variant="secondary"
              className="flex-1 !text-red-600 !border-red-200 hover:!bg-red-50"
              onClick={() => onReject(note)}
              loading={actioning}
            >
              Татгалзах
            </Button>
            <Button className="flex-1" onClick={() => onApprove(note)} loading={actioning}>
              Баталгаажуулах
            </Button>
          </div>
        )}
        {!vReq && !agent.isVerified && (
          <div className="px-6 py-4 border-t border-ink-100">
            <Button className="w-full" onClick={() => onApprove('')} loading={actioning}>
              Шууд баталгаажуулах
            </Button>
          </div>
        )}
        {agent.isVerified && (
          <div className="px-6 py-4 border-t border-ink-100">
            <Button
              variant="secondary"
              className="w-full !text-red-600 !border-red-200 hover:!bg-red-50"
              onClick={() => onReject('')}
              loading={actioning}
            >
              Баталгаажуулалт цуцлах
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <p className="text-xs text-ink-400 w-36 shrink-0">{label}</p>
      <p className="text-sm text-ink-800 font-medium">{value}</p>
    </div>
  );
}

function StatusPill({ status }: { status: 'pending' | 'approved' | 'rejected' }) {
  const map = {
    pending:  { label: 'Хүлээж байна', cls: 'bg-amber-50 text-amber-700' },
    approved: { label: 'Баталгаажсан', cls: 'bg-green-50 text-green-700' },
    rejected: { label: 'Татгалзсан',   cls: 'bg-red-50 text-red-600' },
  };
  const { label, cls } = map[status];
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>{label}</span>;
}

// ── Page ───────────────────────────────────────────────────────────────────────
export default function AgentsAdminPage() {
  const token = useAuthStore((s) => s.accessToken);
  const push = useToast((s) => s.push);
  const [agents, setAgents] = useState<AgentEnriched[]>([]);
  const [vReqs, setVReqs] = useState<VerificationRequest[]>([]);
  const [search, setSearch] = useState('');
  const [actioning, setActioning] = useState<string | null>(null);
  const [modal, setModal] = useState<AgentEnriched | null>(null);

  async function load() {
    if (!token) return;
    const [ag, vr] = await Promise.all([
      api.get<AgentEnriched[]>(`/users/agents/enriched${search ? `?search=${search}` : ''}`, { token }),
      api.get<VerificationRequest[]>('/verification-requests', { token }),
    ]);
    setAgents(ag);
    setVReqs(vr);
  }

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [token]);

  function vReqFor(agentId: string) {
    return vReqs.find((r) => {
      const rid = typeof r.agent === 'string' ? r.agent : (r.agent as any)._id ?? (r.agent as any).id;
      return rid === agentId;
    });
  }

  async function handleApprove(agent: AgentEnriched, note: string) {
    const vr = vReqFor(agent.id);
    setActioning(agent.id);
    try {
      if (vr) {
        await api.patch(`/verification-requests/${vr._id}/approve`, { adminNote: note }, { token });
      } else {
        await api.patch(`/users/${agent.id}/verify`, { isVerified: true }, { token });
      }
      push(mn.verify.verifySuccess, 'success');
      setModal(null);
      await load();
    } catch (e) { push((e as Error).message, 'error'); }
    finally { setActioning(null); }
  }

  async function handleReject(agent: AgentEnriched, note: string) {
    const vr = vReqFor(agent.id);
    setActioning(agent.id);
    try {
      if (vr) {
        await api.patch(`/verification-requests/${vr._id}/reject`, { adminNote: note }, { token });
      } else {
        await api.patch(`/users/${agent.id}/verify`, { isVerified: false }, { token });
      }
      push(mn.verify.revokeSuccess, 'success');
      setModal(null);
      await load();
    } catch (e) { push((e as Error).message, 'error'); }
    finally { setActioning(null); }
  }

  const pendingCount = vReqs.filter((r) => r.status === 'pending').length;

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900">{mn.sidebar.agentsAdmin}</h1>
          <p className="text-sm text-ink-500">Нийт {agents.length} агент</p>
        </div>
        {pendingCount > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-sm font-medium text-amber-700">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            {pendingCount} хүсэлт хүлээж байна
          </span>
        )}
      </header>

      <div className="flex gap-2">
        <Input
          placeholder={mn.filters.search}
          className="max-w-sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && load()}
        />
        <Button variant="secondary" onClick={load}>{mn.common.search}</Button>
      </div>

      {agents.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {agents.map((a) => (
            <AgentCard
              key={a.id}
              agent={a}
              vReq={vReqFor(a.id)}
              actioning={actioning === a.id}
              onClick={() => setModal(a)}
              onVerify={() => setModal(a)}
              onRevoke={() => setModal(a)}
            />
          ))}
        </div>
      ) : (
        <EmptyState title="Агент алга" description="Бүртгэлтэй агент байхгүй байна" />
      )}

      {modal && (
        <VerificationModal
          agent={modal}
          vReq={vReqFor(modal.id)}
          onClose={() => setModal(null)}
          onApprove={(note) => handleApprove(modal, note)}
          onReject={(note) => handleReject(modal, note)}
          actioning={!!actioning}
        />
      )}
    </div>
  );
}
