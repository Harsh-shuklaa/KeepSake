-- ============================================================================
-- Occasion-Specific Design System Migration (Idempotent, Non-Destructive)
-- ============================================================================

-- 1. Extend `public.occasions` with dynamic design configuration columns
alter table public.occasions add column if not exists primary_color text;
alter table public.occasions add column if not exists secondary_color text;
alter table public.occasions add column if not exists accent_color text;
alter table public.occasions add column if not exists heading_font text;
alter table public.occasions add column if not exists body_font text;
alter table public.occasions add column if not exists hero_layout text;
alter table public.occasions add column if not exists decorative_elements jsonb not null default '[]'::jsonb;
alter table public.occasions add column if not exists animation_style text;
alter table public.occasions add column if not exists card_style text;
alter table public.occasions add column if not exists section_layout text;
alter table public.occasions add column if not exists cta_style text;
alter table public.occasions add column if not exists design_config jsonb not null default '{}'::jsonb;

-- 2. Ensure `parents-family` exists as a dedicated occasion slug
insert into public.occasions
  (name, slug, short_description, description, category, icon, theme_color, background_color, display_order, is_featured, is_active)
values
  ('Parents & Family', 'parents-family', 'Honor the roots that hold you together', 'Warm, timeless digital keepsakes celebrating family milestones, gratitude, and shared memories.', 'Friendship & Family', 'home', '#B8864B', '#FDF8F2', 29, true, true)
on conflict (slug) do nothing;

-- 3. Seed bespoke visual identities for the 10 core occasions
update public.occasions set
  primary_color = '#FF6B35',
  secondary_color = '#7C3AED',
  background_color = '#FFF8EE',
  accent_color = '#FBBF24',
  theme_color = '#FF6B35',
  heading_font = 'Fredoka',
  body_font = 'Plus Jakarta Sans',
  hero_layout = 'confetti-stage',
  decorative_elements = '["cake-illustration","floating-gifts","confetti-burst","balloons"]'::jsonb,
  animation_style = 'playful-bounce',
  card_style = 'playful-polaroid',
  section_layout = 'festive-staggered',
  cta_style = 'vibrant-pill',
  design_config = '{
    "tagline": "Make a Wish · Interactive Celebrations",
    "demo_type": "birthday-cake",
    "section_order": ["hero","featured_templates","marketplace","interactive_demo","how_it_works","faqs","cta"],
    "enabled_sections": {"hero":true,"featured_templates":true,"marketplace":true,"interactive_demo":true,"how_it_works":true,"faqs":true,"cta":true}
  }'::jsonb
where slug = 'birthday';

update public.occasions set
  primary_color = '#7A1C33',
  secondary_color = '#F4C2C2',
  background_color = '#FDF5F6',
  accent_color = '#D96C83',
  theme_color = '#7A1C33',
  heading_font = 'Cormorant Garamond',
  body_font = 'Manrope',
  hero_layout = 'split-editorial',
  decorative_elements = '["wax-seal-letter","pressed-roses","silk-ribbon"]'::jsonb,
  animation_style = 'smooth-silk',
  card_style = 'editorial-framed',
  section_layout = 'romantic-editorial',
  cta_style = 'velvet-burgundy',
  design_config = '{
    "tagline": "Written With Devotion",
    "demo_type": "love-letter",
    "section_order": ["hero","featured_templates","marketplace","interactive_demo","how_it_works","faqs","cta"],
    "enabled_sections": {"hero":true,"featured_templates":true,"marketplace":true,"interactive_demo":true,"how_it_works":true,"faqs":true,"cta":true}
  }'::jsonb
where slug = 'valentines-day';

update public.occasions set
  primary_color = '#8C6D4F',
  secondary_color = '#E9DFD3',
  background_color = '#FAF6EF',
  accent_color = '#C9A24B',
  theme_color = '#8C6D4F',
  heading_font = 'DM Serif Display',
  body_font = 'Lora',
  hero_layout = 'timeline-cover',
  decorative_elements = '["champagne-rings","timeline-line","archival-stamp"]'::jsonb,
  animation_style = 'graceful-fade',
  card_style = 'champagne-bordered',
  section_layout = 'editorial-timeline',
  cta_style = 'champagne-gold',
  design_config = '{
    "tagline": "Every Chapter Together",
    "demo_type": "anniversary-timeline",
    "section_order": ["hero","featured_templates","marketplace","interactive_demo","how_it_works","faqs","cta"],
    "enabled_sections": {"hero":true,"featured_templates":true,"marketplace":true,"interactive_demo":true,"how_it_works":true,"faqs":true,"cta":true}
  }'::jsonb
where slug = 'anniversary';

