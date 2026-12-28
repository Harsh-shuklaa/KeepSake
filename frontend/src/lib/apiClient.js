export const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

const TOKEN_KEY = 'keepsake_access_token';
const REFRESH_KEY = 'keepsake_refresh_token';
const GUEST_SESSION_KEY = 'keepsake_guest_session_id';

export const getGuestSessionId = () => {
  if (typeof window === 'undefined') return null;
  let id = localStorage.getItem(GUEST_SESSION_KEY);
  if (!id) {
    id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `guest_${crypto.randomUUID()}`
        : `guest_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(GUEST_SESSION_KEY, id);
  }
  return id;
};

export const getStoredToken = () => localStorage.getItem(TOKEN_KEY);
export const setStoredToken = (token) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
};

export const getStoredRefreshToken = () => localStorage.getItem(REFRESH_KEY);
export const setStoredRefreshToken = (token) => {
  if (token) localStorage.setItem(REFRESH_KEY, token);
  else localStorage.removeItem(REFRESH_KEY);
};

let refreshPromise = null;

async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise;
  const refreshToken = getStoredRefreshToken();
  if (!refreshToken) return null;

  refreshPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE}/api/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      if (!res.ok) {
        setStoredToken(null);
        setStoredRefreshToken(null);
        return null;
      }
      const data = await res.json().catch(() => null);
      if (data?.accessToken) {
        setStoredToken(data.accessToken);
        if (data.refreshToken) setStoredRefreshToken(data.refreshToken);
        return data.accessToken;
      }
      return null;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

const isAuthRefreshExcludedPath = (path) =>
  path.startsWith('/api/auth/login') ||
  path.startsWith('/api/auth/register') ||
  path.startsWith('/api/auth/refresh') ||
  path.startsWith('/api/auth/otp/') ||
  path.startsWith('/api/public/');

export async function apiRequest(path, { method = 'GET', body = null, auth = false, headers: extraHeaders = {}, _retried = false } = {}) {
  const headers = { ...extraHeaders };
  if (body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
  const token = getStoredToken();
  if (
    token &&
    (auth ||
      path.startsWith('/api/auth') ||
      path.startsWith('/api/surprises') ||
      path.startsWith('/api/responses') ||
      path.startsWith('/api/admin') ||
      path.startsWith('/api/dashboard') ||
      path.startsWith('/api/profile') ||
      path.startsWith('/api/wishlists') ||
      path.startsWith('/api/reviews') ||
      path.startsWith('/api/coupons') ||
      path.startsWith('/api/support') ||
      path.startsWith('/api/create-order') ||
      path.startsWith('/api/verify-payment'))
  ) {
    headers.Authorization = `Bearer ${token}`;
  }

  const guestSessionId = getGuestSessionId();
  if (
    guestSessionId &&
    (path.startsWith('/api/surprises') ||
      path.startsWith('/api/create-order') ||
      path.startsWith('/api/verify-payment') ||
      path.startsWith('/api/payments'))
  ) {
    headers['X-Guest-Session'] = guestSessionId;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && !_retried && !isAuthRefreshExcludedPath(path) && getStoredRefreshToken()) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return apiRequest(path, { method, body, auth, headers: extraHeaders, _retried: true });
    }
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.code = data.code || 'REQUEST_ERROR';
    err.details = data.details || null;
    throw err;
  }
  return data;
}
