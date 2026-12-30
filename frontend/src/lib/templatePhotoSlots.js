export const ASPECT_RATIO_PRESETS = [
  { id: '1:1', label: '1:1 Square', ratio: 1, cssClass: 'aspect-square' },
  { id: '4:5', label: '4:5 Portrait', ratio: 4 / 5, cssClass: 'aspect-[4/5]' },
  { id: '3:4', label: '3:4 Portrait', ratio: 3 / 4, cssClass: 'aspect-[3/4]' },
  { id: '4:3', label: '4:3 Classic', ratio: 4 / 3, cssClass: 'aspect-[4/3]' },
  { id: '9:16', label: '9:16 Vertical', ratio: 9 / 16, cssClass: 'aspect-[9/16]' },
  { id: '16:9', label: '16:9 Landscape', ratio: 16 / 9, cssClass: 'aspect-[16/9]' },
  { id: '16:10', label: '16:10 Wide', ratio: 16 / 10, cssClass: 'aspect-[16/10]' },
];

export function parseAspectRatio(aspectStr) {
  if (!aspectStr) return 1;
  if (typeof aspectStr === 'number' && Number.isFinite(aspectStr) && aspectStr > 0) {
    return aspectStr;
  }
  const clean = String(aspectStr).trim();
  const preset = ASPECT_RATIO_PRESETS.find((p) => p.id === clean);
  if (preset) return preset.ratio;

  const parts = clean.split(/[:/]/).map(Number);
  if (parts.length === 2 && parts[0] > 0 && parts[1] > 0) {
    return parts[0] / parts[1];
  }
  return 1;
}

export function getAspectCssClass(aspectStr) {
  const clean = String(aspectStr || '1:1').trim();
  const preset = ASPECT_RATIO_PRESETS.find((p) => p.id === clean);
  if (preset) return preset.cssClass;
  if (clean === '3:4') return 'aspect-[3/4]';
  if (clean === '4:5') return 'aspect-[4/5]';
  if (clean === '4:3') return 'aspect-[4/3]';
  if (clean === '9:16') return 'aspect-[9/16]';
  if (clean === '16:9') return 'aspect-[16/9]';
  if (clean === '16:10') return 'aspect-[16/10]';
  return 'aspect-square';
}

