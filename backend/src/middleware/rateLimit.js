import { AppError } from '../lib/errors.js';

const buckets = new Map();

export const rateLimit = ({ windowMs = 60_000, max = 100 } = {}) => {
  return (req) => {
    const ip =
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.socket?.remoteAddress ||
      'unknown';
    const now = Date.now();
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
