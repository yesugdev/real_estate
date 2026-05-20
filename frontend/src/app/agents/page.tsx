import Link from 'next/link';
import { PublicNav } from '@/components/public/PublicNav';
import { PublicFooter } from '@/components/public/PublicFooter';
import { EmptyState } from '@/components/ui/EmptyState';
import { mn } from '@/lib/i18n/mn';
import { api, assetUrl } from '@/lib/api';
import { initials } from '@/lib/utils';
import type { User, AgentLiveStats } from '@/lib/types';

export const dynamic = 'force-dynamic';

type PublicAgent = Omit<User, 'email'> & { liveStats: AgentLiveStats };

async function fetchAgents(): Promise<PublicAgent[]> {
  try {
    return await api.get<PublicAgent[]>('/users/agents/public');
  } catch {
    return [];
  }
}

function StarIcon() {
  return (
    <svg className="h-3.5 w-3.5 fill-amber-400" viewBox="0 0 20 20">
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  );
}

function ListingIcon() {
  return (
    <svg className="h-3.5 w-3.5 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  );
}

export default async function AgentsPublicPage() {
  const agents: PublicAgent[] = await fetchAgents();
  return (
    <>
      <PublicNav />
      <main className="container py-12">
        <header className="mb-10">
          <h1 className="text-3xl font-semibold text-ink-900">{mn.nav.agents}</h1>
          <p className="mt-2 text-sm text-ink-500">Манай мэргэжлийн агентууд</p>
        </header>

        {agents.length === 0 ? (
          <EmptyState title="Агент алга" description="Удахгүй танилцуулагдана" />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {agents.map((a) => {
              const avatarSrc = assetUrl(a.agentProfile?.avatarUrl);
              const rating = a.liveStats.rating;
              return (
                <Link
                  key={a.id}
                  href={`/agents/${a.id}`}
                  className="group relative flex flex-col rounded-3xl overflow-hidden bg-[#111] shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
                >
                  {/* ── Full-bleed photo ── */}
                  <div className="relative h-72 w-full bg-ink-800">
                    {avatarSrc ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={avatarSrc}
                        alt={a.fullName}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="h-full w-full bg-gradient-to-br from-ink-700 to-ink-900 flex items-center justify-center">
                        <span className="text-5xl font-bold text-white/20 select-none">
                          {initials(a.fullName)}
                        </span>
                      </div>
                    )}

                    {/* Gradient overlay — bottom */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />

                    {/* Name + badge over photo */}
                    <div className="absolute bottom-0 left-0 right-0 px-4 pb-4">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-semibold text-white leading-tight">
                          {a.fullName}
                        </span>
                        {a.isVerified && (
                          <svg className="h-5 w-5 flex-shrink-0 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                      {(a.agentProfile?.bio || a.agentProfile?.agencyName) && (
                        <p className="mt-0.5 text-sm text-white/60 line-clamp-1">
                          {a.agentProfile.bio ?? a.agentProfile.agencyName}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* ── Bottom bar ── */}
                  <div className="flex items-center justify-between px-4 py-3 bg-white">
                    {/* Stats */}
                    <div className="flex items-center gap-4 text-ink-500 text-xs">
                      <span className="flex items-center gap-1.5">
                        <ListingIcon />
                        <span className="font-semibold text-ink-900">{a.liveStats.totalListings}</span>
                        зар
                      </span>
                      <span className="flex items-center gap-1.5">
                        <StarIcon />
                        <span className="font-semibold text-ink-900">
                          {rating > 0 ? rating.toFixed(1) : '—'}
                        </span>
                      </span>
                    </div>

                    {/* CTA */}
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-900 text-white text-xs font-semibold px-4 py-1.5 group-hover:bg-ink-700 transition-colors">
                      Дэлгэрэнгүй
                      <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                      </svg>
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
      <PublicFooter />
    </>
  );
}
