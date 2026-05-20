'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';
import { initials } from '@/lib/utils';
import type { Review } from '@/lib/types';

/* ── Star display ─────────────────────────────────────────── */
function Stars({ value, max = 5 }: { value: number; max?: number }) {
  return (
    <span className="inline-flex gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <svg
          key={i}
          className={`h-4 w-4 ${i < value ? 'text-amber-400' : 'text-ink-200'}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </span>
  );
}

/* ── Interactive star picker ──────────────────────────────── */
function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hovered, setHovered] = useState(0);
  return (
    <span className="inline-flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onMouseEnter={() => setHovered(n)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(n)}
          className="focus:outline-none"
        >
          <svg
            className={`h-7 w-7 transition-colors ${
              n <= (hovered || value) ? 'text-amber-400' : 'text-ink-200'
            }`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        </button>
      ))}
    </span>
  );
}

/* ── Main component ───────────────────────────────────────── */
interface Props {
  agentId: string;
  initialRating: number;   // from server (agentProfile.rating)
}

export function ReviewSection({ agentId, initialRating }: Props) {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.accessToken);
  const { init } = useAuthStore();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [myRating, setMyRating] = useState(0);
  const [myComment, setMyComment] = useState('');
  const [existing, setExisting] = useState<Review | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [avgRating, setAvgRating] = useState(initialRating);
  const [toast, setToast] = useState('');

  useEffect(() => { init(); }, [init]);

  useEffect(() => {
    api.get<Review[]>(`/reviews/agent/${agentId}`).then(setReviews).catch(() => {});
  }, [agentId]);

  useEffect(() => {
    if (!token) return;
    api.get<Review | null>(`/reviews/agent/${agentId}/mine`, { token })
      .then((r) => {
        if (r) {
          setExisting(r);
          setMyRating(r.rating);
          setMyComment(r.comment ?? '');
        }
      })
      .catch(() => {});
  }, [agentId, token]);

  // Recalc avg from reviews list
  useEffect(() => {
    if (reviews.length === 0) return;
    const sum = reviews.reduce((a, r) => a + r.rating, 0);
    setAvgRating(Math.round((sum / reviews.length) * 10) / 10);
  }, [reviews]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!myRating) return;
    setSubmitting(true);
    try {
      const saved = await api.post<Review>(
        `/reviews/agent/${agentId}`,
        { rating: myRating, comment: myComment },
        { token },
      );
      setExisting(saved);
      // Refresh list
      const updated = await api.get<Review[]>(`/reviews/agent/${agentId}`);
      setReviews(updated);
      setToast(existing ? 'Үнэлгээ шинэчлэгдлээ' : 'Үнэлгээ амжилттай илгээгдлээ');
      setTimeout(() => setToast(''), 3000);
    } finally {
      setSubmitting(false);
    }
  }

  const canReview = user && user.id !== agentId;

  return (
    <div className="mt-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-ink-900">
          Үнэлгээ &amp; Сэтгэгдэл
        </h2>
        <div className="flex items-center gap-2">
          <Stars value={Math.round(avgRating)} />
          <span className="text-lg font-semibold text-ink-900">
            {avgRating > 0 ? avgRating.toFixed(1) : '—'}
          </span>
          <span className="text-sm text-ink-400">({reviews.length})</span>
        </div>
      </div>

      {/* Review form */}
      {canReview && (
        <div className="card p-5 mb-6">
          <p className="text-sm font-semibold text-ink-800 mb-3">
            {existing ? 'Үнэлгээгээ засах' : 'Үнэлгээ өгөх'}
          </p>
          <form onSubmit={handleSubmit} className="space-y-3">
            <StarPicker value={myRating} onChange={setMyRating} />
            <textarea
              value={myComment}
              onChange={(e) => setMyComment(e.target.value)}
              placeholder="Сэтгэгдэл (заавал биш)..."
              rows={3}
              maxLength={500}
              className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm text-ink-800 placeholder:text-ink-400 focus:border-brand-500 focus:outline-none resize-none"
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-ink-400">{myComment.length}/500</span>
              <button
                type="submit"
                disabled={!myRating || submitting}
                className="inline-flex items-center gap-2 rounded-lg bg-ink-900 px-4 py-2 text-sm font-medium text-white hover:bg-ink-700 disabled:opacity-50 transition-colors"
              >
                {submitting ? 'Илгээж байна...' : existing ? 'Шинэчлэх' : 'Илгээх'}
              </button>
            </div>
          </form>
          {toast && (
            <p className="mt-2 text-sm text-brand-600 font-medium">{toast}</p>
          )}
        </div>
      )}

      {!user && (
        <div className="card p-4 mb-6 text-center text-sm text-ink-500">
          Үнэлгээ өгөхийн тулд{' '}
          <a href="/login" className="text-brand-600 hover:underline font-medium">нэвтэрнэ үү</a>
        </div>
      )}

      {/* Reviews list */}
      {reviews.length === 0 ? (
        <div className="card p-8 text-center text-sm text-ink-400">
          Одоогоор үнэлгээ байхгүй байна
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => (
            <div key={r._id} className="card p-4">
              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-full bg-ink-100 grid place-items-center flex-shrink-0 text-xs font-semibold text-ink-600">
                  {initials(r.reviewer?.fullName ?? '?')}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-ink-800">
                      {r.reviewer?.fullName ?? 'Хэрэглэгч'}
                    </span>
                    <Stars value={r.rating} />
                    <span className="text-xs text-ink-400 ml-auto">
                      {new Date(r.createdAt).toLocaleDateString('mn-MN')}
                    </span>
                  </div>
                  {r.comment && (
                    <p className="mt-1.5 text-sm text-ink-600 leading-relaxed">{r.comment}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
