'use client';

import { FormEvent, useState } from 'react';
import { mn } from '@/lib/i18n/mn';
import { api } from '@/lib/api';
import { Input, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';

export function InquiryForm({ propertyId, agentName }: { propertyId: string; agentName?: string }) {
  const push = useToast((s) => s.push);
  const [form, setForm] = useState({ fullName: '', phone: '', email: '', message: '' });
  const [loading, setLoading] = useState(false);
  const set = (k: keyof typeof form, v: string) => setForm((s) => ({ ...s, [k]: v }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/inquiries/public', { property: propertyId, ...form });
      push(mn.inquiry.sent, 'success');
      setForm({ fullName: '', phone: '', email: '', message: '' });
    } catch {
      push(mn.common.error, 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card p-5 space-y-3">
      <div>
        <h3 className="text-sm font-semibold text-ink-900">{mn.inquiry.contactAgent}</h3>
        {agentName && <p className="text-xs text-ink-500 mt-0.5">{agentName}-тэй холбогдох</p>}
      </div>
      <Input label={mn.auth.fullName} required value={form.fullName} onChange={(e) => set('fullName', e.target.value)} />
      <Input label={mn.auth.phone} required value={form.phone} onChange={(e) => set('phone', e.target.value)} />
      <Input label={mn.auth.email} type="email" value={form.email} onChange={(e) => set('email', e.target.value)} />
      <Textarea
        label={mn.inquiry.message}
        required
        rows={4}
        placeholder="Энэ зарын талаар илүү мэдээлэл авмаар байна..."
        value={form.message}
        onChange={(e) => set('message', e.target.value)}
      />
      <Button type="submit" loading={loading} className="w-full">
        {mn.inquiry.send}
      </Button>
    </form>
  );
}
