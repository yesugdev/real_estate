'use client';

import { useRef, useState, ChangeEvent } from 'react';
import { api, assetUrl } from '@/lib/api';

interface Props {
  value: string | undefined | null;
  onChange: (url: string) => void;
  token: string | null;
}

export function AvatarUploader({ value, onChange, token }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const { url } = await api.upload<{ url: string }>('/upload/image', fd, { token });
      onChange(url);
    } catch (err) {
      setError((err as Error).message ?? 'Зураг оруулах үед алдаа гарлаа');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  const displayUrl = assetUrl(value);

  return (
    <div className="flex items-center gap-5">
      {/* Avatar preview */}
      <div className="relative h-20 w-20 flex-shrink-0">
        {displayUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={displayUrl}
            alt="Профайл зураг"
            className="h-20 w-20 rounded-full object-cover ring-2 ring-ink-200"
          />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-ink-100 ring-2 ring-ink-200">
            <svg className="h-10 w-10 text-ink-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
            </svg>
          </div>
        )}
      </div>

      {/* Upload button */}
      <div className="flex flex-col gap-1.5">
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-lg border border-ink-300 bg-white px-4 py-2 text-sm font-medium text-ink-700 shadow-sm hover:bg-ink-50 disabled:opacity-60 transition"
        >
          {uploading ? (
            <>
              <svg className="h-4 w-4 animate-spin text-ink-500" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Оруулж байна...
            </>
          ) : (
            <>
              <svg className="h-4 w-4 text-ink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
              </svg>
              Зураг сонгох
            </>
          )}
        </button>
        <p className="text-xs text-ink-400">JPEG, PNG, WebP — 5MB хүртэл</p>
        {error && <p className="text-xs text-red-600">{error}</p>}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFile}
      />
    </div>
  );
}
