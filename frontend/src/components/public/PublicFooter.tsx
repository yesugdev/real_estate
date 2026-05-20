import { mn } from '@/lib/i18n/mn';

export function PublicFooter() {
  return (
    <footer className="mt-24 border-t border-ink-100 bg-white">
      <div className="container py-12 grid gap-8 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-lg bg-ink-900 text-white grid place-items-center text-sm font-bold">Ү</span>
            <div className="text-sm font-semibold text-ink-900">{mn.brand}</div>
          </div>
          <p className="mt-3 text-sm text-ink-500 leading-relaxed">
            Мэргэжлийн агентууд болон үйлчлүүлэгчдийг холбосон цогц платформ.
          </p>
        </div>
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-ink-500 mb-3">Платформ</h4>
          <ul className="space-y-2 text-sm text-ink-700">
            <li>{mn.nav.listings}</li>
            <li>{mn.nav.sale}</li>
            <li>{mn.nav.rent}</li>
            <li>{mn.nav.agents}</li>
          </ul>
        </div>
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-ink-500 mb-3">Компани</h4>
          <ul className="space-y-2 text-sm text-ink-700">
            <li>{mn.nav.about}</li>
            <li>{mn.nav.contact}</li>
            <li>Карьер</li>
            <li>Хамтрах</li>
          </ul>
        </div>
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-ink-500 mb-3">Холбоо барих</h4>
          <ul className="space-y-2 text-sm text-ink-700">
            <li>Улаанбаатар, Монгол</li>
            <li>+976 7700-0000</li>
            <li>support@ulkhudloh.mn</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-100">
        <div className="container py-5 text-xs text-ink-400 flex items-center justify-between">
          <span>© {new Date().getFullYear()} {mn.brand}. Бүх эрх хуулиар хамгаалагдсан.</span>
          <span>Платформын хувилбар 1.0</span>
        </div>
      </div>
    </footer>
  );
}