update public.occasions set
  primary_color = '#6E5A58',
  secondary_color = '#E8DDD8',
  background_color = '#F8F4F0',
  accent_color = '#B88A8A',
  theme_color = '#6E5A58',
  heading_font = 'Lora',
  body_font = 'Inter',
  hero_layout = 'quiet-letter',
  decorative_elements = '["folded-letter","minimal-border"]'::jsonb,
  animation_style = 'calm-minimal',
  card_style = 'minimal-paper',
  section_layout = 'quiet-centered',
  cta_style = 'soft-stone',
  design_config = '{
    "tagline": "Sincere Words, Gently Delivered",
    "demo_type": "apology-note",
    "section_order": ["hero","featured_templates","marketplace","interactive_demo","how_it_works","faqs","cta"],
    "enabled_sections": {"hero":true,"featured_templates":true,"marketplace":true,"interactive_demo":true,"how_it_works":true,"faqs":true,"cta":true}
  }'::jsonb
where slug = 'apology';

update public.occasions set
  primary_color = '#FF6B6B',
  secondary_color = '#2563EB',
  background_color = '#FFFBEB',
  accent_color = '#FACC15',
  theme_color = '#FF6B6B',
  heading_font = 'Fredoka',
  body_font = 'Plus Jakarta Sans',
  hero_layout = 'collage-bento',
  decorative_elements = '["polaroid-collage","doodle-stars","sticker-badges"]'::jsonb,
  animation_style = 'energetic-pop',
  card_style = 'bento-sticker',
  section_layout = 'playful-collage',
  cta_style = 'pop-coral',
  design_config = '{
    "tagline": "Partners in Every Chaos",
    "demo_type": "friendship-cards",
    "section_order": ["hero","featured_templates","marketplace","interactive_demo","how_it_works","faqs","cta"],
    "enabled_sections": {"hero":true,"featured_templates":true,"marketplace":true,"interactive_demo":true,"how_it_works":true,"faqs":true,"cta":true}
  }'::jsonb
where slug = 'best-friend';

update public.occasions set
  primary_color = '#9F8FEF',
  secondary_color = '#1E1B4B',
  background_color = '#0F172A',
  accent_color = '#C4B5FD',
  theme_color = '#9F8FEF',
  heading_font = 'Cormorant Garamond',
  body_font = 'Manrope',
  hero_layout = 'starlit-sky',
  decorative_elements = '["crescent-moon","constellations","soft-nebula"]'::jsonb,
  animation_style = 'dreamy-float',
  card_style = 'glass-starlight',
  section_layout = 'nocturne-flow',
  cta_style = 'lavender-glow',
  design_config = '{
    "tagline": "Under the Same Night Sky",
    "demo_type": "night-sky",
    "is_dark": true,
    "section_order": ["hero","featured_templates","marketplace","interactive_demo","how_it_works","faqs","cta"],
    "enabled_sections": {"hero":true,"featured_templates":true,"marketplace":true,"interactive_demo":true,"how_it_works":true,"faqs":true,"cta":true}
  }'::jsonb
where slug = 'miss-you';

update public.occasions set
  primary_color = '#D4AF37',
  secondary_color = '#5C1124',
  background_color = '#140C0F',
  accent_color = '#E5C158',
  theme_color = '#D4AF37',
  heading_font = 'Playfair Display',
  body_font = 'Manrope',
  hero_layout = 'cinematic-dark',
  decorative_elements = '["velvet-ring-box","gold-filigree","spotlight-glow"]'::jsonb,
  animation_style = 'cinematic-reveal',
  card_style = 'obsidian-gold',
  section_layout = 'cinematic-stage',
  cta_style = 'gilded-gold',
  design_config = '{
    "tagline": "The Question of a Lifetime",
    "demo_type": "proposal-reveal",
    "is_dark": true,
    "section_order": ["hero","featured_templates","marketplace","interactive_demo","how_it_works","faqs","cta"],
    "enabled_sections": {"hero":true,"featured_templates":true,"marketplace":true,"interactive_demo":true,"how_it_works":true,"faqs":true,"cta":true}
  }'::jsonb
where slug = 'proposal';

update public.occasions set
  primary_color = '#818CF8',
  secondary_color = '#FDBA74',
  background_color = '#111827',
  accent_color = '#C4B5FD',
  theme_color = '#818CF8',
  heading_font = 'Cormorant Garamond',
  body_font = 'Plus Jakarta Sans',
  hero_layout = 'horizon-bridge',
  decorative_elements = '["moon-and-stars","distance-arc","warm-horizon"]'::jsonb,
  animation_style = 'dreamy-float',
  card_style = 'horizon-card',
  section_layout = 'bridge-story',
  cta_style = 'peach-dusk',
  design_config = '{
    "tagline": "Miles Apart, Hearts Aligned",
    "demo_type": "distance-bridge",
    "is_dark": true,
    "section_order": ["hero","featured_templates","marketplace","interactive_demo","how_it_works","faqs","cta"],
    "enabled_sections": {"hero":true,"featured_templates":true,"marketplace":true,"interactive_demo":true,"how_it_works":true,"faqs":true,"cta":true}
  }'::jsonb
