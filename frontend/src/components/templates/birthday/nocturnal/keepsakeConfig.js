export const toRomanNumeral = (num) => {
  const n = Math.max(1, Math.min(3999, Math.floor(Number(num) || 25)));
  const pairs = [
    [1000, 'M'],
    [900, 'CM'],
    [500, 'D'],
    [400, 'CD'],
    [100, 'C'],
    [90, 'XC'],
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  let rem = n;
  let out = '';
  for (const [val, sym] of pairs) {
    while (rem >= val) {
      out += sym;
      rem -= val;
    }
  }
  return out;
};

export const KEEPSAKE_CONFIG = {
  recipientName: 'Aanya',
  senderName: 'Rohan',
  ageMilestone: 25,
  birthDate: '2001-12-28',
  heroEyebrow: 'December 28 · Milestone Twenty-Five',
  heroMessage:
    'Twenty-five years of turning ordinary evenings into golden memories. Today isn’t just a date on the calendar—it’s a celebration of your warmth, your laughter, and every quiet miracle you bring into my world.',
  cakeTopperText: 'Happy 25th',
  cakeCelebrationHeadline: 'Happy Birthday, Aanya!',
  wishTitle: 'Your Twenty-Fifth Wish',
  wishMessage:
    'May every quiet dream you whispered tonight find its way to your doorstep wrapped in gold.',
  closingMessage:
    'May twenty-five bring you fearless adventures, gentle mornings, and love that always feels like home. Happy Birthday, Aanya.',
  heroPortraitUrl: '/images/nocturnal/hero_portrait.jpg',
  heroBackdropUrl: '/images/nocturnal/hero_backdrop.jpg',
  finaleBackdropUrl: '/images/nocturnal/final_fireworks.jpg',
  galleryPhotos: [
    {
      id: 'gal-1',
      src: '/images/nocturnal/gallery_rooftop.jpg',
      title: 'Golden Hour Toast',
      caption: 'Laughter echoing across the skyline as the sun dipped into gold.',
      aspectRatio: '3/4',
    },
    {
      id: 'gal-2',
      src: '/images/nocturnal/gallery_cake.jpg',
      title: 'Twenty-Five Candles',
      caption: 'A quiet wish before the flames danced out into midnight.',
      aspectRatio: '1/1',
    },
    {
      id: 'gal-3',
      src: '/images/nocturnal/gallery_coast.jpg',
      title: 'Sunset Along the Coast',
      caption: 'Barefoot footprints and rose-gold horizons we never wanted to leave.',
      aspectRatio: '4/3',
    },
    {
      id: 'gal-4',
      src: '/images/nocturnal/gallery_cafe.jpg',
      title: 'Quiet Café Mornings',
      caption: 'Warm espresso, handwritten notes, and unhurried Sunday hours.',
      aspectRatio: '3/4',
    },
    {
      id: 'gal-5',
      src: '/images/nocturnal/gallery_sparklers.jpg',
      title: 'Midnight Sparklers & Wishes',
      caption: 'Bright sparks lighting up the happiest night of the year.',
      aspectRatio: '16/9',
    },
  ],
  memories: [
    {
      id: 'mem-1',
      date: 'OCTOBER 2022',
      title: 'The Sunday Picnic',
      imageSrc: '/images/nocturnal/memory_picnic.jpg',
      description:
        'A linen blanket, warm croissants, and an afternoon that stretched until the sun dipped below the trees.',
    },
    {
      id: 'mem-2',
      date: 'DECEMBER 2024',
      title: 'Midnight on the Terrace',
      imageSrc: '/images/nocturnal/memory_stargazing.jpg',
      description:
        'Wrapped in blankets under string lights, talking about every dream we wanted to chase next.',
    },
    {
      id: 'mem-3',
      date: 'JULY 2025',
      title: 'Rainy Day Espresso',
      imageSrc: '/images/nocturnal/memory_rainy_cafe.jpg',
      description:
        'Caught in a sudden downpour, laughing over steamed cups while the city blurred outside the glass.',
    },
  ],
  sectionHeadings: {
    introEyebrow: 'Keepsake · Private Celebration',
    introTitle: 'Someone Special Has a Birthday Today...',
    galleryEyebrow: 'Chapter III · Captured Frames',
    galleryTitle: 'Moments Frozen in Gold',
    celebrationEyebrow: 'Chapter IV · The Celebration',
    celebrationTitle: 'Every Second Worth Celebrating',
    memoriesEyebrow: 'Chapter V · Our Story',
    memoriesTitle: 'Love & Memories Timeline',
    finaleEyebrow: 'Chapter VI · Forever & Always',
    finaleTitle: 'Here’s to Your Brightest Year Yet',
  },
  theme: {
    primary: '#F2CA50',
    primaryContainer: '#D4AF37',
    secondary: '#F9B4BF',
    surface: '#120F16',
    surfaceDim: '#0D0A10',
    card: '#1B1721',
    elevated: '#241F2B',
    cream: '#FBF4E9',
    mutedCream: '#D5C8B4',
  },
};

export const DEFAULT_PHOTO_SLOTS = {
  'hero-backdrop': {
    defaultImage: '/images/nocturnal/hero_backdrop.jpg',
    uploadedImage: null,
    position: { x: 50, y: 50 },
    zoom: 1,
    rotate: 0,
    crop: null,
  },
  'hero-portrait': {
    defaultImage: '/images/nocturnal/hero_portrait.jpg',
    uploadedImage: null,
    position: { x: 50, y: 50 },
    zoom: 1,
    rotate: 0,
    crop: null,
  },
  'gallery-1': {
    defaultImage: '/images/nocturnal/gallery_rooftop.jpg',
    uploadedImage: null,
    position: { x: 50, y: 50 },
    zoom: 1,
    rotate: 0,
    crop: null,
  },
  'gallery-2': {
    defaultImage: '/images/nocturnal/gallery_cake.jpg',
    uploadedImage: null,
    position: { x: 50, y: 50 },
    zoom: 1,
    rotate: 0,
    crop: null,
  },
  'gallery-3': {
    defaultImage: '/images/nocturnal/gallery_coast.jpg',
    uploadedImage: null,
    position: { x: 50, y: 50 },
    zoom: 1,
    rotate: 0,
    crop: null,
  },
  'gallery-4': {
    defaultImage: '/images/nocturnal/gallery_cafe.jpg',
    uploadedImage: null,
    position: { x: 50, y: 50 },
    zoom: 1,
    rotate: 0,
    crop: null,
  },
  'gallery-5': {
    defaultImage: '/images/nocturnal/gallery_sparklers.jpg',
    uploadedImage: null,
    position: { x: 50, y: 50 },
    zoom: 1,
    rotate: 0,
    crop: null,
  },
  'memory-1': {
    defaultImage: '/images/nocturnal/memory_picnic.jpg',
    uploadedImage: null,
    position: { x: 50, y: 50 },
    zoom: 1,
    rotate: 0,
    crop: null,
  },
  'memory-2': {
    defaultImage: '/images/nocturnal/memory_stargazing.jpg',
    uploadedImage: null,
    position: { x: 50, y: 50 },
    zoom: 1,
    rotate: 0,
    crop: null,
  },
  'memory-3': {
    defaultImage: '/images/nocturnal/memory_rainy_cafe.jpg',
    uploadedImage: null,
    position: { x: 50, y: 50 },
    zoom: 1,
    rotate: 0,
    crop: null,
  },
  'finale-backdrop': {
    defaultImage: '/images/nocturnal/final_fireworks.jpg',
    uploadedImage: null,
    position: { x: 50, y: 50 },
    zoom: 1,
    rotate: 0,
    crop: null,
  },
};

const SLOT_INDEX_ORDER = [
  'gallery-1',
  'gallery-2',
  'gallery-3',
  'gallery-4',
  'gallery-5',
  'memory-1',
  'memory-2',
  'memory-3',
  'hero-portrait',
  'hero-backdrop',
];

export function hydrateKeepsakeConfig(overrides = {}, searchString = '') {
  const params = new URLSearchParams(
    searchString || (typeof window !== 'undefined' ? window.location.search : '')
  );

  const ageParam = params.get('age') || params.get('ageMilestone');
  const parsedAge = Number(overrides.ageMilestone ?? ageParam ?? KEEPSAKE_CONFIG.ageMilestone);
  const ageMilestone = Number.isFinite(parsedAge) && parsedAge > 0 ? Math.floor(parsedAge) : 25;

  const recipientName = String(
    overrides.recipientName || params.get('recipientName') || params.get('to') || KEEPSAKE_CONFIG.recipientName
  ).trim();
  const senderName = String(
    overrides.senderName || params.get('senderName') || params.get('from') || KEEPSAKE_CONFIG.senderName
  ).trim();

  // Merge independent photoSlots map from explicit photoSlots AND legacy photos[] array
  const rawPhotos = Array.isArray(overrides.photos) ? overrides.photos : [];
  const mergedPhotoSlots = {};
  Object.keys(DEFAULT_PHOTO_SLOTS).forEach((slotId) => {
    const base = DEFAULT_PHOTO_SLOTS[slotId];
    const overrideSlot = overrides.photoSlots?.[slotId] || null;
    const legacyIdx = SLOT_INDEX_ORDER.indexOf(slotId);
    const legacyPhoto = legacyIdx >= 0 ? rawPhotos[legacyIdx] : null;
    const legacySrc =
      typeof legacyPhoto === 'string'
        ? legacyPhoto
        : legacyPhoto?.url || legacyPhoto?.src || null;
    const legacyCrop = typeof legacyPhoto === 'object' ? legacyPhoto?.crop || null : null;

    const crop = overrideSlot?.crop || legacyCrop || base.crop;
    mergedPhotoSlots[slotId] = {
      defaultImage: overrideSlot?.defaultImage || base.defaultImage,
      uploadedImage: overrideSlot?.uploadedImage || legacySrc || null,
      position: overrideSlot?.position || (crop ? { x: crop.x ?? 50, y: crop.y ?? 50 } : base.position),
      zoom: overrideSlot?.zoom ?? crop?.zoom ?? base.zoom,
      rotate: overrideSlot?.rotate ?? crop?.rotate ?? base.rotate,
      crop,
      caption: (typeof legacyPhoto === 'object' ? legacyPhoto?.caption : '') || overrideSlot?.caption || '',
    };
  });

  const mergedGallery =
    Array.isArray(overrides.galleryPhotos) && overrides.galleryPhotos.length > 0
      ? overrides.galleryPhotos.map((item, idx) => {
          const slotId = item.id || `gallery-${idx + 1}`;
          const slot = mergedPhotoSlots[slotId];
          return {
            ...(KEEPSAKE_CONFIG.galleryPhotos[idx] || {}),
            ...item,
            id: slotId,
            src: slot?.uploadedImage || item.src || slot?.defaultImage || '',
            crop: slot?.crop || item.crop || null,
            caption: slot?.caption || item.caption || (KEEPSAKE_CONFIG.galleryPhotos[idx]?.caption ?? ''),
          };
        })
      : KEEPSAKE_CONFIG.galleryPhotos.map((base, idx) => {
          const slotId = `gallery-${idx + 1}`;
          const slot = mergedPhotoSlots[slotId];
          return {
            ...base,
            id: slotId,
            slotIndex: idx,
            src: slot?.uploadedImage || slot?.defaultImage || base.src,
            crop: slot?.crop || null,
            caption: slot?.caption || base.caption,
          };
        });

  const mergedMemories =
    Array.isArray(overrides.memories) && overrides.memories.length > 0
      ? overrides.memories.map((m, idx) => {
          const slotId = m.id || `memory-${idx + 1}`;
          const slot = mergedPhotoSlots[slotId];
          return {
            ...(KEEPSAKE_CONFIG.memories[idx] || {}),
            ...m,
            id: slotId,
            slotIndex: 5 + idx,
            imageSrc: slot?.uploadedImage || m.imageSrc || slot?.defaultImage || '',
            crop: slot?.crop || null,
          };
        })
      : KEEPSAKE_CONFIG.memories.map((base, idx) => {
          const slotId = `memory-${idx + 1}`;
          const slot = mergedPhotoSlots[slotId];
          return {
            ...base,
            id: slotId,
            slotIndex: 5 + idx,
            imageSrc: slot?.uploadedImage || slot?.defaultImage || base.imageSrc,
            crop: slot?.crop || null,
          };
        });

  return {
    ...KEEPSAKE_CONFIG,
    ...overrides,
    recipientName,
    senderName,
    ageMilestone,
    cakeTopperText:
      overrides.cakeTopperText ||
      params.get('cakeTopperText') ||
      `Happy ${ageMilestone}th`,
    cakeCelebrationHeadline:
      overrides.cakeCelebrationHeadline || `Happy Birthday, ${recipientName}!`,
    closingMessage:
      overrides.closingMessage ||
      `May twenty-five bring you fearless adventures, gentle mornings, and love that always feels like home. Happy Birthday, ${recipientName}.`,
    heroPortraitUrl:
      mergedPhotoSlots['hero-portrait']?.uploadedImage ||
      overrides.heroPortraitUrl ||
      params.get('portrait') ||
      mergedPhotoSlots['hero-portrait']?.defaultImage ||
      KEEPSAKE_CONFIG.heroPortraitUrl,
    heroPortraitCrop: mergedPhotoSlots['hero-portrait']?.crop || null,
    heroBackdropUrl:
      mergedPhotoSlots['hero-backdrop']?.uploadedImage ||
      overrides.heroBackdropUrl ||
      mergedPhotoSlots['hero-backdrop']?.defaultImage ||
      KEEPSAKE_CONFIG.heroBackdropUrl,
    finaleBackdropUrl:
      mergedPhotoSlots['finale-backdrop']?.uploadedImage ||
      overrides.finaleBackdropUrl ||
      mergedPhotoSlots['finale-backdrop']?.defaultImage ||
      KEEPSAKE_CONFIG.finaleBackdropUrl,
    photoSlots: mergedPhotoSlots,
    galleryPhotos: mergedGallery,
    memories: mergedMemories,
    sectionHeadings: {
      ...KEEPSAKE_CONFIG.sectionHeadings,
      ...(overrides.sectionHeadings || {}),
    },
    theme: {
      ...KEEPSAKE_CONFIG.theme,
      ...(overrides.theme || {}),
    },
  };
}
