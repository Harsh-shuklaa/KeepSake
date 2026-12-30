import zlib from 'zlib';

export const SITE_NAME = 'Keepsake';
export const DEFAULT_DESCRIPTION = 'A little surprise made with love. Open to discover it.';
export const DEFAULT_SITE_TITLE = 'Keepsake — Personalized Digital Surprises';
export const DEFAULT_SITE_DESCRIPTION =
  'Create beautiful, personalized digital surprises with photos, music, letters, and interactive reveals. Share instantly via WhatsApp.';
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

/**
 * Escapes text for safe interpolation into HTML content and attribute values.
 */
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Normalizes a site origin URL (enforces HTTPS for non-localhost production hosts).
 */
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

function isLocalHost(hostname) {
  const h = String(hostname || '').toLowerCase();
  return h === 'localhost' || h === '127.0.0.1' || h === '0.0.0.0' || h.endsWith('.local');
}

/**
 * Validates and normalizes an occasion string to a canonical key.
 */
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
  'valentines-day': {
    start: [255, 228, 232],
    end: [244, 114, 152],
    accent: [190, 24, 93],
    hexStart: '#ffe4e8',
    hexEnd: '#f47298',
    hexAccent: '#be185d',
    emoji: '❤️',
  },
  birthday: {
    start: [255, 243, 214],
    end: [251, 176, 108],
    accent: [194, 65, 12],
    hexStart: '#fff3d6',
    hexEnd: '#fbb06c',
    hexAccent: '#c2410c',
    emoji: '🎂',
  },
  anniversary: {
    start: [253, 236, 234],
    end: [222, 138, 148],
    accent: [136, 19, 55],
    hexStart: '#fdecea',
    hexEnd: '#de8a94',
    hexAccent: '#881337',
    emoji: '❤️',
  },
  'best-friend': {
    start: [232, 240, 255],
    end: [167, 139, 250],
    accent: [91, 33, 182],
    hexStart: '#e8f0ff',
    hexEnd: '#a78bfa',
    hexAccent: '#5b21b6',
    emoji: '🥳',
  },
  apology: {
    start: [245, 240, 244],
    end: [216, 180, 194],
    accent: [112, 26, 56],
    hexStart: '#f5f0f4',
    hexEnd: '#d8b4c2',
    hexAccent: '#701a38',
    emoji: '❤️',
  },
  default: {
    start: [255, 241, 242],
    end: [242, 166, 184],
    accent: [159, 18, 57],
    hexStart: '#fff1f2',
    hexEnd: '#f2a6b8',
    hexAccent: '#9f1239',
    emoji: '✨',
  },
};

function cleanDisplayText(raw, maxLen = 60) {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

/**
 * Generates a personalized, safe OG title without exposing private messages.
 */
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

/**
 * Checks if an image URL is safe, public, permanent, and suitable for social crawlers.
 * Rejects data:, blob:, javascript:, and expiring/signed Supabase/S3 URLs.
 */
export function isPublicCrawlerSafeImageUrl(rawUrl, siteUrl = '') {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  // Reject inline/unsafe schemes
  if (/^(data:|blob:|javascript:|vbscript:)/i.test(trimmed)) return null;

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

  // Reject signed / temporary / expiring URLs
  const lowerPath = parsed.pathname.toLowerCase();
  const queryKeys = Array.from(parsed.searchParams.keys()).map((k) => k.toLowerCase());
  const isSignedPath = lowerPath.includes('/object/sign/') || lowerPath.includes('/sign/');
  const isSignedQuery = queryKeys.some((k) =>
    [
      'token',
      'signature',
      'x-amz-signature',
      'x-amz-expires',
      'x-amz-credential',
      'expires',
      'exp',
      'sig',
    ].includes(k)
  );
  if (isSignedPath || isSignedQuery) return null;

  // Upgrade HTTP to HTTPS for non-localhost hosts (required by WhatsApp/Facebook)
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

/**
 * Selects the best cover image for a published surprise.
 * Priority: dedicated OG image -> cover/hero image -> first suitable published photo -> dynamic fallback endpoint.
 */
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

  // Also check hero/gallery sections if present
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
    if (safeUrl) {
      return { url: safeUrl, isFallback: false };
    }
  }

  const safeSlug = encodeURIComponent(slug || surprise?.slug || surprise?.id || 'default');
  return {
    url: `${siteUrl}/api/og-image/${safeSlug}`,
    isFallback: true,
  };
}

