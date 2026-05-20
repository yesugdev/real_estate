'use client';

import { useRef, useState, DragEvent, ChangeEvent } from 'react';
import { api, assetUrl } from '@/lib/api';

export interface ImageItem {
  url: string;
  isCover: boolean;
  order: number;
}

interface Props {
  value: ImageItem[];
  onChange: (images: ImageItem[]) => void;
  token: string | null;
  maxFiles?: number;
}

export function ImageUploader({ value, onChange, token, maxFiles = 10 }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    const remaining = maxFiles - value.length;
    if (remaining <= 0) {
      setError(`Хамгийн ихдээ ${maxFiles} зураг оруулах боломжтой`);
      return;
    }
    setError('');
    setUploading(true);
    try {
      const fd = new FormData();
      Array.from(files)
        .slice(0, remaining)
        .forEach((f) => fd.append('files', f));
      const { urls } = await api.upload<{ urls: string[] }>('/upload/images', fd, { token });
      const startOrder = value.length;
      const newItems: ImageItem[] = urls.map((url, i) => ({
        url,
        isCover: startOrder + i === 0,
        order: startOrder + i,
      }));
      onChange([...value, ...newItems]);
    } catch (e) {
      setError((e as Error).message ?? 'Зураг оруулах үед алдаа гарлаа');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  function remove(idx: number) {
    const next = value
      .filter((_, i) => i !== idx)
      .map((item, i) => ({ ...item, isCover: i === 0, order: i }));
    onChange(next);
  }

  function setCover(idx: number) {
    onChange(value.map((item, i) => ({ ...item, isCover: i === idx })));
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    handleFiles(e.dataTransfer.files);
  }

  return (
    <div className="space-y-3">
      {/* Drop zone */}
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={[
          'flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed cursor-pointer py-8 transition-colors',
          dragging ? 'border-brand-500 bg-brand-50' : 'border-ink-300 hover:border-brand-400 hover:bg-ink-50',
          uploading ? 'pointer-events-none opacity-60' : '',
        ].join(' ')}
      >
        <svg className="h-8 w-8 text-ink-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
        </svg>
        <p className="text-sm text-ink-600">
          {uploading ? 'Оруулж байна...' : 'Зураг чирж оруулах эсвэл дарж сонгоно уу'}
        </p>
        <p className="text-xs text-ink-400">JPEG, PNG, WebP — 5MB хүртэл, нийт {maxFiles} хүртэл</p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        multiple
        className="hidden"
        onChange={(e: ChangeEvent<HTMLInputElement>) => handleFiles(e.target.files)}
      />

      {error && <p className="text-xs text-red-600">{error}</p>}

      {/* Previews */}
      {value.length > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
          {value.map((img, idx) => (
            <div key={img.url + idx} className="group relative aspect-square">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={assetUrl(img.url)}
                alt={`Зураг ${idx + 1}`}
                className="h-full w-full rounded-md object-cover ring-2 ring-transparent group-hover:ring-brand-400 transition"
              />
              {/* Cover badge */}
              {img.isCover && (
                <span className="absolute left-1 top-1 rounded bg-brand-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  Нүүр
                </span>
              )}
              {/* Actions */}
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-md bg-black/50 opacity-0 group-hover:opacity-100 transition">
                {!img.isCover && (
                  <button
                    type="button"
                    onClick={() => setCover(idx)}
                    className="rounded bg-white/90 px-2 py-0.5 text-[11px] font-medium text-ink-800 hover:bg-white"
                  >
                    Нүүр болгох
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => remove(idx)}
                  className="rounded bg-red-500/90 px-2 py-0.5 text-[11px] font-medium text-white hover:bg-red-600"
                >
                  Устгах
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
