import { API_BASE, getStoredToken } from './apiClient';

const rawUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
let SUPABASE_URL = '';
try {
  SUPABASE_URL = rawUrl ? new URL(rawUrl).origin : '';
} catch {
  SUPABASE_URL = rawUrl?.replace(/\/$/, '') || '';
}
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

const getHeaders = (extra = {}) => ({
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  ...extra,
});

const formatStorageError = (status, rawText = '', kind = 'file') => {
  const label = kind === 'audio' ? 'audio file' : 'photo';
  const lower = String(rawText || '').toLowerCase();

  if (status === 401 || status === 403 || lower.includes('permission') || lower.includes('unauthorized') || lower.includes('policy')) {
    return kind === 'audio'
      ? "You don't have permission to upload this audio file. Please sign in and try again."
      : "Your photo couldn't be uploaded due to storage permissions. Please sign in or try again later.";
  }
  if (status === 413 || lower.includes('too large') || lower.includes('size limit') || lower.includes('entity too large')) {
    return kind === 'audio'
      ? 'This audio file is too large. Please choose a smaller MP3 file and try again.'
      : 'This photo is too large to upload. Please choose a smaller image and try again.';
  }
  if (status === 415 || lower.includes('mime') || lower.includes('unsupported') || lower.includes('invalid type')) {
    return kind === 'audio'
      ? 'This audio format is not supported. Please upload an MP3 file.'
      : 'This image format is not supported. Please upload a JPG, PNG, WebP, or GIF image.';
  }
  if (status === 0 || lower.includes('network') || lower.includes('failed to fetch')) {
    return `Your ${label} couldn't be uploaded. Check your internet connection and try again.`;
  }
  return `Your ${label} couldn't be uploaded right now. Please try again in a moment.`;
};

export async function uploadBucketFile(bucket, file) {
  if (!isSupabaseConfigured) {
    throw new Error('Image uploads are temporarily unavailable. Please try again later.');
  }
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!allowed.includes(file.type)) {
    throw new Error('This image format is not supported. Please upload a JPG, PNG, WebP, or GIF image.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('This photo is larger than 5MB. Please choose a smaller image and try again.');
  }

  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  let res;
  try {
    res = await fetch(`${SUPABASE_URL}/storage/v1/object/${bucket}/${path}`, {
      method: 'POST',
      headers: getHeaders({
        'Content-Type': file.type,
        'x-upsert': 'true',
      }),
      body: file,
    });
  } catch (err) {
    throw new Error(formatStorageError(0, err?.message, 'photo'));
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(formatStorageError(res.status, errText, 'photo'));
  }
  return `${SUPABASE_URL}/storage/v1/object/public/${bucket}/${path}`;
}

const GUEST_SESSION_KEY = 'keepsake_guest_upload_session';
const SUPA_ANON_AUTH_KEY = 'keepsake_supa_anon_session';
let supaAnonSupported = null;

function getOrCreateLocalGuestId() {
  try {
    const raw = localStorage.getItem(GUEST_SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.guestId && /^guest-[a-zA-Z0-9_-]{8,}$/.test(parsed.guestId)) {
        return parsed.guestId;
      }
    }
  } catch {
    // ignore storage errors
  }
  const randomPart =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  const guestId = `guest-${randomPart}`;
  try {
    localStorage.setItem(GUEST_SESSION_KEY, JSON.stringify({ guestId }));
  } catch {
    // ignore
  }
  return guestId;
}

async function getBackendGuestSession(forceRefresh = false) {
  let cached = null;
  try {
    const raw = localStorage.getItem(GUEST_SESSION_KEY);
    if (raw) cached = JSON.parse(raw);
  } catch {
    cached = null;
  }

  if (
    !forceRefresh &&
    cached?.guestToken &&
    cached?.guestId &&
    (!cached.expiresAt || Date.parse(cached.expiresAt) - Date.now() > 60_000)
  ) {
    return cached;
  }

  const res = await fetch(`${API_BASE}/api/storage/guest-session`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(cached?.guestToken ? { 'x-guest-token': cached.guestToken } : {}),
    },
    body: JSON.stringify({ guestToken: cached?.guestToken || null }),
  });

  if (!res.ok) {
    throw new Error('Could not initialize guest upload session.');
  }

  const session = await res.json();
  try {
    localStorage.setItem(GUEST_SESSION_KEY, JSON.stringify(session));
  } catch {
    // ignore
  }
  return session;
}