/**
 * Checks if a surprise record is allowed to expose public OG metadata.
 */
export function evaluateSurpriseVisibility(row) {
  if (!row) {
    return { allowed: false, status: 404, reason: 'NOT_FOUND' };
  }
  if (row.status !== 'published' || !row.is_paid) {
    return { allowed: false, status: 404, reason: 'NOT_PUBLISHED' };
  }
  if (row.expires_at && new Date(row.expires_at) < new Date()) {
    return { allowed: false, status: 410, reason: 'EXPIRED' };
  }
  return { allowed: true, status: 200, reason: 'OK' };
}

/**
 * Builds complete, privacy-safe Open Graph metadata object for a published surprise.
 * Never includes private letters, messages, PINs, passwords, or creator emails.
 */
export function buildOgMetadata(row, { siteUrl, occasionSlug = '', slugOverride = '' } = {}) {
  const canonicalSlug = slugOverride || row?.slug || row?.id || '';
  const resolvedSiteUrl = normalizeSiteUrl(siteUrl);
  const occasionRaw = occasionSlug || row?.config?.occasion || '';
  const occasionKey = normalizeOccasionKey(occasionRaw);
  const canonicalUrl = `${resolvedSiteUrl}/s/${encodeURIComponent(canonicalSlug)}`;

  const title = buildPersonalizedTitle({
    senderName: row?.sender_name || row?.config?.senderName,
    receiverName: row?.receiver_name || row?.config?.receiverName,
    occasion: occasionKey,
  });

  const description = DEFAULT_DESCRIPTION;
  const image = resolveOgImageUrl(row, { siteUrl: resolvedSiteUrl, slug: canonicalSlug });

  return {
    slug: canonicalSlug,
    occasion: occasionKey,
    title,
    description,
    type: 'website',
    url: canonicalUrl,
    siteName: SITE_NAME,
    image: image.url,
    imageIsFallback: image.isFallback,
    imageWidth: OG_IMAGE_WIDTH,
    imageHeight: OG_IMAGE_HEIGHT,
    twitterCard: 'summary_large_image',
    twitterTitle: title,
    twitterDescription: description,
    twitterImage: image.url,
  };
}

/**
 * Builds safe generic metadata for unpublished, deleted, expired, or invalid slugs.
 */
export function buildDefaultOgMetadata({ siteUrl, title, description } = {}) {
  const resolvedSiteUrl = normalizeSiteUrl(siteUrl);
  const safeTitle = title || DEFAULT_SITE_TITLE;
  const safeDescription = description || DEFAULT_SITE_DESCRIPTION;
  const fallbackImage = `${resolvedSiteUrl}/og-default.png`;

  return {
    slug: '',
    occasion: 'default',
    title: safeTitle,
    description: safeDescription,
    type: 'website',
    url: resolvedSiteUrl,
    siteName: SITE_NAME,
    image: fallbackImage,
    imageIsFallback: true,
    imageWidth: OG_IMAGE_WIDTH,
    imageHeight: OG_IMAGE_HEIGHT,
    twitterCard: 'summary_large_image',
    twitterTitle: safeTitle,
    twitterDescription: safeDescription,
    twitterImage: fallbackImage,
  };
}

/**
 * Generates the HTML <meta> tags block for Open Graph and Twitter Cards.
 */
