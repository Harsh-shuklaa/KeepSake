import crypto from 'crypto';
import { env } from '../config/env.js';
import { AppError } from './errors.js';

const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes
const UNLOCK_TOKEN_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

// Per (IP + slug) failed attempt state.
// Note: In multi-instance deployments, back this with the `public.passcode_attempts` table.
const attemptStore = new Map();
const MAX_ATTEMPT_ENTRIES = 10_000;

const pruneAttemptStore = (now) => {
  for (const [key, entry] of attemptStore.entries()) {
    const lockExpired = !entry.lockedUntil || entry.lockedUntil <= now;
    const windowExpired = now - entry.windowStart > WINDOW_MS;
    if (lockExpired && windowExpired) {
      attemptStore.delete(key);
    }
  }
  if (attemptStore.size > MAX_ATTEMPT_ENTRIES) {
    const excess = attemptStore.size - MAX_ATTEMPT_ENTRIES;
    let removed = 0;
    for (const key of attemptStore.keys()) {
      attemptStore.delete(key);
      removed += 1;
      if (removed >= excess) break;
    }
  }
};

export const getClientIp = (req) => {
  if (env.trustProxy) {
    const forwarded = req.headers['x-forwarded-for']?.split(',')[0]?.trim();
    if (forwarded) return forwarded;
  }
  return req.socket?.remoteAddress || 'unknown';
};

export const getUnlockTokenSecret = (secretOverride = null) => {
  const secret = (secretOverride !== null ? String(secretOverride) : String(env.unlockTokenSecret || '')).trim();
  if (!secret || Buffer.byteLength(secret, 'utf8') < 32) {
    throw new AppError(
      500,
      'Unlock token signing secret is not properly configured',
      'CONFIG_ERROR'
    );
  }
  return secret;
};

const getAttemptKey = (req, slug) =>
  crypto
    .createHash('sha256')
    .update(`${getClientIp(req)}::${String(slug || '').toLowerCase()}`)
    .digest('hex');

export function assertPasscodeNotLocked(req, slug) {
  const key = getAttemptKey(req, slug);
  const now = Date.now();
  const entry = attemptStore.get(key);
  if (!entry) return;

  if (entry.lockedUntil && entry.lockedUntil > now) {
    const retryAfterSec = Math.ceil((entry.lockedUntil - now) / 1000);
    throw new AppError(
      429,
      'Too many incorrect passcode attempts. Please wait before trying again or contact the sender.',
      'PASSCODE_LOCKED',
      { retryAfterSec, lockedUntil: new Date(entry.lockedUntil).toISOString() }
    );
  }

  if (now - entry.windowStart > WINDOW_MS) {
    attemptStore.delete(key);
  }
}

export function recordFailedPasscodeAttempt(req, slug) {
  const key = getAttemptKey(req, slug);
  const now = Date.now();
  if (attemptStore.size > MAX_ATTEMPT_ENTRIES) {
    pruneAttemptStore(now);
  }
  const current = attemptStore.get(key);

  let entry;
  if (!current || now - current.windowStart > WINDOW_MS) {
    entry = { failedCount: 1, windowStart: now, lockedUntil: null };
  } else {
    entry = {
      ...current,
      failedCount: current.failedCount + 1,
    };
  }

  if (entry.failedCount >= MAX_FAILED_ATTEMPTS) {
    entry.lockedUntil = now + LOCKOUT_MS;
  }

  attemptStore.set(key, entry);

  const remaining = Math.max(0, MAX_FAILED_ATTEMPTS - entry.failedCount);
  return {
    failedCount: entry.failedCount,
    remainingAttempts: remaining,
    lockedUntil: entry.lockedUntil ? new Date(entry.lockedUntil).toISOString() : null,
    retryAfterSec: entry.lockedUntil ? Math.ceil((entry.lockedUntil - now) / 1000) : 0,
  };
}

export function clearFailedPasscodeAttempts(req, slug) {
  attemptStore.delete(getAttemptKey(req, slug));
}

export function resetAllPasscodeAttemptsForTest() {
  attemptStore.clear();
}

export function createUnlockToken(surpriseId, secretOverride = null) {
  const secret = getUnlockTokenSecret(secretOverride);
  const expiresAt = Date.now() + UNLOCK_TOKEN_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ sid: String(surpriseId), exp: expiresAt })).toString('base64url');
  const sig = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyUnlockToken(token, expectedSurpriseId, secretOverride = null) {
  const secret = getUnlockTokenSecret(secretOverride);
  if (!token || typeof token !== 'string' || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed || parsed.sid !== String(expectedSurpriseId)) return false;
    if (!Number.isFinite(parsed.exp) || parsed.exp < Date.now()) return false;
    return true;
  } catch {
    return false;
  }
}
