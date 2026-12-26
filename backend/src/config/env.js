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

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigins: (process.env.CORS_ORIGINS || '*')
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean),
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
  unlockTokenSecret: (
    process.env.UNLOCK_TOKEN_SECRET ||
    (process.env.NODE_ENV === 'production' ? '' : process.env.SUPABASE_SERVICE_ROLE_KEY || 'dev-unlock-token-secret')
  ).trim(),
};