const TEMPLATE_SLOT_MAP = {
  'birthday-moodboard': [
    { aspect: '3:4', label: 'Tall Pinboard Frame' },
    { aspect: '1:1', label: 'Square Pin Frame' },
    { aspect: '4:5', label: 'Portrait Polaroid' },
    { aspect: '4:3', label: 'Wide Memory Card' },
    { aspect: '1:1', label: 'Square Mini Frame' },
    { aspect: '4:3', label: 'Pastel Snapshot' },
  ],
  'birthday-scrapbook': [{ aspect: '1:1', label: 'Scrapbook Polaroid' }],
  'memory-scrapbook': [{ aspect: '1:1', label: 'Scrapbook Polaroid' }],
  'birthday-celebration': [{ aspect: '1:1', label: 'Celebration Frame' }],
  'birthday-surprise-box': [{ aspect: '1:1', label: 'Memory Card' }],
  'birthday-memories': [{ aspect: '16:9', label: 'Featured Memory Banner' }],
  'birthday-nocturnal-luxury': [
    { id: 'gallery-1', aspect: '3:4', label: 'Gallery 01 · Golden Hour' },
    { id: 'gallery-2', aspect: '1:1', label: 'Gallery 02 · Candles' },
    { id: 'gallery-3', aspect: '4:3', label: 'Gallery 03 · Coast' },
    { id: 'gallery-4', aspect: '3:4', label: 'Gallery 04 · Café' },
    { id: 'gallery-5', aspect: '16:9', label: 'Gallery 05 · Sparklers' },
    { id: 'memory-1', aspect: '4:3', label: 'Timeline 01 · Picnic' },
    { id: 'memory-2', aspect: '4:3', label: 'Timeline 02 · Terrace' },
    { id: 'memory-3', aspect: '4:3', label: 'Timeline 03 · Rainy Café' },
    { id: 'hero-portrait', aspect: '3:4', label: 'Hero Portrait Frame' },
    { id: 'hero-backdrop', aspect: '16:9', label: 'Hero Backdrop' },
  ],

  'love-scrapbook': [{ aspect: '4:3', label: 'Love Polaroid Frame' }],
  'our-love-story': [
    { aspect: '16:9', label: 'Story Cover Frame' },
    { aspect: '4:3', label: 'Memory Frame' },
  ],
  'memories-timeline': [{ aspect: '4:3', label: 'Timeline Snapshot' }],
  'forever-together': [
    { aspect: '16:9', label: 'Hero Portrait Frame' },
    { aspect: '4:3', label: 'Gallery Frame' },
  ],
  'our-journey': [{ aspect: '16:9', label: 'Chapter Cover' }],
  'our-beautiful-beginning': [
    { aspect: '4:3', label: 'Wedding Portrait' },
    { aspect: '1:1', label: 'Scrapbook Polaroid' },
  ],
  'a-journey-of-togetherness': [
    { aspect: '4:3', label: 'Featured Wedding Frame' },
    { aspect: '1:1', label: 'Polaroid Snapshot' },
  ],
  'forever-our-favourite-couple': [
    { aspect: '4:3', label: 'Heirloom Album Frame' },
    { aspect: '1:1', label: 'Family Polaroid' },
  ],
  'the-eternal-love-story': [
    { aspect: '1:1', label: 'Couple Heart Portrait' },
    { aspect: '3:4', label: 'Memory Frame 01' },
    { aspect: '4:5', label: 'Memory Frame 02' },
    { aspect: '4:3', label: 'Memory Frame 03' },
  ],
  'starlit-vows': [
    { aspect: '1:1', label: 'Moon Medallion Portrait' },
    { aspect: '4:3', label: 'Memory 01' },
    { aspect: '4:3', label: 'Memory 02' },
    { aspect: '4:3', label: 'Memory 03' },
  ],
  'pressed-botanicals': [
    { aspect: '3:4', label: 'Cathedral Arch Portrait' },
    { aspect: '4:5', label: 'Specimen 01' },
    { aspect: '4:5', label: 'Specimen 02' },
    { aspect: '4:5', label: 'Specimen 03' },
  ],
  'our-love-film': [
    { aspect: '16:10', label: 'Cinema Poster Still' },
    { aspect: '4:3', label: 'Frame 01' },
    { aspect: '4:3', label: 'Frame 02' },
    { aspect: '4:3', label: 'Frame 03' },
  ],
  'anniversary-our-love-story-149': [
    { id: 'hero_1', aspect: '3:4', label: 'Hero Polaroid 1 · Rooftop' },
    { id: 'hero_2', aspect: '4:3', label: 'Hero Polaroid 2 · Coffee Date' },
    { id: 'hero_3', aspect: '3:4', label: 'Hero Polaroid 3 · Arcade Night' },
    { id: 'wrapped_memory', aspect: '4:3', label: 'Wrapped · Top Moment' },
    { id: 'wrapped_partner', aspect: '4:3', label: 'Wrapped · Partner Portrait' },
    { id: 'movie_poster', aspect: '3:4', label: 'Film · Movie Poster' },
    { id: 'scene_0', aspect: '16:9', label: 'Film · Scene 01 Bookstore' },
    { id: 'scene_1', aspect: '16:9', label: 'Film · Scene 02 Road Trip' },
    { id: 'scene_2', aspect: '16:9', label: 'Film · Scene 03 Concert' },
    { id: 'scene_3', aspect: '16:9', label: 'Film · Scene 04 Kitchen' },
    { id: 'scrapbook_1', aspect: '3:4', label: 'Scrapbook 1 · Momos' },
    { id: 'scrapbook_2', aspect: '3:4', label: 'Scrapbook 2 · Sneakers' },
    { id: 'scrapbook_3', aspect: '3:4', label: 'Scrapbook 3 · Photobooth' },
    { id: 'scrapbook_4', aspect: '3:4', label: 'Scrapbook 4 · Train Sunset' },
    { id: 'vault_secret', aspect: '3:4', label: 'Vault · Secret Letter Photo' },
    { id: 'future_trip', aspect: '4:3', label: 'Future · Kyoto Trip' },
    { id: 'finale_couple', aspect: '16:9', label: 'Finale · Couple Embrace' },
  ],

  'best-friend-crazy-memories': [
    { aspect: '3:4', label: 'Portrait Collage' },
    { aspect: '1:1', label: 'Square Snapshot' },
    { aspect: '4:5', label: 'Tall Polaroid' },
    { aspect: '4:3', label: 'Wide Memory' },
  ],
  'best-friend-scrapbook': [{ aspect: '1:1', label: 'Bestie Polaroid' }],
  'best-friend-quiz': [{ aspect: '1:1', label: 'Quiz Memory Card' }],
  'best-friend-open-when': [{ aspect: '1:1', label: 'Envelope Snapshot' }],
  'best-friend-unbreakable-duo': [{ aspect: '16:9', label: 'Duo Hero Frame' }],

  'valentine-the-love-vault': Array.from({ length: 15 }, (_, i) => ({
    aspect: '3:4',
    label: `VAULT ${String(i + 1).padStart(2, '0')}`,
  })),
  'valentine-the-cinematic-us': Array.from({ length: 15 }, (_, i) => ({
    aspect: '16:10',
    label: `FRAME ${String(i + 1).padStart(2, '0')}`,
  })),
  'valentine-the-enchanted-universe': Array.from({ length: 12 }, (_, i) => ({
    aspect: '1:1',
    label: `STAR ${String(i + 1).padStart(2, '0')}`,
  })),
  'valentine-the-royal-romance': [
    { aspect: '4:5', label: 'Hero Editorial Plate' },
    ...Array.from({ length: 12 }, (_, i) => ({
      aspect: '3:4',
      label: `Slot ${String(i + 1).padStart(2, '0')}`,
    })),
  ],
  'valentine-the-parisian-love-story': [
    { aspect: '4:3', label: 'Postcard Hero Photo' },
    ...Array.from({ length: 12 }, (_, i) => ({
      aspect: '1:1',
      label: `Carte ${String(i + 1).padStart(2, '0')}`,
    })),
  ],
  'valentine-the-golden-hour': [
    { aspect: '16:9', label: 'Hero Frame · 16:9' },
    ...Array.from({ length: 15 }, (_, i) => ({
      aspect: '4:3',
      label: `FRAME ${String(i + 1).padStart(2, '0')}`,
    })),
  ],
  'valentine-the-love-letter': [
    { aspect: '3:4', label: 'Photo Slot 01' },
    { aspect: '3:4', label: 'Photo Slot 02' },
    { aspect: '3:4', label: 'Photo Slot 03' },
    { aspect: '3:4', label: 'Photo Slot 04' },
    { aspect: '3:4', label: 'Photo Slot 05' },
    { aspect: '3:4', label: 'Photo Slot 06' },
  ],
  'valentine-our-little-world': [
    { aspect: '1:1', label: 'Polaroid Slot 01' },
    { aspect: '1:1', label: 'Polaroid Slot 02' },
    { aspect: '1:1', label: 'Polaroid Slot 03' },
    { aspect: '1:1', label: 'Polaroid Slot 04' },
    { aspect: '1:1', label: 'Polaroid Slot 05' },
    { aspect: '1:1', label: 'Polaroid Slot 06' },
    { aspect: '1:1', label: 'Cover Polaroid' },
  ],
  'valentine-midnight-romance': [
    { aspect: '16:9', label: 'Plate 00 · Hero Photo' },
    { aspect: '3:4', label: 'Archive Plate 01' },
    { aspect: '3:4', label: 'Archive Plate 02' },
    { aspect: '3:4', label: 'Archive Plate 03' },
    { aspect: '3:4', label: 'Archive Plate 04' },
    { aspect: '3:4', label: 'Archive Plate 05' },
    { aspect: '3:4', label: 'Archive Plate 06' },
  ],
  'valentine-letter-for-you': [{ aspect: '4:3', label: 'Letter Memory' }],
  'valentine-polaroid-wall': [{ aspect: '1:1', label: 'Polaroid Wall Frame' }],
  'valentine-starlight-constellation': [{ aspect: '16:10', label: 'Constellation Frame' }],
  'valentine-cupid-timeline': [{ aspect: '4:3', label: 'Timeline Memory' }],
  'valentine-forever-envelope': [{ aspect: '1:1', label: 'Envelope Keepsake' }],

  'thank-you-a-little-thank-you': [{ aspect: '4:3', label: 'Polaroid Memory' }],
  'thank-you-you-made-my-day': [{ aspect: '1:1', label: 'Scrapbook Polaroid' }],
  'thank-you-forever-grateful': [{ aspect: '1:1', label: 'Timeline Polaroid' }],

  'little-celebration': [{ aspect: '4:3', label: 'Celebration Frame' }],
  'big-achievement': [{ aspect: '1:1', label: 'Achievement Scrapbook' }],
  'you-deserve-the-world': [{ aspect: '1:1', label: 'Milestone Scrapbook' }],

  'pinterest-moodboard': [
    { aspect: '1:1', label: 'Square Pin' },
    { aspect: '3:4', label: 'Portrait Pin' },
    { aspect: '1:1', label: 'Square Pin' },
    { aspect: '4:5', label: 'Editorial Pin' },
  ],
  'editorial-magazine': [
    { aspect: '16:10', label: 'Magazine Cover' },
    { aspect: '4:5', label: 'Editorial Portrait' },
  ],
  'minimalist-arch': [{ aspect: '4:5', label: 'Arch Portrait' }],
  'vintage-film': [{ aspect: '4:3', label: '35mm Film Frame' }],
  'midnight-dark': [{ aspect: '16:10', label: 'Cinema Widescreen' }],
  'scrapbook-journal': [{ aspect: '4:3', label: 'Journal Polaroid' }],
  'polaroid-memories': [{ aspect: '1:1', label: 'Polaroid Frame' }],
  'love-story-timeline': [{ aspect: '4:3', label: 'Timeline Frame' }],
};

