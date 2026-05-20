'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { api, qs } from '@/lib/api';
import { mn } from '@/lib/i18n/mn';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Textarea } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { EmptyState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { useToast } from '@/components/ui/Toast';
import { formatDateTime } from '@/lib/utils';
import type { Inquiry, InquiryStatus, Paginated, Property } from '@/lib/types';

const statusTone: Record<InquiryStatus, 'neutral' | 'warning' | 'success' | 'info'> = {
  new: 'warning',
  open: 'info',
  replied: 'success',
  closed: 'neutral',
};

export default function InquiriesPage() {
  const token = useAuthStore((s) => s.accessToken);
  const push = useToast((s) => s.push);
  const [data, setData] = useState<Paginated<Inquiry> | null>(null);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<InquiryStatus | ''>('');
  const [active, setActive] = useState<Inquiry | null>(null);
  const [response, setResponse] = useState('');

  async function load() {
    if (!token) return;
    const res = await api.get<Paginated<Inquiry>>(
      `/inquiries${qs({ page, limit: 20, status })}`,
      { token },
    );
    setData(res);
  }
  useEffect(() => { load(); }, [token, page, status]);

  async function sendResponse() {
    if (!active) return;
    await api.patch(`/inquiries/${active._id}/respond`, { response }, { token });
    push('Хариу илгээгдлээ', 'success');
    setActive(null);
    setResponse('');
    load();
  }

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900">{mn.sidebar.inquiries}</h1>
          <p className="text-sm text-ink-500">Нийт {data?.total ?? 0} inquiry</p>
        </div>
        <Select
          className="max-w-[200px]"
          value={status}
          onChange={(e) => setStatus(e.target.value as InquiryStatus)}
          placeholder={mn.filters.any}
          options={Object.entries(mn.inquiry.statuses).map(([value, label]) => ({ value, label }))}
        />
      </header>

      {data && data.items.length > 0 ? (
        <>
          <div className="space-y-3">
            {data.items.map((i) => {
              const property = typeof i.property === 'string' ? null : (i.property as Property);
              return (
                <div key={i._id} className="card p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <Badge tone={statusTone[i.status]}>{mn.inquiry.statuses[i.status]}</Badge>
                        <span className="text-xs text-ink-500">{formatDateTime(i.createdAt)}</span>
                      </div>
                      <p className="text-sm font-semibold text-ink-900">
                        {i.fullName} · {i.phone ?? i.email ?? '—'}
                      </p>
                      {property && (
                        <p className="text-xs text-ink-500 mt-0.5">Зар: {property.title}</p>
                      )}
                      <p className="mt-3 text-sm text-ink-700 leading-relaxed">{i.message}</p>
                      {i.response && (
                        <div className="mt-3 p-3 rounded-lg bg-emerald-50 border border-emerald-100">
                          <p className="text-[10px] uppercase tracking-wider text-emerald-700 font-semibold mb-1">Таны хариу</p>
                          <p className="text-sm text-emerald-900">{i.response}</p>
                        </div>
                      )}
                    </div>
                    {i.status !== 'closed' && (
                      <Button variant="secondary" onClick={() => { setActive(i); setResponse(i.response ?? ''); }}>
                        {mn.inquiry.respond}
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      ) : (
        <EmptyState title="Inquiry алга" description="Шинэ inquiry ирэхэд энд харагдана" />
      )}

      <Modal
        open={!!active}
        onClose={() => setActive(null)}
        title={mn.inquiry.respond}
        footer={
          <>
            <Button variant="secondary" onClick={() => setActive(null)}>{mn.common.cancel}</Button>
            <Button onClick={sendResponse}>{mn.inquiry.send}</Button>
          </>
        }
      >
        {active && (
          <div className="space-y-3">
            <div className="p-3 rounded-lg bg-ink-50 text-sm text-ink-700">{active.message}</div>
            <Textarea
              label={mn.inquiry.response}
              rows={5}
              required
              value={response}
              onChange={(e) => setResponse(e.target.value)}
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
