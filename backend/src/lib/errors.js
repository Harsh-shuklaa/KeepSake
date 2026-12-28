export class AppError extends Error {
  constructor(status, message, code = 'BAD_REQUEST', details = null) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const sendJson = (res, status, data, origin = '*') => {
  if (res.headersSent || res.writableEnded) {
    return true;
  }
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-razorpay-signature, x-razorpay-event-id, x-unlock-token, x-guest-token, x-guest-session, x-file-name, x-surprise-id, x-preview-mode',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  };
  if (origin) {
    headers['Access-Control-Allow-Origin'] = origin;
    if (origin !== '*') {
      headers['Vary'] = 'Origin';
    }
  }
  if (res.requestId) {
    headers['X-Request-Id'] = res.requestId;
  }
  res.writeHead(status, headers);
  res.end(JSON.stringify(data));
  return true;
};

export const fetchWithTimeout = async (url, options = {}, timeoutMs = 15_000) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error('Upstream request timed out')), timeoutMs);
  if (typeof timer.unref === 'function') timer.unref();
  try {
    return await fetch(url, {
      ...options,
      signal: options.signal || controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
};

export const readRawBody = (req, maxBytes = 1024 * 1024) =>
  new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new AppError(413, 'Request payload too large', 'PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });

export const readJsonBody = async (req) => {
  const raw = await readRawBody(req);
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    throw new AppError(400, 'Invalid JSON payload', 'INVALID_JSON');
  }
};

export const sanitizeText = (val) => {
  if (typeof val !== 'string') return '';
  return val.replace(/[<>]/g, '').trim();
};
