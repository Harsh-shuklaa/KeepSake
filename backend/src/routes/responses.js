import crypto from 'crypto';
import { env } from '../config/env.js';
import { AppError, readJsonBody } from '../lib/errors.js';
import { supaRest, supaStorageSignUrlsBatch, supaStorageUpload } from '../lib/supabaseAdmin.js';
import { requireAuth } from '../middleware/auth.js';
import { rateLimit } from '../middleware/rateLimit.js';
import { verifyUnlockToken } from '../lib/passcodeLimiter.js';
import {
  ALLOWED_VOICE_MIMES,
  VOICE_MIME_TO_EXT,
  detectAudioFormatFromBytes,
  validateRecipientResponsePayload,
} from '../validators/schemas.js';

const responseSubmitLimiter = rateLimit({ windowMs: 60_000, max: 20 });
const voiceUploadLimiter = rateLimit({ windowMs: 60_000, max: 10 });

const readRawBodyBuffer = (req, maxBytes) =>
  new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    let settled = false;

    req.on('data', (chunk) => {
      if (settled) return;
      total += chunk.length;
      if (total > maxBytes) {
        settled = true;
        reject(
          new AppError(
            413,
            `Voice note exceeds maximum allowed size (${Math.round((maxBytes / (1024 * 1024)) * 10) / 10}MB).`,
            'INVALID_FILE_SIZE'
          )
        );
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      resolve(Buffer.concat(chunks));
    });

    req.on('error', (err) => {
      if (settled) return;
      settled = true;
      reject(new AppError(400, err?.message || 'Failed to read audio upload', 'UPLOAD_ERROR'));
    });
  });

const getEligiblePublishedSurprise = async (req, slug, unlockTokenFromBody = '') => {
  const rows = await supaRest(
    `surprises?or=(slug.eq.${encodeURIComponent(slug)},id.eq.${encodeURIComponent(slug)})&select=id,slug,status,is_paid,publish_at,expires_at,password_hash,pin`
  );
  const row = rows?.[0];
  if (!row) throw new AppError(404, 'Surprise not found', 'NOT_FOUND');
  if (row.status !== 'published' || !row.is_paid) {
    throw new AppError(404, 'This surprise is not published', 'NOT_PUBLISHED');
  }
  if (row.publish_at && new Date(row.publish_at) > new Date()) {
    throw new AppError(403, 'This surprise is not yet available', 'NOT_YET_PUBLISHED');
  }
  if (row.expires_at && new Date(row.expires_at) < new Date()) {
    throw new AppError(410, 'This surprise link has expired', 'EXPIRED');
  }

  if (row.password_hash || row.pin) {
    const token = String(req.headers['x-unlock-token'] || unlockTokenFromBody || '').trim();
    if (!verifyUnlockToken(token, row.id)) {
      throw new AppError(401, 'Please unlock this surprise with the passcode first.', 'UNLOCK_REQUIRED');
    }
  }

  return row;
};

