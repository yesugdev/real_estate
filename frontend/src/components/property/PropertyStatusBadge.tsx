import { Badge } from '@/components/ui/Badge';
import { mn } from '@/lib/i18n/mn';
import type { PropertyStatus } from '@/lib/types';

const toneMap: Record<PropertyStatus, 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'brand'> = {
  draft: 'neutral',
  pending: 'warning',
  active: 'success',
  reserved: 'info',
  sold: 'brand',
  rented: 'brand',
  rejected: 'danger',
  archived: 'neutral',
};

export function PropertyStatusBadge({ status }: { status: PropertyStatus }) {
  return <Badge tone={toneMap[status]}>{mn.property.status[status]}</Badge>;
}
