import http from 'http';
import { fileURLToPath } from 'url';
import { env } from './src/config/env.js';
import { AppError, sendJson } from './src/lib/errors.js';
import { rateLimit } from './src/middleware/rateLimit.js';
import { handleAuthRoutes } from './src/routes/auth.js';
import { handleCatalogRoutes } from './src/routes/catalog.js';
import { handleOccasionRoutes } from './src/routes/occasions.js';
import { handleTemplateRoutes } from './src/routes/templates.js';
import { handleSurpriseRoutes } from './src/routes/surprises.js';
import { handlePaymentRoutes } from './src/routes/payments.js';
import { handleStorageRoutes } from './src/routes/storage.js';
import { handleAdminRoutes } from './src/routes/admin.js';
import { handleOgRoutes } from './src/routes/og.js';
import { handleMusicRoutes } from './src/routes/music.js';
import { handleResponseRoutes } from './src/routes/responses.js';

const limiter = rateLimit({ windowMs: 60_000, max: 120 });

const server = http.createServer(async (req, res) => {
  const start = Date.now();
  const parsedUrl = new URL(req.url, `http://localhost:${env.port}`);
  const pathname = parsedUrl.pathname;
  const query = parsedUrl.searchParams;

  const origin = env.corsOrigins.includes('*')
    ? '*'
    : req.headers.origin && env.corsOrigins.includes(req.headers.origin)
      ? req.headers.origin
      : null;

  const send = (status, data) => sendJson(res, status, data, origin);

  if (req.method === 'OPTIONS') {
    return send(200, { ok: true });
  }

  try {
    limiter(req);

    if (req.method === 'GET' && (pathname === '/' || pathname === '/api/health')) {
      return send(200, {
        ok: true,
        service: 'surprise-saas-backend',
        env: env.nodeEnv,
        supabaseConfigured: Boolean(env.supabaseUrl && env.supabaseAnonKey),
        razorpayConfigured: Boolean(env.razorpayKeyId && env.razorpayKeySecret),
      });
    }

    const handled =
      (await handleOgRoutes(req, res, pathname, query, send)) ||
      (await handleAuthRoutes(req, res, pathname, send)) ||
      (await handleOccasionRoutes(req, res, pathname, query, send)) ||
      (await handleTemplateRoutes(req, res, pathname, query, send)) ||
      (await handleCatalogRoutes(req, res, pathname, query, send)) ||
      (await handleMusicRoutes(req, res, pathname, query, send)) ||
      (await handleSurpriseRoutes(req, res, pathname, send)) ||
      (await handleResponseRoutes(req, res, pathname, send)) ||
      (await handlePaymentRoutes(req, res, pathname, send)) ||
      (await handleStorageRoutes(req, res, pathname, send)) ||
      (await handleAdminRoutes(req, res, pathname, query, send));

    if (handled === false && !res.headersSent) {
      return send(404, { error: 'Route not found', code: 'NOT_FOUND' });
    }
  } catch (err) {
    const status = err instanceof AppError ? err.status : 500;
    const code = err instanceof AppError ? err.code : 'INTERNAL_ERROR';
    const message = status >= 500 && env.nodeEnv === 'production' ? 'Internal server error' : err.message;
    console.error(`[ERROR] ${req.method} ${pathname} -> ${status} (${code}): ${err.message}`);
    if (!res.headersSent && !res.writableEnded) {
      return send(status, { error: message, code, ...(err.details ? { details: err.details } : {}) });
    }
  } finally {
    const ms = Date.now() - start;
    console.log(`${req.method} ${pathname} - ${res.statusCode} (${ms}ms)`);
  }
});

export { server };

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  server.listen(env.port, () => {
    console.log(`🚀 Surprise SaaS Backend running on http://localhost:${env.port}`);
  });
}
