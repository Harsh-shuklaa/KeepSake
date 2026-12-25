// Original Pinterest-inspired aesthetic template catalog, style filters, and curated SVG art compositions.
// Zero copyrighted external images: all sample visuals are original SVG compositions.

export const VISUAL_STYLE_FILTERS = [
  { id: 'all', label: 'All Styles' },
  { id: 'Romantic', label: 'Romantic' },
  { id: 'Love Letters', label: 'Love Letters' },
  { id: 'Pinterest Aesthetic', label: 'Pinterest Aesthetic' },
  { id: 'Aesthetic', label: 'Aesthetic' },
  { id: 'Scrapbook', label: 'Scrapbook' },
  { id: 'Photo Based', label: 'Photo Based' },
  { id: 'Minimal', label: 'Minimal' },
  { id: 'Cinematic', label: 'Cinematic' },
  { id: 'Retro', label: 'Retro' },
  { id: 'Interactive', label: 'Interactive' },
];

const svgToDataUri = (svg) => `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;

// 6 Original curated aesthetic SVG illustrations (used ONLY as template demo/preview placeholders when no user photos are uploaded)
export const ORIGINAL_ART_PHOTOS = [
  {
    src: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750">
        <defs>
          <linearGradient id="sky1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#F6D5C5"/>
            <stop offset="60%" stop-color="#FBE8DC"/>
            <stop offset="100%" stop-color="#E6C9B8"/>
          </linearGradient>
        </defs>
        <rect width="600" height="750" fill="url(#sky1)"/>
        <circle cx="430" cy="180" r="85" fill="#FFF4E6" opacity="0.9"/>
        <path d="M0 490 Q180 430 340 480 T600 450 L600 750 L0 750 Z" fill="#C99E86" opacity="0.55"/>
        <path d="M0 570 Q210 510 420 560 T600 540 L600 750 L0 750 Z" fill="#8C6754" opacity="0.45"/>
        <path d="M160 750 C165 620 210 520 225 410" stroke="#5B463B" stroke-width="6" fill="none" stroke-linecap="round"/>
        <ellipse cx="195" cy="480" rx="28" ry="12" transform="rotate(-35 195 480)" fill="#6E7F65"/>
        <ellipse cx="242" cy="450" rx="26" ry="11" transform="rotate(28 242 450)" fill="#7D9173"/>
        <ellipse cx="218" cy="405" rx="22" ry="10" transform="rotate(-15 218 405)" fill="#8CA082"/>
      </svg>
    `),
    caption: 'Golden hour stillness',
  },
  {
    src: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
        <rect width="600" height="600" fill="#F3ECE3"/>
        <rect x="90" y="70" width="420" height="460" rx="210" fill="#E8D8C8"/>
        <circle cx="300" cy="250" r="78" fill="#D96C83" opacity="0.28"/>
        <path d="M210 440 Q300 320 390 440" fill="none" stroke="#8C6754" stroke-width="4"/>
        <circle cx="245" cy="270" r="18" fill="#C85A72" opacity="0.75"/>
        <circle cx="355" cy="235" r="24" fill="#E39D85" opacity="0.75"/>
        <circle cx="305" cy="200" r="14" fill="#D4AF37" opacity="0.8"/>
      </svg>
    `),
    caption: 'Morning light & blooms',
  },
  {
    src: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 500">
        <defs>
          <linearGradient id="sea" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#2D3A4B"/>
            <stop offset="55%" stop-color="#6B7A8F"/>
            <stop offset="100%" stop-color="#D9A79C"/>
          </linearGradient>
        </defs>
        <rect width="700" height="500" fill="url(#sea)"/>
        <circle cx="520" cy="145" r="52" fill="#FFE7C7" opacity="0.88"/>
        <path d="M0 320 Q175 290 350 320 T700 310 L700 500 L0 500 Z" fill="#1F2937" opacity="0.55"/>
        <path d="M80 390 L620 390" stroke="#FFE7C7" stroke-width="2" opacity="0.4" stroke-dasharray="10 12"/>
      </svg>
    `),
    caption: 'Coastal dusk together',
  },
  {
    src: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 720">
        <rect width="600" height="720" fill="#EAE2D6"/>
        <rect x="70" y="90" width="460" height="540" fill="#FAF6F0"/>
        <path d="M180 540 C220 420 260 350 300 220 C340 350 380 420 420 540" fill="none" stroke="#5E6E58" stroke-width="5"/>
        <circle cx="300" cy="210" r="36" fill="#D98A7C" opacity="0.85"/>
        <circle cx="250" cy="310" r="24" fill="#E6B89C" opacity="0.85"/>
        <circle cx="350" cy="330" r="26" fill="#C9A24B" opacity="0.75"/>
      </svg>
    `),
    caption: 'Pressed wildflowers',
  },
  {
    src: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
        <rect width="640" height="640" fill="#231F20"/>
        <circle cx="320" cy="280" r="145" fill="#3B3230"/>
        <circle cx="320" cy="280" r="95" fill="#D4AF37" opacity="0.22"/>
        <circle cx="320" cy="280" r="42" fill="#FAF8F5" opacity="0.85"/>
        <path d="M120 520 Q320 430 520 520" stroke="#D4AF37" stroke-width="3" fill="none" opacity="0.6"/>
      </svg>
    `),
    caption: 'Midnight cinema frame',
  },
  {
    src: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 680">
        <rect width="600" height="680" fill="#F8ECEF"/>
        <rect x="65" y="65" width="470" height="550" rx="28" fill="#FFFFFF" opacity="0.7"/>
        <circle cx="230" cy="260" r="72" fill="#D96C83" opacity="0.35"/>
        <circle cx="360" cy="330" r="90" fill="#8478B8" opacity="0.28"/>
        <path d="M190 470 Q300 400 410 470" stroke="#D96C83" stroke-width="5" fill="none" stroke-linecap="round"/>
      </svg>
    `),
    caption: 'Soft pastel afternoon',
  },
];

export const AESTHETIC_LAYOUT_CATEGORIES = [
  {
    id: 'pinterest-moodboard',
    name: 'Pinterest Moodboard',
    shortLabel: 'Moodboard',
    description: 'Asymmetric photo pinboard with decorative stickers, textured linen canvas, and optional micro-captions.',
    styleTags: ['Aesthetic', 'Photo Based', 'Scrapbook'],
    imageFirst: true,
    palette: { bg: '#FAF7F2', accent: '#C85A72', text: '#24211F' },
    theme: 'romantic',
    tier: 'classic',
    pricePaise: 4900,
    supportedSections: ['hero', 'gallery', 'final_message'],
    demo: {
      title: 'Little Things I Love',
      subtitle: 'A curated board of our favorite moments.',
    },
  },
  {
    id: 'digital-scrapbook',
    name: 'Digital Scrapbook',
    shortLabel: 'Scrapbook',
    description: 'Tactile paper textures, Polaroid frames, diagonal washi tape, handwritten notes, and layered doodles.',
    styleTags: ['Scrapbook', 'Aesthetic', 'Romantic'],
    imageFirst: true,
    palette: { bg: '#F7F1E5', accent: '#B85D43', text: '#2C241E' },
    theme: 'playful',
    tier: 'classic',
    pricePaise: 4900,
    supportedSections: ['hero', 'gallery', 'letter', 'final_message'],
    demo: {
      title: 'Our Scrapbook Pages',
      subtitle: 'Taped together with love & messy memories.',
    },
  },
  {
    id: 'polaroid-memories',
    name: 'Polaroid Memories',
    shortLabel: 'Polaroids',
    description: 'Tilted instant-film frames with soft drop shadows and handwritten captions beneath each snapshot.',
    styleTags: ['Photo Based', 'Retro', 'Scrapbook'],
    imageFirst: true,
    palette: { bg: '#F4F1EC', accent: '#374151', text: '#1F2937' },
    theme: 'minimal',
    tier: 'mini',
    pricePaise: 4900,
    supportedSections: ['hero', 'gallery'],
    demo: {
      title: 'Instant Memories',
      subtitle: 'Snapshots worth keeping forever.',
    },
  },
  {
    id: 'aesthetic-photo-gallery',
    name: 'Aesthetic Photo Gallery',
    shortLabel: 'Photo Gallery',
    description: 'Image-first exhibition layout with large feature frames, whisper-quiet typography, and lightbox transitions.',
    styleTags: ['Photo Based', 'Aesthetic', 'Minimal'],
    imageFirst: true,
    palette: { bg: '#FFFFFF', accent: '#24211F', text: '#24211F' },
    theme: 'minimal',
    tier: 'classic',
    pricePaise: 4900,
    supportedSections: ['gallery', 'hero'],
    demo: {
      title: 'Exhibition 01',
      subtitle: 'Captured frames.',
    },
  },
  {
    id: 'memory-wall',
    name: 'Memory Wall',
    shortLabel: 'Memory Wall',
    description: 'Multi-size mosaic collage wall with pinned visual accents, varied frame proportions, and optional captions.',
    styleTags: ['Photo Based', 'Aesthetic', 'Scrapbook'],
    imageFirst: true,
    palette: { bg: '#F6F3EE', accent: '#9D4E63', text: '#24211F' },
    theme: 'romantic',
    tier: 'premium',
    pricePaise: 4900,
    supportedSections: ['hero', 'gallery', 'reasons'],
    demo: {
      title: 'Wall of Us',
      subtitle: 'Every corner holds a story.',
    },
  },
  {
    id: 'minimal-aesthetic',
    name: 'Minimal Aesthetic',
    shortLabel: 'Minimal',
    description: 'Generous neutral whitespace, restrained editorial typography, and calm focus on your photographs.',
    styleTags: ['Minimal', 'Aesthetic', 'Photo Based'],
    imageFirst: true,
    palette: { bg: '#FAF9F6', accent: '#57534E', text: '#1C1917' },
    theme: 'minimal',
    tier: 'mini',
    pricePaise: 4900,
    supportedSections: ['hero', 'gallery', 'personal_message'],
    demo: {
      title: 'Quiet Moments',
      subtitle: 'Less noise, more feeling.',
    },
  },
  {
    id: 'cinematic-experience',
    name: 'Cinematic Experience',
    shortLabel: 'Cinematic',
    description: 'Full-bleed dark-room presentation with widescreen letterbox framing, scroll reveals, and dramatic lighting.',
    styleTags: ['Cinematic', 'Romantic', 'Photo Based'],
    imageFirst: false,
    palette: { bg: '#141211', accent: '#D4AF37', text: '#FAF8F5' },
    theme: 'elegant',
    tier: 'luxury',
    pricePaise: 4900,
    supportedSections: ['hero', 'gallery', 'letter', 'music', 'final_message'],
    demo: {
      title: 'A Film About Us',
      subtitle: 'Directed by every moment we shared.',
    },
  },
  {
    id: 'digital-journal',
    name: 'Digital Journal',
    shortLabel: 'Journal',
    description: 'Ruled notebook spread with date margin stamps, handwritten thoughts, and tucked-in photo cutouts.',
    styleTags: ['Scrapbook', 'Minimal', 'Romantic'],
    imageFirst: false,
    palette: { bg: '#FCF9F2', accent: '#7C5C46', text: '#2B2118' },
    theme: 'minimal',
    tier: 'classic',
    pricePaise: 4900,
    supportedSections: ['hero', 'letter', 'gallery', 'timeline', 'final_message'],
    demo: {
      title: 'Dear Diary, Today Was Us',
      subtitle: 'Notes from the chapters I never want to forget.',
    },
  },
  {
    id: 'retro-film',
    name: 'Retro Film',
    shortLabel: 'Retro Film',
    description: '35mm sprocket borders, subtle film grain, amber LED date stamps, and warm analog color grading.',
    styleTags: ['Retro', 'Photo Based', 'Cinematic'],
    imageFirst: true,
    palette: { bg: '#1C1815', accent: '#E58E3C', text: '#F5EFE6' },
    theme: 'elegant',
    tier: 'premium',
    pricePaise: 4900,
    supportedSections: ['hero', 'gallery', 'music'],
    demo: {
      title: 'KODAK 400 · ROLL 08',
      subtitle: 'Warm analog frames from our favorite days.',
    },
  },
  {
    id: 'collage-grid',
    name: 'Collage Grid',
    shortLabel: 'Collage Grid',
    description: 'Crisp geometric photo tiles mixing portrait, square, and wide crops with minimal editorial badges.',
    styleTags: ['Aesthetic', 'Photo Based', 'Minimal'],
    imageFirst: true,
    palette: { bg: '#F8F7F4', accent: '#24211F', text: '#24211F' },
    theme: 'minimal',
    tier: 'classic',
    pricePaise: 4900,
    supportedSections: ['gallery', 'hero', 'final_message'],
    demo: {
      title: 'Frames in Harmony',
      subtitle: 'A visual grid of our best days.',
    },
  },
  {
    id: 'romantic-editorial',
    name: 'Romantic Editorial',
    shortLabel: 'Editorial',
    description: 'Magazine-style spread pairing expressive serif headlines, pull-quotes, and arched portrait photography.',
    styleTags: ['Romantic', 'Aesthetic', 'Minimal'],
    imageFirst: false,
    palette: { bg: '#FAF3F4', accent: '#C85A72', text: '#24211F' },
    theme: 'romantic',
    tier: 'premium',
    pricePaise: 4900,
    supportedSections: ['hero', 'letter', 'gallery', 'reasons', 'final_message'],
    demo: {
      title: 'The Love Issue',
      subtitle: 'An editorial keepsake written just for you.',
    },
  },
  {
    id: 'interactive-visual-story',
    name: 'Interactive Visual Story',
    shortLabel: 'Visual Story',
    description: 'Tap-through chapter cards where each photograph unlocks a hidden memory note, question, or gift reveal.',
    styleTags: ['Interactive', 'Cinematic', 'Romantic'],
    imageFirst: true,
    palette: { bg: '#F3F0FA', accent: '#7C6FB0', text: '#1E1B4B' },
    theme: 'dreamy',
    tier: 'luxury',
    pricePaise: 4900,
    supportedSections: ['hero', 'gallery', 'question', 'gift_reveal', 'final_message'],
    demo: {
      title: 'Tap Through Our Story',
      subtitle: 'Every frame hides a secret waiting to be revealed.',
    },
  },
];

export const LAYOUT_CATEGORY_MAP = Object.fromEntries(
  AESTHETIC_LAYOUT_CATEGORIES.map((c) => [c.id, c])
);

const LEGACY_LAYOUT_STYLE_MAP = {
  'editorial-card': ['Minimal', 'Aesthetic'],
  'polaroid-grid': ['Scrapbook', 'Photo Based', 'Retro'],
  'cinematic-editorial': ['Cinematic', 'Romantic'],
  'interactive-cake': ['Interactive'],
  'timeline-scroll': ['Romantic', 'Aesthetic'],
  'gift-box-reveal': ['Interactive', 'Romantic'],
  'virtual-hug': ['Interactive', 'Romantic'],
  'flip-cards': ['Interactive', 'Scrapbook'],
};

export function resolveTemplateLayout(template) {
  return template?.layout_configuration?.layout || 'editorial-card';
}

export function resolveTemplateStyleTags(template) {
  const explicit = template?.layout_configuration?.styleTags;
  if (Array.isArray(explicit) && explicit.length > 0) return explicit;
  const layout = resolveTemplateLayout(template);
  if (LAYOUT_CATEGORY_MAP[layout]) return LAYOUT_CATEGORY_MAP[layout].styleTags;
  return LEGACY_LAYOUT_STYLE_MAP[layout] || ['Aesthetic'];
}

export function isImageFirstTemplate(template) {
  if (typeof template?.layout_configuration?.imageFirst === 'boolean') {
    return template.layout_configuration.imageFirst;
  }
  const layout = resolveTemplateLayout(template);
  return Boolean(LAYOUT_CATEGORY_MAP[layout]?.imageFirst);
}

export const LAYOUT_ARRANGEMENTS = {
  'pinterest-moodboard': [
    { id: 'default', label: 'Masonry Pinboard' },
    { id: 'staggered', label: 'Asymmetric Stagger' },
    { id: 'compact', label: 'Curated Grid' },
  ],
  'digital-scrapbook': [
    { id: 'default', label: 'Layered Collage' },
    { id: 'spread', label: 'Twin Page Spread' },
    { id: 'strip', label: 'Taped Memory Strip' },
  ],
  'polaroid-memories': [
    { id: 'default', label: 'Scattered Snapshots' },
    { id: 'grid', label: 'Aligned Polaroid Grid' },
    { id: 'strip', label: 'Horizontal Strip' },
  ],
  'aesthetic-photo-gallery': [
    { id: 'default', label: 'Hero + Exhibition' },
    { id: 'showcase', label: 'Full-Width Stack' },
    { id: 'grid', label: 'Minimalist Grid' },
  ],
  'memory-wall': [
    { id: 'default', label: 'Mosaic Wall' },
    { id: 'salon', label: 'Salon Frame Hang' },
    { id: 'pinned', label: 'Pinned Corkboard' },
  ],
  'minimal-aesthetic': [
    { id: 'default', label: 'Editorial Column' },
    { id: 'duo', label: 'Side-by-Side Duo' },
    { id: 'framed', label: 'Gallery Matting' },
  ],
  'cinematic-experience': [
    { id: 'default', label: 'Widescreen Letterbox' },
    { id: 'fullbleed', label: 'Full-Bleed Scenes' },
    { id: 'split', label: 'Director Cut Split' },
  ],
  'digital-journal': [
    { id: 'default', label: 'Two-Column Entry' },
    { id: 'timeline', label: 'Dated Margin Entries' },
    { id: 'clippings', label: 'Tucked Clippings' },
  ],
  'retro-film': [
    { id: 'default', label: 'Contact Sheet' },
    { id: 'filmstrip', label: '35mm Filmstrip' },
    { id: 'single', label: 'Darkroom Loupe' },
  ],
  'collage-grid': [
    { id: 'default', label: 'Geometric Tiles' },
    { id: 'bento', label: 'Editorial Bento' },
    { id: 'uniform', label: 'Clean Square Grid' },
  ],
  'romantic-editorial': [
    { id: 'default', label: 'Arched Feature' },
    { id: 'magazine', label: 'Magazine Spread' },
    { id: 'lookbook', label: 'Lookbook Column' },
  ],
  'interactive-visual-story': [
    { id: 'default', label: 'Tap-to-Reveal Deck' },
    { id: 'cards', label: 'Chapter Grid' },
    { id: 'film', label: 'Story Reel' },
  ],
};

export function getArrangementsForLayout(layout) {
  if (layout === 'polaroid-grid') return LAYOUT_ARRANGEMENTS['polaroid-memories'];
  if (layout === 'cinematic-editorial') return LAYOUT_ARRANGEMENTS['cinematic-experience'];
  return LAYOUT_ARRANGEMENTS[layout] || [{ id: 'default', label: 'Default Arrangement' }];
}