where slug = 'long-distance';

update public.occasions set
  primary_color = '#B8864B',
  secondary_color = '#F6D8C0',
  background_color = '#FDF8F2',
  accent_color = '#D4A373',
  theme_color = '#B8864B',
  heading_font = 'DM Serif Display',
  body_font = 'Lora',
  hero_layout = 'family-arch',
  decorative_elements = '["heirloom-frame","warm-botanicals","golden-crest"]'::jsonb,
  animation_style = 'graceful-fade',
  card_style = 'heirloom-frame',
  section_layout = 'warm-heritage',
  cta_style = 'warm-amber',
  design_config = '{
    "tagline": "For the Hands That Raised Us",
    "demo_type": "family-album",
    "section_order": ["hero","featured_templates","marketplace","interactive_demo","how_it_works","faqs","cta"],
    "enabled_sections": {"hero":true,"featured_templates":true,"marketplace":true,"interactive_demo":true,"how_it_works":true,"faqs":true,"cta":true}
  }'::jsonb
where slug = 'parents-family';

update public.occasions set
  primary_color = '#2A9D8F',
  secondary_color = '#F4A261',
  background_color = '#F3FBF8',
  accent_color = '#E76F51',
  theme_color = '#2A9D8F',
  heading_font = 'Outfit',
  body_font = 'Plus Jakarta Sans',
  hero_layout = 'floating-surprise',
  decorative_elements = '["pastel-confetti","ribbon-box","fresh-sparkles"]'::jsonb,
  animation_style = 'fresh-spring',
  card_style = 'pastel-pill',
  section_layout = 'airy-asymmetric',
  cta_style = 'mint-fresh',
  design_config = '{
    "tagline": "No Reason Needed to Brighten Their Day",
    "demo_type": "surprise-box",
    "section_order": ["hero","featured_templates","marketplace","interactive_demo","how_it_works","faqs","cta"],
    "enabled_sections": {"hero":true,"featured_templates":true,"marketplace":true,"interactive_demo":true,"how_it_works":true,"faqs":true,"cta":true}
  }'::jsonb
where slug = 'just-because';

