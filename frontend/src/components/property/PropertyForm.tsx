'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { mn } from '@/lib/i18n/mn';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { useToast } from '@/components/ui/Toast';
import { Input, Textarea } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { ImageUploader, type ImageItem } from '@/components/ui/ImageUploader';
import type { Property, PropertyType, ListingType } from '@/lib/types';

interface FormState {
  title: string;
  description: string;
  propertyType: PropertyType | '';
  listingType: ListingType | '';
  price: string;
  currency: string;
  area: string;
  rooms: string;
  bathrooms: string;
  floor: string;
  totalFloors: string;
  yearBuilt: string;
  city: string;
  district: string;
  khoroo: string;
  address: string;
  amenities: string;
  // Extra fields
  floorMaterial: string;
  balcony: string;
  garage: string;
  windowType: string;
  doorType: string;
  paymentTerms: string;
  windowCount: string;
  constructionStatus: string;
  hasElevator: string;
}

const propertyTypeOptions = Object.entries(mn.property.types).map(([value, label]) => ({ value, label }));

export function PropertyForm({ initial }: { initial?: Property }) {
  const router = useRouter();
  const token = useAuthStore((s) => s.accessToken);
  const push = useToast((s) => s.push);
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<ImageItem[]>(
    initial?.images.map((img, i) => ({ url: img.url, isCover: img.isCover ?? i === 0, order: img.order ?? i })) ?? [],
  );
  const [form, setForm] = useState<FormState>({
    title: initial?.title ?? '',
    description: initial?.description ?? '',
    propertyType: initial?.propertyType ?? '',
    listingType: initial?.listingType ?? '',
    price: initial?.price?.toString() ?? '',
    currency: initial?.currency ?? 'MNT',
    area: initial?.area?.toString() ?? '',
    rooms: initial?.rooms?.toString() ?? '',
    bathrooms: initial?.bathrooms?.toString() ?? '',
    floor: initial?.floor?.toString() ?? '',
    totalFloors: initial?.totalFloors?.toString() ?? '',
    yearBuilt: initial?.yearBuilt?.toString() ?? '',
    city: initial?.location.city ?? 'Улаанбаатар',
    district: initial?.location.district ?? '',
    khoroo: initial?.location.khoroo ?? '',
    address: initial?.location.address ?? '',
    amenities: initial?.amenities.join(', ') ?? '',
    floorMaterial: initial?.floorMaterial ?? '',
    balcony: initial?.balcony != null ? String(initial.balcony) : '',
    garage: initial?.garage != null ? String(initial.garage) : '',
    windowType: initial?.windowType ?? '',
    doorType: initial?.doorType ?? '',
    paymentTerms: initial?.paymentTerms ?? '',
    windowCount: initial?.windowCount?.toString() ?? '',
    constructionStatus: initial?.constructionStatus ?? '',
    hasElevator: initial?.hasElevator != null ? String(initial.hasElevator) : '',
  });

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm((s) => ({ ...s, [k]: v }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    const payload = {
      title: form.title,
      description: form.description || undefined,
      propertyType: form.propertyType,
      listingType: form.listingType,
      price: parseFloat(form.price),
      currency: form.currency,
      area: form.area ? parseFloat(form.area) : undefined,
      rooms: form.rooms ? parseInt(form.rooms, 10) : undefined,
      bathrooms: form.bathrooms ? parseInt(form.bathrooms, 10) : undefined,
      floor: form.floor ? parseInt(form.floor, 10) : undefined,
      totalFloors: form.totalFloors ? parseInt(form.totalFloors, 10) : undefined,
      yearBuilt: form.yearBuilt ? parseInt(form.yearBuilt, 10) : undefined,
      floorMaterial: form.floorMaterial || undefined,
      balcony: form.balcony !== '' ? form.balcony === 'true' : undefined,
      garage: form.garage !== '' ? form.garage === 'true' : undefined,
      windowType: form.windowType || undefined,
      doorType: form.doorType || undefined,
      paymentTerms: form.paymentTerms || undefined,
      windowCount: form.windowCount ? parseInt(form.windowCount, 10) : undefined,
      constructionStatus: form.constructionStatus || undefined,
      hasElevator: form.hasElevator !== '' ? form.hasElevator === 'true' : undefined,
      amenities: form.amenities
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      location: {
        city: form.city,
        district: form.district || undefined,
        khoroo: form.khoroo || undefined,
        address: form.address || undefined,
      },
      images,
    };

    try {
      if (initial) {
        await api.patch(`/properties/${initial._id}`, payload, { token });
        push('Зар шинэчлэгдлээ', 'success');
      } else {
        await api.post('/properties', payload, { token });
        push('Зар амжилттай үүсгэгдлээ', 'success');
      }
      router.push('/dashboard/my-listings');
    } catch (e) {
      push((e as Error).message ?? mn.common.error, 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <Card>
        <CardHeader title="Үндсэн мэдээлэл" description="Зарын ерөнхий бүртгэл" />
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            label={mn.property.title}
            required
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
            className="md:col-span-2"
          />
          <Select
            label={mn.property.type}
            required
            value={form.propertyType}
            onChange={(e) => set('propertyType', e.target.value as PropertyType)}
            placeholder="Сонгоно уу"
            options={propertyTypeOptions}
          />
          <Select
            label={mn.property.listingType}
            required
            value={form.listingType}
            onChange={(e) => set('listingType', e.target.value as ListingType)}
            placeholder="Сонгоно уу"
            options={[
              { value: 'sale', label: mn.property.sale },
              { value: 'rent', label: mn.property.rent },
            ]}
          />
          <Textarea
            label={mn.property.description}
            rows={5}
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            className="md:col-span-2"
          />
        </div>
      </Card>

      <Card>
        <CardHeader title="Үнэ, талбай" />
        <div className="grid gap-4 md:grid-cols-4">
          <Input label={mn.property.price} type="number" required value={form.price} onChange={(e) => set('price', e.target.value)} />
          <Input label={mn.property.currency} value={form.currency} onChange={(e) => set('currency', e.target.value)} />
          <Input label={mn.property.area} type="number" value={form.area} onChange={(e) => set('area', e.target.value)} />
          <Input label={mn.property.rooms} type="number" value={form.rooms} onChange={(e) => set('rooms', e.target.value)} />
          <Input label={mn.property.bathrooms} type="number" value={form.bathrooms} onChange={(e) => set('bathrooms', e.target.value)} />
          <Input label={mn.property.floor} type="number" value={form.floor} onChange={(e) => set('floor', e.target.value)} />
          <Input label={mn.property.totalFloors} type="number" value={form.totalFloors} onChange={(e) => set('totalFloors', e.target.value)} />
          <Input label={mn.property.yearBuilt} type="number" value={form.yearBuilt} onChange={(e) => set('yearBuilt', e.target.value)} />
        </div>
      </Card>

      <Card>
        <CardHeader title="Нэмэлт мэдээлэл" description="Барилга болон орон сууцны онцлог" />
        <div className="grid gap-4 md:grid-cols-3">
          <Input label="Шал" placeholder="Паркет, ламинат, плитка..." value={form.floorMaterial} onChange={(e) => set('floorMaterial', e.target.value)} />
          <Input label="Цонхны төрөл" placeholder="Хуванцар, модон..." value={form.windowType} onChange={(e) => set('windowType', e.target.value)} />
          <Input label="Хаалганы төрөл" placeholder="Металл, модон..." value={form.doorType} onChange={(e) => set('doorType', e.target.value)} />
          <Input label="Цонхны тоо" type="number" value={form.windowCount} onChange={(e) => set('windowCount', e.target.value)} />
          <Input label="Барилгын явц" placeholder="Дууссан, баригдаж байгаа..." value={form.constructionStatus} onChange={(e) => set('constructionStatus', e.target.value)} />
          <Input label="Төлбөрийн нөхцөл" placeholder="Нэг удаагийн, зээлээр..." value={form.paymentTerms} onChange={(e) => set('paymentTerms', e.target.value)} />
          <Select
            label="Тагт"
            value={form.balcony}
            onChange={(e) => set('balcony', e.target.value)}
            placeholder="Сонгоно уу"
            options={[{ value: 'true', label: 'Тийм' }, { value: 'false', label: 'Үгүй' }]}
          />
          <Select
            label="Гараж"
            value={form.garage}
            onChange={(e) => set('garage', e.target.value)}
            placeholder="Сонгоно уу"
            options={[{ value: 'true', label: 'Тийм' }, { value: 'false', label: 'Үгүй' }]}
          />
          <Select
            label="Цахилгаан шат"
            value={form.hasElevator}
            onChange={(e) => set('hasElevator', e.target.value)}
            placeholder="Сонгоно уу"
            options={[{ value: 'true', label: 'Тийм' }, { value: 'false', label: 'Үгүй' }]}
          />
        </div>
      </Card>

      <Card>
        <CardHeader title="Байршил" />
        <div className="grid gap-4 md:grid-cols-2">
          <Input label={mn.property.city} required value={form.city} onChange={(e) => set('city', e.target.value)} />
          <Input label={mn.property.district} value={form.district} onChange={(e) => set('district', e.target.value)} />
          <Input label={mn.property.khoroo} value={form.khoroo} onChange={(e) => set('khoroo', e.target.value)} />
          <Input label={mn.property.address} value={form.address} onChange={(e) => set('address', e.target.value)} />
        </div>
      </Card>

      <Card>
        <CardHeader title="Тохижилт, зураг" description="Таслалаар тусгаарлан тохижилт жагсаа." />
        <div className="space-y-4">
          <Textarea
            label={mn.property.amenities}
            rows={2}
            placeholder="Лифт, гараж, агааржуулагч, ..."
            value={form.amenities}
            onChange={(e) => set('amenities', e.target.value)}
          />
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-700">{mn.property.images}</label>
            <ImageUploader value={images} onChange={setImages} token={token} />
          </div>
        </div>
      </Card>

      <div className="flex justify-end gap-2">
        <Button variant="secondary" type="button" onClick={() => router.back()}>{mn.common.cancel}</Button>
        <Button type="submit" loading={loading}>
          {initial ? mn.property.update : mn.property.save}
        </Button>
      </div>
    </form>
  );
}
