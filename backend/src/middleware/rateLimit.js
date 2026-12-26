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

export const rateLimit = ({ windowMs = 60_000, max = 100 } = {}) => {
  let reqCount = 0;
  return (req) => {
    const ip =
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.socket?.remoteAddress ||
      'unknown';
    const now = Date.now();
    reqCount += 1;
    if (reqCount % 200 === 0 || buckets.size > MAX_BUCKETS) {
      pruneExpiredBuckets(now);
    }

    const record = buckets.get(ip) || { count: 0, resetAt: now + windowMs };

    if (now > record.resetAt) {
      record.count = 0;
      record.resetAt = now + windowMs;
    }

    record.count += 1;
    buckets.set(ip, record);

    if (record.count > max) {
      throw new AppError(429, 'Too many requests, please slow down.', 'RATE_LIMITED');
    }
  };
};
