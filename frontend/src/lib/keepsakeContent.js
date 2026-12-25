import { API_BASE } from './apiClient';

const TEMPLATE_PALETTES = {
  'birthday-moodboard': {
    bg: '#FFF8F1',
    surface: '#FFFFFF',
    text: '#2B2118',
    muted: '#7C6553',
    accent: '#E06D53',
    accentSoft: '#FCE5DC',
    border: '#F1D4C6',
    label: 'Birthday Moodboard',
  },
  'love-scrapbook': {
    bg: '#FBF5EE',
    surface: '#FFFDF9',
    text: '#342620',
    muted: '#826C60',
    accent: '#B85C6E',
    accentSoft: '#F6E1E5',
    border: '#E8D5CB',
    label: 'Love Scrapbook',
  },
  'our-love-story': {
    bg: '#FAF6F4',
    surface: '#FFFFFF',
    text: '#1F1917',
    muted: '#6E625C',
    accent: '#A1465D',
    accentSoft: '#F3DFE4',
    border: '#E4D2D6',
    label: 'Our Love Story',
  },
  editorial: {
    bg: '#FAF5F6',
    surface: '#FFFFFF',
    text: '#1C1917',
    muted: '#78716C',
    accent: '#C85A72',
    accentSoft: '#F8E3E8',
    border: '#EAD8DC',
    label: 'Digital Keepsake',
  },
};

export function resolveKeepsakeStyle(templateSlug = '', occasion = '') {
  const s = String(templateSlug || '').toLowerCase();
  const o = String(occasion || '').toLowerCase();

  if (s.includes('birthday-moodboard') || s.includes('moodboard')) return 'birthday-moodboard';
  if (s.includes('love-scrapbook') || s.includes('scrapbook')) return 'love-scrapbook';
  if (s.includes('our-love-story') || s.includes('love-story') || s.includes('our-journey') || s.includes('forever-together')) {
    return 'our-love-story';
  }
  if (o.includes('birthday')) return 'birthday-moodboard';
  if (o.includes('anniversary') || o.includes('valentine')) return 'our-love-story';
  return 'editorial';
}

