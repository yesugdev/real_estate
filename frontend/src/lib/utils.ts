import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatPrice(value: number, currency = 'MNT') {
  if (currency === 'MNT') {
    if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)} тэрбум ₮`;
    if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)} сая ₮`;
    return `${value.toLocaleString('mn-MN')} ₮`;
  }
  return `${value.toLocaleString()} ${currency}`;
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat('mn-MN').format(value);
}

export function formatDate(value: string | Date) {
  const d = typeof value === 'string' ? new Date(value) : value;
  return d.toLocaleDateString('mn-MN', { year: 'numeric', month: '2-digit', day: '2-digit' });
}

export function formatDateTime(value: string | Date) {
  const d = typeof value === 'string' ? new Date(value) : value;
  return d.toLocaleString('mn-MN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function initials(name?: string) {
  if (!name) return '?';
  return name
    .split(/\s+/)
    .map((s) => s.charAt(0))
    .slice(0, 2)
    .join('')
    .toUpperCase();
}
