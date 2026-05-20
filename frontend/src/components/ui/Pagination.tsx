'use client';

import { mn } from '@/lib/i18n/mn';

export function Pagination({
  page,
  pages,
  onChange,
}: {
  page: number;
  pages: number;
  onChange: (p: number) => void;
}) {
  if (pages <= 1) return null;
  const range: (number | string)[] = [];
  const push = (v: number | string) => range.push(v);
  push(1);
  if (page > 3) push('…');
  for (let i = Math.max(2, page - 1); i <= Math.min(pages - 1, page + 1); i++) push(i);
  if (page < pages - 2) push('…');
  if (pages > 1) push(pages);

  return (
    <nav className="flex items-center justify-between border-t border-ink-100 pt-4">
      <p className="text-xs text-ink-500">
        {mn.common.page} {page} / {pages}
      </p>
      <div className="flex items-center gap-1">
        <button
          className="btn-secondary h-8 px-3 text-xs"
          onClick={() => onChange(Math.max(1, page - 1))}
          disabled={page === 1}
        >
          ←
        </button>
        {range.map((p, i) =>
          typeof p === 'string' ? (
            <span key={i} className="px-2 text-xs text-ink-400">{p}</span>
          ) : (
            <button
              key={i}
              onClick={() => onChange(p)}
              className={
                p === page
                  ? 'h-8 min-w-8 px-2 rounded-lg bg-ink-900 text-white text-xs font-medium'
                  : 'h-8 min-w-8 px-2 rounded-lg border border-ink-200 bg-white text-xs hover:bg-ink-50'
              }
            >
              {p}
            </button>
          ),
        )}
        <button
          className="btn-secondary h-8 px-3 text-xs"
          onClick={() => onChange(Math.min(pages, page + 1))}
          disabled={page === pages}
        >
          →
        </button>
      </div>
    </nav>
  );
}
