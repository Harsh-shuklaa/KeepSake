import { env } from '../config/env.js';
import { AppError, fetchWithTimeout } from './errors.js';

const getApiKey = (token = null) => {
  if (env.supabaseServiceKey) return env.supabaseServiceKey;
  if (token && env.supabaseAnonKey) return env.supabaseAnonKey;
  if (env.nodeEnv !== 'production' && env.supabaseAnonKey) return env.supabaseAnonKey;
  throw new AppError(500, 'SUPABASE_SERVICE_ROLE_KEY is not configured on backend', 'CONFIG_ERROR');
};

const headers = (extra = {}, token = null) => {
  const key = getApiKey(token);
  return {
    apikey: key,
    Authorization: `Bearer ${token || key}`,
    ...extra,
  };
};

export async function supaRest(pathWithQuery, options = {}) {
  const { method = 'GET', body = null, prefer = null, token = null, timeoutMs = env.requestTimeoutMs } = options;
  if (!env.supabaseUrl) {
    throw new AppError(500, 'Supabase URL is not configured on backend', 'CONFIG_ERROR');
  }
  const reqHeaders = headers(
    {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(prefer ? { Prefer: prefer } : {}),
    },
    token
  );

  let res;
  try {
    res = await fetchWithTimeout(
      `${env.supabaseUrl}/rest/v1/${pathWithQuery}`,
      {
        method,
        headers: reqHeaders,
        body: body ? JSON.stringify(body) : undefined,
      },
      timeoutMs
    );
  } catch (err) {
    throw new AppError(502, err?.message || 'Database service unreachable', 'DB_UNAVAILABLE');
  }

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

export async function supaAuthRequest(endpoint, { method = 'GET', body = null, token = null, timeoutMs = env.requestTimeoutMs } = {}) {
  if (!env.supabaseUrl || !env.supabaseAnonKey) {
    throw new AppError(500, 'Supabase Auth is not configured', 'CONFIG_ERROR');
  }
  const res = await fetchWithTimeout(
    `${env.supabaseUrl}/auth/v1/${endpoint}`,
    {
      method,
      headers: {
        apikey: env.supabaseAnonKey,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    },
    timeoutMs
  );

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new AppError(res.status, data?.msg || data?.error_description || data?.message || 'Auth failed', 'AUTH_ERROR');
  }
  return data;
}

export async function supaStorageUpload(bucket, objectPath, buffer, contentType, token = null) {
  if (!env.supabaseUrl) {
    throw new AppError(500, 'Supabase Storage not configured', 'CONFIG_ERROR');
  }
  const safePath = String(objectPath)
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  const effectiveToken = env.supabaseServiceKey ? null : token;
  const res = await fetchWithTimeout(
    `${env.supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${safePath}`,
    {
      method: 'POST',
      headers: headers(
        {
          'Content-Type': contentType || 'application/octet-stream',
          'x-upsert': 'false',
        },
        effectiveToken
      ),
      body: buffer,
    },
    Math.max(env.requestTimeoutMs, 30_000)
  );
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new AppError(res.status >= 400 && res.status < 500 ? res.status : 502, errText || 'Failed to upload storage asset', 'STORAGE_ERROR');
  }
  return { bucket, objectPath };
}

export async function supaStorageSignUrl(bucket, objectPath, expiresInSec = 3600) {
  if (!env.supabaseUrl || !env.supabaseServiceKey) {
    return null;
  }
  const safePath = String(objectPath)
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  const res = await fetchWithTimeout(
    `${env.supabaseUrl}/storage/v1/object/sign/${encodeURIComponent(bucket)}/${safePath}`,
    {
      method: 'POST',
      headers: headers({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ expiresIn: expiresInSec }),
    },
    env.requestTimeoutMs
  );
  if (!res.ok) return null;
  const data = await res.json().catch(() => null);
  const signedPath = data?.signedURL || data?.signedUrl || '';
  if (!signedPath) return null;
  return signedPath.startsWith('http')
    ? signedPath
    : `${env.supabaseUrl}/storage/v1${signedPath.startsWith('/') ? '' : '/'}${signedPath}`;
}

export async function supaStorageSignUrlsBatch(bucket, objectPaths, expiresInSec = 3600) {
  const uniquePaths = Array.from(new Set((objectPaths || []).filter(Boolean)));
  if (uniquePaths.length === 0 || !env.supabaseUrl || !env.supabaseServiceKey) {
    return new Map();
  }
  try {
    const res = await fetchWithTimeout(
      `${env.supabaseUrl}/storage/v1/object/sign/${encodeURIComponent(bucket)}`,
      {
        method: 'POST',
        headers: headers({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ expiresIn: expiresInSec, paths: uniquePaths }),
      },
      env.requestTimeoutMs
    );
    if (!res.ok) {
      throw new Error('Batch sign failed');
    }
    const items = await res.json();
    const map = new Map();
    if (Array.isArray(items)) {
      for (const item of items) {
        const key = item?.path;
        const signedPath = item?.signedURL || item?.signedUrl || '';
        if (!key || !signedPath) continue;
        map.set(
          key,
          signedPath.startsWith('http')
            ? signedPath
            : `${env.supabaseUrl}/storage/v1${signedPath.startsWith('/') ? '' : '/'}${signedPath}`
        );
      }
      return map;
    }
  } catch {
    // Fallback to individual sign calls
  }
  const map = new Map();
  await Promise.all(
    uniquePaths.map(async (p) => {
      const signed = await supaStorageSignUrl(bucket, p, expiresInSec).catch(() => null);
      if (signed) map.set(p, signed);
    })
  );
  return map;
}

export async function supaStorageCreateSignedUploadUrl(bucket, objectPath, timeoutMs = env.requestTimeoutMs) {
  if (!env.supabaseUrl || !env.supabaseServiceKey) {
    throw new AppError(500, 'SUPABASE_SERVICE_ROLE_KEY is required for signed upload URLs', 'CONFIG_ERROR');
  }
  const safePath = String(objectPath)
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  const res = await fetchWithTimeout(
    `${env.supabaseUrl}/storage/v1/object/upload/sign/${encodeURIComponent(bucket)}/${safePath}`,
    {
      method: 'POST',
      headers: headers({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({}),
    },
    timeoutMs
  );
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new AppError(
      res.status >= 400 && res.status < 500 ? res.status : 502,
      errText || 'Failed to create signed upload URL',
      'STORAGE_ERROR'
    );
  }
  const data = await res.json().catch(() => null);
  const signedRelUrl = data?.url || '';
  if (!signedRelUrl) {
    throw new AppError(502, 'Storage did not return a signed upload URL', 'STORAGE_ERROR');
  }
  const signedUploadUrl = signedRelUrl.startsWith('http')
    ? signedRelUrl
    : `${env.supabaseUrl}/storage/v1${signedRelUrl.startsWith('/') ? '' : '/'}${signedRelUrl}`;
  return {
    signedUploadUrl,
    token: data?.token || null,
    objectPath,
    bucket,
  };
}

export async function supaStorageDelete(bucket, objectPath) {
  if (!env.supabaseUrl) {
    throw new AppError(500, 'Supabase Storage not configured', 'CONFIG_ERROR');
  }
  const safePath = String(objectPath)
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  const res = await fetchWithTimeout(
    `${env.supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${safePath}`,
    {
      method: 'DELETE',
      headers: headers(),
    },
    env.requestTimeoutMs
  );
  if (!res.ok && res.status !== 404) {
    throw new AppError(res.status, 'Failed to delete storage asset', 'STORAGE_ERROR');
  }
  return true;
}
