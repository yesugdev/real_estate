'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { mn } from '@/lib/i18n/mn';
import { cn } from '@/lib/utils';
import type { Role } from '@/lib/types';

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  roles: Role[];
}

interface Section {
  title?: string;
  items: NavItem[];
}

/* ── Icons ─────────────────────────────────────────────────────────────────── */
const Icon = ({ d }: { d: string }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {d.split('M').filter(Boolean).map((seg, i) => <path key={i} d={`M${seg}`} />)}
  </svg>
);

const I = {
  home:     'M3 9.5L12 4l9 5.5M5 10v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9',
  building: 'M4 21V5a1 1 0 0 1 1-1h6v17M14 21V9a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v12M9 8H7M9 12H7M9 16H7M18 12h-1M18 16h-1',
  plus:     'M12 5v14M5 12h14',
  users:    'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  pipeline: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  message:  'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z',
  heart:    'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z',
  bell:     'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0',
  shield:   'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  chart:    'M3 3v18h18M18 17V9M13 17V5M8 17v-3',
  log:      'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
  user:     'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
};

/* ── Nav sections ─────────────────────────────────────────────────────────── */
const sections: Section[] = [
  {
    items: [
      { href: '/dashboard', label: mn.sidebar.overview, icon: <Icon d={I.home} />, roles: ['admin', 'agent', 'user'] },
    ],
  },
  {
    title: 'Зар',
    items: [
      { href: '/dashboard/my-listings', label: mn.sidebar.myListings, icon: <Icon d={I.building} />, roles: ['agent', 'user'] },
      { href: '/dashboard/properties/new', label: mn.sidebar.newListing, icon: <Icon d={I.plus} />, roles: ['agent', 'user'] },
      { href: '/dashboard/properties', label: 'Бүх зарууд', icon: <Icon d={I.building} />, roles: ['admin'] },
      { href: '/dashboard/moderation', label: mn.sidebar.moderation, icon: <Icon d={I.shield} />, roles: ['admin'] },
    ],
  },
  {
    title: 'Харилцаа',
    items: [
      { href: '/dashboard/messages', label: mn.sidebar.messages, icon: <Icon d={I.message} />, roles: ['admin', 'agent', 'user'] },
      { href: '/dashboard/inquiries', label: mn.sidebar.inquiries, icon: <Icon d={I.message} />, roles: ['admin', 'agent', 'user'] },
      { href: '/dashboard/favorites', label: mn.sidebar.favorites, icon: <Icon d={I.heart} />, roles: ['admin', 'agent', 'user'] },
      { href: '/dashboard/notifications', label: mn.sidebar.notifications, icon: <Icon d={I.bell} />, roles: ['admin', 'agent', 'user'] },
    ],
  },
  {
    title: 'Агент хэрэгсэл',
    items: [
      { href: '/dashboard/leads', label: mn.sidebar.leads, icon: <Icon d={I.pipeline} />, roles: ['admin', 'agent'] },
      { href: '/dashboard/analytics', label: 'Аналитик', icon: <Icon d={I.chart} />, roles: ['agent'] },
    ],
  },
  {
    title: 'Удирдлага',
    items: [
      { href: '/dashboard/users', label: mn.sidebar.users, icon: <Icon d={I.users} />, roles: ['admin'] },
      { href: '/dashboard/agents', label: mn.sidebar.agentsAdmin, icon: <Icon d={I.users} />, roles: ['admin'] },
      { href: '/dashboard/analytics', label: mn.sidebar.analytics, icon: <Icon d={I.chart} />, roles: ['admin'] },
      { href: '/dashboard/activity', label: mn.sidebar.activity, icon: <Icon d={I.log} />, roles: ['admin'] },
    ],
  },
  {
    title: 'Хэрэглэгч',
    items: [
      { href: '/dashboard/profile', label: mn.sidebar.profile, icon: <Icon d={I.user} />, roles: ['admin', 'agent', 'user'] },
      { href: '/dashboard/settings', label: mn.sidebar.settings, icon: <Icon d={I.settings} />, roles: ['admin', 'agent', 'user'] },
    ],
  },
];

/* ── Component ─────────────────────────────────────────────────────────────── */
export function Sidebar({ role }: { role: Role | undefined }) {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex md:flex-col w-64 shrink-0 border-r border-ink-100 bg-white">
      {/* Logo */}
      <Link href="/" className="h-16 flex items-center gap-2.5 px-5 border-b border-ink-100 shrink-0">
        <span className="h-8 w-8 rounded-lg bg-ink-900 text-white grid place-items-center text-sm font-bold">Ү</span>
        <div className="leading-tight">
          <div className="text-sm font-semibold text-ink-900">{mn.brand}</div>
          <div className="text-[10px] text-ink-500 uppercase tracking-wider">PLATFORM</div>
        </div>
      </Link>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-4">
        {sections.map((section, si) => {
          const visible = section.items.filter((item) => role && item.roles.includes(role));
          if (!visible.length) return null;
          return (
            <div key={si}>
              {section.title && (
                <p className="px-3 mb-1 text-[10px] font-semibold uppercase tracking-widest text-ink-400">
                  {section.title}
                </p>
              )}
              <div className="space-y-0.5">
                {visible.map((item) => {
                  const active =
                    item.href === '/dashboard'
                      ? pathname === '/dashboard'
                      : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        'flex items-center gap-2.5 h-9 px-3 rounded-lg text-sm transition-colors',
                        active
                          ? 'bg-ink-900 text-white'
                          : 'text-ink-600 hover:bg-ink-50 hover:text-ink-900',
                      )}
                    >
                      <span className={cn('shrink-0', active ? 'text-white' : 'text-ink-400')}>
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
