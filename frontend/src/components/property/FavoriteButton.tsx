'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';

interface Props {
  propertyId: string;
  /** Size variant — default: large (detail page), small: card overlay */
  size?: 'sm' | 'lg';
  className?: string;
}

export function FavoriteButton({ propertyId, size = 'lg', className }: Props) {
  const token = useAuthStore((s) => s.accessToken);
  const router = useRouter();
  const push = useToast((s) => s.push);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) return;
    api
      .get<{ saved: boolean }>(`/favorites/check/${propertyId}`, { token })
      .then((r) => setSaved(r.saved))
      .catch(() => {});
  }, [token, propertyId]);

  async function toggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!token) {
      router.push('/login');
      return;
    }
    setLoading(true);
    try {
      if (saved) {
        await api.delete(`/favorites/${propertyId}`, { token });
        setSaved(false);
        push('Хадгалсанаас хасагдлаа', 'info');
      } else {
        await api.post(`/favorites/${propertyId}`, undefined, { token });
        setSaved(true);
        push('Хадгалсан зарт нэмэгдлээ', 'success');
      }
    } catch {
      push('Алдаа гарлаа', 'error');
    } finally {
      setLoading(false);
    }
  }

  if (size === 'sm') {
    return (
      <button
        type="button"
        onClick={toggle}
        disabled={loading}
        aria-label={saved ? 'Хадгалсанаас хасах' : 'Хадгалах'}
        className={cn(
          'h-7 w-7 rounded-full flex items-center justify-center transition-all',
          saved ? 'bg-red-500 text-white' : 'bg-white/90 text-ink-500 hover:text-red-500',
          'shadow-sm disabled:opacity-60',
          className,
        )}
      >
        <HeartIcon filled={saved} className="h-4 w-4" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={loading}
      aria-label={saved ? 'Хадгалсанаас хасах' : 'Хадгалах'}
      className={cn(
        'flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all',
        saved
          ? 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100'
          : 'border-ink-200 bg-white text-ink-600 hover:border-red-300 hover:text-red-500',
        'disabled:opacity-60',
        className,
      )}
    >
      <HeartIcon filled={saved} className="h-5 w-5" />
      {saved ? 'Хадгалсан' : 'Хадгалах'}
    </button>
  );
}

function HeartIcon({ filled, className }: { filled: boolean; className?: string }) {
  return (
    <svg
      className={cn('transition-transform', filled && 'scale-110', className)}
      fill={filled ? 'currentColor' : 'none'}
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={filled ? 0 : 2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
      />
    </svg>
  );
}
