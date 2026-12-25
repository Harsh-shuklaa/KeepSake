// Dynamic Occasion Design System & Configuration Resolver
// Merges database-stored occasion design configurations with rich per-slug presets.

export const DEFAULT_SECTION_ORDER = [
  'hero',
  'featured_templates',
  'marketplace',
  'interactive_demo',
  'how_it_works',
  'faqs',
  'cta',
];

export const DEFAULT_ENABLED_SECTIONS = {
  hero: true,
  featured_templates: true,
  marketplace: true,
  interactive_demo: true,
  how_it_works: true,
  faqs: true,
  cta: true,
};

export const FONT_OPTIONS = [
  { label: 'Playfair Display (Editorial Serif)', value: 'Playfair Display' },
  { label: 'Cormorant Garamond (Romantic Serif)', value: 'Cormorant Garamond' },
  { label: 'DM Serif Display (Heritage Serif)', value: 'DM Serif Display' },
  { label: 'Lora (Warm Literary Serif)', value: 'Lora' },
  { label: 'Fredoka (Playful Rounded)', value: 'Fredoka' },
  { label: 'Outfit (Fresh Modern)', value: 'Outfit' },
  { label: 'Plus Jakarta Sans (Clean Geometric)', value: 'Plus Jakarta Sans' },
  { label: 'Manrope (Editorial Sans)', value: 'Manrope' },
  { label: 'Inter (Minimal Sans)', value: 'Inter' },
];

export const HERO_LAYOUT_OPTIONS = [
  { value: 'confetti-stage', label: 'Confetti Stage (Birthday)' },
  { value: 'split-editorial', label: 'Split Editorial (Romantic)' },
  { value: 'timeline-cover', label: 'Timeline Cover (Anniversary)' },
  { value: 'quiet-letter', label: 'Quiet Letter (Apology)' },
  { value: 'collage-bento', label: 'Collage Bento (Best Friend)' },
  { value: 'starlit-sky', label: 'Starlit Sky (Miss You)' },
  { value: 'cinematic-dark', label: 'Cinematic Dark (Proposal)' },
  { value: 'horizon-bridge', label: 'Horizon Bridge (Long Distance)' },
  { value: 'family-arch', label: 'Family Arch (Parents & Family)' },
  { value: 'floating-surprise', label: 'Floating Surprise (Just Because)' },
];

export const CARD_STYLE_OPTIONS = [
  { value: 'playful-polaroid', label: 'Playful Polaroid' },
  { value: 'editorial-framed', label: 'Editorial Framed' },
  { value: 'champagne-bordered', label: 'Champagne Bordered' },
  { value: 'minimal-paper', label: 'Minimal Paper' },
  { value: 'bento-sticker', label: 'Bento Sticker' },
  { value: 'glass-starlight', label: 'Glass Starlight (Dark)' },
  { value: 'obsidian-gold', label: 'Obsidian Gold (Dark)' },
  { value: 'horizon-card', label: 'Horizon Card (Dark)' },
  { value: 'heirloom-frame', label: 'Heirloom Frame' },
  { value: 'pastel-pill', label: 'Pastel Pill' },
];

export const ANIMATION_STYLE_OPTIONS = [
  { value: 'playful-bounce', label: 'Playful Bounce' },
  { value: 'smooth-silk', label: 'Smooth Silk' },
  { value: 'graceful-fade', label: 'Graceful Fade' },
  { value: 'calm-minimal', label: 'Calm Minimal (Low Motion)' },
  { value: 'energetic-pop', label: 'Energetic Pop' },
  { value: 'dreamy-float', label: 'Dreamy Float' },
  { value: 'cinematic-reveal', label: 'Cinematic Reveal' },
  { value: 'fresh-spring', label: 'Fresh Spring' },
];

export const CTA_STYLE_OPTIONS = [
  { value: 'vibrant-pill', label: 'Vibrant Pill' },
  { value: 'velvet-burgundy', label: 'Velvet Burgundy' },
  { value: 'champagne-gold', label: 'Champagne Gold' },
  { value: 'soft-stone', label: 'Soft Stone' },
  { value: 'pop-coral', label: 'Pop Coral' },
  { value: 'lavender-glow', label: 'Lavender Glow' },
  { value: 'gilded-gold', label: 'Gilded Gold' },
  { value: 'peach-dusk', label: 'Peach Dusk' },
  { value: 'warm-amber', label: 'Warm Amber' },
  { value: 'mint-fresh', label: 'Mint Fresh' },
];

