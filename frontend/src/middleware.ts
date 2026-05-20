import { NextResponse, type NextRequest } from 'next/server';

const AUTH_COOKIE = 're_auth';
const ROLE_COOKIE = 're_role';

// Pages only for admins
const ADMIN_ONLY = [
  '/dashboard/users',
  '/dashboard/moderation',
  '/dashboard/analytics',
  '/dashboard/activity',
  '/dashboard/agents',
];

// Pages only for agents (and admins)
const AGENT_ONLY = [
  '/dashboard/leads',
];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isAuthed = req.cookies.get(AUTH_COOKIE)?.value === '1';
  const role = req.cookies.get(ROLE_COOKIE)?.value as 'admin' | 'agent' | 'user' | undefined;

  if (pathname.startsWith('/dashboard')) {
    if (!isAuthed) {
      const url = req.nextUrl.clone();
      url.pathname = '/login';
      url.searchParams.set('next', pathname);
      return NextResponse.redirect(url);
    }
    if (ADMIN_ONLY.some((p) => pathname.startsWith(p)) && role !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }
    if (AGENT_ONLY.some((p) => pathname.startsWith(p)) && role !== 'agent' && role !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }
  }

  if ((pathname === '/login' || pathname === '/register') && isAuthed) {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/login', '/register'],
};
