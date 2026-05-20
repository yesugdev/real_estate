import { notFound } from 'next/navigation';
import { PublicNav } from '@/components/public/PublicNav';
import { PublicFooter } from '@/components/public/PublicFooter';
import { InquiryForm } from '@/components/property/InquiryForm';
import { FavoriteButton } from '@/components/property/FavoriteButton';
import { ImageGallery } from '@/components/property/ImageGallery';
import { Badge } from '@/components/ui/Badge';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { api, assetUrl } from '@/lib/api';
import { formatPrice, formatNumber, formatDate } from '@/lib/utils';
import { mn } from '@/lib/i18n/mn';
import type { Property } from '@/lib/types';

export const dynamic = 'force-dynamic';

async function fetchProperty(idOrSlug: string): Promise<Property | null> {
  try {
    return await api.get<Property>(`/properties/public/${encodeURIComponent(idOrSlug)}`);
  } catch {
    return null;
  }
}

export default async function PropertyDetail({ params }: { params: { idOrSlug: string } }) {
  const p = await fetchProperty(params.idOrSlug);
  if (!p) notFound();

  const agent = typeof p.agent === 'string' ? null : p.agent;
  const isRent = p.listingType === 'rent';

  return (
    <>
      <PublicNav />
      <main className="container py-10">
        <nav className="text-xs text-ink-500 mb-5">
          <a href="/listings" className="hover:text-ink-900">{mn.nav.listings}</a> /{' '}
          <span className="text-ink-700">{p.title}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <div>
            {/* Image gallery — slideshow */}
            <ImageGallery images={p.images} title={p.title} />

            {/* Title + favorite */}
            <header className="mt-8">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge tone={isRent ? 'info' : 'brand'}>{isRent ? mn.property.rent : mn.property.sale}</Badge>
                  <Badge tone="neutral">{mn.property.types[p.propertyType]}</Badge>
                  {p.isFeatured && <Badge tone="warning">Онцлох</Badge>}
                </div>
                <FavoriteButton propertyId={p._id} />
              </div>
              <h1 className="mt-3 text-3xl font-semibold text-ink-900">{p.title}</h1>
              <p className="mt-2 text-sm text-ink-500">
                {[p.location.address, p.location.khoroo, p.location.district, p.location.city].filter(Boolean).join(', ')}
              </p>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-3xl font-semibold text-ink-900">{formatPrice(p.price, p.currency)}</span>
                {isRent && <span className="text-sm text-ink-500">/ сар</span>}
              </div>
            </header>

            {/* Specs */}
            <div className="mt-8 card p-5 grid grid-cols-2 sm:grid-cols-4 gap-5">
              <Spec label={mn.property.area} value={p.area ? `${formatNumber(p.area)} м²` : '—'} />
              <Spec label={mn.property.rooms} value={p.rooms ?? '—'} />
              <Spec label={mn.property.bathrooms} value={p.bathrooms ?? '—'} />
              <Spec label="Хэдэн давхарт" value={p.floor != null ? `${p.floor}-р давхар` : '—'} />
              <Spec label="Барилгын давхар" value={p.totalFloors ?? '—'} />
              <Spec label={mn.property.yearBuilt} value={p.yearBuilt ?? '—'} />
              <Spec label="Үзэлт" value={formatNumber(p.viewCount)} />
              <Spec label="Огноо" value={formatDate(p.createdAt)} />
            </div>

            {/* Extra specs */}
            {(p.floorMaterial || p.windowType || p.doorType || p.windowCount != null ||
              p.constructionStatus || p.paymentTerms ||
              p.balcony != null || p.garage != null || p.hasElevator != null) && (
              <div className="mt-4 card p-5 grid grid-cols-2 sm:grid-cols-3 gap-5">
                {p.floorMaterial && <Spec label="Шал" value={p.floorMaterial} />}
                {p.windowType && <Spec label="Цонх" value={p.windowType} />}
                {p.doorType && <Spec label="Хаалга" value={p.doorType} />}
                {p.windowCount != null && <Spec label="Цонхны тоо" value={p.windowCount} />}
                {p.constructionStatus && <Spec label="Барилгын явц" value={p.constructionStatus} />}
                {p.paymentTerms && <Spec label="Төлбөрийн нөхцөл" value={p.paymentTerms} />}
                {p.balcony != null && <Spec label="Тагт" value={p.balcony ? 'Тийм' : 'Үгүй'} />}
                {p.garage != null && <Spec label="Гараж" value={p.garage ? 'Тийм' : 'Үгүй'} />}
                {p.hasElevator != null && <Spec label="Цахилгаан шат" value={p.hasElevator ? 'Тийм' : 'Үгүй'} />}
              </div>
            )}

            {p.description && (
              <section className="mt-8">
                <h2 className="text-lg font-semibold text-ink-900">{mn.property.description}</h2>
                <p className="mt-3 text-sm text-ink-700 leading-relaxed whitespace-pre-line">{p.description}</p>
              </section>
            )}

            {p.amenities.length > 0 && (
              <section className="mt-8">
                <h2 className="text-lg font-semibold text-ink-900">{mn.property.amenities}</h2>
                <ul className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm text-ink-700">
                  {p.amenities.map((a) => (
                    <li key={a} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                      {a}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-4">
            <div className="card p-5">
              <p className="text-xs text-ink-500 mb-3">
                {agent?.role === 'agent' ? 'Зар хариуцсан агент' : 'Зар оруулсан хэрэглэгч'}
              </p>
              {agent ? (
                <>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-ink-900 text-white grid place-items-center text-sm font-semibold overflow-hidden">
                      {(agent as any).agentProfile?.avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={assetUrl((agent as any).agentProfile.avatarUrl)} alt="" className="h-full w-full object-cover" />
                      ) : (
                        agent.fullName?.[0] ?? '?'
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold text-ink-900">{agent.fullName}</p>
                        {(agent as any).isVerified && <VerifiedBadge size="sm" />}
                      </div>
                      {(agent as any).agentProfile?.agencyName && (
                        <p className="text-xs text-ink-500">{(agent as any).agentProfile.agencyName}</p>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 space-y-1.5 text-sm text-ink-700">
                    {agent.phone && (
                      <a href={`tel:${agent.phone}`} className="flex items-center gap-2 hover:text-brand-600">
                        <svg className="h-4 w-4 text-ink-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                        {agent.phone}
                      </a>
                    )}
                    {agent.email && (
                      <a href={`mailto:${agent.email}`} className="flex items-center gap-2 hover:text-brand-600">
                        <svg className="h-4 w-4 text-ink-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                        {agent.email}
                      </a>
                    )}
                  </div>
                  {/* Message button */}
                  <a
                    href={`/dashboard/messages?with=${(agent as any)._id ?? (agent as any).id}`}
                    className="mt-4 flex items-center justify-center gap-2 w-full rounded-lg bg-ink-900 text-white text-sm font-medium py-2.5 hover:bg-ink-700 transition-colors"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" />
                    </svg>
                    Агентад бичих
                  </a>
                </>
              ) : (
                <p className="text-sm text-ink-500">Мэдээлэл алга</p>
              )}
            </div>

            <InquiryForm propertyId={p._id} agentName={agent?.fullName} />
          </aside>
        </div>
      </main>
      <PublicFooter />
    </>
  );
}

function Spec({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wider text-ink-400">{label}</p>
      <p className="mt-1 text-sm font-medium text-ink-900">{value}</p>
    </div>
  );
}