async function trySupabaseAnonymousSession() {
  if (!isSupabaseConfigured || supaAnonSupported === false) return null;
  try {
    const cachedRaw = localStorage.getItem(SUPA_ANON_AUTH_KEY);
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw);
      if (cached?.access_token && cached?.user?.id && cached.expires_at * 1000 - Date.now() > 60_000) {
        return cached;
      }
    }
  } catch {
    // ignore
  }

  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    });
    if (!res.ok) {
      supaAnonSupported = false;
      return null;
    }
    const data = await res.json();
    if (data?.access_token && data?.user?.id) {
      supaAnonSupported = true;
      try {
        localStorage.setItem(SUPA_ANON_AUTH_KEY, JSON.stringify(data));
      } catch {
        // ignore
      }
      return data;
    }
    supaAnonSupported = false;
    return null;
  } catch {
    return null;
  }
}

function uploadWithXhr(url, headers, body, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url, true);
    Object.entries(headers).forEach(([k, v]) => {
      if (v !== undefined && v !== null) xhr.setRequestHeader(k, v);
    });
    if (typeof onProgress === 'function' && xhr.upload) {
      xhr.upload.onprogress = (evt) => {
        if (evt.lengthComputable && evt.total > 0) {
          onProgress(Math.min(99, Math.round((evt.loaded / evt.total) * 100)));
        }
      };
    }
    xhr.onload = () => {
      if (typeof onProgress === 'function' && xhr.status >= 200 && xhr.status < 300) {
        onProgress(100);
      }
      resolve({ status: xhr.status, text: xhr.responseText || '' });
    };
    xhr.onerror = () => reject(new Error(formatStorageError(0, 'network', 'photo')));
    xhr.send(body);
  });
}

