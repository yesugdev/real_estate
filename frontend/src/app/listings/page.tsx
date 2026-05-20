import { PublicNav } from '@/components/public/PublicNav';
import { PublicFooter } from '@/components/public/PublicFooter';
import { PropertyCard } from '@/components/property/PropertyCard';
import { PropertyFilters } from '@/components/property/PropertyFilters';
import { EmptyState } from '@/components/ui/EmptyState';
import Link from 'next/link';
import { api, qs } from '@/lib/api';
import { mn } from '@/lib/i18n/mn';
import type { Paginated, Property } from '@/lib/types';

export const dynamic = 'force-dynamic';

interface SearchParams {
  search?: string;
  propertyType?: string;
  listingType?: string;
  minPrice?: string;
  maxPrice?: string;
  rooms?: string;
  city?: string;
  sort?: string;
  featured?: string;
  page?: string;
}

async function fetchListings(p: SearchParams): Promise<Paginated<Property> | null> {
  try {
    return await api.get<Paginated<Property>>(`/properties/public${qs({ ...p, limit: 12 })}`);
  } catch {
    return null;
  }
}

async function fetchSection(params: Record<string, unknown>, limit = 6): Promise<Property[]> {
  try {
    const d = await api.get<Paginated<Property>>(`/properties/public${qs({ ...params, limit })}`);
    return d.items ?? [];
  } catch {
    return [];
  }
}

function SectionRow({
  title,
  href,
  items,
}: {
  title: string;
  href: string;
  items: Property[];
}) {
  if (items.length === 0) return null;
  return (
    <section className="mb-12">
      <div className="flex items-center justify-between mb-5 pb-3 border-b border-ink-100">
        <div className="flex items-center gap-3">
          <span className="h-5 w-0.5 rounded-full bg-ink-900 block" />
          <h2 className="text-base font-semibold text-ink-900 tracking-tight">{title}</h2>
        </div>
        <Link
          href={href}
          className="inline-flex items-center gap-1 text-xs font-medium text-ink-500 hover:text-ink-900 transition-colors"
        >
          Бүгдийг харах
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
          </svg>
        </Link>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => (
          <PropertyCard key={p._id} property={p} />
        ))}
      </div>
    </section>
  );
}

function hasFilters(sp: SearchParams) {
  return !!(
    sp.search || sp.propertyType || sp.listingType ||
    sp.minPrice || sp.maxPrice || sp.rooms || sp.city ||
    sp.sort || sp.featured || sp.page
  );
}

export default async function ListingsPage({ searchParams }: { searchParams: SearchParams }) {
  const filtered = hasFilters(searchParams);

  const [data, featured, cheapSale, cheapRent, newListings, popular] = await Promise.all([
    filtered ? fetchListings(searchParams) : Promise.resolve(null),
    filtered ? Promise.resolve([]) : fetchSection({ featured: true }, 6),
    filtered ? Promise.resolve([]) : fetchSection({ listingType: 'sale', sort: 'price' }, 6),
    filtered ? Promise.resolve([]) : fetchSection({ listingType: 'rent', sort: 'price' }, 6),
    filtered ? Promise.resolve([]) : fetchSection({ sort: '-createdAt' }, 6),
    filtered ? Promise.resolve([]) : fetchSection({ sort: '-viewCount' }, 6),
  ]);

  return (
    <>
      <PublicNav />
      <main className="container py-10">
        <header className="mb-8">
          <h1 className="text-3xl font-semibold text-ink-900">{mn.nav.listings}</h1>
          <p className="mt-2 text-sm text-ink-500">
            {filtered && data
              ? `Нийт ${data.total} зар олдлоо`
              : 'Шүүлтүүр болон хайлтыг ашиглан хүссэн үл хөдлөхөө олоорой'}
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          <PropertyFilters />

          <div>
            {filtered ? (
              /* ── Filtered / search results ── */
              data && data.items.length > 0 ? (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {data.items.map((p) => (
                    <PropertyCard key={p._id} property={p} />
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="Шүүлтэнд тохирох зар алга"
                  description="Бусад шүүлтүүр сонгож үзнэ үү"
                />
              )
            ) : (
              /* ── Section view (no active filters) ── */
              <>
                <SectionRow
                  title="Онцлох зар"
                  href="/listings?featured=true"
                  items={featured}
                />
                <SectionRow
                  title="Эрэлттэй зар"
                  href="/listings?sort=-viewCount"
                  items={popular}
                />
                <SectionRow
                  title="Шинэ зар"
                  href="/listings?sort=-createdAt"
                  items={newListings}
                />
                <SectionRow
                  title="Хямд худалдааны зар"
                  href="/listings?listingType=sale&sort=price"
                  items={cheapSale}
                />
                <SectionRow
                  title="Хямд түрээсийн зар"
                  href="/listings?listingType=rent&sort=price"
                  items={cheapRent}
                />
                {featured.length === 0 && popular.length === 0 &&
                  newListings.length === 0 && cheapSale.length === 0 && cheapRent.length === 0 && (
                  <EmptyState title="Зар байхгүй байна" description="Удахгүй шинэ зарууд нэмэгдэнэ" />
                )}
              </>
            )}
          </div>
        </div>
      </main>
      <PublicFooter />
    </>
  );
}