export function buildMetaTagsHtml(meta) {
  const lines = [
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
  ];
  return lines.join('\n    ');
}

/**
 * Injects dynamic OG meta tags into an existing SPA index.html (preserving all scripts/styles),
 * or renders a clean crawler-compatible standalone HTML document if indexHtml is not supplied.
 */
export function renderOgHtml(meta, { indexHtml = '', robotsNoIndex = false } = {}) {
  const metaBlock = [
    buildMetaTagsHtml(meta),
    ...(robotsNoIndex ? ['<meta name="robots" content="noindex, nofollow" />'] : []),
  ].join('\n    ');

  if (indexHtml && /<\/head>/i.test(indexHtml)) {
    // Strip existing title / description / canonical / og:* / twitter:* tags to avoid duplicates
    const cleaned = indexHtml
      .replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, '')
      .replace(/<meta\b[^>]*name=["'](?:description|twitter:[^"']+)["'][^>]*\/?>/gi, '')
      .replace(/<meta\b[^>]*property=["']og:[^"']+["'][^>]*\/?>/gi, '')
      .replace(/<link\b[^>]*rel=["']canonical["'][^>]*\/?>/gi, '')
      .replace(/\n\s*\n\s*(?=<\/head>)/i, '\n');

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

/**
 * Generates a branded 1200x630 SVG card (useful for previews and browsers).
 */
export function renderFallbackOgSvg({ senderName = '', receiverName = '', occasion = 'default' } = {}) {
  const occKey = normalizeOccasionKey(occasion);
  const palette = OCCASION_PALETTES[occKey] || OCCASION_PALETTES.default;
  const label = OCCASION_LABELS[occKey] || OCCASION_LABELS.default;
  const sender = cleanDisplayText(senderName, 36);
  const receiver = cleanDisplayText(receiverName, 36);

  const headline =
    sender && receiver
      ? `${sender} → ${receiver}`
      : receiver
        ? `For ${receiver}`
        : sender
          ? `From ${sender}`
          : 'A Special Surprise';

  const subtitle =
    sender || receiver
      ? 'A little surprise made with love. Open to discover it.'
      : 'Personalized digital surprises made with love.';

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${OG_IMAGE_WIDTH}" height="${OG_IMAGE_HEIGHT}" viewBox="0 0 ${OG_IMAGE_WIDTH} ${OG_IMAGE_HEIGHT}" role="img" aria-label="${escapeHtml(headline)}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${palette.hexStart}" />
      <stop offset="100%" stop-color="${palette.hexEnd}" />
    </linearGradient>
    <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="18" stdDeviation="24" flood-color="#1f2937" flood-opacity="0.14" />
    </filter>
  </defs>
  <rect width="${OG_IMAGE_WIDTH}" height="${OG_IMAGE_HEIGHT}" fill="url(#bg)" />
  <circle cx="140" cy="110" r="140" fill="#ffffff" fill-opacity="0.22" />
  <circle cx="1090" cy="540" r="190" fill="#ffffff" fill-opacity="0.18" />
  <rect x="88" y="84" width="1024" height="462" rx="36" fill="#ffffff" fill-opacity="0.92" filter="url(#shadow)" />
  <rect x="460" y="138" width="280" height="44" rx="22" fill="${palette.hexStart}" />
  <text x="600" y="167" text-anchor="middle" font-family="Georgia, serif" font-size="20" font-weight="600" fill="${palette.hexAccent}">${escapeHtml(label)}</text>
  <text x="600" y="305" text-anchor="middle" font-family="Georgia, serif" font-size="60" font-weight="700" fill="#1f2937">${escapeHtml(headline)}</text>
  <text x="600" y="370" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="26" fill="#6b7280">${escapeHtml(subtitle)}</text>
  <text x="600" y="485" text-anchor="middle" font-family="Georgia, serif" font-size="24" font-weight="700" letter-spacing="4" fill="${palette.hexAccent}">KEEPSAKE</text>
</svg>`;
}

// ---------- Pure-JS 1200x630 PNG generator (zero external dependencies) ----------
const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC32_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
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

/**
 * Generates (and caches per occasion) a valid 1200x630 PNG branded fallback image
 * for social crawlers (WhatsApp/Facebook/LinkedIn require PNG/JPEG rather than SVG).
 * Caching avoids running expensive synchronous zlib.deflateSync on every request.
 */
const fallbackOgPngCache = new Map();

export function renderFallbackOgPng({ occasion = 'default' } = {}) {
  const occKey = normalizeOccasionKey(occasion);
  if (fallbackOgPngCache.has(occKey)) {
    return fallbackOgPngCache.get(occKey);
  }
  const W = OG_IMAGE_WIDTH;
  const H = OG_IMAGE_HEIGHT;
  const palette = OCCASION_PALETTES[occKey] || OCCASION_PALETTES.default;
  const [sr, sg, sb] = palette.start;
  const [er, eg, eb] = palette.end;
  const [ar, ag, ab] = palette.accent;

  const stride = W * 3 + 1;
  const raw = Buffer.alloc(stride * H);

  const cardLeft = 88;
  const cardRight = W - 88;
  const cardTop = 84;
  const cardBottom = H - 84;
  const cardRadius = 36;

  // Heart center coordinates
  const hCx = W / 2;
  const hCy = H / 2 - 20;
  const hScale = 95;

  for (let y = 0; y < H; y++) {
    const rowStart = y * stride;
    raw[rowStart] = 0; // filter byte: None
    const ty = y / (H - 1);

    for (let x = 0; x < W; x++) {
      const tx = x / (W - 1);
      const t = (tx * 0.6 + ty * 0.4);
      const idx = rowStart + 1 + x * 3;

      // Diagonal gradient background
      raw[idx] = Math.round(sr + (er - sr) * t);
      raw[idx + 1] = Math.round(sg + (eg - sg) * t);
      raw[idx + 2] = Math.round(sb + (eb - sb) * t);

      // Soft decorative bokeh circles
      const d1 = (x - 140) * (x - 140) + (y - 110) * (y - 110);
      if (d1 < 140 * 140) blendPixel(raw, idx, 255, 255, 255, 0.22);
      const d2 = (x - 1090) * (x - 1090) + (y - 540) * (y - 540);
      if (d2 < 190 * 190) blendPixel(raw, idx, 255, 255, 255, 0.18);

      // Rounded white center card
      if (x >= cardLeft && x <= cardRight && y >= cardTop && y <= cardBottom) {
        let insideCard = true;
        const cx =
          x < cardLeft + cardRadius
            ? cardLeft + cardRadius
            : x > cardRight - cardRadius
              ? cardRight - cardRadius
              : x;
        const cy =
          y < cardTop + cardRadius
            ? cardTop + cardRadius
            : y > cardBottom - cardRadius
              ? cardBottom - cardRadius
              : y;
        if (cx !== x && cy !== y) {
          const dx = x - cx;
          const dy = y - cy;
          insideCard = dx * dx + dy * dy <= cardRadius * cardRadius;
        }
        if (insideCard) {
          blendPixel(raw, idx, 255, 255, 255, 0.9);

          // Centered accent heart emblem (implicit heart equation)
          const hx = (x - hCx) / hScale;
          const hy = -(y - hCy) / hScale;
          const eq = hx * hx + hy * hy - 1;
          if (eq * eq * eq - hx * hx * hy * hy * hy <= 0) {
            blendPixel(raw, idx, ar, ag, ab, 0.92);
          }

          // Subtle accent bar at bottom of card (brand signature)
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
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type: RGB
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const idat = zlib.deflateSync(raw, { level: 6 });

  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
  fallbackOgPngCache.set(occKey, png);
  return png;
}
