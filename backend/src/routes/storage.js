import crypto from 'crypto';
import { env } from '../config/env.js';
import { AppError, readJsonBody, sanitizeText } from '../lib/errors.js';
import { supaRest, supaStorageCreateSignedUploadUrl, supaStorageDelete, supaStorageUpload } from '../lib/supabaseAdmin.js';
import { optionalAuth, requireAdmin, requireAuth } from '../middleware/auth.js';
import { detectAudioFormatFromBytes, validateUploadMetadata } from '../validators/schemas.js';
import { isValidCustomAudioPath } from '../data/musicLibrary.js';

const isAdminUser = async (user) => {
  if (!user?.id) return false;
  const rows = await supaRest(`admin_users?user_id=eq.${encodeURIComponent(user.id)}&select=role`).catch(() => []);
  return Array.isArray(rows) && rows.length > 0;
};

const MAX_PHOTO_UPLOAD_BYTES = 5 * 1024 * 1024;
const MAX_AUDIO_UPLOAD_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_UPLOAD_BYTES = 25 * 1024 * 1024;
const GUEST_SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const ALLOWED_PHOTO_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const ALLOWED_AUDIO_MIMES = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/webm',
  'audio/ogg',
  'audio/mp4',
  'audio/x-m4a',
  'audio/aac',
]);
const ALLOWED_VIDEO_MIMES = new Set(['video/mp4', 'video/webm', 'video/quicktime']);

const getGuestSecret = () => {
  const secret =
    env.supabaseServiceKey ||
    env.razorpayKeySecret ||
    (env.nodeEnv === 'production' ? '' : env.supabaseAnonKey || 'keepsake-guest-upload-secret');
  if (!secret) {
    throw new AppError(500, 'Guest session secret is not configured', 'CONFIG_ERROR');
  }
  return secret;
};

export const signGuestSession = (guestId, ttlMs = GUEST_SESSION_TTL_MS) => {
  const exp = Date.now() + ttlMs;
  const payload = Buffer.from(JSON.stringify({ guestId, exp })).toString('base64url');
  const sig = crypto.createHmac('sha256', getGuestSecret()).update(payload).digest('base64url');
  return { guestId, guestToken: `${payload}.${sig}`, expiresAt: new Date(exp).toISOString() };
};

export const verifyGuestToken = (token) => {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expected = crypto.createHmac('sha256', getGuestSecret()).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed?.guestId || !/^guest-[a-zA-Z0-9_-]{8,}$/.test(parsed.guestId)) return null;
    if (!parsed.exp || Date.now() > Number(parsed.exp)) return null;
    return parsed.guestId;
  } catch {
    return null;
  }
};

export const detectImageMimeFromBytes = (buf) => {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'image/png';
  // GIF: GIF87a or GIF89a
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) return 'image/gif';
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
};

export const detectVideoMimeFromBytes = (buf) => {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return null;
  // WebM / Matroska: 1A 45 DF A3
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) {
    return 'video/webm';
  }
  // ISO BMFF (MP4 / MOV): "ftyp" at byte offset 4
  if (buf.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brand = buf.subarray(8, 12).toString('ascii');
    if (brand === 'qt  ') return 'video/quicktime';
    return 'video/mp4';
  }
  return null;
};

const readRawBinaryBody = (req, maxBytes, limitLabel = 'Photo exceeds the 5MB upload limit. Please choose a smaller image.') =>
  new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    let settled = false;
    req.on('data', (chunk) => {
      if (settled) return;
      total += chunk.length;
      if (total > maxBytes) {
        settled = true;
        reject(new AppError(413, limitLabel, 'FILE_TOO_LARGE'));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!settled) resolve(Buffer.concat(chunks));
    });
    req.on('error', (err) => {
      if (!settled) reject(new AppError(400, err.message || 'Upload stream failed', 'UPLOAD_STREAM_ERROR'));
    });
  });

