'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { mn } from '@/lib/i18n/mn';
import { initials } from '@/lib/utils';
import { NotificationBell } from './NotificationBell';

export function Topbar() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handler = () => setOpen(false);
    window.addEventListener('click', handler);
    return () => window.removeEventListener('click', handler);
  }, []);

  const roleLabel =
    user?.role === 'admin' ? mn.roles.admin : user?.role === 'agent' ? mn.roles.agent : mn.roles.user;

  return (
    <header className="h-16 border-b border-ink-100 bg-white flex items-center justify-between px-6">
      <div>
        <p className="text-xs text-ink-500">{mn.dashboard.welcome},</p>
        <p className="text-sm font-medium text-ink-900">{user?.fullName ?? '—'}</p>
      </div>
      <div className="flex items-center gap-2">
        <NotificationBell />

        <div className="relative" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => setOpen((v) => !v)}
            className="flex items-center gap-2 pl-2 pr-3 h-9 rounded-lg hover:bg-ink-50 transition-colors"
          >
            <span className="h-7 w-7 rounded-full bg-ink-900 text-white text-xs font-semibold grid place-items-center">
              {initials(user?.fullName)}
            </span>
            <span className="hidden sm:block text-left leading-tight">
              <span className="block text-xs font-medium text-ink-900">{user?.fullName}</span>
              <span className="block text-[10px] text-ink-500">{roleLabel}</span>
            </span>
          </button>
          {open && (
            <div className="absolute right-0 mt-2 w-52 rounded-lg border border-ink-100 bg-white shadow-elevated overflow-hidden">
              <Link href="/dashboard/profile" className="block px-4 py-2.5 text-sm hover:bg-ink-50">
                {mn.sidebar.profile}
              </Link>
              <Link href="/dashboard/settings" className="block px-4 py-2.5 text-sm hover:bg-ink-50">
                {mn.sidebar.settings}
              </Link>
              <button
                onClick={async () => {
                  await logout();
                  router.replace('/login');
                }}
                className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 border-t border-ink-100"
              >
                {mn.nav.logout}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
