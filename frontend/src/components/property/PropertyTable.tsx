'use client';

import Link from 'next/link';
import { mn } from '@/lib/i18n/mn';
import { formatPrice, formatDate } from '@/lib/utils';
import { PropertyStatusBadge } from './PropertyStatusBadge';
import { Badge } from '@/components/ui/Badge';
import type { Property } from '@/lib/types';

export function PropertyTable({
  items,
  onEdit,
  onDelete,
  onApprove,
  onFeature,
  showAgent,
  isAdmin,
}: {
  items: Property[];
  onEdit?: (p: Property) => void;
  onDelete?: (p: Property) => void;
  onApprove?: (p: Property, approve: boolean) => void;
  onFeature?: (p: Property) => void;
  showAgent?: boolean;
  isAdmin?: boolean;
}) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-xs text-ink-500 uppercase tracking-wide border-b border-ink-100">
            <th className="text-left font-medium px-4 py-3">Зар</th>
            <th className="text-left font-medium px-4 py-3">{mn.property.type}</th>
            <th className="text-left font-medium px-4 py-3">{mn.property.price}</th>
            <th className="text-left font-medium px-4 py-3">Статус</th>
            {showAgent && <th className="text-left font-medium px-4 py-3">Агент</th>}
            <th className="text-left font-medium px-4 py-3">Огноо</th>
            <th className="text-right font-medium px-4 py-3">{mn.common.actions}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((p) => {
            const agent = typeof p.agent === 'string' ? null : p.agent;
            return (
              <tr key={p._id} className="table-row">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-14 rounded-md bg-ink-100 overflow-hidden shrink-0">
                      {p.images[0]?.url && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.images[0].url} alt="" className="h-full w-full object-cover" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <Link href={`/listings/${p.slug ?? p._id}`} className="block font-medium text-ink-900 hover:underline truncate">
                        {p.title}
                      </Link>
                      <p className="text-xs text-ink-500 truncate">
                        {p.location.district ? `${p.location.district}, ` : ''}{p.location.city}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-col gap-1">
                    <span className="text-ink-700">{mn.property.types[p.propertyType]}</span>
                    <Badge tone={p.listingType === 'rent' ? 'info' : 'brand'}>
                      {p.listingType === 'rent' ? mn.property.rent : mn.property.sale}
                    </Badge>
                  </div>
                </td>
                <td className="px-4 py-3 text-ink-900 font-medium">{formatPrice(p.price, p.currency)}</td>
                <td className="px-4 py-3"><PropertyStatusBadge status={p.status} /></td>
                {showAgent && (
                  <td className="px-4 py-3 text-ink-700">{agent?.fullName ?? '—'}</td>
                )}
                <td className="px-4 py-3 text-ink-500">{formatDate(p.createdAt)}</td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1">
                    {isAdmin && p.status === 'pending' && (
                      <>
                        <button className="btn-ghost text-emerald-700 hover:bg-emerald-50" onClick={() => onApprove?.(p, true)}>
                          {mn.property.approve}
                        </button>
                        <button className="btn-ghost text-red-700 hover:bg-red-50" onClick={() => onApprove?.(p, false)}>
                          {mn.property.reject}
                        </button>
                      </>
                    )}
                    {isAdmin && (
                      <button className="btn-ghost" onClick={() => onFeature?.(p)}>
                        {p.isFeatured ? '★' : '☆'}
                      </button>
                    )}
                    <button className="btn-ghost" onClick={() => onEdit?.(p)}>{mn.common.edit}</button>
                    <button className="btn-ghost text-red-600 hover:bg-red-50" onClick={() => onDelete?.(p)}>
                      {mn.common.delete}
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
