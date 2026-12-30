import crypto from 'crypto';
import { AppError, sanitizeText } from '../lib/errors.js';
import { isBlockedDemoAudioUrl, MAX_CUSTOM_AUDIO_BYTES } from '../data/musicLibrary.js';

const ALLOWED_SECTION_TYPES = new Set([
  'hero',
  'personal_message',
  'gallery',
  'timeline',
  'letter',
  'reasons',
  'question',
  'gift_reveal',
  'countdown',
  'music',
  'final_message',
]);

const ALLOWED_UPLOAD_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'audio/mpeg',
  'audio/mp3',
  'audio/ogg',
  'audio/wav',
]);

export const validateEmail = (email) => {
  const clean = sanitizeText(email).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
    throw new AppError(400, 'Invalid email address', 'VALIDATION_ERROR');
  }
  return clean;
};

const sanitizeValue = (val, depth = 0) => {
  if (depth > 5) return null;
  if (typeof val === 'string') return sanitizeText(val);
  if (typeof val === 'boolean' || typeof val === 'number' || val === null) return val;
  if (Array.isArray(val)) {
    return val.map((item) => sanitizeValue(item, depth + 1));
  }
  if (val && typeof val === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(val)) {
      const cleanKey = sanitizeText(k);
      if (!cleanKey) continue;
      if (
        cleanKey === 'src' ||
        cleanKey === 'url' ||
        cleanKey === 'photoUrl' ||
        cleanKey === 'imageUrl' ||
        cleanKey === 'musicUrl' ||
        cleanKey === 'voiceMessageUrl'
      ) {
        out[cleanKey] = typeof v === 'string' ? v.trim() : '';
      } else {
        out[cleanKey] = sanitizeValue(v, depth + 1);
      }
    }
    return out;
  }
  return null;
};

export const sanitizeContentObject = (raw) => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  return sanitizeValue(raw, 0);
};

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const toUuidOrNull = (val) => (typeof val === 'string' && UUID_REGEX.test(val.trim()) ? val.trim() : null);

export const validateSurprisePayload = (body) => {
  const senderName = sanitizeText(body.senderName || body.sender_name);
  const receiverName = sanitizeText(body.receiverName || body.receiver_name);
  const title = sanitizeText(body.title || `A Special Surprise For ${receiverName}`);

  if (!senderName || senderName.length > 80) {
    throw new AppError(400, 'senderName is required (max 80 chars)', 'VALIDATION_ERROR');
  }
  if (!receiverName || receiverName.length > 80) {
    throw new AppError(400, 'receiverName is required (max 80 chars)', 'VALIDATION_ERROR');
  }

  const sections = Array.isArray(body.sections)
    ? body.sections
    : Array.isArray(body.config?.sections)
    ? body.config.sections
    : [];
  for (let i = 0; i < sections.length; i++) {
    const sec = sections[i];
    if (!sec || !ALLOWED_SECTION_TYPES.has(sec.type)) {
      throw new AppError(400, `Invalid section type at index ${i}`, 'VALIDATION_ERROR');
    }
  }

  const rawOccasionId = body.occasionId || body.occasion_id || null;
  const rawTemplateId = body.templateId || body.template_id || null;
  const occasionId = toUuidOrNull(rawOccasionId);
  const templateId = toUuidOrNull(rawTemplateId);
  const fallbackTemplateSlug = !templateId && typeof rawTemplateId === 'string' ? sanitizeText(rawTemplateId) : '';
  const fallbackOccasionSlug = !occasionId && typeof rawOccasionId === 'string' ? sanitizeText(rawOccasionId) : '';

  return {
    senderName,
    receiverName,
    title,
    occasionId,
    templateId,
    planId: body.planId || body.plan_id || 'basic',
    customSlug: body.slug ? sanitizeText(body.slug).toLowerCase().replace(/[^a-z0-9-]/g, '-') : null,
    password: body.password ? String(body.password) : null,
    passwordHint: sanitizeText(body.passwordHint || body.password_hint || '').slice(0, 160) || null,
    expiresAt: body.expiresAt || null,
    publishAt: body.publishAt || null,
    letter: Array.isArray(body.letter) ? body.letter.map(sanitizeText).filter(Boolean) : [],
    photos: Array.isArray(body.photos) ? body.photos : [],
    config: {
      receiverName,
      senderName,
      occasion: sanitizeText(body.occasion || body.config?.occasion || fallbackOccasionSlug || 'surprise'),
      templateSlug: sanitizeText(body.templateSlug || body.config?.templateSlug || fallbackTemplateSlug || body.layout || body.config?.layout || ''),
      theme: sanitizeText(body.theme || body.config?.theme || 'blush-rose'),
      layout: sanitizeText(body.layout || body.config?.layout || body.config?.templateLayout || ''),
      templateLayout: sanitizeText(body.config?.templateLayout || body.layout || body.config?.layout || ''),
      layoutArrangement: sanitizeText(body.config?.layoutArrangement || body.layoutArrangement || 'default'),
      typography: sanitizeText(body.typography || body.config?.typography || 'serif'),
      occasionDate: body.occasionDate || body.config?.occasionDate || null,
      relationshipStartDate: body.relationshipStartDate || body.config?.relationshipStartDate || null,
      musicPreference: sanitizeText(body.musicPreference || body.config?.musicPreference || ''),
      musicEnabled: Boolean(body.config?.musicEnabled),
      musicSource: ['none', 'builtin', 'custom'].includes(body.config?.musicSource)
        ? body.config.musicSource
        : (body.config?.musicStoragePath ? 'custom' : (body.config?.musicTrackId ? 'builtin' : 'none')),
      musicTrackId: sanitizeText(body.config?.musicTrackId || ''),
      musicStoragePath: sanitizeText(body.config?.musicStoragePath || ''),
      musicFileName: sanitizeText(body.config?.musicFileName || ''),
      musicDurationSec: Number.isFinite(Number(body.config?.musicDurationSec))
        ? Math.max(0, Number(body.config.musicDurationSec))
        : 0,
      musicUrl: (() => {
        const candidate = sanitizeText(body.musicUrl || body.config?.musicUrl || '');
        if (isBlockedDemoAudioUrl(candidate)) return '';
        return candidate;
      })(),
      content: sanitizeContentObject(body.content || body.config?.content || body.templateContent || body.config?.templateContent || {}),
      templateContent: sanitizeContentObject(body.templateContent || body.config?.templateContent || body.content || body.config?.content || {}),
      sections,
    },
  };
};