export async function uploadSurprisePhoto(fileOrBlob, fileNameOrOptions = 'photo.jpg', maybeOptions = {}) {
  if (!isSupabaseConfigured) {
    throw new Error('Photo uploads are temporarily unavailable. Please try again later.');
  }

  const options =
    typeof fileNameOrOptions === 'object' && fileNameOrOptions !== null
      ? fileNameOrOptions
      : maybeOptions || {};
  const rawName =
    typeof fileNameOrOptions === 'string' && fileNameOrOptions
      ? fileNameOrOptions
      : fileOrBlob?.name || 'photo.jpg';
  const { onProgress = null, surpriseId = null, userId = null } = options;

  const mimeType = fileOrBlob?.type || 'image/jpeg';
  const safeName = rawName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80) || 'photo.jpg';
  const authToken = getStoredToken();

  // 1. Try authenticated/guest server-mediated upload first (validates magic bytes, size, and registers asset)
  try {
    let guestSession = null;
    if (!authToken) {
      guestSession = await getBackendGuestSession(false);
    }

    const doBackendUpload = (tokenToUse, guestSess) =>
      uploadWithXhr(
        `${API_BASE}/api/storage/upload`,
        {
          'Content-Type': mimeType,
          'x-file-name': safeName,
          ...(surpriseId ? { 'x-surprise-id': String(surpriseId) } : {}),
          ...(tokenToUse ? { Authorization: `Bearer ${tokenToUse}` } : {}),
          ...(!tokenToUse && guestSess?.guestToken ? { 'x-guest-token': guestSess.guestToken } : {}),
        },
        fileOrBlob,
        onProgress
      );

    let result = await doBackendUpload(authToken, guestSession);

    // If guest session expired, refresh once and retry
    if (result.status === 401 && !authToken) {
      guestSession = await getBackendGuestSession(true);
      result = await doBackendUpload(null, guestSession);
    }

    if (result.status >= 200 && result.status < 300) {
      const parsed = JSON.parse(result.text || '{}');
      if (parsed?.url) {
        return {
          url: parsed.url,
          objectPath: parsed.objectPath,
          mimeType: parsed.mimeType || mimeType,
          sizeBytes: parsed.sizeBytes || fileOrBlob.size,
          guestId: parsed.guestId || guestSession?.guestId || null,
        };
      }
    } else if (result.status >= 400 && result.status < 500) {
      let msg = '';
      try {
        msg = JSON.parse(result.text || '{}')?.error || result.text;
      } catch {
        msg = result.text;
      }
      throw new Error(msg || formatStorageError(result.status, result.text, 'photo'));
    }
  } catch (backendErr) {
    // Re-throw validation/permission errors directly; only fall back to direct Storage if backend is unreachable
    const lower = String(backendErr?.message || '').toLowerCase();
    const isNetworkOrUnavailable =
      lower.includes('internet connection') ||
      lower.includes('failed to fetch') ||
      lower.includes('network') ||
      lower.includes('guest upload session');
    if (!isNetworkOrUnavailable) {
      throw backendErr;
    }
  }

  // 2. Fallback: Direct Supabase Storage upload using owner-scoped path
  // Try Supabase anonymous auth for guests if enabled on the project
  let bearerToken = authToken || SUPABASE_ANON_KEY;
  let folderOwner = userId ? String(userId).replace(/[^a-zA-Z0-9_-]/g, '') : '';

  if (!authToken) {
    const anonSess = await trySupabaseAnonymousSession();
    if (anonSess?.access_token && anonSess?.user?.id) {
      bearerToken = anonSess.access_token;
      folderOwner = anonSess.user.id;
    } else {
      folderOwner = `guests/${getOrCreateLocalGuestId()}`;
    }
  } else if (!folderOwner) {
    folderOwner = `guests/${getOrCreateLocalGuestId()}`;
  }

  const objectPath = `${folderOwner}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`;
  const uploadUrl = `${SUPABASE_URL}/storage/v1/object/surprise-photos/${objectPath}`;

  const directRes = await uploadWithXhr(
    uploadUrl,
    {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${bearerToken}`,
      'Content-Type': mimeType,
      'x-upsert': 'false',
    },
    fileOrBlob,
    onProgress
  );

  if (directRes.status < 200 || directRes.status >= 300) {
    throw new Error(formatStorageError(directRes.status, directRes.text, 'photo'));
  }

  const publicUrl = `${SUPABASE_URL}/storage/v1/object/public/surprise-photos/${objectPath}`;
  return {
    url: publicUrl,
    objectPath,
    mimeType,
    sizeBytes: fileOrBlob.size,
  };
}

export async function uploadMusicAsset(file, options = {}) {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase storage is not configured in this environment.');
  }
  const {
    ownerId = null,
    accessToken = null,
    maxBytes = 10 * 1024 * 1024,
    onProgress = null,
  } = options;

  const fileName = String(file?.name || 'track.mp3');
  const lowerName = fileName.toLowerCase();
  const mimeType = String(file?.type || '').toLowerCase();
  const allowedMimes = ['audio/mpeg', 'audio/mp3'];

  if (!lowerName.endsWith('.mp3') || !allowedMimes.includes(mimeType)) {
    throw new Error('Only valid MP3 files (.mp3, audio/mpeg) are allowed.');
  }
  if (!file.size || file.size <= 0) {
    throw new Error('The selected audio file is empty.');
  }
  if (file.size > maxBytes) {
    const mb = Math.round((maxBytes / (1024 * 1024)) * 10) / 10;
    throw new Error(`Audio file must be ${mb}MB or smaller.`);
  }

  const folder = ownerId
    ? `custom/${String(ownerId).replace(/[^a-zA-Z0-9_-]/g, '')}`
    : `custom/guest-${Date.now().toString(36)}`;
  const safeBase = fileName.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/\.+$/, '');
  const finalName = safeBase.toLowerCase().endsWith('.mp3') ? safeBase : `${safeBase}.mp3`;
  const objectPath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${finalName}`;
  const uploadUrl = `${SUPABASE_URL}/storage/v1/object/music-assets/${objectPath}`;
  const authBearer = accessToken || SUPABASE_ANON_KEY;

  await new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', uploadUrl, true);
    xhr.setRequestHeader('apikey', SUPABASE_ANON_KEY);
    xhr.setRequestHeader('Authorization', `Bearer ${authBearer}`);
    xhr.setRequestHeader('Content-Type', 'audio/mpeg');
    xhr.setRequestHeader('x-upsert', 'true');

    if (typeof onProgress === 'function' && xhr.upload) {
      xhr.upload.onprogress = (evt) => {
        if (evt.lengthComputable && evt.total > 0) {
          onProgress(Math.min(99, Math.round((evt.loaded / evt.total) * 100)));
        }
      };
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        if (typeof onProgress === 'function') onProgress(100);
        resolve();
      } else {
        reject(new Error(formatStorageError(xhr.status, xhr.responseText || '', 'audio')));
      }
    };

    xhr.onerror = () => reject(new Error(formatStorageError(0, 'network', 'audio')));
    xhr.send(file);
  });

  return {
    objectPath,
    fileName,
    sizeBytes: file.size,
    mimeType: 'audio/mpeg',
    publicUrl: `${SUPABASE_URL}/storage/v1/object/public/music-assets/${objectPath}`,
  };
}

