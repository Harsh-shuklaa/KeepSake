import zlib from 'zlib';

export const SITE_NAME = 'Keepsake';
export const DEFAULT_DESCRIPTION = 'A little surprise made with love. Open to discover it.';
export const DEFAULT_SITE_TITLE = 'Keepsake — Personalized Digital Surprises';
export const DEFAULT_SITE_DESCRIPTION =
  'Create beautiful, personalized digital surprises with photos, music, letters, and interactive reveals. Share instantly via WhatsApp.';
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isLocalHost(hostname) {
  const h = String(hostname || '').toLowerCase();
  return h === 'localhost' || h === '127.0.0.1' || h === '0.0.0.0' || h.endsWith('.local');
}

export function normalizeSiteUrl(rawUrl, fallbackHost = 'localhost:5173') {
  const candidate = (rawUrl || '').trim();
  if (candidate) {
    try {
      const parsed = new URL(candidate);
      if (!isLocalHost(parsed.hostname) && parsed.protocol === 'http:') {
        parsed.protocol = 'https:';
      }
      return parsed.origin;
    } catch {
      // fall through
    }
  }
  const host = String(fallbackHost || 'localhost:5173').trim();
  const protocol = isLocalHost(host.split(':')[0]) ? 'http' : 'https';
  return `${protocol}://${host}`;
}

export function getSiteUrlFromReq(req) {
  const configured = process.env.PUBLIC_SITE_URL || process.env.SITE_URL || process.env.VITE_SITE_URL || '';
  if (configured) return normalizeSiteUrl(configured);
  const forwardedHost = req.headers?.['x-forwarded-host'];
  const host = (Array.isArray(forwardedHost) ? forwardedHost[0] : forwardedHost) || req.headers?.host || '';
  const forwardedProto = req.headers?.['x-forwarded-proto'];
  const proto = (Array.isArray(forwardedProto) ? forwardedProto[0] : forwardedProto) || '';
  if (host && (proto === 'https' || proto === 'http')) {
    return normalizeSiteUrl(`${proto}://${host}`);
  }
  return normalizeSiteUrl('', host || 'localhost:5173');
}

export function decodeSlugSafe(raw) {
  try {
    const decoded = decodeURIComponent(String(raw || '')).trim();
    if (!decoded || decoded.length > 120) return null;
    if (/[\0\r\n/\\]/.test(decoded)) return null;
    return decoded;
  } catch {
    return null;
  }
}

export function normalizeOccasionKey(rawOccasion) {
  const val = String(rawOccasion || '').toLowerCase().trim();
  if (!val) return 'default';
  if (val.includes('valentine')) return 'valentines-day';
  if (val.includes('birthday') || val.includes('bday')) return 'birthday';
  if (val.includes('anniversary') || val.includes('anniv')) return 'anniversary';
  if (val.includes('best-friend') || val.includes('bestfriend') || val.includes('best friend') || val.includes('friendship') || val.includes('bestie')) {
    return 'best-friend';
  }
  if (val.includes('apology') || val.includes('sorry')) return 'apology';
  return 'default';
}

const OCCASION_LABELS = {
  'valentines-day': "Valentine's Day",
  birthday: 'Birthday',
  anniversary: 'Anniversary',
  'best-friend': 'Best Friend',
  apology: 'Apology',
  default: 'Special Surprise',
};

const OCCASION_PALETTES = {
  'valentines-day': { start: [255, 228, 232], end: [244, 114, 152], accent: [190, 24, 93], hexStart: '#ffe4e8', hexEnd: '#f47298', hexAccent: '#be185d' },
  birthday: { start: [255, 243, 214], end: [251, 176, 108], accent: [194, 65, 12], hexStart: '#fff3d6', hexEnd: '#fbb06c', hexAccent: '#c2410c' },
  anniversary: { start: [253, 236, 234], end: [222, 138, 148], accent: [136, 19, 55], hexStart: '#fdecea', hexEnd: '#de8a94', hexAccent: '#881337' },
  'best-friend': { start: [232, 240, 255], end: [167, 139, 250], accent: [91, 33, 182], hexStart: '#e8f0ff', hexEnd: '#a78bfa', hexAccent: '#5b21b6' },
  apology: { start: [245, 240, 244], end: [216, 180, 194], accent: [112, 26, 56], hexStart: '#f5f0f4', hexEnd: '#d8b4c2', hexAccent: '#701a38' },
  default: { start: [255, 241, 242], end: [242, 166, 184], accent: [159, 18, 57], hexStart: '#fff1f2', hexEnd: '#f2a6b8', hexAccent: '#9f1239' },
};

