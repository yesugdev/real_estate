'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { mn } from '@/lib/i18n/mn';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { ApiError } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const login = useAuthStore((s) => s.login);
  const loading = useAuthStore((s) => s.loading);
  const push = useToast((s) => s.push);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await login(email, password);
      push('Амжилттай нэвтэрлээ', 'success');
      router.replace(params.get('next') ?? '/dashboard');
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : mn.auth.invalid;
      setError(msg);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-ink-900">{mn.auth.loginTitle}</h1>
      <p className="mt-1.5 text-sm text-ink-500">{mn.auth.loginSub}</p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <Input
          label={mn.auth.email}
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          label={mn.auth.password}
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="text-xs text-red-600">{error}</p>}
        <Button type="submit" loading={loading} className="w-full">
          {mn.auth.submitLogin}
        </Button>
      </form>

      <p className="mt-6 text-sm text-ink-500">
        {mn.auth.noAccount}{' '}
        <Link href="/register" className="text-ink-900 font-medium hover:underline">
          {mn.nav.register}
        </Link>
      </p>
    </div>
  );
}