export async function handleStorageRoutes(req, res, url, send) {
  // Admin-only server-mediated upload for occasion & template assets (validates magic bytes & bucket)
  if (req.method === 'POST' && url === '/api/admin/storage/upload') {
    await requireAdmin(req);
    const bucket = sanitizeText(String(req.headers['x-bucket'] || ''));
    const allowedAdminBuckets = new Set(['occasion-assets', 'template-previews']);
    if (!allowedAdminBuckets.has(bucket)) {
      throw new AppError(400, 'Invalid admin upload bucket', 'VALIDATION_ERROR');
    }

    const declaredMime = String(req.headers['content-type'] || '')
      .split(';')[0]
      .trim()
      .toLowerCase();
    if (!ALLOWED_PHOTO_MIMES.has(declaredMime)) {
      throw new AppError(415, 'Unsupported image format. Upload JPG, PNG, WebP, or GIF.', 'INVALID_FILE_TYPE');
    }

    const buffer = await readRawBinaryBody(req, MAX_PHOTO_UPLOAD_BYTES);
    if (!buffer.length) {
      throw new AppError(400, 'Uploaded file is empty.', 'EMPTY_FILE');
    }

    const detectedMime = detectImageMimeFromBytes(buffer);
    if (!detectedMime || !ALLOWED_PHOTO_MIMES.has(detectedMime)) {
      throw new AppError(415, 'Invalid image file signature.', 'INVALID_FILE_SIGNATURE');
    }

    const rawName = sanitizeText(String(req.headers['x-file-name'] || 'asset.jpg'));
    const safeName = rawName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80) || 'asset.jpg';
    const objectPath = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}-${safeName}`;

    await supaStorageUpload(bucket, objectPath, buffer, detectedMime);
    const publicUrl = `${env.supabaseUrl}/storage/v1/object/public/${bucket}/${objectPath}`;
    return send(201, { url: publicUrl, publicUrl, bucket, objectPath, mimeType: detectedMime, sizeBytes: buffer.length });
  }

  // Issue a short-lived direct Supabase Storage signed upload URL (avoids buffering large videos in Node RAM)
  if (req.method === 'POST' && url === '/api/storage/signed-upload-url') {
    const user = await optionalAuth(req);
    const body = await readJsonBody(req);
    const guestToken = req.headers['x-guest-token'] || body.guestToken;
    const guestId = user ? null : verifyGuestToken(guestToken);

    if (!user && !guestId) {
      throw new AppError(401, 'Authentication or valid guest upload session required', 'UNAUTHORIZED');
    }

    const mimeType = String(body.mimeType || '').split(';')[0].trim().toLowerCase();
    const sizeBytes = Number(body.sizeBytes || 0);
    const isPhoto = ALLOWED_PHOTO_MIMES.has(mimeType);
    const isAudio = ALLOWED_AUDIO_MIMES.has(mimeType);
    const isVideo = ALLOWED_VIDEO_MIMES.has(mimeType);
    if (!isPhoto && !isAudio && !isVideo) {
      throw new AppError(415, `Unsupported upload MIME type: ${mimeType || 'unknown'}`, 'INVALID_FILE_TYPE');
    }

    const maxBytes = isVideo ? MAX_VIDEO_UPLOAD_BYTES : isAudio ? MAX_AUDIO_UPLOAD_BYTES : MAX_PHOTO_UPLOAD_BYTES;
    if (!Number.isFinite(sizeBytes) || sizeBytes <= 0 || sizeBytes > maxBytes) {
      throw new AppError(400, `File size must be between 1B and ${Math.round(maxBytes / (1024 * 1024))}MB`, 'INVALID_FILE_SIZE');
    }

    const rawName = sanitizeText(String(body.fileName || (isVideo ? 'video.mp4' : isAudio ? 'audio.mp3' : 'photo.jpg')));
    const safeName = rawName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80) || 'asset';
    const uniquePrefix = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
    const ownerPrefix = user ? user.id : `guests/${guestId}`;
    const folder = isVideo ? 'video' : isAudio ? 'voice' : 'photos';
    const objectPath = `${ownerPrefix}/${folder}/${uniquePrefix}-${safeName}`;

    const signed = await supaStorageCreateSignedUploadUrl('surprise-photos', objectPath);
    const publicUrl = `${env.supabaseUrl}/storage/v1/object/public/surprise-photos/${objectPath}`;
    return send(200, {
      ...signed,
      publicUrl,
      mimeType,
      maxBytes,
      guestId: guestId || null,
    });
  }

  // Issue or refresh a signed guest upload session token (no service_role exposed)
  if (req.method === 'POST' && url === '/api/storage/guest-session') {
    const body = await readJsonBody(req).catch(() => ({}));
    const existingToken = req.headers['x-guest-token'] || body.guestToken;
    const verifiedGuestId = verifyGuestToken(existingToken);
    const guestId = verifiedGuestId || `guest-${crypto.randomBytes(12).toString('hex')}`;
    const session = signGuestSession(guestId);
    return send(200, session);
  }

  // Server-mediated photo upload for both authenticated users and signed guest sessions
  if (req.method === 'POST' && url === '/api/storage/upload') {
    const user = await optionalAuth(req);
    const guestToken = req.headers['x-guest-token'];
    const guestId = user ? null : verifyGuestToken(guestToken);

    if (!user && !guestId) {
      throw new AppError(
        401,
        'Your upload session has expired. Please refresh and try uploading again.',
        'UNAUTHORIZED'
      );
    }

    const declaredMime = String(req.headers['content-type'] || '')
      .split(';')[0]
      .trim()
      .toLowerCase();
    if (!ALLOWED_PHOTO_MIMES.has(declaredMime)) {
      throw new AppError(
        415,
        'This image format is not supported. Please upload a JPG, PNG, WebP, or GIF image.',
        'INVALID_FILE_TYPE'
      );
    }

    const buffer = await readRawBinaryBody(req, MAX_PHOTO_UPLOAD_BYTES);
    if (!buffer.length) {
      throw new AppError(400, 'Selected photo file is empty.', 'EMPTY_FILE');
    }

    const detectedMime = detectImageMimeFromBytes(buffer);
    if (!detectedMime || !ALLOWED_PHOTO_MIMES.has(detectedMime)) {
      throw new AppError(
        415,
        'The selected file does not appear to be a valid JPG, PNG, WebP, or GIF image.',
        'INVALID_FILE_SIGNATURE'
      );
    }

    const rawName = sanitizeText(String(req.headers['x-file-name'] || 'photo.jpg'));
    const safeName = rawName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80) || 'photo.jpg';
    const uniquePrefix = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
    const ownerPrefix = user ? user.id : `guests/${guestId}`;
    const objectPath = `${ownerPrefix}/${uniquePrefix}-${safeName}`;
    const surpriseId = sanitizeText(String(req.headers['x-surprise-id'] || '')) || null;

    await supaStorageUpload('surprise-photos', objectPath, buffer, detectedMime, user?.accessToken || null);
    const publicUrl = `${env.supabaseUrl}/storage/v1/object/public/surprise-photos/${objectPath}`;

    // Best-effort asset tracking in surprise_assets for abandoned guest cleanup
    const assetRow = await supaRest('surprise_assets', {
      method: 'POST',
      token: user?.accessToken || null,
      prefer: 'return=representation',
      body: {
        user_id: user?.id || null,
        guest_session_id: guestId || null,
        surprise_id: surpriseId,
        bucket: 'surprise-photos',
        object_path: objectPath,
        public_url: publicUrl,
        mime_type: detectedMime,
        size_bytes: buffer.length,
      },
    }).catch(() => null);

    return send(201, {
      url: publicUrl,
      publicUrl,
      bucket: 'surprise-photos',
      objectPath,
      mimeType: detectedMime,
      sizeBytes: buffer.length,
      guestId: guestId || null,
      asset: assetRow?.[0] || null,
    });
  }

  // Server-mediated audio/video upload for Signature/Luxury templates (authenticated or signed guest session)
  if (req.method === 'POST' && url === '/api/storage/upload-media') {
    const user = await optionalAuth(req);
    const guestToken = req.headers['x-guest-token'];
    const guestId = user ? null : verifyGuestToken(guestToken);

    if (!user && !guestId) {
      throw new AppError(
        401,
        'Your upload session has expired. Please refresh and try uploading again.',
        'UNAUTHORIZED'
      );
    }

    const declaredMime = String(req.headers['content-type'] || '')
      .split(';')[0]
      .trim()
      .toLowerCase();
    const isAudio = ALLOWED_AUDIO_MIMES.has(declaredMime);
    const isVideo = ALLOWED_VIDEO_MIMES.has(declaredMime);

    if (!isAudio && !isVideo) {
      throw new AppError(
        415,
        'Unsupported media format. Upload MP3/WAV/M4A/OGG/WebM for audio or MP4/WebM/MOV for video.',
        'INVALID_FILE_TYPE'
      );
    }

    const maxBytes = isVideo ? MAX_VIDEO_UPLOAD_BYTES : MAX_AUDIO_UPLOAD_BYTES;
    const limitLabel = isVideo
      ? 'Video exceeds the 25MB upload limit. Please choose a smaller clip.'
      : 'Audio exceeds the 10MB upload limit. Please choose a smaller file.';
    const buffer = await readRawBinaryBody(req, maxBytes, limitLabel);
    if (!buffer.length) {
      throw new AppError(400, 'Selected media file is empty.', 'EMPTY_FILE');
    }

    // Verify actual file magic bytes (never trust Content-Type header alone)
    const detectedMime = isVideo
      ? detectVideoMimeFromBytes(buffer)
      : detectAudioFormatFromBytes(buffer);
    if (!detectedMime) {
      throw new AppError(
        415,
        isVideo
          ? 'The selected file does not appear to be a valid MP4, WebM, or MOV video.'
          : 'The selected file does not appear to be a valid MP3, WAV, M4A, OGG, AAC, or WebM audio file.',
        'INVALID_FILE_SIGNATURE'
      );
    }

    const rawName = sanitizeText(String(req.headers['x-file-name'] || (isVideo ? 'video.mp4' : 'voice.mp3')));
    const safeName = rawName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80) || (isVideo ? 'video.mp4' : 'voice.mp3');
    const uniquePrefix = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
    const ownerPrefix = user ? user.id : `guests/${guestId}`;
    const folder = isVideo ? 'video' : 'voice';
    const objectPath = `${ownerPrefix}/${folder}/${uniquePrefix}-${safeName}`;
    const surpriseId = sanitizeText(String(req.headers['x-surprise-id'] || '')) || null;

    await supaStorageUpload('surprise-photos', objectPath, buffer, detectedMime, user?.accessToken || null);
    const publicUrl = `${env.supabaseUrl}/storage/v1/object/public/surprise-photos/${objectPath}`;

    const assetRow = await supaRest('surprise_assets', {
      method: 'POST',
      token: user?.accessToken || null,
      prefer: 'return=representation',
      body: {
        user_id: user?.id || null,
        guest_session_id: guestId || null,
        surprise_id: surpriseId,
        bucket: 'surprise-photos',
        object_path: objectPath,
        public_url: publicUrl,
        mime_type: detectedMime,
        size_bytes: buffer.length,
      },
    }).catch(() => null);

    return send(201, {
      url: publicUrl,
      publicUrl,
      kind: folder,
      bucket: 'surprise-photos',
      objectPath,
      mimeType: detectedMime,
      sizeBytes: buffer.length,
      guestId: guestId || null,
      asset: assetRow?.[0] || null,
    });
  }

  // Validate & Register Uploaded Asset Metadata (blocks executables & invalid paths)
  if (req.method === 'POST' && url === '/api/storage/register-asset') {
    const user = await optionalAuth(req);
    const body = await readJsonBody(req);

    const bucket = sanitizeText(body.bucket || 'surprise-photos');
    const objectPath = sanitizeText(body.objectPath);
    const mimeType = sanitizeText(body.mimeType);
    const sizeBytes = Number(body.sizeBytes);

    if (!objectPath) throw new AppError(400, 'objectPath is required', 'VALIDATION_ERROR');
    validateUploadMetadata({ bucket, mimeType, sizeBytes, objectPath });

    // For custom audio uploads, enforce owner-scoped paths
    if (bucket === 'music-assets') {
      if (!isValidCustomAudioPath(objectPath)) {
        throw new AppError(400, 'Invalid music storage path. Expected custom/<owner>/<file>.mp3', 'VALIDATION_ERROR');
      }
      const userIsAdmin = user ? await isAdminUser(user) : false;
      if (objectPath.startsWith('library/') && !userIsAdmin) {
        throw new AppError(403, 'Only admins can register library music assets', 'FORBIDDEN');
      }
      if (objectPath.startsWith('custom/')) {
        const folderOwner = objectPath.split('/')[1];
        if (!user && !folderOwner.startsWith('guest-')) {
          throw new AppError(401, 'Authentication required for custom audio registration', 'UNAUTHORIZED');
        }
        if (user && folderOwner !== user.id && !folderOwner.startsWith('guest-') && !userIsAdmin) {
          throw new AppError(403, 'Cannot register audio asset under another user folder', 'FORBIDDEN');
        }
      }
    }

    const created = await supaRest('surprise_assets', {
      method: 'POST',
      token: user?.accessToken || null,
      prefer: 'return=representation',
      body: {
        user_id: user?.id || null,
        guest_session_id: sanitizeText(body.guestId || '') || null,
        surprise_id: body.surpriseId || null,
        bucket,
        object_path: objectPath,
        public_url: bucket === 'music-assets' ? '' : sanitizeText(body.publicUrl || ''),
        mime_type: mimeType,
        size_bytes: sizeBytes,
      },
    });

    return send(201, { asset: created?.[0] || null });
  }

  // Cleanup abandoned guest photo & custom audio uploads not linked to any surprise (Admin only)
  if (req.method === 'POST' && url === '/api/storage/cleanup-abandoned') {
    await requireAdmin(req);
    const body = await readJsonBody(req).catch(() => ({}));
    const olderThanHours = Math.max(1, Number(body.olderThanHours) || 24);
    const cutoffIso = new Date(Date.now() - olderThanHours * 3600 * 1000).toISOString();

    const orphanAudio = await supaRest(
      `surprise_assets?bucket=eq.music-assets&surprise_id=is.null&created_at=lt.${encodeURIComponent(cutoffIso)}&select=id,bucket,object_path,created_at`
    ).catch(() => []);

    const orphanPhotos = await supaRest(
      `surprise_assets?bucket=eq.surprise-photos&surprise_id=is.null&created_at=lt.${encodeURIComponent(cutoffIso)}&select=id,bucket,object_path,created_at`
    ).catch(() => []);

    const allOrphans = [...(orphanAudio || []), ...(orphanPhotos || [])];
    const deletedIds = [];
    for (const asset of allOrphans) {
      const pathStr = String(asset.object_path || '');
      const isAbandonedAudio = asset.bucket === 'music-assets' && pathStr.startsWith('custom/');
      const isAbandonedGuestPhoto = asset.bucket === 'surprise-photos' && pathStr.startsWith('guests/');
      if (!isAbandonedAudio && !isAbandonedGuestPhoto) continue;
      await supaStorageDelete(asset.bucket, pathStr).catch(() => {});
      await supaRest(`surprise_assets?id=eq.${encodeURIComponent(asset.id)}`, { method: 'DELETE' }).catch(() => {});
      deletedIds.push(asset.id);
    }

    return send(200, {
      scanned: allOrphans.length,
      deletedCount: deletedIds.length,
      deletedIds,
      cutoffIso,
    });
  }

  // Delete Asset (Ownership verified)
  if (req.method === 'DELETE' && url.startsWith('/api/storage/assets/')) {
    const user = await requireAuth(req);
    const assetId = url.split('/').pop();

    const rows = await supaRest(`surprise_assets?id=eq.${encodeURIComponent(assetId)}&select=*`, {
      token: user.accessToken,
    });
    const asset = rows?.[0];
    if (!asset) throw new AppError(404, 'Asset not found', 'NOT_FOUND');
    if (asset.user_id !== user.id) throw new AppError(403, 'Forbidden', 'FORBIDDEN');

    await supaStorageDelete(asset.bucket, asset.object_path);
    await supaRest(`surprise_assets?id=eq.${encodeURIComponent(assetId)}`, {
      method: 'DELETE',
      token: user.accessToken,
    });

    return send(200, { deleted: true });
  }

  return false;
}
