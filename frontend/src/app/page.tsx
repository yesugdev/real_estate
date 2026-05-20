import Link from 'next/link';
import { PublicNav } from '@/components/public/PublicNav';
import { PublicFooter } from '@/components/public/PublicFooter';
import { PropertyCard } from '@/components/property/PropertyCard';
import Cubes from '@/components/ui/Cubes';
import { mn } from '@/lib/i18n/mn';
import { api, qs } from '@/lib/api';
import type { Paginated, Property } from '@/lib/types';

async function getFeatured(): Promise<Property[]> {
  try {
    const data = await api.get<Paginated<Property>>(
      `/properties/public${qs({ featured: true, limit: 6 })}`,
    );
    return data.items ?? [];
  } catch {
    return [];
  }
}

async function getLatest(listingType: 'sale' | 'rent'): Promise<Property[]> {
  try {
    const data = await api.get<Paginated<Property>>(
      `/properties/public${qs({ listingType, limit: 4 })}`,
    );
    return data.items ?? [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const [featured, sale, rent] = await Promise.all([
    getFeatured(),
    getLatest('sale'),
    getLatest('rent'),
  ]);

  return (
    <>
      <PublicNav />

      <section className="border-b border-ink-100 bg-white">
        <div className="container py-16 lg:py-24 grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <span className="inline-block text-xs font-medium uppercase tracking-wider text-brand-700 bg-brand-50 px-2.5 py-1 rounded-md">
              Үл хөдлөх хөрөнгийн платформ
            </span>
            <h1 className="mt-5 text-4xl lg:text-5xl font-semibold tracking-tight text-ink-900 leading-[1.1]">
              Мэргэжлийн агентууд, шилдэг сонголт
            </h1>
            <p className="mt-5 text-base text-ink-600 leading-relaxed max-w-lg">
              Худалдаа, түрээсийн зар, агентын CRM, lead удирдлагын системийг
              нэг дороос. Хайлт, шүүлтүүр, баталгаажуулалт — бүгд автоматжсан.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/listings" className="btn-primary h-11 px-6">{mn.nav.listings}</Link>
              <Link href="/register" className="btn-secondary h-11 px-6">Агент болох</Link>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-6 max-w-lg">
              <Stat number="2,400+" label="Идэвхтэй зар" />
              <Stat number="350+" label="Агент" />
              <Stat number="18,000+" label="Хэрэглэгч" />
            </div>
          </div>
          <div className="relative hidden lg:block">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 ring-1 ring-slate-200">
              <Cubes
                gridSize={8}
                maxAngle={50}
                radius={3}
                borderStyle="1px solid rgba(148,163,184,0.3)"
                faceColor="#f8fafc"
                rippleColor="#6366f1"
                rippleSpeed={1.8}
                autoAnimate={true}
                rippleOnClick={true}
                cellGap={3}
              />
            </div>
            <div className="absolute -bottom-6 -left-6 card p-4 w-64 shadow-elevated">
              <p className="text-[10px] uppercase tracking-wider text-ink-400">Өнөөдрийн идэвх</p>
              <p className="mt-1 text-2xl font-semibold">+128 inquiry</p>
              <p className="mt-1 text-xs text-emerald-600">↑ 12% долоо хоногийн өмнөхөөс</p>
            </div>
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <Section title="Онцлох зарууд" hint="Манай агентуудын сонголт">
          <Grid items={featured} />
        </Section>
      )}

      <Section title={mn.property.sale} hint="Худалдааны хамгийн шинэ">
        {sale.length > 0 ? (
          <Grid items={sale} />
        ) : (
          <EmptyHint />
        )}
      </Section>

      <Section title={mn.property.rent} hint="Түрээсийн шинэхэн зарууд">
        {rent.length > 0 ? <Grid items={rent} /> : <EmptyHint />}
      </Section>

      <PublicFooter />
    </>
  );
}

function Stat({ number, label }: { number: string; label: string }) {
  return (
    <div>
      <p className="text-2xl font-semibold text-ink-900">{number}</p>
      <p className="text-xs text-ink-500 mt-0.5">{label}</p>
    </div>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="container py-14">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold text-ink-900">{title}</h2>
          {hint && <p className="mt-1 text-sm text-ink-500">{hint}</p>}
        </div>
        <Link href="/listings" className="text-sm text-ink-700 hover:text-ink-900">
          Бүгдийг үзэх →
        </Link>
      </div>
      {children}
    </section>
  );
}

function Grid({ items }: { items: Property[] }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((p) => (
        <PropertyCard key={p._id} property={p} />
      ))}
    </div>
  );
}

function EmptyHint() {
  return (
    <div className="rounded-xl border border-dashed border-ink-200 p-10 text-center text-sm text-ink-500">
      Одоогоор зар алга байна. Backend & MongoDB-ээ ажиллуулсны дараа зарууд харагдана.
    </div>
  );
}