/**
 * Uploads large audio/video/photo files directly to Supabase Storage using a
 * short-lived backend-signed upload URL (`POST /api/storage/signed-upload-url`).
 * Avoids buffering up to 25MB payloads in Node.js server memory.
 */
export async function uploadMediaDirectSigned(file, { onProgress = null, surpriseId = null } = {}) {
  if (!file) throw new Error('No file selected.');
  const authToken = getStoredToken();
  let guestSession = null;
  if (!authToken) {
    guestSession = await getBackendGuestSession(false);
  }

  const signRes = await fetch(`${API_BASE}/api/storage/signed-upload-url`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...(!authToken && guestSession?.guestToken ? { 'x-guest-token': guestSession.guestToken } : {}),
    },
    body: JSON.stringify({
      fileName: file.name || 'media',
      mimeType: file.type || 'application/octet-stream',
      sizeBytes: file.size || 0,
      surpriseId,
    }),
  });

  const signData = await signRes.json().catch(() => ({}));
  if (!signRes.ok || !signData?.signedUploadUrl) {
    throw new Error(signData?.error || 'Could not initialize direct media upload.');
  }

  const uploadRes = await uploadWithXhr(
    signData.signedUploadUrl,
    {
      'Content-Type': signData.mimeType || file.type || 'application/octet-stream',
      'x-upsert': 'false',
    },
    file,
    onProgress
  );

  if (uploadRes.status < 200 || uploadRes.status >= 300) {
    throw new Error(formatStorageError(uploadRes.status, uploadRes.text, file.type?.startsWith('audio/') ? 'audio' : 'photo'));
  }

  return {
    url: signData.publicUrl,
    publicUrl: signData.publicUrl,
    objectPath: signData.objectPath,
    mimeType: signData.mimeType || file.type,
    sizeBytes: file.size,
    guestId: signData.guestId || null,
  };
}

export async function createSurpriseRecord(record) {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase keys missing in .env.local');
  }

  const res = await fetch(`${SUPABASE_URL}/rest/v1/surprises`, {
    method: 'POST',
    headers: getHeaders({
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    }),
    body: JSON.stringify(record),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Save failed: ${errText}`);
  }

  const data = await res.json();
  return Array.isArray(data) ? data[0] : data;
}

export async function getSurpriseById(id) {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase keys missing in .env.local');
  }

  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/surprises?id=eq.${encodeURIComponent(id)}&select=*`,
    {
      headers: getHeaders(),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Fetch failed: ${errText}`);
  }

  const data = await res.json();
  return Array.isArray(data) && data.length > 0 ? data[0] : null;
}