export const validateUploadMetadata = ({ bucket, mimeType, sizeBytes, objectPath = '' }) => {
  const allowedBuckets = new Set(['surprise-photos', 'template-previews', 'profile-images', 'music-assets', 'occasion-assets']);
  if (!allowedBuckets.has(bucket)) {
    throw new AppError(400, 'Invalid storage bucket', 'VALIDATION_ERROR');
  }
  if (!ALLOWED_UPLOAD_MIMES.has(mimeType)) {
    throw new AppError(400, `Unsupported file type: ${mimeType}`, 'INVALID_FILE_TYPE');
  }
  if (bucket === 'music-assets') {
    if (!['audio/mpeg', 'audio/mp3'].includes(mimeType)) {
      throw new AppError(400, 'Custom music uploads must be MP3 (audio/mpeg)', 'INVALID_FILE_TYPE');
    }
    if (objectPath && !String(objectPath).toLowerCase().endsWith('.mp3')) {
      throw new AppError(400, 'Custom music file extension must be .mp3', 'INVALID_FILE_TYPE');
    }
  }
  const maxBytes = bucket === 'music-assets' ? MAX_CUSTOM_AUDIO_BYTES : 5 * 1024 * 1024;
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0 || sizeBytes > maxBytes) {
    throw new AppError(400, `File size must be between 1B and ${maxBytes / (1024 * 1024)}MB`, 'INVALID_FILE_SIZE');
  }
};

export const hashPassword = (plain) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(plain, salt, 64).toString('hex');
  return `${salt}:${hash}`;
};

export const verifyPassword = (plain, stored) => {
  if (!stored || !stored.includes(':')) return false;
  const [salt, original] = stored.split(':');
  const derived = crypto.scryptSync(plain, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(derived, 'hex'), Buffer.from(original, 'hex'));
};

export const ALLOWED_REACTIONS = [
  'Loved it ❤️',
  'Thank you! 🥹',
  'Made me smile 😊',
  'Best surprise ever! 🎁',
  'I miss you too ❤️',
];

const ALLOWED_REACTION_SET = new Set(ALLOWED_REACTIONS);

export const ALLOWED_VOICE_MIMES = new Set([
  'audio/webm',
  'audio/ogg',
  'audio/mp4',
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-m4a',
]);

export const VOICE_MIME_TO_EXT = {
  'audio/webm': 'webm',
  'audio/ogg': 'ogg',
  'audio/mp4': 'mp4',
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/wav': 'wav',
  'audio/x-m4a': 'm4a',
};

/**
 * Inspect buffer magic bytes to verify the uploaded file is genuinely a supported audio format.
 * Returns normalized MIME type or null if unrecognized.
 */
