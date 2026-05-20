import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen grid place-items-center bg-white">
      <div className="text-center">
        <p className="text-sm font-semibold text-brand-700 uppercase tracking-wider">404</p>
        <h1 className="mt-2 text-3xl font-semibold text-ink-900">Хуудас олдсонгүй</h1>
        <p className="mt-2 text-sm text-ink-500">Таны хайсан хуудас байхгүй эсвэл шилжсэн байна.</p>
        <Link href="/" className="btn-primary mt-6 inline-flex">Нүүр хуудас</Link>
      </div>
    </div>
  );
}