export function getSlotSpecForTemplate(templateSlug, slotIndex = 0, customSlots = null) {
  if (Array.isArray(customSlots) && customSlots.length > 0) {
    const slot = customSlots[slotIndex % customSlots.length];
    const aspect = slot?.aspect || '1:1';
    return {
      index: slotIndex,
      aspect,
      ratio: parseAspectRatio(aspect),
      label: slot?.label || `Photo ${slotIndex + 1}`,
      cssClass: getAspectCssClass(aspect),
    };
  }

  const slug = String(templateSlug || '').trim().toLowerCase();
  const list = TEMPLATE_SLOT_MAP[slug] || [{ aspect: '4:3', label: 'Memory Frame' }];
  const spec = list[slotIndex % list.length];
  return {
    index: slotIndex,
    aspect: spec.aspect,
    ratio: parseAspectRatio(spec.aspect),
    label: spec.label,
    cssClass: getAspectCssClass(spec.aspect),
  };
}

export const PHOTO_SHAPE_PRESETS = [
  { id: 'default', label: 'Original', style: {} },
  { id: 'square', label: 'Square', style: { borderRadius: '0px' } },
  { id: 'rounded', label: 'Rounded', style: { borderRadius: '18px' } },
  { id: 'circle', label: 'Circle', style: { borderRadius: '9999px' } },
  {
    id: 'heart',
    label: 'Heart',
    style: {
      clipPath: 'path("M 0.5 0.92 C 0.12 0.68 0.02 0.44 0.08 0.24 C 0.14 0.06 0.36 0.04 0.5 0.22 C 0.64 0.04 0.86 0.06 0.92 0.24 C 0.98 0.44 0.88 0.68 0.5 0.92 Z")',
    },
    cssClip: 'polygon(50% 92%, 15% 60%, 5% 36%, 12% 16%, 28% 8%, 42% 14%, 50% 26%, 58% 14%, 72% 8%, 88% 16%, 95% 36%, 85% 60%)',
  },
];

