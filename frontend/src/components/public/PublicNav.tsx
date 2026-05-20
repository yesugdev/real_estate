'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { mn } from '@/lib/i18n/mn';
import { cn } from '@/lib/utils';

const links = [
  { href: '/', label: mn.nav.home },
  { href: '/listings', label: mn.nav.listings },
  { href: '/listings?listingType=sale', label: mn.nav.sale },
  { href: '/listings?listingType=rent', label: mn.nav.rent },
  { href: '/agents', label: mn.nav.agents },
];

export function PublicNav() {
  const pathname = usePathname();
  const { user, init } = useAuthStore();
  useEffect(() => init(), [init]);

  return (
    <header className="sticky top-0 z-40 border-b border-ink-100 bg-white/85 backdrop-blur">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="h-8 w-8 rounded-lg bg-ink-900 text-white grid place-items-center text-sm font-bold">Ү</span>
          <div className="leading-tight">
            <div className="text-sm font-semibold text-ink-900">{mn.brand}</div>
            <div className="text-[10px] text-ink-500 uppercase tracking-wider">PLATFORM</div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                'px-3 h-9 inline-flex items-center rounded-lg text-sm transition-colors',
                pathname === l.href.split('?')[0]
                  ? 'text-ink-900 bg-ink-100'
                  : 'text-ink-600 hover:text-ink-900 hover:bg-ink-50',
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <Link href="/dashboard" className="btn-primary">{mn.nav.dashboard}</Link>
          ) : (
            <>
              <Link href="/login" className="btn-ghost">{mn.nav.login}</Link>
              <Link href="/register" className="btn-primary">{mn.nav.register}</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
