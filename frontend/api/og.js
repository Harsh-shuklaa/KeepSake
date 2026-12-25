import fs from 'fs';
import path from 'path';
import {
  buildDefaultOgMetadata,
  buildOgMetadata,
  decodeSlugSafe,
  evaluateSurpriseVisibility,
  fetchSurpriseFromSupabase,
  getSiteUrlFromReq,
  renderOgHtml,
} from './_ogHelpers.js';

let cachedIndexHtml = null;

async function loadIndexHtml(siteUrl) {
  if (cachedIndexHtml) return cachedIndexHtml;
  const candidates = [
    path.resolve(process.cwd(), 'dist/index.html'),
    path.resolve(process.cwd(), 'index.html'),
  ];
  for (const file of candidates) {
    try {
      if (fs.existsSync(file)) {
        const html = fs.readFileSync(file, 'utf8');
        // Prefer built dist HTML (has hashed assets), otherwise fetch deployed /index.html
        if (file.endsWith(path.join('dist', 'index.html'))) {
          cachedIndexHtml = html;
          return html;
        }
      }
    } catch {
      // continue
    }
  }

  try {
    const res = await fetch(`${siteUrl}/index.html`);
    if (res.ok) {
      const html = await res.text();
      if (html && /<\/head>/i.test(html)) {
        cachedIndexHtml = html;
        return html;
      }
    }
  } catch {
    // fall through to standalone HTML
  }
  return '';
}

export default async function handler(req, res) {
  const siteUrl = getSiteUrlFromReq(req);
  const rawSlug = req.query?.slug || '';
  const slug = decodeSlugSafe(Array.isArray(rawSlug) ? rawSlug[0] : rawSlug);
  const indexHtml = await loadIndexHtml(siteUrl);

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  if (!slug) {
    res.setHeader('Cache-Control', 'no-store');
    const meta = buildDefaultOgMetadata({
      siteUrl,
      title: 'Surprise Not Found — Keepsake',
      description: 'This surprise link is invalid or unavailable.',
    });
    return res.status(404).send(renderOgHtml(meta, { indexHtml, robotsNoIndex: true }));
  }

  try {
    const { row, occasionSlug } = await fetchSurpriseFromSupabase(slug);
    const visibility = evaluateSurpriseVisibility(row);

    if (!visibility.allowed) {
      res.setHeader('Cache-Control', 'no-store');
      const isExpired = visibility.reason === 'EXPIRED';
      const meta = buildDefaultOgMetadata({
        siteUrl,
        title: isExpired ? 'Surprise Expired — Keepsake' : 'Surprise Unavailable — Keepsake',
        description: isExpired
          ? 'This surprise link has expired.'
          : 'This surprise is private, unpublished, or no longer available.',
      });
      return res.status(visibility.status).send(renderOgHtml(meta, { indexHtml, robotsNoIndex: true }));
    }

    const meta = buildOgMetadata(row, { siteUrl, occasionSlug });
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    return res.status(200).send(renderOgHtml(meta, { indexHtml, robotsNoIndex: false }));
  } catch (err) {
    console.error('[OG] Failed to generate metadata:', err?.message || err);
    res.setHeader('Cache-Control', 'no-store');
    const meta = buildDefaultOgMetadata({ siteUrl });
    return res.status(200).send(renderOgHtml(meta, { indexHtml, robotsNoIndex: false }));
  }
}
