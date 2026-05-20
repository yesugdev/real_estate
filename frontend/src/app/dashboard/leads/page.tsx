'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { api, qs } from '@/lib/api';
import { mn } from '@/lib/i18n/mn';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/components/ui/Toast';
import { Badge } from '@/components/ui/Badge';
import { formatDate, formatNumber } from '@/lib/utils';
import type { Lead, LeadStage, Paginated } from '@/lib/types';

const stageEntries = Object.entries(mn.lead.stages) as [LeadStage, string][];

export default function LeadsPage() {
  const token = useAuthStore((s) => s.accessToken);
  const push = useToast((s) => s.push);
  const [view, setView] = useState<'list' | 'pipeline'>('pipeline');
  const [data, setData] = useState<Paginated<Lead> | null>(null);
  const [pipeline, setPipeline] = useState<Record<string, number>>({});
  const [leadsByStage, setLeadsByStage] = useState<Record<LeadStage, Lead[]>>({} as any);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ fullName: '', phone: '', email: '', budget: '', source: '', preference: '' });

  async function load() {
    if (!token) return;
    const [list, pipe] = await Promise.all([
      api.get<Paginated<Lead>>(`/leads${qs({ limit: 100 })}`, { token }),
      api.get<Record<string, number>>('/leads/pipeline', { token }),
    ]);
    setData(list);
    setPipeline(pipe);
    const grouped: Record<LeadStage, Lead[]> = {
      new: [], contacted: [], qualified: [], viewing: [], negotiation: [], closed_won: [], closed_lost: [],
    };
    for (const l of list.items) grouped[l.stage].push(l);
    setLeadsByStage(grouped);
  }
  useEffect(() => { load(); }, [token]);

  async function createLead() {
    await api.post('/leads', {
      ...form,
      budget: form.budget ? parseFloat(form.budget) : undefined,
    }, { token });
    push('Lead үүсгэгдлээ', 'success');
    setOpen(false);
    setForm({ fullName: '', phone: '', email: '', budget: '', source: '', preference: '' });
    load();
  }

  async function moveStage(id: string, stage: LeadStage) {
    await api.patch(`/leads/${id}`, { stage }, { token });
    load();
  }

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900">{mn.sidebar.leads}</h1>
          <p className="text-sm text-ink-500">Үйлчлүүлэгчдийн pipeline</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex p-1 bg-ink-100 rounded-lg text-xs font-medium">
            <button
              onClick={() => setView('pipeline')}
              className={`px-3 h-7 rounded-md ${view === 'pipeline' ? 'bg-white text-ink-900 shadow-card' : 'text-ink-500'}`}
            >
              Pipeline
            </button>
            <button
              onClick={() => setView('list')}
              className={`px-3 h-7 rounded-md ${view === 'list' ? 'bg-white text-ink-900 shadow-card' : 'text-ink-500'}`}
            >
              Жагсаалт
            </button>
          </div>
          <Button onClick={() => setOpen(true)}>{mn.lead.new}</Button>
        </div>
      </header>

      {view === 'pipeline' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
          {stageEntries.map(([stage, label]) => (
            <div key={stage} className="card p-3 min-h-[300px]">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium text-ink-700">{label}</p>
                <Badge>{pipeline[stage] ?? 0}</Badge>
              </div>
              <div className="space-y-2">
                {(leadsByStage[stage] ?? []).map((l) => (
                  <div key={l._id} className="rounded-lg border border-ink-100 bg-white p-3 hover:shadow-card transition-shadow">
                    <p className="text-sm font-medium text-ink-900 truncate">{l.fullName}</p>
                    {l.phone && <p className="text-xs text-ink-500">{l.phone}</p>}
                    {l.budget && <p className="text-xs text-ink-700 mt-1">{formatNumber(l.budget)} ₮</p>}
                    <Select
                      className="mt-2 h-7 text-xs"
                      value={l.stage}
                      onChange={(e) => moveStage(l._id, e.target.value as LeadStage)}
                      options={stageEntries.map(([v, lab]) => ({ value: v, label: lab }))}
                    />
                  </div>
                ))}
                {(leadsByStage[stage]?.length ?? 0) === 0 && (
                  <p className="text-[11px] text-ink-400 italic px-1">—</p>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs text-ink-500 uppercase tracking-wide">
              <tr className="border-b border-ink-100">
                <th className="text-left px-4 py-3 font-medium">Нэр</th>
                <th className="text-left px-4 py-3 font-medium">Холбоо</th>
                <th className="text-left px-4 py-3 font-medium">Үе шат</th>
                <th className="text-left px-4 py-3 font-medium">Төсөв</th>
                <th className="text-left px-4 py-3 font-medium">Огноо</th>
              </tr>
            </thead>
            <tbody>
              {data?.items.map((l) => (
                <tr key={l._id} className="table-row">
                  <td className="px-4 py-3 font-medium">{l.fullName}</td>
                  <td className="px-4 py-3 text-ink-600">{l.phone ?? l.email ?? '—'}</td>
                  <td className="px-4 py-3"><Badge tone="info">{mn.lead.stages[l.stage]}</Badge></td>
                  <td className="px-4 py-3">{l.budget ? `${formatNumber(l.budget)} ₮` : '—'}</td>
                  <td className="px-4 py-3 text-ink-500">{formatDate(l.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {data?.items.length === 0 && <EmptyState title="Lead алга" />}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={mn.lead.new}
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>{mn.common.cancel}</Button>
            <Button onClick={createLead}>{mn.common.save}</Button>
          </>
        }
      >
        <div className="space-y-3">
          <Input label={mn.lead.fullName} required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          <Input label={mn.auth.phone} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input label={mn.auth.email} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input label={mn.lead.budget} type="number" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} />
            <Input label={mn.lead.source} value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} />
          </div>
          <Input label={mn.lead.preference} value={form.preference} onChange={(e) => setForm({ ...form, preference: e.target.value })} />
        </div>
      </Modal>
    </div>
  );
}