export const detectAudioFormatFromBytes = (buf) => {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return null;
  // WebM / Matroska: 1A 45 DF A3
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) {
    return 'audio/webm';
  }
  // Ogg: "OggS"
  if (buf.subarray(0, 4).toString('ascii') === 'OggS') {
    return 'audio/ogg';
  }
  // WAV: "RIFF"...."WAVE"
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WAVE'
  ) {
    return 'audio/wav';
  }
  // MP4 / M4A: "ftyp" at offset 4
  if (buf.subarray(4, 8).toString('ascii') === 'ftyp') {
    return 'audio/mp4';
  }
  // MP3: "ID3" or frame sync FF Fx / FF Ex
  if (
    buf.subarray(0, 3).toString('ascii') === 'ID3' ||
    (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0)
  ) {
    return 'audio/mpeg';
  }
  return null;
};

export const MAX_RESPONSE_MESSAGE_LENGTH = 1000;

export const validateRecipientResponsePayload = (body = {}, { surpriseId, maxVoiceBytes, maxVoiceSec } = {}) => {
  const rawReaction = body.reaction ? String(body.reaction).trim() : '';
  const reaction = rawReaction || null;
  if (reaction && !ALLOWED_REACTION_SET.has(reaction)) {
    throw new AppError(400, 'Please select a valid reaction.', 'VALIDATION_ERROR');
  }

  const rawMessage = body.message !== undefined && body.message !== null ? sanitizeText(String(body.message)) : '';
  if (rawMessage.length > MAX_RESPONSE_MESSAGE_LENGTH) {
    throw new AppError(
      400,
      `Message must be ${MAX_RESPONSE_MESSAGE_LENGTH} characters or fewer.`,
      'VALIDATION_ERROR'
    );
  }
  const message = rawMessage || null;

  const voiceStoragePath = body.voiceStoragePath ? String(body.voiceStoragePath).trim() : null;
  const voiceMimeType = body.voiceMimeType ? String(body.voiceMimeType).split(';')[0].trim().toLowerCase() : null;
  const voiceSizeBytes =
    body.voiceSizeBytes !== undefined && body.voiceSizeBytes !== null && body.voiceSizeBytes !== ''
      ? Number(body.voiceSizeBytes)
      : null;
  const voiceDurationSec =
    body.voiceDurationSec !== undefined && body.voiceDurationSec !== null && body.voiceDurationSec !== ''
      ? Number(body.voiceDurationSec)
      : null;

  if (voiceStoragePath) {
    if (surpriseId && !voiceStoragePath.startsWith(`${surpriseId}/`)) {
      throw new AppError(400, 'Invalid voice note reference for this surprise.', 'VALIDATION_ERROR');
    }
    if (voiceStoragePath.includes('..') || !/^[a-zA-Z0-9._/-]+$/.test(voiceStoragePath)) {
      throw new AppError(400, 'Invalid voice note storage path.', 'VALIDATION_ERROR');
    }
    if (voiceMimeType && !ALLOWED_VOICE_MIMES.has(voiceMimeType)) {
      throw new AppError(400, 'Unsupported voice note audio format.', 'INVALID_FILE_TYPE');
    }
    if (maxVoiceBytes && voiceSizeBytes !== null && (!Number.isFinite(voiceSizeBytes) || voiceSizeBytes <= 0 || voiceSizeBytes > maxVoiceBytes)) {
      throw new AppError(400, 'Voice note exceeds the maximum allowed size.', 'INVALID_FILE_SIZE');
    }
    if (maxVoiceSec && voiceDurationSec !== null && (!Number.isFinite(voiceDurationSec) || voiceDurationSec < 0 || voiceDurationSec > maxVoiceSec + 2)) {
      throw new AppError(400, `Voice note exceeds maximum duration of ${maxVoiceSec} seconds.`, 'VALIDATION_ERROR');
    }
  }

  if (!reaction && !message && !voiceStoragePath) {
    throw new AppError(400, 'Please pick a reaction, write a message, or record a voice note.', 'VALIDATION_ERROR');
  }

  const kinds = [reaction ? 'reaction' : null, message ? 'message' : null, voiceStoragePath ? 'voice' : null].filter(Boolean);
  const responseType = kinds.length > 1 ? 'combined' : kinds[0];

  return {
    responseType,
    reaction,
    message,
    voiceStoragePath,
    voiceMimeType: voiceStoragePath ? voiceMimeType : null,
    voiceSizeBytes: voiceStoragePath ? voiceSizeBytes : null,
    voiceDurationSec: voiceStoragePath ? voiceDurationSec : null,
  };
};
