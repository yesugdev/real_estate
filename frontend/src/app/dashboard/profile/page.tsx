'use client';

import { FormEvent, useEffect, useState, useRef, ChangeEvent } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { api, assetUrl } from '@/lib/api';
import { mn } from '@/lib/i18n/mn';
import { Card, CardHeader } from '@/components/ui/Card';
import { Input, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { AvatarUploader } from '@/components/ui/AvatarUploader';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { session } from '@/lib/session';
import type { User } from '@/lib/types';

interface VerificationRequest {
  id: string;
  licenseNumber: string;
  agencyName?: string;
  bio?: string;
  message?: string;
  idCardUrl?: string;
  status: 'pending' | 'approved' | 'rejected';
  adminNote?: string;
}

function VerificationSection({ token }: { token: string | null }) {
  const push = useToast((s) => s.push);
  const [request, setRequest] = useState<VerificationRequest | null | undefined>(undefined);
  const [form, setForm] = useState({ licenseNumber: '', agencyName: '', bio: '', message: '', idCardUrl: '' });
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api.get<VerificationRequest | null>('/verification-requests/mine', { token })
      .then((r) => {
        setRequest(r ?? null);
        if (r) setForm({ licenseNumber: r.licenseNumber, agencyName: r.agencyName ?? '', bio: r.bio ?? '', message: r.message ?? '', idCardUrl: r.idCardUrl ?? '' });
      })
      .catch(() => setRequest(null));
  }, [token]);

  async function handleIdCardFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const { url } = await api.upload<{ url: string }>('/upload/image', fd, { token });
      setForm((f) => ({ ...f, idCardUrl: url }));
    } catch (err) {
      setUploadError((err as Error).message ?? 'Зураг оруулах үед алдаа гарлаа');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.licenseNumber.trim()) return;
    setSubmitting(true);
    try {
      const res = await api.post<VerificationRequest>('/verification-requests', form, { token });
      setRequest(res);
      push(mn.verificationRequest.submitSuccess, 'success');
    } catch (err) {
      push((err as Error).message ?? 'Алдаа гарлаа', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  if (request === undefined) return null;

  const vr = mn.verificationRequest;

  return (
    <Card>
      <CardHeader title={vr.sectionTitle} />

      {/* Pending state */}
      {request?.status === 'pending' && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3">
          <svg className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
          <div>
            <p className="font-medium text-amber-800">{vr.statusPending}</p>
            <p className="mt-0.5 text-sm text-amber-700">{vr.statusPendingDesc}</p>
          </div>
        </div>
      )}

      {/* Approved state */}
      {request?.status === 'approved' && (
        <div className="rounded-xl border border-brand-200 bg-brand-50 p-4 flex items-center gap-3">
          <svg className="h-5 w-5 flex-shrink-0 text-brand-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="font-medium text-brand-800">{vr.statusApproved}</p>
        </div>
      )}

      {/* Rejected state — show note + allow resubmit */}
      {request?.status === 'rejected' && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 flex items-start gap-3">
          <svg className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <p className="font-medium text-red-800">{vr.statusRejected}</p>
            {request.adminNote && (
              <p className="mt-1 text-sm text-red-700">
                <span className="font-medium">{vr.adminNote}:</span> {request.adminNote}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Form — show if no request yet, or if rejected */}
      {(request === null || request?.status === 'rejected') && (
        <>
          <p className="mb-5 text-sm text-ink-500">{vr.sectionDesc}</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Input
                label={`${vr.licenseNumber} *`}
                value={form.licenseNumber}
                onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })}
                required
              />
              <Input
                label={vr.agencyName}
                value={form.agencyName}
                onChange={(e) => setForm({ ...form, agencyName: e.target.value })}
              />
              <Textarea
                label={vr.bio}
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                className="md:col-span-2"
              />
              <Textarea
                label={vr.message}
                rows={2}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="md:col-span-2"
              />
            </div>

            {/* ID Card upload */}
            <div>
              <label className="mb-2 block text-sm font-medium text-ink-700">{vr.idCard}</label>
              <div className="flex items-center gap-4">
                {form.idCardUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={assetUrl(form.idCardUrl) ?? ''}
                    alt="Үнэмлэх"
                    className="h-24 w-36 rounded-lg object-cover border border-ink-200"
                  />
                )}
                <div className="flex flex-col gap-1.5">
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => inputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-lg border border-ink-300 bg-white px-4 py-2 text-sm font-medium text-ink-700 shadow-sm hover:bg-ink-50 disabled:opacity-60 transition"
                  >
                    {uploading ? (
                      <>
                        <svg className="h-4 w-4 animate-spin text-ink-500" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                        Оруулж байна...
                      </>
                    ) : (
                      <>
                        <svg className="h-4 w-4 text-ink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                        </svg>
                        Зураг сонгох
                      </>
                    )}
                  </button>
                  <p className="text-xs text-ink-400">JPEG, PNG — 5MB хүртэл</p>
                  {uploadError && <p className="text-xs text-red-600">{uploadError}</p>}
                </div>
              </div>
              <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleIdCardFile}
              />
            </div>

            <div className="flex justify-end pt-1">
              <Button type="submit" loading={submitting}>
                {request?.status === 'rejected' ? vr.resubmit : vr.submit}
              </Button>
            </div>
          </form>
        </>
      )}
    </Card>
  );
}

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.accessToken);
  const push = useToast((s) => s.push);
  const [form, setForm] = useState({ fullName: '', phone: '' });
  const [agent, setAgent] = useState({ licenseNumber: '', agencyName: '', bio: '', avatarUrl: '', isPublic: false });
  const [togglingPublic, setTogglingPublic] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({ fullName: user.fullName, phone: user.phone ?? '' });
      if (user.agentProfile) {
        setAgent({
          licenseNumber: user.agentProfile.licenseNumber ?? '',
          agencyName: user.agentProfile.agencyName ?? '',
          bio: user.agentProfile.bio ?? '',
          avatarUrl: user.agentProfile.avatarUrl ?? '',
          isPublic: user.agentProfile.isPublic ?? false,
        });
      }
    }
  }, [user]);

  async function saveProfile(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const updated = await api.patch<User>('/users/me', form, { token });
      session.updateUser(updated);
      push('Шинэчилсэн', 'success');
    } finally { setLoading(false); }
  }

  async function saveAgent(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const updated = await api.patch<User>('/users/me/agent-profile', agent, { token });
      session.updateUser(updated);
      push('Агентын мэдээллийг шинэчилсэн', 'success');
    } finally { setLoading(false); }
  }

  async function togglePublic() {
    setTogglingPublic(true);
    try {
      const next = !agent.isPublic;
      const updated = await api.patch<User>('/users/me/agent-profile', { isPublic: next }, { token });
      session.updateUser(updated);
      setAgent((a) => ({ ...a, isPublic: next }));
      push(next ? 'Профайл нийтэд харагдахаар тохируулагдлаа' : 'Профайл нуугдлаа', 'success');
    } catch {
      push('Алдаа гарлаа', 'error');
    } finally {
      setTogglingPublic(false);
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900">{mn.sidebar.profile}</h1>
          <p className="text-sm text-ink-500">Хувийн мэдээлэл</p>
        </div>
        {user?.role === 'agent' && (
          user.isVerified
            ? <VerifiedBadge />
            : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ink-200 px-3 py-1 text-xs text-ink-500">
                <span className="h-1.5 w-1.5 rounded-full bg-ink-300" />
                {mn.verify.unverified}
              </span>
            )
        )}
      </header>

      <form onSubmit={saveProfile}>
        <Card>
          <CardHeader title="Үндсэн мэдээлэл" />
          <div className="grid gap-4 md:grid-cols-2">
            <Input label={mn.auth.fullName} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            <Input label={mn.auth.phone} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <Input label={mn.auth.email} value={user?.email ?? ''} disabled />
            <Input label="Үүрэг" value={user ? mn.roles[user.role] : ''} disabled />
          </div>
          <div className="mt-5 flex justify-end">
            <Button type="submit" loading={loading}>{mn.common.save}</Button>
          </div>
        </Card>
      </form>

      {user?.role === 'agent' && (
        <form onSubmit={saveAgent}>
          <Card>
            <CardHeader title="Агентын профайл" />

            {/* Public profile toggle */}
            <div className="mb-5 flex items-center justify-between rounded-xl border border-ink-200 bg-ink-50 px-4 py-3">
              <div>
                <p className="text-sm font-medium text-ink-800">
                  {agent.isPublic ? 'Нийтэд харагдаж байна' : 'Нийтэд харагдахгүй байна'}
                </p>
                <p className="text-xs text-ink-500 mt-0.5">
                  {agent.isPublic
                    ? 'Таны профайл /agents хуудаст харагдаж байна'
                    : 'Та /agents хуудасд гарахгүй байна'}
                </p>
              </div>
              <button
                type="button"
                disabled={togglingPublic}
                onClick={togglePublic}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-60 ${
                  agent.isPublic ? 'bg-brand-600' : 'bg-ink-300'
                }`}
                role="switch"
                aria-checked={agent.isPublic}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    agent.isPublic ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-ink-700">Профайл зураг</label>
                <AvatarUploader
                  value={agent.avatarUrl}
                  onChange={(url) => setAgent({ ...agent, avatarUrl: url })}
                  token={token}
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <Input label="Лицензийн дугаар" value={agent.licenseNumber} onChange={(e) => setAgent({ ...agent, licenseNumber: e.target.value })} />
                <Input label="Агентлагын нэр" value={agent.agencyName} onChange={(e) => setAgent({ ...agent, agencyName: e.target.value })} />
                <Textarea
                  label="Танилцуулга"
                  rows={4}
                  value={agent.bio}
                  onChange={(e) => setAgent({ ...agent, bio: e.target.value })}
                  className="md:col-span-2"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end">
              <Button type="submit" loading={loading}>{mn.common.save}</Button>
            </div>
          </Card>
        </form>
      )}

      {user?.role === 'agent' && !user.isVerified && (
        <VerificationSection token={token} />
      )}
    </div>
  );
}