const FONT_FALLBACKS = {
  'Playfair Display': "'Playfair Display', Georgia, serif",
  'Cormorant Garamond': "'Cormorant Garamond', Georgia, serif",
  'DM Serif Display': "'DM Serif Display', Georgia, serif",
  Lora: "'Lora', Georgia, serif",
  Fredoka: "'Fredoka', 'Plus Jakarta Sans', sans-serif",
  Outfit: "'Outfit', 'Plus Jakarta Sans', sans-serif",
  'Plus Jakarta Sans': "'Plus Jakarta Sans', Inter, sans-serif",
  Manrope: "'Manrope', Inter, sans-serif",
  Inter: "'Inter', system-ui, sans-serif",
};

export const getFontFamilyCss = (fontName, fallback = 'Playfair Display') =>
  FONT_FALLBACKS[fontName] || FONT_FALLBACKS[fallback] || "'Playfair Display', Georgia, serif";

export const OCCASION_DESIGN_PRESETS = {
  birthday: {
    primaryColor: '#FF6B35',
    secondaryColor: '#7C3AED',
    backgroundColor: '#FFF8EE',
    accentColor: '#FBBF24',
    surfaceColor: '#FFFFFF',
    textColor: '#231915',
    mutedColor: '#6D5B53',
    borderColor: '#F5DFC6',
    isDark: false,
    headingFont: 'Fredoka',
    bodyFont: 'Plus Jakarta Sans',
    heroLayout: 'confetti-stage',
    decorativeElements: ['cake-illustration', 'floating-gifts', 'confetti-burst', 'balloons'],
    animationStyle: 'playful-bounce',
    cardStyle: 'playful-polaroid',
    sectionLayout: 'festive-staggered',
    ctaStyle: 'vibrant-pill',
    tagline: 'Make a Wish · Interactive Celebrations',
    demoType: 'birthday-cake',
    howItWorks: [
      { title: 'Pick a Birthday Vibe', desc: 'Choose from interactive candle cakes, polaroid walls, or luxury gold tributes.' },
      { title: 'Add Photos & Wishes', desc: 'Upload favorite snapshots, inside jokes, and a custom birthday soundtrack.' },
      { title: 'Send the Celebration Link', desc: 'They tap to blow out candles, pop confetti, and unwrap your digital gift.' },
    ],
    faqs: [
      { q: 'Can they really blow out the birthday candles?', a: 'Yes! Our Interactive Cake experience lets them tap each candle flame to blow it out and trigger a confetti celebration.' },
      { q: 'Can I schedule the birthday link or keep it private?', a: 'You can create it ahead of time, preview it live, and share the private link right at midnight.' },
      { q: 'How many birthday photos can I include?', a: 'Mini includes 3 photos, Classic supports 15, Premium supports 35, and Luxury allows up to 100 photos.' },
    ],
  },

  'valentines-day': {
    primaryColor: '#7A1C33',
    secondaryColor: '#F4C2C2',
    backgroundColor: '#FDF5F6',
    accentColor: '#D96C83',
    surfaceColor: '#FFFFFF',
    textColor: '#2A1218',
    mutedColor: '#7D5A63',
    borderColor: '#EED6DC',
    isDark: false,
    headingFont: 'Cormorant Garamond',
    bodyFont: 'Manrope',
    heroLayout: 'split-editorial',
    decorativeElements: ['wax-seal-letter', 'pressed-roses', 'silk-ribbon'],
    animationStyle: 'smooth-silk',
    cardStyle: 'editorial-framed',
    sectionLayout: 'romantic-editorial',
    ctaStyle: 'velvet-burgundy',
    tagline: 'Written With Devotion',
    demoType: 'love-letter',
    howItWorks: [
      { title: 'Select a Love Letter Layout', desc: 'From minimalist wax-sealed notes to full romantic timelines with music.' },
      { title: 'Pour Your Heart Out', desc: 'Write your personal letter, add shared memories, and list reasons you adore them.' },
      { title: 'Deliver a Timeless Keepsake', desc: 'Share a private link they can revisit whenever they want to feel loved.' },
    ],
    faqs: [
      { q: 'Can I add background romantic music?', a: 'Classic, Premium, and Luxury tiers include curated romantic soundtracks or your chosen song.' },
      { q: 'Is my love letter private?', a: 'Every surprise is hosted on a unique, unindexed link—and you can even add a secret passcode.' },
      { q: 'Can I edit my letter after publishing?', a: 'Yes, you can update your message and photos anytime from your dashboard.' },
    ],
  },

  anniversary: {
    primaryColor: '#8C6D4F',
    secondaryColor: '#E9DFD3',
    backgroundColor: '#FAF6EF',
    accentColor: '#C9A24B',
    surfaceColor: '#FFFFFF',
    textColor: '#272019',
    mutedColor: '#736558',
    borderColor: '#E6DDD0',
    isDark: false,
    headingFont: 'DM Serif Display',
    bodyFont: 'Lora',
    heroLayout: 'timeline-cover',
    decorativeElements: ['champagne-rings', 'timeline-line', 'archival-stamp'],
    animationStyle: 'graceful-fade',
    cardStyle: 'champagne-bordered',
    sectionLayout: 'editorial-timeline',
    ctaStyle: 'champagne-gold',
    tagline: 'Every Chapter Together',
    demoType: 'anniversary-timeline',
    howItWorks: [
      { title: 'Choose an Archival Layout', desc: 'Select a timeline-inspired keepsake crafted for relationship milestones.' },
      { title: 'Curate Your Milestones', desc: 'Add your first date, trips, and turning points with dates and captions.' },
      { title: 'Toast to Forever', desc: 'Gift them an editorial story of your journey that lasts for years.' },
    ],
    faqs: [
      { q: 'How does the anniversary timeline work?', a: 'You can add dated milestones with photos and captions that unfold gracefully as they scroll.' },
      { q: 'Which tier is best for a 1st or 5th anniversary?', a: 'Premium and Luxury tiers include full interactive timelines, music, and extended or lifetime validity.' },
      { q: 'Can I include a countdown or days-together counter?', a: 'Yes! Our anniversary templates highlight how long you have been together.' },
    ],
  },

  apology: {
    primaryColor: '#6E5A58',
    secondaryColor: '#E8DDD8',
    backgroundColor: '#F8F4F0',
    accentColor: '#B88A8A',
    surfaceColor: '#FFFCFA',
    textColor: '#2E2625',
    mutedColor: '#766765',
    borderColor: '#E6DBD6',
    isDark: false,
    headingFont: 'Lora',
    bodyFont: 'Inter',
    heroLayout: 'quiet-letter',
    decorativeElements: ['folded-letter', 'minimal-border'],
    animationStyle: 'calm-minimal',
    cardStyle: 'minimal-paper',
    sectionLayout: 'quiet-centered',
    ctaStyle: 'soft-stone',
    tagline: 'Sincere Words, Gently Delivered',
    demoType: 'apology-note',
    howItWorks: [
      { title: 'Choose a Calm, Sincere Format', desc: 'Distraction-free stationery layouts designed to let honesty speak clearly.' },
      { title: 'Write Without Rushing', desc: 'Express what happened, what they mean to you, and include a gentle memory.' },
      { title: 'Give Them Space to Read', desc: 'Send a quiet link they can open in their own time without pressure.' },
    ],
    faqs: [
      { q: 'Why are apology templates more minimal?', a: 'When saying sorry, loud animations feel out of place. We use calm typography and gentle pacing.' },
      { q: 'Can I include a forgiveness prompt or response?', a: 'Yes, Classic and Premium apology templates include a gentle "Talk when you’re ready" prompt.' },
      { q: 'Can I keep it completely simple with just a letter?', a: 'Our Mini "A Letter From My Heart" template focuses purely on your words and up to 3 photos.' },
    ],
  },

  'best-friend': {
    primaryColor: '#FF6B6B',
    secondaryColor: '#2563EB',
    backgroundColor: '#FFFBEB',
    accentColor: '#FACC15',
    surfaceColor: '#FFFFFF',
    textColor: '#1E293B',
    mutedColor: '#5B6472',
    borderColor: '#FDE68A',
    isDark: false,
    headingFont: 'Fredoka',
    bodyFont: 'Plus Jakarta Sans',
    heroLayout: 'collage-bento',
    decorativeElements: ['polaroid-collage', 'doodle-stars', 'sticker-badges'],
    animationStyle: 'energetic-pop',
    cardStyle: 'bento-sticker',
    sectionLayout: 'playful-collage',
    ctaStyle: 'pop-coral',
    tagline: 'Partners in Every Chaos',
    demoType: 'friendship-cards',
    howItWorks: [
      { title: 'Pick a Collage or Bento Layout', desc: 'High-energy layouts built for throwback chaos, memes, and inside jokes.' },
      { title: 'Drop Your Best Memories', desc: 'Upload unfiltered photos, rank your favorite adventures, and add a hype song.' },
      { title: 'Surprise Your Ride-or-Die', desc: 'Send the link and watch them screenshot every single card.' },
    ],
    faqs: [
      { q: 'Are there interactive games or flip cards?', a: 'Yes! Best Friend templates feature interactive flip cards for inside jokes and reasons they are iconic.' },
      { q: 'Can I add funny captions to every photo?', a: 'Every polaroid and bento tile supports custom captions and dates.' },
      { q: 'What if I want to gift it for Friendship Day or their birthday?', a: 'You can customize every heading to fit Friendship Day, graduation, or just a random Tuesday.' },
    ],
  },

  'miss-you': {
    primaryColor: '#9F8FEF',
    secondaryColor: '#1E1B4B',
    backgroundColor: '#0F172A',
    accentColor: '#C4B5FD',
    surfaceColor: '#1E293B',
    textColor: '#F8FAFC',
    mutedColor: '#CBD5E1',
    borderColor: '#334155',
    isDark: true,
    headingFont: 'Cormorant Garamond',
    bodyFont: 'Manrope',
    heroLayout: 'starlit-sky',
    decorativeElements: ['crescent-moon', 'constellations', 'soft-nebula'],
    animationStyle: 'dreamy-float',
    cardStyle: 'glass-starlight',
    sectionLayout: 'nocturne-flow',
    ctaStyle: 'lavender-glow',
    tagline: 'Under the Same Night Sky',
    demoType: 'night-sky',
    howItWorks: [
      { title: 'Select a Night-Sky Keepsake', desc: 'Dreamy midnight and lavender designs crafted for quiet late-night thoughts.' },
      { title: 'Fill the Stars With Memories', desc: 'Write notes they can tap to reveal, paired with calming ambient music.' },
      { title: 'Send Warmth Across the Miles', desc: 'Let them feel close to you whenever they look up at the night sky.' },
    ],
    faqs: [
      { q: 'What makes Miss You pages feel different?', a: 'They use soft midnight-blue and lavender gradients, glowing star motifs, and calm floating transitions.' },
      { q: 'Can I include soothing background audio?', a: 'Yes, Classic and above let you pair your note with gentle background music.' },
      { q: 'Can they revisit it whenever they miss me too?', a: 'Yes—your link stays live for 30 days to lifetime depending on your chosen tier.' },
    ],
  },

  proposal: {
    primaryColor: '#D4AF37',
    secondaryColor: '#5C1124',
    backgroundColor: '#140C0F',
    accentColor: '#E5C158',
    surfaceColor: '#1F1217',
    textColor: '#FAF6EE',
    mutedColor: '#D6C7C2',
    borderColor: '#4A2430',
    isDark: true,
    headingFont: 'Playfair Display',
    bodyFont: 'Manrope',
    heroLayout: 'cinematic-dark',
    decorativeElements: ['velvet-ring-box', 'gold-filigree', 'spotlight-glow'],
    animationStyle: 'cinematic-reveal',
    cardStyle: 'obsidian-gold',
    sectionLayout: 'cinematic-stage',
    ctaStyle: 'gilded-gold',
    tagline: 'The Question of a Lifetime',
    demoType: 'proposal-reveal',
    howItWorks: [
      { title: 'Choose a Cinematic Stage', desc: 'Deep burgundy, obsidian, and gilded gold layouts built for dramatic pacing.' },
      { title: 'Build Up to the Question', desc: 'Walk them through your favorite memories before unlocking the final "Will you?" reveal.' },
      { title: 'Capture the Moment', desc: 'Hand them your phone or send the link right as you get down on one knee.' },
    ],
    faqs: [
      { q: 'Does it include an interactive "Will you marry me?" reveal?', a: 'Yes! Our proposal templates build anticipation through your story and end with an interactive reveal.' },
      { q: 'Can I protect it with a secret passcode until the exact moment?', a: 'Yes, you can gate the experience behind a meaningful date or secret word.' },
      { q: 'Does Luxury include lifetime hosting?', a: 'Yes, the Luxury tier includes lifetime validity so your proposal story stays online forever.' },
    ],
  },

  'long-distance': {
    primaryColor: '#818CF8',
    secondaryColor: '#FDBA74',
    backgroundColor: '#111827',
    accentColor: '#C4B5FD',
    surfaceColor: '#1F2937',
    textColor: '#F9FAFB',
    mutedColor: '#D1D5DB',
    borderColor: '#374151',
    isDark: true,
    headingFont: 'Cormorant Garamond',
    bodyFont: 'Plus Jakarta Sans',
    heroLayout: 'horizon-bridge',
    decorativeElements: ['moon-and-stars', 'distance-arc', 'warm-horizon'],
    animationStyle: 'dreamy-float',
    cardStyle: 'horizon-card',
    sectionLayout: 'bridge-story',
    ctaStyle: 'peach-dusk',
    tagline: 'Miles Apart, Hearts Aligned',
    demoType: 'distance-bridge',
    howItWorks: [
      { title: 'Pick a Distance-to-Togetherness Layout', desc: 'Designed around countdowns, dual horizons, and shared dreams.' },
      { title: 'Add Your Reunion Countdown', desc: 'Set the date you see each other next alongside letters and favorite photos.' },
      { title: 'Bridge Every Time Zone', desc: 'Give them a comforting space to open whenever the distance feels heavy.' },
    ],
    faqs: [
      { q: 'Can I add a live countdown to our next meetup?', a: 'Yes! Long-distance templates include a live countdown timer to your next reunion date.' },
      { q: 'Does it work well across different time zones?', a: 'It works in any browser worldwide with instant loading and mobile-first layouts.' },
      { q: 'Can we both look back at it later?', a: 'Yes, your keepsake remains accessible so you can relive it even after you close the distance.' },
    ],
  },

  'parents-family': {
    primaryColor: '#B8864B',
    secondaryColor: '#F6D8C0',
    backgroundColor: '#FDF8F2',
    accentColor: '#D4A373',
    surfaceColor: '#FFFFFF',
    textColor: '#2B2118',
    mutedColor: '#756456',
    borderColor: '#EADBC8',
    isDark: false,
    headingFont: 'DM Serif Display',
    bodyFont: 'Lora',
    heroLayout: 'family-arch',
    decorativeElements: ['heirloom-frame', 'warm-botanicals', 'golden-crest'],
    animationStyle: 'graceful-fade',
    cardStyle: 'heirloom-frame',
    sectionLayout: 'warm-heritage',
    ctaStyle: 'warm-amber',
    tagline: 'For the Hands That Raised Us',
    demoType: 'family-album',
    howItWorks: [
      { title: 'Choose an Heirloom Layout', desc: 'Warm, legible, and dignified designs that parents and elders love reading.' },
      { title: 'Gather Family Portraits & Notes', desc: 'Combine childhood photos, family milestones, and heartfelt gratitude.' },
      { title: 'Share With the Whole Family', desc: 'Easy to open on any phone or tablet—no app download required.' },
    ],
    faqs: [
      { q: 'Is it easy for parents to open and navigate?', a: 'Yes! We use high-contrast, large, legible typography and simple tap-through sections.' },
      { q: 'Can siblings contribute memories together?', a: 'You can collect notes and photos from siblings and assemble them in one unified studio.' },
      { q: 'Is this great for Parents’ Anniversary, Mother’s Day, or Father’s Day?', a: 'Absolutely—you can tailor the title for anniversaries, birthdays, or family reunions.' },
    ],
  },

  'just-because': {
    primaryColor: '#2A9D8F',
    secondaryColor: '#F4A261',
    backgroundColor: '#F3FBF8',
    accentColor: '#E76F51',
    surfaceColor: '#FFFFFF',
    textColor: '#1B2E2B',
    mutedColor: '#56706C',
    borderColor: '#CBEAE2',
    isDark: false,
    headingFont: 'Outfit',
    bodyFont: 'Plus Jakarta Sans',
    heroLayout: 'floating-surprise',
    decorativeElements: ['pastel-confetti', 'ribbon-box', 'fresh-sparkles'],
    animationStyle: 'fresh-spring',
    cardStyle: 'pastel-pill',
    sectionLayout: 'airy-asymmetric',
    ctaStyle: 'mint-fresh',
    tagline: 'No Reason Needed to Brighten Their Day',
    demoType: 'surprise-box',
    howItWorks: [
      { title: 'Pick a Fresh Surprise Box', desc: 'Light, joyful pastel layouts made to turn an ordinary Tuesday into a memory.' },
      { title: 'Drop a Quick Note & Photos', desc: 'Takes under 3 minutes—add a compliment, a photo, and an instant smile.' },
      { title: 'Send an Unexpected Smile', desc: 'Sometimes the best gifts are the ones nobody saw coming.' },
    ],
    faqs: [
      { q: 'How fast can I create a Just Because surprise?', a: 'Mini templates take less than 3 minutes to personalize and share.' },
      { q: 'Is there a budget-friendly option?', a: 'Yes, our Basic plan starts at just ₹49 for a complete personalized surprise.' },
      { q: 'Who can I send a Just Because gift to?', a: 'Anyone—a partner, a friend having a tough week, a sibling, or a coworker.' },
    ],
  },

  congratulations: {
    slug: 'congratulations',
    name: 'Congratulations',
    primaryColor: '#152238',
    secondaryColor: '#D4AF37',
    accentColor: '#D4AF37',
    backgroundColor: '#FAF5ED',
    surfaceColor: '#FFFFFF',
    textColor: '#152238',
    mutedColor: '#44474D',
    borderColor: '#E7E2DA',
    isDark: false,
    headingFont: 'Cormorant Garamond',
    bodyFont: 'Lato',
    heroLayout: 'spotlight-trophy',
    decorativeElements: ['gold-confetti', 'laurel-crest', 'champagne-shimmer'],
    animationStyle: 'celebration-lift',
    cardStyle: 'gold-bordered',
    sectionLayout: 'editorial-milestone',
    ctaStyle: 'champagne-gold',
    tagline: 'Celebrate Their Achievements & Unforgettable Moments',
    demoType: 'confetti-reveal',
    howItWorks: [
      { title: 'Choose Your Celebration Tier', desc: 'Start with Basic (₹49), step up to Premium (₹79), or unlock Ultimate (₹99) with voice notes & family wishes.' },
      { title: 'Personalize Their Milestone', desc: 'Add their achievement title, heartfelt letter, celebration cards, timeline, and favorite photographs.' },
      { title: 'Share a Keepsake Forever', desc: 'Send a custom celebration link that opens with confetti, music, and interactive reveals.' },
    ],
    faqs: [
      { q: 'What achievements does this work for?', a: 'Graduation, New Job, Exam Success, Promotion, Business Launch, Competition Winner, and any proud milestone.' },
      { q: 'Can friends and family add wishes?', a: 'Yes! The Ultimate tier includes a dedicated Friends & Family Wishes section plus a personal voice message.' },
      { q: 'Does it work on mobile and desktop?', a: 'Every Congratulations keepsake is crafted for both full-bleed desktop storytelling and touch-friendly mobile screens.' },
    ],
  },
};