function cleanDisplayText(raw, maxLen = 60) {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

export function buildPersonalizedTitle({ senderName, receiverName, occasion }) {
  const sender = cleanDisplayText(senderName, 50);
  const receiver = cleanDisplayText(receiverName, 50);
  const occKey = normalizeOccasionKey(occasion);

  if (occKey === 'birthday') {
    if (sender && receiver) return `${sender} made a Birthday surprise for ${receiver} 🎂`;
    if (receiver) return `A Birthday surprise made for ${receiver} 🎂`;
    if (sender) return `${sender} made a Birthday surprise for you 🎂`;
    return 'Someone made a Birthday surprise for you 🎂';
  }
  if (occKey === 'anniversary') {
    if (sender && receiver) return `${sender} created a special anniversary surprise for ${receiver} ❤️`;
    if (receiver) return `A special anniversary surprise for ${receiver} ❤️`;
    if (sender) return `${sender} created a special anniversary surprise ❤️`;
    return 'Someone created a special anniversary surprise for you ❤️';
  }
  if (occKey === 'best-friend') {
    if (sender && receiver) return `A special surprise from ${sender} for ${receiver} 🥳`;
    if (receiver) return `A special best friend surprise for ${receiver} 🥳`;
    if (sender) return `A special surprise from ${sender} 🥳`;
    return 'Someone made a special surprise for you 🥳';
  }
  if (occKey === 'valentines-day') {
    if (sender && receiver) return `${sender} made a Valentine surprise for ${receiver} ❤️`;
    if (receiver) return `A Valentine surprise made for ${receiver} ❤️`;
    if (sender) return `${sender} made a Valentine surprise for you ❤️`;
    return 'Someone made a Valentine surprise for you ❤️';
  }
  if (occKey === 'apology') {
    if (sender) return `A heartfelt surprise from ${sender} ❤️`;
    if (receiver) return `A heartfelt surprise for ${receiver} ❤️`;
    return 'A heartfelt surprise made for you ❤️';
  }
  if (sender && receiver) return `${sender} made a special surprise for ${receiver} ❤️`;
  if (receiver) return `A special surprise for ${receiver} ❤️`;
  if (sender) return `A special surprise from ${sender} ❤️`;
  return 'Someone made a special surprise for you ❤️';
}

export function isPublicCrawlerSafeImageUrl(rawUrl, siteUrl = '') {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || /^(data:|blob:|javascript:|vbscript:)/i.test(trimmed)) return null;

  let parsed;
  try {
    if (trimmed.startsWith('/')) {
      if (!siteUrl) return null;
      parsed = new URL(trimmed, siteUrl);
    } else {
      parsed = new URL(trimmed);
    }
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;

  const lowerPath = parsed.pathname.toLowerCase();
  const queryKeys = Array.from(parsed.searchParams.keys()).map((k) => k.toLowerCase());
  const isSignedPath = lowerPath.includes('/object/sign/') || lowerPath.includes('/sign/');
  const isSignedQuery = queryKeys.some((k) =>
    ['token', 'signature', 'x-amz-signature', 'x-amz-expires', 'x-amz-credential', 'expires', 'exp', 'sig'].includes(k)
  );
  if (isSignedPath || isSignedQuery) return null;

  if (!isLocalHost(parsed.hostname) && parsed.protocol === 'http:') {
    parsed.protocol = 'https:';
  }
  return parsed.toString();
}

function extractPhotoUrl(item) {
  if (typeof item === 'string') return item;
  if (item && typeof item === 'object') {
    return item.src || item.url || item.photoUrl || item.image || item.publicUrl || '';
  }
  return '';
}

export function resolveOgImageUrl(surprise, { siteUrl, slug }) {
  const config = surprise?.config && typeof surprise.config === 'object' ? surprise.config : {};
  const content = config.content && typeof config.content === 'object' ? config.content : {};
  const tplContent = config.templateContent && typeof config.templateContent === 'object' ? config.templateContent : {};

  const candidates = [
    config.ogImage,
    config.og_image,
    config.coverImage,
    config.cover_image,
    config.heroImage,
    content.coverImage,
    content.heroImage,
    tplContent.coverImage,
    tplContent.heroImage,
    ...(Array.isArray(surprise?.photos) ? surprise.photos.map(extractPhotoUrl) : []),
    ...(Array.isArray(config.photos) ? config.photos.map(extractPhotoUrl) : []),
    ...(Array.isArray(content.photos) ? content.photos.map(extractPhotoUrl) : []),
  ];

  if (Array.isArray(config.sections)) {
    for (const sec of config.sections) {
      if (sec?.type === 'hero' && sec.image) candidates.push(sec.image);
      if (sec?.type === 'hero' && sec.photoUrl) candidates.push(sec.photoUrl);
      if (sec?.type === 'gallery' && Array.isArray(sec.photos)) {
        candidates.push(...sec.photos.map(extractPhotoUrl));
      }
    }
  }

  for (const candidate of candidates) {
    const safeUrl = isPublicCrawlerSafeImageUrl(candidate, siteUrl);
    if (safeUrl) return { url: safeUrl, isFallback: false };
  }

  const safeSlug = encodeURIComponent(slug || surprise?.slug || surprise?.id || 'default');
  return { url: `${siteUrl}/api/og-image/${safeSlug}`, isFallback: true };
}

export function evaluateSurpriseVisibility(row) {
  if (!row) return { allowed: false, status: 404, reason: 'NOT_FOUND' };
  if (row.status !== 'published' || !row.is_paid) return { allowed: false, status: 404, reason: 'NOT_PUBLISHED' };
  if (row.expires_at && new Date(row.expires_at) < new Date()) return { allowed: false, status: 410, reason: 'EXPIRED' };
  return { allowed: true, status: 200, reason: 'OK' };
}

export function buildOgMetadata(row, { siteUrl, occasionSlug = '' } = {}) {
  const canonicalSlug = row?.slug || row?.id || '';
  const resolvedSiteUrl = normalizeSiteUrl(siteUrl);
  const occasionKey = normalizeOccasionKey(occasionSlug || row?.config?.occasion || '');
  const canonicalUrl = `${resolvedSiteUrl}/s/${encodeURIComponent(canonicalSlug)}`;
  const title = buildPersonalizedTitle({
    senderName: row?.sender_name || row?.config?.senderName,
    receiverName: row?.receiver_name || row?.config?.receiverName,
    occasion: occasionKey,
  });
  const image = resolveOgImageUrl(row, { siteUrl: resolvedSiteUrl, slug: canonicalSlug });

  return {
    slug: canonicalSlug,
    occasion: occasionKey,
    title,
    description: DEFAULT_DESCRIPTION,
    type: 'website',
    url: canonicalUrl,
    siteName: SITE_NAME,
    image: image.url,
    imageWidth: OG_IMAGE_WIDTH,
    imageHeight: OG_IMAGE_HEIGHT,
    twitterCard: 'summary_large_image',
    twitterTitle: title,
    twitterDescription: DEFAULT_DESCRIPTION,
    twitterImage: image.url,
  };
}

export function buildDefaultOgMetadata({ siteUrl, title, description } = {}) {
  const resolvedSiteUrl = normalizeSiteUrl(siteUrl);
  const safeTitle = title || DEFAULT_SITE_TITLE;
  const safeDescription = description || DEFAULT_SITE_DESCRIPTION;
  const fallbackImage = `${resolvedSiteUrl}/og-default.png`;
  return {
    title: safeTitle,
    description: safeDescription,
    type: 'website',
    url: resolvedSiteUrl,
    siteName: SITE_NAME,
    image: fallbackImage,
    imageWidth: OG_IMAGE_WIDTH,
    imageHeight: OG_IMAGE_HEIGHT,
    twitterCard: 'summary_large_image',
    twitterTitle: safeTitle,
    twitterDescription: safeDescription,
    twitterImage: fallbackImage,
  };
}

export function renderOgHtml(meta, { indexHtml = '', robotsNoIndex = false } = {}) {
  const metaBlock = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    `<link rel="canonical" href="${escapeHtml(meta.url)}" />`,
    `<meta property="og:type" content="${escapeHtml(meta.type || 'website')}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:image" content="${escapeHtml(meta.image)}" />`,
    `<meta property="og:url" content="${escapeHtml(meta.url)}" />`,
    `<meta property="og:site_name" content="${escapeHtml(meta.siteName || SITE_NAME)}" />`,
    `<meta property="og:image:width" content="${escapeHtml(meta.imageWidth || OG_IMAGE_WIDTH)}" />`,
    `<meta property="og:image:height" content="${escapeHtml(meta.imageHeight || OG_IMAGE_HEIGHT)}" />`,
    `<meta name="twitter:card" content="${escapeHtml(meta.twitterCard || 'summary_large_image')}" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.twitterTitle || meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.twitterDescription || meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(meta.twitterImage || meta.image)}" />`,
    ...(robotsNoIndex ? ['<meta name="robots" content="noindex, nofollow" />'] : []),
  ].join('\n    ');

  if (indexHtml && /<\/head>/i.test(indexHtml)) {
    const cleaned = indexHtml
      .replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, '')
      .replace(/<meta\b[^>]*name=["'](?:description|twitter:[^"']+)["'][^>]*\/?>/gi, '')
      .replace(/<meta\b[^>]*property=["']og:[^"']+["'][^>]*\/?>/gi, '')
      .replace(/<link\b[^>]*rel=["']canonical["'][^>]*\/?>/gi, '');
    return cleaned.replace(/<\/head>/i, `    ${metaBlock}\n  </head>`);
  }

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    ${metaBlock}
  </head>
  <body>
    <main style="font-family: system-ui, sans-serif; max-width: 560px; margin: 12vh auto; padding: 24px; text-align: center;">
      <h1 style="font-size: 24px; color: #1f2937;">${escapeHtml(meta.title)}</h1>
      <p style="font-size: 15px; color: #6b7280; margin: 12px 0 24px;">${escapeHtml(meta.description)}</p>
      <a href="${escapeHtml(meta.url)}" style="display: inline-block; padding: 12px 24px; border-radius: 12px; background: #1f2937; color: #ffffff; text-decoration: none; font-weight: 600;">Open Surprise</a>
    </main>
  </body>
</html>`;
}

export async function fetchSurpriseFromSupabase(slug) {
  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim().replace(/\/$/, '');
  const apiKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim();
  if (!supabaseUrl || !apiKey) {
    return { row: null, occasionSlug: '', configured: false };
  }

  let origin = supabaseUrl;
  try {
    origin = new URL(supabaseUrl).origin;
  } catch {
    // keep trimmed value
  }

  const headers = { apikey: apiKey, Authorization: `Bearer ${apiKey}` };
  const queryUrl = `${origin}/rest/v1/surprises?or=(slug.eq.${encodeURIComponent(slug)},id.eq.${encodeURIComponent(slug)})&select=id,slug,sender_name,receiver_name,title,occasion_id,status,is_paid,photos,config,expires_at`;
  const res = await fetch(queryUrl, { headers });
  if (!res.ok) return { row: null, occasionSlug: '', configured: true };

  const rows = await res.json().catch(() => []);
  const row = Array.isArray(rows) ? rows[0] || null : null;
  if (!row) return { row: null, occasionSlug: '', configured: true };

  let occasionSlug = row.config?.occasion || '';
  if (!occasionSlug && row.occasion_id) {
    const occRes = await fetch(
      `${origin}/rest/v1/occasions?id=eq.${encodeURIComponent(row.occasion_id)}&select=slug`,
      { headers }
    ).catch(() => null);
    if (occRes?.ok) {
      const occRows = await occRes.json().catch(() => []);
      if (occRows?.[0]?.slug) occasionSlug = occRows[0].slug;
    }
  }
  return { row, occasionSlug, configured: true };
}

export function renderFallbackOgSvg({ senderName = '', receiverName = '', occasion = 'default' } = {}) {
  const occKey = normalizeOccasionKey(occasion);
  const palette = OCCASION_PALETTES[occKey] || OCCASION_PALETTES.default;
  const label = OCCASION_LABELS[occKey] || OCCASION_LABELS.default;
  const sender = cleanDisplayText(senderName, 36);
  const receiver = cleanDisplayText(receiverName, 36);
  const headline = sender && receiver ? `${sender} → ${receiver}` : receiver ? `For ${receiver}` : sender ? `From ${sender}` : 'A Special Surprise';
  const subtitle = sender || receiver ? 'A little surprise made with love. Open to discover it.' : 'Personalized digital surprises made with love.';

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${OG_IMAGE_WIDTH}" height="${OG_IMAGE_HEIGHT}" viewBox="0 0 ${OG_IMAGE_WIDTH} ${OG_IMAGE_HEIGHT}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${palette.hexStart}" />
      <stop offset="100%" stop-color="${palette.hexEnd}" />
    </linearGradient>
  </defs>
  <rect width="${OG_IMAGE_WIDTH}" height="${OG_IMAGE_HEIGHT}" fill="url(#bg)" />
  <circle cx="140" cy="110" r="140" fill="#ffffff" fill-opacity="0.22" />
  <circle cx="1090" cy="540" r="190" fill="#ffffff" fill-opacity="0.18" />
  <rect x="88" y="84" width="1024" height="462" rx="36" fill="#ffffff" fill-opacity="0.92" />
  <rect x="460" y="138" width="280" height="44" rx="22" fill="${palette.hexStart}" />
  <text x="600" y="167" text-anchor="middle" font-family="Georgia, serif" font-size="20" font-weight="600" fill="${palette.hexAccent}">${escapeHtml(label)}</text>
  <text x="600" y="305" text-anchor="middle" font-family="Georgia, serif" font-size="60" font-weight="700" fill="#1f2937">${escapeHtml(headline)}</text>
  <text x="600" y="370" text-anchor="middle" font-family="system-ui, sans-serif" font-size="26" fill="#6b7280">${escapeHtml(subtitle)}</text>
  <text x="600" y="485" text-anchor="middle" font-family="Georgia, serif" font-size="24" font-weight="700" letter-spacing="4" fill="${palette.hexAccent}">KEEPSAKE</text>
</svg>`;
}

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC32_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function blendPixel(buf, offset, r, g, b, alpha) {
  const inv = 1 - alpha;
  buf[offset] = Math.round(buf[offset] * inv + r * alpha);
  buf[offset + 1] = Math.round(buf[offset + 1] * inv + g * alpha);
  buf[offset + 2] = Math.round(buf[offset + 2] * inv + b * alpha);
}

export function renderFallbackOgPng({ occasion = 'default' } = {}) {
  const W = OG_IMAGE_WIDTH;
  const H = OG_IMAGE_HEIGHT;
  const palette = OCCASION_PALETTES[normalizeOccasionKey(occasion)] || OCCASION_PALETTES.default;
  const [sr, sg, sb] = palette.start;
  const [er, eg, eb] = palette.end;
  const [ar, ag, ab] = palette.accent;
  const stride = W * 3 + 1;
  const raw = Buffer.alloc(stride * H);
  const cardLeft = 88, cardRight = W - 88, cardTop = 84, cardBottom = H - 84, cardRadius = 36;
  const hCx = W / 2, hCy = H / 2 - 20, hScale = 95;

  for (let y = 0; y < H; y++) {
    const rowStart = y * stride;
    raw[rowStart] = 0;
    const ty = y / (H - 1);
    for (let x = 0; x < W; x++) {
      const t = (x / (W - 1)) * 0.6 + ty * 0.4;
      const idx = rowStart + 1 + x * 3;
      raw[idx] = Math.round(sr + (er - sr) * t);
      raw[idx + 1] = Math.round(sg + (eg - sg) * t);
      raw[idx + 2] = Math.round(sb + (eb - sb) * t);
      if ((x - 140) ** 2 + (y - 110) ** 2 < 140 ** 2) blendPixel(raw, idx, 255, 255, 255, 0.22);
      if ((x - 1090) ** 2 + (y - 540) ** 2 < 190 ** 2) blendPixel(raw, idx, 255, 255, 255, 0.18);
      if (x >= cardLeft && x <= cardRight && y >= cardTop && y <= cardBottom) {
        let inside = true;
        const cx = x < cardLeft + cardRadius ? cardLeft + cardRadius : x > cardRight - cardRadius ? cardRight - cardRadius : x;
        const cy = y < cardTop + cardRadius ? cardTop + cardRadius : y > cardBottom - cardRadius ? cardBottom - cardRadius : y;
        if (cx !== x && cy !== y) inside = (x - cx) ** 2 + (y - cy) ** 2 <= cardRadius ** 2;
        if (inside) {
          blendPixel(raw, idx, 255, 255, 255, 0.9);
          const hx = (x - hCx) / hScale;
          const hy = -(y - hCy) / hScale;
          const eq = hx * hx + hy * hy - 1;
          if (eq * eq * eq - hx * hx * hy * hy * hy <= 0) blendPixel(raw, idx, ar, ag, ab, 0.92);
          if (y >= cardBottom - 62 && y <= cardBottom - 54 && x >= W / 2 - 90 && x <= W / 2 + 90) {
            blendPixel(raw, idx, ar, ag, ab, 0.65);
          }
        }
      }
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(raw, { level: 6 })),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}