export function getPhotoShapeStyle(shapeId = 'default') {
  if (shapeId === 'square') return { borderRadius: '0px' };
  if (shapeId === 'rounded') return { borderRadius: '20px' };
  if (shapeId === 'circle') return { borderRadius: '9999px' };
  if (shapeId === 'heart') {
    return {
      clipPath:
        'polygon(50% 92%, 15% 62%, 5% 38%, 10% 18%, 26% 8%, 42% 14%, 50% 27%, 58% 14%, 74% 8%, 90% 18%, 95% 38%, 85% 62%)',
    };
  }
  return {};
}

export function normalizeCropData(crop, fallbackAspect = '1:1') {
  const x = Number.isFinite(Number(crop?.x)) ? Math.min(100, Math.max(0, Number(crop.x))) : 50;
  const y = Number.isFinite(Number(crop?.y)) ? Math.min(100, Math.max(0, Number(crop.y))) : 50;
  const zoom = Number.isFinite(Number(crop?.zoom)) ? Math.min(3, Math.max(1, Number(crop.zoom))) : 1;
  const rawRotate = Number(crop?.rotate ?? 0);
  const rotate = Number.isFinite(rawRotate) ? ((rawRotate % 360) + 360) % 360 : 0;
  const shape = PHOTO_SHAPE_PRESETS.some((p) => p.id === crop?.shape) ? crop.shape : 'default';
  const aspect = crop?.aspect || fallbackAspect;
  return {
    x,
    y,
    zoom,
    rotate,
    shape,
    aspect,
    ratio: parseAspectRatio(aspect),
  };
}