-- 4. Seed additional templates for occasions that need full tier coverage
insert into public.templates (
  name, slug, occasion_id, description, tier, price_paise, is_premium, theme,
  layout_configuration, supported_sections, customization_options, animation_configuration,
  is_featured, is_active, is_published, display_order, popularity_score
)
values
  (
    'Midnight Sky Note',
    'midnight-sky-note',
    (select id from public.occasions where slug = 'miss-you' limit 1),
    'A serene night-sky keepsake with glowing constellations and a heartfelt voice-style letter.',
    'classic', 9900, true, 'dreamy',
    '{"layout":"starlit-note","palette":{"bg":"#0F172A","accent":"#C4B5FD"},"demo":{"title":"Thinking of You Tonight","subtitle":"Same stars, same moon, just waiting to see you again."}}'::jsonb,
    '["hero","letter","gallery","music","final_message"]'::jsonb,
    '{"maxPhotos":15,"allowMusic":true,"allowTimeline":false}'::jsonb,
    '{"preset":"dreamy"}'::jsonb,
    true, true, true, 16, 92
  ),
  (
    'Constellation of Us',
    'constellation-of-us',
    (select id from public.occasions where slug = 'miss-you' limit 1),
    'Interactive star map of your favorite memories paired with soothing ambient music.',
    'premium', 19900, true, 'dreamy',
    '{"layout":"star-map","palette":{"bg":"#1E1B4B","accent":"#9F8FEF"},"demo":{"title":"Every Star Is a Memory","subtitle":"Tap the glowing stars to read why I miss you."}}'::jsonb,
    '["hero","reasons","gallery","music","gift_reveal","final_message"]'::jsonb,
    '{"maxPhotos":35,"allowMusic":true,"allowTimeline":true}'::jsonb,
    '{"preset":"dreamy"}'::jsonb,
    true, true, true, 17, 90
  ),
  (
    'Across Time Zones',
    'across-time-zones',
    (select id from public.occasions where slug = 'long-distance' limit 1),
    'Countdown to your next reunion with dual time-zone headers, letters, and shared milestones.',
    'premium', 19900, true, 'dreamy',
    '{"layout":"distance-bridge","palette":{"bg":"#111827","accent":"#FDBA74"},"demo":{"title":"Counting Down the Miles","subtitle":"Every day brings us closer to our next airport hug."}}'::jsonb,
    '["hero","countdown","timeline","gallery","letter","music","final_message"]'::jsonb,
    '{"maxPhotos":35,"allowMusic":true,"allowTimeline":true}'::jsonb,
    '{"preset":"smooth"}'::jsonb,
    true, true, true, 18, 94
  ),
  (
    'Heirloom Family Album',
    'heirloom-family-album',
    (select id from public.occasions where slug = 'parents-family' limit 1),
    'A warm, dignified digital keepsake honoring decades of family love, wisdom, and togetherness.',
    'luxury', 39900, true, 'elegant',
    '{"layout":"heirloom-album","palette":{"bg":"#FDF8F2","accent":"#B8864B"},"demo":{"title":"Our Family Story","subtitle":"For the love that built our home and shaped our lives."}}'::jsonb,
    '["hero","timeline","gallery","letter","music","final_message"]'::jsonb,
    '{"maxPhotos":100,"allowMusic":true,"allowTimeline":true}'::jsonb,
    '{"preset":"graceful"}'::jsonb,
    true, true, true, 19, 95
  ),
  (
    'Gratitude For Home',
    'gratitude-for-home',
    (select id from public.occasions where slug = 'parents-family' limit 1),
    'Simple, heartfelt appreciation card with family portraits and a warm thank-you letter.',
    'mini', 4900, false, 'elegant',
    '{"layout":"editorial-card","palette":{"bg":"#FDF8F2","accent":"#B8864B"},"demo":{"title":"Thank You, Mom & Dad","subtitle":"For every quiet sacrifice and every warm embrace."}}'::jsonb,
    '["hero","letter","gallery","final_message"]'::jsonb,
    '{"maxPhotos":3,"allowMusic":false,"allowTimeline":false}'::jsonb,
    '{"preset":"subtle"}'::jsonb,
    false, true, true, 20, 87
  ),
  (
    'Pastel Pop Surprise',
    'pastel-pop-surprise',
    (select id from public.occasions where slug = 'just-because' limit 1),
    'A cheerful mint-and-peach surprise box filled with instant compliments and a mini photo strip.',
    'mini', 4900, false, 'playful',
    '{"layout":"surprise-box","palette":{"bg":"#F3FBF8","accent":"#2A9D8F"},"demo":{"title":"Just Because You''re You","subtitle":"Open this little box for an instant smile."}}'::jsonb,
    '["hero","personal_message","gift_reveal","final_message"]'::jsonb,
    '{"maxPhotos":3,"allowMusic":false,"allowTimeline":false}'::jsonb,
    '{"preset":"bouncy"}'::jsonb,
    true, true, true, 21, 89
  ),
  (
    'Velvet Proposal Stage',
    'velvet-proposal-stage',
    (select id from public.occasions where slug = 'proposal' limit 1),
    'Deep burgundy and gilded gold cinematic experience leading up to the unforgettable question.',
    'luxury', 39900, true, 'elegant',
    '{"layout":"cinematic-proposal","palette":{"bg":"#140C0F","accent":"#D4AF37"},"demo":{"title":"Forever Starts Now","subtitle":"Every moment led me to ask you this."}}'::jsonb,
    '["hero","timeline","letter","question","gift_reveal","music","final_message"]'::jsonb,
    '{"maxPhotos":100,"allowMusic":true,"allowTimeline":true}'::jsonb,
    '{"preset":"cinematic"}'::jsonb,
    true, true, true, 22, 97
  ),
  (
    'Blush & Burgundy Romance',
    'blush-burgundy-romance',
    (select id from public.occasions where slug = 'valentines-day' limit 1),
    'Luxurious editorial love story with pressed-rose aesthetics, timeline, and custom soundtrack.',
    'premium', 19900, true, 'romantic',
    '{"layout":"editorial-romance","palette":{"bg":"#FDF5F6","accent":"#7A1C33"},"demo":{"title":"Yours, Always","subtitle":"A quiet space for our loudest feelings."}}'::jsonb,
    '["hero","letter","reasons","gallery","music","final_message"]'::jsonb,
    '{"maxPhotos":35,"allowMusic":true,"allowTimeline":true}'::jsonb,
    '{"preset":"smooth"}'::jsonb,
    true, true, true, 23, 95
  )
on conflict (slug) do nothing;

-- 5. Populate `occasion_templates` links idempotently for all templates with matching `occasion_id`
insert into public.occasion_templates (occasion_id, template_id, display_order)
select t.occasion_id, t.id, t.display_order
from public.templates t
where t.occasion_id is not null
on conflict (occasion_id, template_id) do nothing;

notify pgrst, 'reload schema';
