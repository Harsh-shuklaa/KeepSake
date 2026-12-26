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

export async function apiRequest(path, { method = 'GET', body = null, auth = false, headers: extraHeaders = {} } = {}) {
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
