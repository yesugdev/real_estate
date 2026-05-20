const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
const SERVER_URL = API_URL.replace(/\/api\/v1\/?$/, '');

export function assetUrl(path: string | undefined | null): string {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return `${SERVER_URL}${path}`;
}

export class ApiError extends Error {
  status: number;
  details?: unknown;
  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

// ── Silent token refresh ──────────────────────────────────────────────────────
// Avoids circular dependency with auth.store.ts by working directly with
// localStorage keys and dispatching a CustomEvent that the store can observe.
const ACCESS_KEY = 'realestate.access';
const REFRESH_KEY = 'realestate.refresh';
const USER_KEY = 'realestate.user';

let _refreshing: Promise<string | null> | null = null;

async function silentRefresh(): Promise<string | null> {
  if (_refreshing) return _refreshing; // coalesce concurrent calls
  _refreshing = (async () => {
    try {
      if (typeof window === 'undefined') return null;
      const rt = localStorage.getItem(REFRESH_KEY);
      if (!rt) return null;
      const res = await fetch(`${API_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: rt }),
        cache: 'no-store',
      });
      if (!res.ok) throw new Error('refresh failed');
      const data = await res.json();
      const newAt: string = data.accessToken;
      const newRt: string = data.refreshToken ?? rt;
      localStorage.setItem(ACCESS_KEY, newAt);
      localStorage.setItem(REFRESH_KEY, newRt);
      // Notify the auth store to sync its in-memory state
      window.dispatchEvent(new CustomEvent('auth:refreshed', { detail: { accessToken: newAt } }));
      return newAt;
    } catch {
      // Refresh failed — clear session and send to login
      if (typeof window !== 'undefined') {
        localStorage.removeItem(ACCESS_KEY);
        localStorage.removeItem(REFRESH_KEY);
        localStorage.removeItem(USER_KEY);
        document.cookie = 're_auth=; path=/; max-age=0';
        document.cookie = 're_role=; path=/; max-age=0';
        window.location.href = '/login';
      }
      return null;
    }
  })();
  _refreshing.finally(() => { _refreshing = null; });
  return _refreshing;
}

// ── Core fetch wrapper ────────────────────────────────────────────────────────
type FetchOptions = RequestInit & { token?: string | null };

async function rawFetch(path: string, options: FetchOptions): Promise<Response> {
  const { token, headers, ...rest } = options;
  return fetch(`${API_URL}${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    cache: 'no-store',
  });
}

async function parseResponse<T>(res: Response): Promise<T> {
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    throw new ApiError(
      (data as any)?.message ?? `HTTP ${res.status}`,
      res.status,
      data,
    );
  }
  return data as T;
}

async function request<T>(path: string, options: FetchOptions = {}): Promise<T> {
  let res = await rawFetch(path, options);

  // On 401, attempt a silent token refresh and retry once
  if (res.status === 401) {
    const newToken = await silentRefresh();
    if (newToken) {
      res = await rawFetch(path, { ...options, token: newToken });
    }
    // If still 401 (or redirect happened), silentRefresh handles the redirect
  }

  return parseResponse<T>(res);
}

// ── Public API client ─────────────────────────────────────────────────────────
export const api = {
  get: <T>(path: string, opts?: FetchOptions) =>
    request<T>(path, { ...opts, method: 'GET' }),

  post: <T>(path: string, body?: unknown, opts?: FetchOptions) =>
    request<T>(path, { ...opts, method: 'POST', body: body ? JSON.stringify(body) : undefined }),

  patch: <T>(path: string, body?: unknown, opts?: FetchOptions) =>
    request<T>(path, { ...opts, method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),

  delete: <T>(path: string, opts?: FetchOptions) =>
    request<T>(path, { ...opts, method: 'DELETE' }),

  upload: async <T>(path: string, formData: FormData, opts?: FetchOptions): Promise<T> => {
    const { token, ...rest } = opts ?? {};
    const doFetch = (t: string | null | undefined) =>
      fetch(`${API_URL}${path}`, {
        ...rest,
        method: 'POST',
        body: formData,
        headers: { ...(t ? { Authorization: `Bearer ${t}` } : {}) },
        cache: 'no-store',
      });

    let res = await doFetch(token);

    if (res.status === 401) {
      const newToken = await silentRefresh();
      if (newToken) res = await doFetch(newToken);
    }

    const text = await res.text();
    const data = text ? JSON.parse(text) : null;
    if (!res.ok) throw new ApiError((data as any)?.message ?? `HTTP ${res.status}`, res.status, data);
    return data as T;
  },
};

// ── Query string helper ───────────────────────────────────────────────────────
export function qs(params: Record<string, unknown>) {
  const usp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue;
    usp.append(k, String(v));
  }
  const s = usp.toString();
  return s ? `?${s}` : '';
}
