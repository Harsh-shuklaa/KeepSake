import http from 'http';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { env, validateProductionEnv } from './src/config/env.js';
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

const limiter = rateLimit({ windowMs: 60_000, max: 120, namespace: 'global' });

const server = http.createServer(async (req, res) => {
  const start = Date.now();
  const requestId = req.headers['x-request-id']
    ? String(req.headers['x-request-id']).replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 64)
    : crypto.randomUUID();
  res.requestId = requestId;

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
    console.error(
      JSON.stringify({
        level: 'error',
        ts: new Date().toISOString(),
        requestId,
        method: req.method,
        path: pathname,
        status,
        code,
        error: err.message,
      })
    );
    if (!res.headersSent && !res.writableEnded) {
      return send(status, { error: message, code, ...(err.details ? { details: err.details } : {}) });
    }
  } finally {
    const ms = Date.now() - start;
    if (env.nodeEnv === 'production') {
      console.log(
        JSON.stringify({
          level: 'info',
          ts: new Date().toISOString(),
          requestId,
          method: req.method,
          path: pathname,
          status: res.statusCode,
          durationMs: ms,
        })
      );
    } else {
      console.log(`${req.method} ${pathname} - ${res.statusCode} (${ms}ms)`);
    }
  }
});

server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;

export { server };

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const envCheck = validateProductionEnv();
  if (!envCheck.valid) {
    console.error(
      JSON.stringify({
        level: 'fatal',
        ts: new Date().toISOString(),
        message: 'Invalid production environment configuration',
        issues: envCheck.issues,
      })
    );
    process.exit(1);
  }

  process.on('unhandledRejection', (reason) => {
    console.error(
      JSON.stringify({
        level: 'error',
        ts: new Date().toISOString(),
        event: 'unhandledRejection',
        error: reason?.message || String(reason),
      })
    );
  });

  process.on('uncaughtException', (err) => {
    console.error(
      JSON.stringify({
        level: 'fatal',
        ts: new Date().toISOString(),
        event: 'uncaughtException',
        error: err?.message || String(err),
      })
    );
    server.close(() => process.exit(1));
    setTimeout(() => process.exit(1), 5000).unref();
  });

  const shutdown = (signal) => {
    console.log(JSON.stringify({ level: 'info', ts: new Date().toISOString(), event: 'shutdown', signal }));
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 5000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  server.listen(env.port, () => {
    console.log(`🚀 Surprise SaaS Backend running on http://localhost:${env.port}`);
  });
}