export async function handleResponseRoutes(req, res, url, send) {
  // Public config endpoint for voice recording limits
  if (req.method === 'GET' && url === '/api/public/response-config') {
    return send(200, {
      maxVoiceNoteBytes: env.maxVoiceNoteBytes,
      maxVoiceNoteSec: env.maxVoiceNoteSec,
      maxMessageLength: 1000,
    });
  }

  // Upload Voice Note to Private Storage Bucket (raw binary stream)
  if (req.method === 'POST' && /^\/api\/public\/surprises\/[^/]+\/voice-note$/.test(url)) {
    voiceUploadLimiter(req);
    const slug = url.split('/')[4];
    const surprise = await getEligiblePublishedSurprise(req, slug);

    const declaredMime = String(req.headers['content-type'] || '')
      .split(';')[0]
      .trim()
      .toLowerCase();

    if (declaredMime && !ALLOWED_VOICE_MIMES.has(declaredMime)) {
      throw new AppError(
        415,
        'Unsupported audio format. Please record using WebM, OGG, MP4/M4A, MP3, or WAV.',
        'INVALID_FILE_TYPE'
      );
    }

    const buffer = await readRawBodyBuffer(req, env.maxVoiceNoteBytes);
    if (!buffer || buffer.length === 0) {
      throw new AppError(400, 'Voice recording is empty. Please try recording again.', 'VALIDATION_ERROR');
    }

    // Verify actual file magic bytes (never trust client Content-Type alone)
    const detectedMime = detectAudioFormatFromBytes(buffer);
    if (!detectedMime) {
      throw new AppError(
        415,
        'The uploaded file does not appear to be a valid audio recording.',
        'INVALID_FILE_TYPE'
      );
    }

    const ext = VOICE_MIME_TO_EXT[detectedMime] || 'webm';
    const objectPath = `${surprise.id}/${Date.now()}-${crypto.randomUUID()}.${ext}`;

    await supaStorageUpload('recipient-voice-notes', objectPath, buffer, detectedMime);

    return send(201, {
      voiceStoragePath: objectPath,
      mimeType: detectedMime,
      sizeBytes: buffer.length,
    });
  }

  // Submit Recipient Reaction / Text Reply / Voice Note
  if (req.method === 'POST' && /^\/api\/public\/surprises\/[^/]+\/responses$/.test(url)) {
    responseSubmitLimiter(req);
    const slug = url.split('/')[4];
    const body = await readJsonBody(req);
    const surprise = await getEligiblePublishedSurprise(req, slug, body?.unlockToken);

    const validated = validateRecipientResponsePayload(body, {
      surpriseId: surprise.id,
      maxVoiceBytes: env.maxVoiceNoteBytes,
      maxVoiceSec: env.maxVoiceNoteSec,
    });

    const created = await supaRest('recipient_responses', {
      method: 'POST',
      prefer: 'return=representation',
      body: {
        surprise_id: surprise.id,
        response_type: validated.responseType,
        reaction: validated.reaction,
        message: validated.message,
        voice_storage_path: validated.voiceStoragePath,
        voice_mime_type: validated.voiceMimeType,
        voice_size_bytes: validated.voiceSizeBytes,
        voice_duration_sec: validated.voiceDurationSec,
        is_read: false,
      },
    });

    const row = Array.isArray(created) ? created[0] : created;
    if (!row?.id) {
      throw new AppError(502, 'Could not confirm your response was saved. Please try again.', 'SAVE_FAILED');
    }

    return send(201, {
      response: {
        id: row.id,
        responseType: row.response_type,
        reaction: row.reaction,
        message: row.message,
        hasVoiceNote: Boolean(row.voice_storage_path),
        createdAt: row.created_at,
      },
    });
  }

  // Sender Dashboard: List Responses for Logged-In User's Surprises (Paginated + Batched Signed URLs)
  if (req.method === 'GET' && url === '/api/responses') {
    const user = await requireAuth(req);
    const sp = new URL(req.url || '/', 'http://localhost').searchParams;
    const limit = Math.min(Math.max(Number(sp.get('limit') || 50), 1), 100);
    const offset = Math.max(Number(sp.get('offset') || 0), 0);

    const surprises = await supaRest(
      `surprises?user_id=eq.${encodeURIComponent(user.id)}&select=id,slug,title,receiver_name,config,occasion_id`
    );
    const ownedList = Array.isArray(surprises) ? surprises : [];
    if (ownedList.length === 0) {
      return send(200, { responses: [], unreadCount: 0, limit, offset });
    }

    const surpriseMap = new Map(ownedList.map((s) => [s.id, s]));
    const inFilter = ownedList.map((s) => encodeURIComponent(s.id)).join(',');
    const rows = await supaRest(
      `recipient_responses?surprise_id=in.(${inFilter})&order=created_at.desc&limit=${limit}&offset=${offset}&select=id,surprise_id,response_type,reaction,message,voice_storage_path,voice_mime_type,voice_size_bytes,voice_duration_sec,is_read,created_at`,
      { token: user.accessToken }
    );

    const responseRows = Array.isArray(rows) ? rows : [];
    const voicePaths = responseRows.map((r) => r.voice_storage_path).filter(Boolean);
    const signedUrlMap = voicePaths.length > 0
      ? await supaStorageSignUrlsBatch('recipient-voice-notes', voicePaths, 3600)
      : new Map();

    const enriched = responseRows.map((r) => {
      const s = surpriseMap.get(r.surprise_id);
      return {
        id: r.id,
        surpriseId: r.surprise_id,
        surpriseSlug: s?.slug || s?.id || r.surprise_id,
        surpriseTitle: s?.title || (s?.receiver_name ? `For ${s.receiver_name}` : 'Untitled Surprise'),
        receiverName: s?.receiver_name || '',
        occasion: s?.config?.occasion || 'surprise',
        responseType: r.response_type,
        reaction: r.reaction || null,
        message: r.message || null,
        hasVoiceNote: Boolean(r.voice_storage_path),
        voiceMimeType: r.voice_mime_type || null,
        voiceSizeBytes: r.voice_size_bytes || null,
        voiceDurationSec: r.voice_duration_sec ?? null,
        voicePlaybackUrl: r.voice_storage_path ? signedUrlMap.get(r.voice_storage_path) || null : null,
        isRead: Boolean(r.is_read),
        createdAt: r.created_at,
      };
    });

    const unreadCount = enriched.filter((item) => !item.isRead).length;
    return send(200, { responses: enriched, unreadCount, limit, offset });
  }

  // Sender Dashboard: Mark Response Read/Unread (Ownership verified)
  if (req.method === 'PATCH' && /^\/api\/responses\/[^/]+\/read$/.test(url)) {
    const user = await requireAuth(req);
    const responseId = url.split('/')[3];
    const body = await readJsonBody(req).catch(() => ({}));
    const isRead = body?.isRead !== undefined ? Boolean(body.isRead) : true;

    const existingRows = await supaRest(
      `recipient_responses?id=eq.${encodeURIComponent(responseId)}&select=id,surprise_id`,
      { token: user.accessToken }
    );
    const existing = existingRows?.[0];
    if (!existing) throw new AppError(404, 'Response not found', 'NOT_FOUND');

    const surpriseRows = await supaRest(
      `surprises?id=eq.${encodeURIComponent(existing.surprise_id)}&select=id,user_id`,
      { token: user.accessToken }
    );
    const surprise = surpriseRows?.[0];
    if (!surprise || surprise.user_id !== user.id) {
      throw new AppError(403, 'Forbidden', 'FORBIDDEN');
    }

    const updated = await supaRest(`recipient_responses?id=eq.${encodeURIComponent(responseId)}`, {
      method: 'PATCH',
      token: user.accessToken,
      prefer: 'return=representation',
      body: { is_read: isRead, updated_at: new Date().toISOString() },
    });

    const row = Array.isArray(updated) ? updated[0] : updated;
    return send(200, {
      id: row?.id || responseId,
      isRead: Boolean(row?.is_read ?? isRead),
    });
  }

  // Sender Dashboard: Mark All Responses Read
  if (req.method === 'POST' && url === '/api/responses/mark-all-read') {
    const user = await requireAuth(req);
    const surprises = await supaRest(
      `surprises?user_id=eq.${encodeURIComponent(user.id)}&select=id`
    );
    const ids = (Array.isArray(surprises) ? surprises : []).map((s) => s.id);
    if (ids.length === 0) return send(200, { updated: 0 });

    const inFilter = ids.map((id) => encodeURIComponent(id)).join(',');
    await supaRest(`recipient_responses?surprise_id=in.(${inFilter})&is_read=eq.false`, {
      method: 'PATCH',
      token: user.accessToken,
      body: { is_read: true, updated_at: new Date().toISOString() },
    });

    return send(200, { ok: true });
  }

  return false;
}
