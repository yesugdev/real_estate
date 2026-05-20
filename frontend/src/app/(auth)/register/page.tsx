'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { mn } from '@/lib/i18n/mn';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { ApiError } from '@/lib/api';
import { cn } from '@/lib/utils';

export default function RegisterPage() {
  const router = useRouter();
  const register = useAuthStore((s) => s.register);
  const loading = useAuthStore((s) => s.loading);
  const push = useToast((s) => s.push);
  const [role, setRole] = useState<'user' | 'agent'>('user');
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '' });
  const [error, setError] = useState<string | null>(null);

  const set = (k: keyof typeof form, v: string) => setForm((s) => ({ ...s, [k]: v }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await register({ ...form, role });
      push('Бүртгэл амжилттай', 'success');
      router.replace('/dashboard');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Бүртгэл амжилтгүй');
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-ink-900">{mn.auth.registerTitle}</h1>
      <p className="mt-1.5 text-sm text-ink-500">{mn.auth.registerSub}</p>

      <div className="mt-6 grid grid-cols-2 gap-2 p-1 bg-ink-100 rounded-lg">
        {(['user', 'agent'] as const).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRole(r)}
            className={cn(
              'h-9 rounded-md text-sm font-medium transition-colors',
              role === r ? 'bg-white text-ink-900 shadow-card' : 'text-ink-500 hover:text-ink-700',
            )}
          >
            {r === 'user' ? mn.auth.asUser : mn.auth.asAgent}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <Input label={mn.auth.fullName} required value={form.fullName} onChange={(e) => set('fullName', e.target.value)} />
        <Input label={mn.auth.email} type="email" required value={form.email} onChange={(e) => set('email', e.target.value)} />
        <Input label={mn.auth.phone} value={form.phone} onChange={(e) => set('phone', e.target.value)} />
        <Input
          label={mn.auth.password}
          type="password"
          required
          minLength={8}
          hint="Хамгийн багадаа 8 тэмдэгт"
          value={form.password}
          onChange={(e) => set('password', e.target.value)}
        />
        {error && <p className="text-xs text-red-600">{error}</p>}
        <Button type="submit" loading={loading} className="w-full">
          {mn.auth.submitRegister}
        </Button>
      </form>

      <p className="mt-6 text-sm text-ink-500">
        {mn.auth.haveAccount}{' '}
        <Link href="/login" className="text-ink-900 font-medium hover:underline">
          {mn.nav.login}
        </Link>
      </p>
    </div>
  );
}
