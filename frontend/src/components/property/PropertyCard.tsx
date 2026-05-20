'use client';

import Link from 'next/link';
import { mn } from '@/lib/i18n/mn';
import { formatPrice, formatNumber } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { assetUrl } from '@/lib/api';
import { FavoriteButton } from './FavoriteButton';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import type { Property } from '@/lib/types';

export function PropertyCard({ property }: { property: Property }) {
  const cover = property.images.find((i) => i.isCover) ?? property.images[0];
  const isRent = property.listingType === 'rent';
  return (
    <Link
      href={`/listings/${property.slug ?? property._id}`}
      className="group block overflow-hidden rounded-xl border border-ink-200 bg-white shadow-card hover:shadow-elevated transition-shadow"
    >
      <div className="relative aspect-[4/3] bg-ink-100 overflow-hidden">
        {cover?.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={assetUrl(cover.url)}
            alt={property.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full place-items-center text-ink-300 text-xs">Зураг алга</div>
        )}
        <div className="absolute top-3 left-3 flex gap-1.5">
          <Badge tone={isRent ? 'info' : 'brand'}>
            {isRent ? mn.property.rent : mn.property.sale}
          </Badge>
          {property.isFeatured && <Badge tone="warning">Онцлох</Badge>}
        </div>
        <div className="absolute top-3 right-3">
          <FavoriteButton propertyId={property._id} size="sm" />
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-sm font-semibold text-ink-900 line-clamp-2 group-hover:text-brand-700">
            {property.title}
          </h3>
        </div>
        <p className="mt-1 text-xs text-ink-500">
          {property.location.district ? `${property.location.district}, ` : ''}
          {property.location.city}
        </p>
        <div className="mt-3 flex items-baseline gap-1">
          <span className="text-lg font-semibold text-ink-900">{formatPrice(property.price, property.currency)}</span>
          {isRent && <span className="text-xs text-ink-500">/ сар</span>}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-ink-600 border-t border-ink-100 pt-3">
          <div>
            <div className="text-ink-400 text-[10px] uppercase tracking-wide">{mn.property.area}</div>
            <div className="font-medium">{property.area ? `${formatNumber(property.area)} м²` : '—'}</div>
          </div>
          <div>
            <div className="text-ink-400 text-[10px] uppercase tracking-wide">{mn.property.rooms}</div>
            <div className="font-medium">{property.rooms ?? '—'}</div>
          </div>
          <div>
            <div className="text-ink-400 text-[10px] uppercase tracking-wide">{mn.property.floor}</div>
            <div className="font-medium">
              {property.floor != null ? `${property.floor}${property.totalFloors ? `/${property.totalFloors}` : ''}` : '—'}
            </div>
          </div>
        </div>

        {/* Owner row */}
        {property.agent && (
          <div className="mt-3 flex items-center gap-2 border-t border-ink-100 pt-3">
            <div className="h-6 w-6 rounded-full bg-ink-100 overflow-hidden flex-shrink-0">
              {(property.agent as any).agentProfile?.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={assetUrl((property.agent as any).agentProfile.avatarUrl)} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="h-full w-full grid place-items-center text-[8px] font-bold text-ink-500">
                  {(property.agent as any).fullName?.slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>
            <span className="text-xs text-ink-500 truncate flex-1">
              {(property.agent as any).fullName}
            </span>
            {(property.agent as any).isVerified && (
              <VerifiedBadge size="sm" className="ml-auto shrink-0" />
            )}
          </div>
        )}
      </div>
    </Link>
  );
}
