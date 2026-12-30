import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(__dirname, '../../.env');

if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

const normalizeUrl = (raw) => {
  if (!raw) return '';
  try {
    return new URL(raw.trim()).origin;
  } catch {
    return raw.trim().replace(/\/$/, '');
  }
};

const parseCorsOrigins = (raw, nodeEnv) => {
  const value = raw !== undefined ? raw : nodeEnv === 'production' ? '' : '*';
  return value
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);
};

const nodeEnv = (process.env.NODE_ENV || 'development').trim();

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  trustProxy: process.env.TRUST_PROXY === 'true' || process.env.TRUST_PROXY === '1',
  corsOrigins: parseCorsOrigins(process.env.CORS_ORIGINS, nodeEnv),
  supabaseUrl: normalizeUrl(process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL),
  supabaseAnonKey: (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim(),
  supabaseServiceKey: (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim(),
  razorpayKeyId: (process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID || '').trim(),
  razorpayKeySecret: (process.env.RAZORPAY_KEY_SECRET || '').trim(),
  razorpayWebhookSecret: (process.env.RAZORPAY_WEBHOOK_SECRET || '').trim(),
  siteUrl: normalizeUrl(process.env.PUBLIC_SITE_URL || process.env.SITE_URL || process.env.VITE_SITE_URL || ''),
  frontendDistDir: (process.env.FRONTEND_DIST_DIR || '').trim(),
  maxVoiceNoteBytes: Math.max(256 * 1024, Number(process.env.MAX_VOICE_NOTE_BYTES) || 5 * 1024 * 1024),
  maxVoiceNoteSec: Math.max(15, Number(process.env.MAX_VOICE_NOTE_SEC) || 120),
  founderCouponCode: (process.env.FOUNDER_COUPON_CODE || '').trim().toUpperCase(),
  founderEmail: (process.env.FOUNDER_EMAIL || '').trim().toLowerCase(),
  requestTimeoutMs: Math.max(1000, Number(process.env.REQUEST_TIMEOUT_MS) || 15_000),
  unlockTokenSecret: (
    process.env.UNLOCK_TOKEN_SECRET ||
    (nodeEnv === 'production' ? '' : 'dev-only-unlock-token-secret-do-not-use-in-prod-32b')
  ).trim(),
};

/**
 * Validates required environment variables for production startup.
 * Reports ONLY missing/invalid variable names — never prints secret values.
 */
export function validateProductionEnv(targetEnv = env) {
  const issues = [];
  if (targetEnv.nodeEnv !== 'production') {
    return { valid: true, issues };
  }

  const requiredStrings = [
    ['SUPABASE_URL', targetEnv.supabaseUrl],
    ['SUPABASE_SERVICE_ROLE_KEY', targetEnv.supabaseServiceKey],
    ['RAZORPAY_KEY_ID', targetEnv.razorpayKeyId],
    ['RAZORPAY_KEY_SECRET', targetEnv.razorpayKeySecret],
    ['RAZORPAY_WEBHOOK_SECRET', targetEnv.razorpayWebhookSecret],
    ['UNLOCK_TOKEN_SECRET', targetEnv.unlockTokenSecret],
    ['PUBLIC_SITE_URL', targetEnv.siteUrl],
  ];

  for (const [name, value] of requiredStrings) {
    if (!value || typeof value !== 'string' || !value.trim()) {
      issues.push(`${name} is required in production`);
    }
  }

  if (targetEnv.unlockTokenSecret && Buffer.byteLength(targetEnv.unlockTokenSecret, 'utf8') < 32) {
    issues.push('UNLOCK_TOKEN_SECRET must be at least 32 bytes in production');
  }

  if (!Array.isArray(targetEnv.corsOrigins) || targetEnv.corsOrigins.length === 0) {
    issues.push('CORS_ORIGINS is required in production');
  } else if (targetEnv.corsOrigins.includes('*')) {
    issues.push('CORS_ORIGINS must not contain "*" in production');
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}
