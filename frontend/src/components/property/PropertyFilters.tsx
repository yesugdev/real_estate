'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useTransition } from 'react';
import { mn } from '@/lib/i18n/mn';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';

const propertyTypes = Object.entries(mn.property.types).map(([value, label]) => ({ value, label }));

export function PropertyFilters() {
  const router = useRouter();
  const params = useSearchParams();
  const [, startTransition] = useTransition();
  const [state, setState] = useState({
    search: params.get('search') ?? '',
    propertyType: params.get('propertyType') ?? '',
    listingType: params.get('listingType') ?? '',
    minPrice: params.get('minPrice') ?? '',
    maxPrice: params.get('maxPrice') ?? '',
    rooms: params.get('rooms') ?? '',
    city: params.get('city') ?? '',
  });

  const set = (k: keyof typeof state, v: string) => setState((s) => ({ ...s, [k]: v }));

  const apply = () => {
    const usp = new URLSearchParams();
    for (const [k, v] of Object.entries(state)) if (v) usp.append(k, v);
    startTransition(() => router.push(`/listings?${usp.toString()}`));
  };

  const reset = () => {
    setState({ search: '', propertyType: '', listingType: '', minPrice: '', maxPrice: '', rooms: '', city: '' });
    startTransition(() => router.push('/listings'));
  };

  return (
    <div className="card p-5 sticky top-20">
      <h3 className="text-sm font-semibold text-ink-900 mb-4">{mn.filters.title}</h3>
      <div className="space-y-3">
        <Input
          label={mn.common.search}
          placeholder={mn.filters.search}
          value={state.search}
          onChange={(e) => set('search', e.target.value)}
        />
        <Select
          label={mn.property.listingType}
          value={state.listingType}
          onChange={(e) => set('listingType', e.target.value)}
          placeholder={mn.filters.any}
          options={[
            { value: 'sale', label: mn.property.sale },
            { value: 'rent', label: mn.property.rent },
          ]}
        />
        <Select
          label={mn.property.type}
          value={state.propertyType}
          onChange={(e) => set('propertyType', e.target.value)}
          placeholder={mn.filters.any}
          options={propertyTypes}
        />
        <div className="grid grid-cols-2 gap-2">
          <Input
            label={mn.filters.minPrice}
            inputMode="numeric"
            value={state.minPrice}
            onChange={(e) => set('minPrice', e.target.value)}
          />
          <Input
            label={mn.filters.maxPrice}
            inputMode="numeric"
            value={state.maxPrice}
            onChange={(e) => set('maxPrice', e.target.value)}
          />
        </div>
        <Input
          label={mn.property.rooms}
          inputMode="numeric"
          value={state.rooms}
          onChange={(e) => set('rooms', e.target.value)}
        />
        <Input
          label={mn.property.city}
          value={state.city}
          onChange={(e) => set('city', e.target.value)}
        />
      </div>
      <div className="mt-5 flex gap-2">
        <Button onClick={apply} className="flex-1">{mn.filters.apply}</Button>
        <Button variant="secondary" onClick={reset}>{mn.filters.reset}</Button>
      </div>
    </div>
  );
}
