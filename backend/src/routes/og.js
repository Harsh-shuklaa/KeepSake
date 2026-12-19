import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from '../config/env.js';
import { supaRest } from '../lib/supabaseAdmin.js';
import {
  buildDefaultOgMetadata,
  buildOgMetadata,
  evaluateSurpriseVisibility,
  normalizeSiteUrl,
  renderFallbackOgPng,
  renderFallbackOgSvg,
  renderOgHtml,
} from '../lib/og.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const defaultDistIndex = path.resolve(__dirname, '../../../valentine/dist/index.html');

function readFrontendIndexHtml() {
  const candidate = env.frontendDistDir
    ? path.join(env.frontendDistDir, 'index.html')
    : defaultDistIndex;
  try {
    if (fs.existsSync(candidate)) {
      return fs.readFileSync(candidate, 'utf8');
    }
  } catch {
    // ignore read failures
  }
  return '';
}

function getRequestSiteUrl(req) {
  if (env.siteUrl) return normalizeSiteUrl(env.siteUrl);
  const forwardedHost = req.headers['x-forwarded-host'];
  const host = (Array.isArray(forwardedHost) ? forwardedHost[0] : forwardedHost) || req.headers.host || `localhost:${env.port}`;
  const forwardedProto = req.headers['x-forwarded-proto'];
  const proto = (Array.isArray(forwardedProto) ? forwardedProto[0] : forwardedProto) || '';
  if (proto === 'https' || proto === 'http') {
    return normalizeSiteUrl(`${proto}://${host}`);
  }
  return normalizeSiteUrl('', host);
}

function decodeSlugSafe(raw) {
  try {
    const decoded = decodeURIComponent(String(raw || '')).trim();
    if (!decoded || decoded.length > 120) return null;
    if (/[\0\r\n/\\]/.test(decoded)) return null;
    return decoded;
  } catch {
    return null;
  }
}

async function fetchSurpriseBySlug(slug, lookupFn = null) {
  if (typeof lookupFn === 'function') {
    return lookupFn(slug);
  }
  const rows = await supaRest(
    `surprises?or=(slug.eq.${encodeURIComponent(slug)},id.eq.${encodeURIComponent(slug)})&select=id,slug,sender_name,receiver_name,title,occasion_id,template_id,status,is_paid,photos,config,expires_at,publish_at,updated_at`
  );
  const row = rows?.[0] || null;
  if (!row) return { row: null, occasionSlug: '' };

  let occasionSlug = row.config?.occasion || '';
  if (!occasionSlug && row.occasion_id) {
    const occRows = await supaRest(
      `occasions?id=eq.${encodeURIComponent(row.occasion_id)}&select=slug`
    ).catch(() => []);
    if (occRows?.[0]?.slug) occasionSlug = occRows[0].slug;
  }
  return { row, occasionSlug };
}

