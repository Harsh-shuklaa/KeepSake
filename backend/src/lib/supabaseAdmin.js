import { env } from '../config/env.js';
import { AppError } from './errors.js';

const getServiceKey = () => env.supabaseServiceKey || env.supabaseAnonKey;

const headers = (extra = {}, token = null) => {
  const key = getServiceKey();
  return {
    apikey: key,
    Authorization: `Bearer ${token || key}`,
    ...extra,
  };
};

export async function supaRest(pathWithQuery, options = {}) {
  if (!env.supabaseUrl || !getServiceKey()) {
    throw new AppError(500, 'Supabase is not configured on backend', 'CONFIG_ERROR');
  }
  const { method = 'GET', body = null, prefer = null, token = null } = options;
  const reqHeaders = headers(
    {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(prefer ? { Prefer: prefer } : {}),
    },
    token
  );

  const res = await fetch(`${env.supabaseUrl}/rest/v1/${pathWithQuery}`, {
    method,
    headers: reqHeaders,
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let parsed = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = text;
  }

  if (!res.ok) {
    throw new AppError(
      res.status >= 400 && res.status < 500 ? res.status : 502,
      parsed?.message || parsed?.error_description || 'Database operation failed',
      parsed?.code || 'DB_ERROR'
    );
  }
  return parsed;
}

export async function supaAuthRequest(endpoint, { method = 'GET', body = null, token = null } = {}) {
  if (!env.supabaseUrl || !env.supabaseAnonKey) {
    throw new AppError(500, 'Supabase Auth is not configured', 'CONFIG_ERROR');
  }
  const res = await fetch(`${env.supabaseUrl}/auth/v1/${endpoint}`, {
    method,
    headers: {
      apikey: env.supabaseAnonKey,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new AppError(res.status, data?.msg || data?.error_description || data?.message || 'Auth failed', 'AUTH_ERROR');
  }
  return data;
}

export async function supaStorageUpload(bucket, objectPath, buffer, contentType, token = null) {
  if (!env.supabaseUrl || !getServiceKey()) {
    throw new AppError(500, 'Supabase Storage not configured', 'CONFIG_ERROR');
  }
  const safePath = String(objectPath)
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  const effectiveToken = env.supabaseServiceKey ? null : token;
  const res = await fetch(`${env.supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${safePath}`, {
    method: 'POST',
    headers: headers(
      {
        'Content-Type': contentType || 'application/octet-stream',
        'x-upsert': 'false',
      },
      effectiveToken
    ),
    body: buffer,
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new AppError(res.status >= 400 && res.status < 500 ? res.status : 502, errText || 'Failed to upload storage asset', 'STORAGE_ERROR');
  }
  return { bucket, objectPath };
}

export async function supaStorageSignUrl(bucket, objectPath, expiresInSec = 3600) {
  if (!env.supabaseUrl || !getServiceKey()) {
    return null;
  }
  const safePath = String(objectPath)
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  const res = await fetch(`${env.supabaseUrl}/storage/v1/object/sign/${encodeURIComponent(bucket)}/${safePath}`, {
    method: 'POST',
    headers: headers({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ expiresIn: expiresInSec }),
  });
  if (!res.ok) return null;
  const data = await res.json().catch(() => null);
  const signedPath = data?.signedURL || data?.signedUrl || '';
  if (!signedPath) return null;
  return signedPath.startsWith('http')
    ? signedPath
    : `${env.supabaseUrl}/storage/v1${signedPath.startsWith('/') ? '' : '/'}${signedPath}`;
}

export async function supaStorageDelete(bucket, objectPath) {
  if (!env.supabaseUrl || !getServiceKey()) {
    throw new AppError(500, 'Supabase Storage not configured', 'CONFIG_ERROR');
  }
  const safePath = String(objectPath)
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  const res = await fetch(`${env.supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${safePath}`, {
    method: 'DELETE',
    headers: headers(),
  });
  if (!res.ok && res.status !== 404) {
    throw new AppError(res.status, 'Failed to delete storage asset', 'STORAGE_ERROR');
  }
  return true;
}