// Map related DB slugs to the 10 core design identities when no DB override is present
const SLUG_ALIASES = {
  'parents-anniversary': 'parents-family',
  'mothers-day': 'parents-family',
  'fathers-day': 'parents-family',
  'family-memories': 'parents-family',
  'sibling-surprise': 'parents-family',
  'marriage-proposal': 'proposal',
  engagement: 'proposal',
  'wedding-anniversary': 'anniversary',
  'friendship-day': 'best-friend',
  'i-miss-you': 'miss-you',
  'open-when-sad': 'miss-you',
  'feeling-sad': 'apology',
  'say-sorry': 'apology',
  'make-them-smile': 'just-because',
  'thank-you': 'just-because',
  'love-confession': 'valentines-day',
  'romantic-surprise': 'valentines-day',
  'first-date': 'valentines-day',
  'first-kiss': 'valentines-day',
  graduation: 'congratulations',
  achievement: 'congratulations',
};

export function resolveOccasionDesign(occasion = null, slug = '') {
  const effectiveSlug = occasion?.slug || slug || 'just-because';
  const presetKey = OCCASION_DESIGN_PRESETS[effectiveSlug]
    ? effectiveSlug
    : SLUG_ALIASES[effectiveSlug] || 'just-because';
  const preset = OCCASION_DESIGN_PRESETS[presetKey];
  const cfg = occasion?.design_config && typeof occasion.design_config === 'object' ? occasion.design_config : {};

  const backgroundColor = occasion?.background_color || preset.backgroundColor;
  const isDark =
    typeof cfg.is_dark === 'boolean'
      ? cfg.is_dark
      : isColorDark(backgroundColor) ?? preset.isDark;

  return {
    slug: effectiveSlug,
    presetKey,
    primaryColor: occasion?.primary_color || occasion?.theme_color || preset.primaryColor,
    secondaryColor: occasion?.secondary_color || preset.secondaryColor,
    backgroundColor,
    accentColor: occasion?.accent_color || preset.accentColor,
    surfaceColor: isDark ? '#1B2232' : preset.surfaceColor,
    textColor: isDark ? '#F8FAFC' : preset.textColor,
    mutedColor: isDark ? '#CBD5E1' : preset.mutedColor,
    borderColor: isDark ? 'rgba(255,255,255,0.14)' : preset.borderColor,
    isDark,
    headingFont: occasion?.heading_font || preset.headingFont,
    bodyFont: occasion?.body_font || preset.bodyFont,
    headingFontCss: getFontFamilyCss(occasion?.heading_font || preset.headingFont),
    bodyFontCss: getFontFamilyCss(occasion?.body_font || preset.bodyFont, 'Manrope'),
    heroLayout: occasion?.hero_layout || preset.heroLayout,
    heroImage: occasion?.banner_url || null,
    decorativeElements:
      Array.isArray(occasion?.decorative_elements) && occasion.decorative_elements.length > 0
        ? occasion.decorative_elements
        : preset.decorativeElements,
    animationStyle: occasion?.animation_style || preset.animationStyle,
    cardStyle: occasion?.card_style || preset.cardStyle,
    sectionLayout: occasion?.section_layout || preset.sectionLayout,
    ctaStyle: occasion?.cta_style || preset.ctaStyle,
    tagline: cfg.tagline || preset.tagline,
    demoType: cfg.demo_type || preset.demoType,
    sectionOrder:
      Array.isArray(cfg.section_order) && cfg.section_order.length > 0
        ? cfg.section_order
        : DEFAULT_SECTION_ORDER,
    enabledSections: {
      ...DEFAULT_ENABLED_SECTIONS,
      ...(cfg.enabled_sections && typeof cfg.enabled_sections === 'object' ? cfg.enabled_sections : {}),
    },
    howItWorks: Array.isArray(cfg.how_it_works) && cfg.how_it_works.length > 0 ? cfg.how_it_works : preset.howItWorks,
    faqs: Array.isArray(cfg.faqs) && cfg.faqs.length > 0 ? cfg.faqs : preset.faqs,
  };
}

function isColorDark(hex) {
  if (!hex || typeof hex !== 'string' || !hex.startsWith('#')) return null;
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return null;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.45;
}