function sendHtml(res, status, html, { cacheControl = 'no-store' } = {}) {
  if (res.headersSent || res.writableEnded) return true;
  res.writeHead(status, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': cacheControl,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  });
  res.end(html);
  return true;
}

function sendBinary(res, status, contentType, body, { cacheControl = 'no-store' } = {}) {
  if (res.headersSent || res.writableEnded) return true;
  res.writeHead(status, {
    'Content-Type': contentType,
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': cacheControl,
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(body);
  return true;
}

export async function handleOgRoutes(req, res, pathname, query, send, options = {}) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return false;
  }

  const lookupFn = options.lookupSurprise || null;

  // 1. JSON OG metadata endpoint: GET /api/og-meta/:slug
  const metaMatch = pathname.match(/^\/api\/og-meta\/([^/]+)$/);
  if (metaMatch) {
    const slug = decodeSlugSafe(metaMatch[1]);
    if (!slug) {
      return send(400, { error: 'Invalid slug', code: 'INVALID_SLUG' });
    }

    const siteUrl = getRequestSiteUrl(req);
    const { row, occasionSlug } = await fetchSurpriseBySlug(slug, lookupFn);
    const visibility = evaluateSurpriseVisibility(row);
    if (!visibility.allowed) {
      res.setHeader('Cache-Control', 'no-store');
      return send(visibility.status, {
        error: visibility.reason === 'EXPIRED' ? 'This surprise link has expired' : 'Surprise not found or unpublished',
        code: visibility.reason,
      });
    }

    const meta = buildOgMetadata(row, { siteUrl, occasionSlug });
    res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
    return send(200, { metadata: meta });
  }

  // 2. Dynamic branded fallback OG image endpoint: GET /api/og-image/:slug
  const imgMatch = pathname.match(/^\/api\/og-image\/([^/]+)$/);
  if (imgMatch) {
    const slug = decodeSlugSafe(imgMatch[1]);
    const format = String(query?.get?.('format') || 'png').toLowerCase();

    if (!slug) {
      if (format === 'svg') {
        const svg = renderFallbackOgSvg({});
        return sendBinary(res, 404, 'image/svg+xml; charset=utf-8', svg, { cacheControl: 'no-store' });
      }
      const png = renderFallbackOgPng({});
      return sendBinary(res, 404, 'image/png', png, { cacheControl: 'no-store' });
    }

    const { row, occasionSlug } = await fetchSurpriseBySlug(slug, lookupFn);
    const visibility = evaluateSurpriseVisibility(row);

    // Never expose sender/receiver names for unpublished, draft, deleted, or expired surprises
    if (!visibility.allowed) {
      if (format === 'svg') {
        const svg = renderFallbackOgSvg({});
        return sendBinary(res, visibility.status, 'image/svg+xml; charset=utf-8', svg, { cacheControl: 'no-store' });
      }
      const png = renderFallbackOgPng({});
      return sendBinary(res, visibility.status, 'image/png', png, { cacheControl: 'no-store' });
    }

    const occasion = occasionSlug || row.config?.occasion || 'default';
    if (format === 'svg') {
      const svg = renderFallbackOgSvg({
        senderName: row.sender_name || row.config?.senderName,
        receiverName: row.receiver_name || row.config?.receiverName,
        occasion,
      });
      return sendBinary(res, 200, 'image/svg+xml; charset=utf-8', svg, {
        cacheControl: 'public, max-age=300, stale-while-revalidate=600',
      });
    }

    const png = renderFallbackOgPng({ occasion });
    return sendBinary(res, 200, 'image/png', png, {
      cacheControl: 'public, max-age=300, stale-while-revalidate=600',
    });
  }

  // 3. Server-generated HTML with dynamic OG metadata: GET /s/:slug and /surprise/:slug
  const pageMatch = pathname.match(/^\/(?:s|surprise)\/([^/]+)$/);
  if (pageMatch) {
    const slug = decodeSlugSafe(pageMatch[1]);
    const siteUrl = getRequestSiteUrl(req);
    const indexHtml = options.indexHtml !== undefined ? options.indexHtml : readFrontendIndexHtml();

    if (!slug) {
      const meta = buildDefaultOgMetadata({
        siteUrl,
        title: 'Surprise Not Found — Keepsake',
        description: 'This surprise link is invalid or unavailable.',
      });
      return sendHtml(res, 404, renderOgHtml(meta, { indexHtml, robotsNoIndex: true }), {
        cacheControl: 'no-store',
      });
    }

    const { row, occasionSlug } = await fetchSurpriseBySlug(slug, lookupFn);
    const visibility = evaluateSurpriseVisibility(row);

    if (!visibility.allowed) {
      const isExpired = visibility.reason === 'EXPIRED';
      const meta = buildDefaultOgMetadata({
        siteUrl,
        title: isExpired ? 'Surprise Expired — Keepsake' : 'Surprise Unavailable — Keepsake',
        description: isExpired
          ? 'This surprise link has expired.'
          : 'This surprise is private, unpublished, or no longer available.',
      });
      return sendHtml(res, visibility.status, renderOgHtml(meta, { indexHtml, robotsNoIndex: true }), {
        cacheControl: 'no-store',
      });
    }

    const meta = buildOgMetadata(row, { siteUrl, occasionSlug });
    return sendHtml(res, 200, renderOgHtml(meta, { indexHtml, robotsNoIndex: false }), {
      cacheControl: 'public, max-age=300, stale-while-revalidate=600',
    });
  }

  return false;
}