export function extractKeepsakeData(surprise, activeTheme = null) {
  const cfg = surprise?.config || {};
  const content = {
    ...(cfg.templateContent || {}),
    ...(cfg.content || {}),
  };
  const sections = Array.isArray(cfg.sections) ? cfg.sections : [];

  const templateSlug = cfg.templateSlug || cfg.layout || cfg.templateLayout || '';
  const occasion = (cfg.occasion || 'surprise').replace(/-/g, ' ');
  const styleKey = resolveKeepsakeStyle(templateSlug, occasion);
  const basePalette = TEMPLATE_PALETTES[styleKey] || TEMPLATE_PALETTES.editorial;
  const palette = activeTheme && styleKey === 'editorial'
    ? {
        ...basePalette,
        bg: activeTheme.bg || basePalette.bg,
        surface: activeTheme.surface || basePalette.surface,
        text: activeTheme.text || basePalette.text,
        muted: activeTheme.muted || basePalette.muted,
        accent: activeTheme.accent || basePalette.accent,
        border: activeTheme.border || basePalette.border,
      }
    : basePalette;

  const senderName =
    content.senderName ||
    content.partner1Name ||
    surprise?.senderName ||
    cfg.senderName ||
    'Someone Special';
  const receiverName =
    content.recipientName ||
    content.partner2Name ||
    surprise?.receiverName ||
    cfg.receiverName ||
    'You';

  const heroSection = sections.find((s) => s.type === 'hero');
  const messageSection = sections.find((s) => s.type === 'personal_message' || s.type === 'letter');
  const finalSection = sections.find((s) => s.type === 'final_message');
  const timelineSection = sections.find((s) => s.type === 'timeline');
  const reasonsSection = sections.find((s) => s.type === 'reasons');

  const title =
    content.heading ||
    heroSection?.title ||
    surprise?.title ||
    `A Keepsake for ${receiverName}`;

  const subtitle = content.subheading || content.subtitle || heroSection?.subtitle || '';

  const mainMessage = [
    content.mainMessage,
    content.message,
    content.loveLetter,
    content.letter,
    content.birthdayMessage,
    content.wishMessage,
    messageSection?.content,
    ...(Array.isArray(surprise?.letter) ? surprise.letter : []),
  ]
    .filter((v) => typeof v === 'string' && v.trim().length > 0)
    .filter((v, i, arr) => arr.indexOf(v) === i)
    .join('\n\n');

  const rawPhotos =
    Array.isArray(surprise?.photos) && surprise.photos.length > 0
      ? surprise.photos
      : Array.isArray(content.photos)
      ? content.photos
      : [];

  const photos = rawPhotos
    .map((p, idx) => ({
      index: idx,
      src: p?.url || p?.src || p?.photoUrl || '',
      caption: p?.caption || p?.title || p?.note || '',
      date: p?.date || '',
    }))
    .filter((p) => Boolean(p.src));

  const rawTimeline = Array.isArray(timelineSection?.items)
    ? timelineSection.items
    : Array.isArray(content.timeline)
    ? content.timeline
    : Array.isArray(content.milestones)
    ? content.milestones
    : [];

  const timeline = rawTimeline
    .map((item) => ({
      date: item?.date || item?.year || '',
      title: item?.title || '',
      text: item?.text || item?.description || item?.story || '',
    }))
    .filter((item) => item.date || item.title || item.text);

  const rawReasons = Array.isArray(reasonsSection?.items)
    ? reasonsSection.items
    : Array.isArray(content.reasons)
    ? content.reasons
    : Array.isArray(content.wishes)
    ? content.wishes
    : [];

  const reasons = rawReasons
    .map((item) => (typeof item === 'string' ? item : item?.text || item?.title || ''))
    .filter((s) => Boolean(String(s || '').trim()));

  const notes = Array.isArray(content.notes)
    ? content.notes.map((n) => (typeof n === 'string' ? n : n?.text || n?.content || '')).filter(Boolean)
    : [];

  const occasionDate =
    cfg.occasionDate ||
    cfg.relationshipStartDate ||
    content.specialDate ||
    content.anniversaryDate ||
    content.birthdayDate ||
    '';

  const finalMessage = content.finalMessage || content.closingMessage || finalSection?.content || '';

  return {
    id: surprise?.id || '',
    slug: surprise?.slug || surprise?.id || '',
    senderName,
    receiverName,
    title,
    subtitle,
    occasion,
    templateSlug,
    styleKey,
    styleLabel: palette.label,
    palette,
    occasionDate,
    mainMessage,
    photos,
    timeline,
    reasons,
    notes,
    finalMessage,
  };
}

/**
 * Loads an image as a data URL suitable for jsPDF / html2canvas without CORS tainting.
 * Falls back to the backend same-origin download proxy if direct CORS fetch fails.
 */
export async function loadImageAsDataUrl(src, { slug = '', index = 0, unlockToken = '' } = {}) {
  const tryFetch = async (url, headers = {}) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const res = await fetch(url, { mode: 'cors', headers, signal: controller.signal });
      if (!res.ok) return null;
      const blob = await res.blob();
      if (!blob.type.startsWith('image/')) return null;
      return await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : null);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(blob);
      });
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  };

  if (!src) return null;
  if (src.startsWith('data:image/')) return src;

  const direct = await tryFetch(src);
  if (direct) return direct;

  if (slug) {
    const headers = unlockToken ? { 'x-unlock-token': unlockToken } : {};
    const proxied = await tryFetch(
      `${API_BASE}/api/public/surprises/${encodeURIComponent(slug)}/photos/${index}/download`,
      headers
    );
    if (proxied) return proxied;
  }

  return null;
}

export function getImageDimensions(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth || 1, height: img.naturalHeight || 1 });
    img.onerror = () => resolve({ width: 4, height: 3 });
    img.src = dataUrl;
  });
}

export function getImageFormatFromDataUrl(dataUrl = '') {
  if (dataUrl.startsWith('data:image/png')) return 'PNG';
  if (dataUrl.startsWith('data:image/webp')) return 'WEBP';
  return 'JPEG';
}
