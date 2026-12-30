import { env } from '../config/env.js';
import { AppError } from '../lib/errors.js';

const buckets = new Map();
const MAX_BUCKETS = 10_000;

const pruneExpiredBuckets = (now) => {
  for (const [key, rec] of buckets.entries()) {
    if (now > rec.resetAt) buckets.delete(key);
  }
  // Hard cap to prevent unbounded memory growth under IP-flood attacks
  if (buckets.size > MAX_BUCKETS) {
    const excess = buckets.size - MAX_BUCKETS;
    let removed = 0;
    for (const key of buckets.keys()) {
      buckets.delete(key);
      removed += 1;
      if (removed >= excess) break;
    }
  }
};

const getRateLimitIp = (req) => {
  if (env.trustProxy) {
    const forwarded = req.headers['x-forwarded-for']?.split(',')[0]?.trim();
    if (forwarded) return forwarded;
  }
  return req.socket?.remoteAddress || 'unknown';
};

export const rateLimit = ({ windowMs = 60_000, max = 100, namespace = 'global' } = {}) => {
  let reqCount = 0;
  return (req, keySuffix = '') => {
    const ip = getRateLimitIp(req);
    const key = keySuffix ? `${namespace}:${ip}:${keySuffix}` : `${namespace}:${ip}`;
    const now = Date.now();
    reqCount += 1;
    if (reqCount % 200 === 0 || buckets.size > MAX_BUCKETS) {
      pruneExpiredBuckets(now);
    }

    const record = buckets.get(key) || { count: 0, resetAt: now + windowMs };

    if (now > record.resetAt) {
      record.count = 0;
      record.resetAt = now + windowMs;
    }

    record.count += 1;
    buckets.set(key, record);

    if (record.count > max) {
      throw new AppError(429, 'Too many requests, please slow down.', 'RATE_LIMITED');
    }
  };
};

export const resetRateLimitsForTest = () => {
  buckets.clear();
};
