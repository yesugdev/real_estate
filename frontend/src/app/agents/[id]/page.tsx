import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PublicNav } from '@/components/public/PublicNav';
import { PublicFooter } from '@/components/public/PublicFooter';
import { PropertyCard } from '@/components/property/PropertyCard';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { ReviewSection } from '@/components/agent/ReviewSection';
import { api, assetUrl, qs } from '@/lib/api';
import { initials } from '@/lib/utils';
import type { User, Paginated, Property, AgentLiveStats } from '@/lib/types';

export const dynamic = 'force-dynamic';

type PublicAgent = Omit<User, 'email'> & { liveStats: AgentLiveStats };

async function fetchAgent(id: string): Promise<PublicAgent | null> {
  try {
    return await api.get<PublicAgent>(`/users/agents/${id}/public`);
  } catch {
    return null;
  }
}

async function fetchListings(agentId: string): Promise<Property[]> {
  try {
    const d = await api.get<Paginated<Property>>(
      `/properties/public${qs({ agent: agentId, limit: 12 })}`,
    );
    return d.items ?? [];
  } catch {
    return [];
  }
}

function StatBox({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div className="text-center sm:text-right">
      <p className="text-2xl font-semibold text-ink-900">{value}</p>
      <p className="text-xs text-ink-500 mt-0.5">{label}</p>
    </div>
  );
}

function StarDisplay({ value }: { value: number }) {
  return (
    <span className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} className={`h-4 w-4 ${i <= Math.round(value) ? 'text-amber-400' : 'text-ink-200'}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </span>
  );
}

export default async function AgentProfilePage({ params }: { params: { id: string } }) {
  const [agent, listings] = await Promise.all([
    fetchAgent(params.id),
    fetchListings(params.id),
  ]);

  if (!agent) notFound();

  const s = agent.liveStats;
  const avatarSrc = assetUrl(agent.agentProfile?.avatarUrl);

  return (
    <>
      <PublicNav />
      <main className="container py-12 max-w-5xl">

        {/* Back */}
        <Link href="/agents" className="inline-flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-800 mb-8 transition-colors">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          Агентуудруу буцах
        </Link>

        {/* Profile hero */}
        <div className="card p-8 mb-8">
          <div className="flex flex-col sm:flex-row items-start gap-6">

            {/* Avatar */}
            <div className="flex-shrink-0">
              {avatarSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatarSrc} alt={agent.fullName} className="h-24 w-24 rounded-full object-cover ring-4 ring-ink-100" />
              ) : (
                <div className="h-24 w-24 rounded-full bg-ink-900 text-white grid place-items-center text-2xl font-semibold ring-4 ring-ink-100">
                  {initials(agent.fullName)}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-3 mb-1">
                <h1 className="text-2xl font-semibold text-ink-900">{agent.fullName}</h1>
                {agent.isVerified && <VerifiedBadge />}
              </div>
              {agent.agentProfile?.agencyName && (
                <p className="text-sm text-ink-500 mb-1">{agent.agentProfile.agencyName}</p>
              )}
              {agent.agentProfile?.licenseNumber && (
                <p className="text-xs text-ink-400 mb-3">Лиценз: {agent.agentProfile.licenseNumber}</p>
              )}
              {s.rating > 0 && (
                <div className="flex items-center gap-1.5 mb-3">
                  <StarDisplay value={s.rating} />
                  <span className="text-sm font-semibold text-ink-800">{s.rating.toFixed(1)}</span>
                </div>
              )}
              {agent.phone && (
                <a href={`tel:${agent.phone}`} className="mt-1 inline-flex items-center gap-2 rounded-lg bg-ink-900 px-4 py-2 text-sm font-medium text-white hover:bg-ink-700 transition-colors">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                  </svg>
                  {agent.phone}
                </a>
              )}
            </div>

            {/* Live stats */}
            <div className="grid grid-cols-2 sm:grid-cols-1 gap-5 flex-shrink-0 w-full sm:w-auto pt-2">
              <StatBox value={s.totalListings} label="Нийт зар" />
              <StatBox
                value={s.rating > 0 ? s.rating.toFixed(1) : '—'}
                label="Үнэлгээ"
              />
            </div>
          </div>

          {/* Bio */}
          {agent.agentProfile?.bio && (
            <div className="mt-6 pt-6 border-t border-ink-100">
              <h2 className="text-sm font-semibold text-ink-700 mb-2">Танилцуулга</h2>
              <p className="text-sm text-ink-600 leading-relaxed whitespace-pre-line">{agent.agentProfile.bio}</p>
            </div>
          )}
        </div>

        {/* Listings */}
        <div className="mb-10">
          <h2 className="text-lg font-semibold text-ink-900 mb-5">
            Идэвхтэй зарууд
            {listings.length > 0 && (
              <span className="ml-2 text-sm font-normal text-ink-400">({listings.length})</span>
            )}
          </h2>
          {listings.length === 0 ? (
            <div className="card p-10 text-center text-sm text-ink-400">Идэвхтэй зар байхгүй байна</div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {listings.map((p) => (
                <PropertyCard key={p._id} property={p} />
              ))}
            </div>
          )}
        </div>

        {/* Reviews — client component handles auth state */}
        <ReviewSection agentId={params.id} initialRating={s.rating} />

      </main>
      <PublicFooter />
    </>
  );
}
