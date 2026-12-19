-- ============================================================================
-- Best Friend Occasion Module: 5 Bespoke Friendship Templates (Idempotent)
-- ============================================================================

INSERT INTO public.templates (
  name, slug, occasion_id, description, tier, price_paise, is_premium, theme,
  layout_configuration, supported_sections, customization_options, animation_configuration,
  is_featured, is_active, is_published, display_order, popularity_score
)
VALUES
  (
    'Our Crazy Memories',
    'best-friend-crazy-memories',
    (SELECT id FROM public.occasions WHERE slug = 'best-friend' LIMIT 1),
    'Pinterest-inspired friendship moodboard with asymmetric photo collage, colorful stickers, doodles, funny captions, and inside-joke highlights.',
    'classic', 9900, true, 'playful',
    '{"layout":"best-friend-crazy-memories","category":"Pinterest Aesthetic","styleTags":["Pinterest Aesthetic","Funny","Photo Based"],"imageFirst":true,"palette":{"bg":"#FFFDF5","accent":"#FF5A5F","text":"#1E1B18","secondary":"#FFE066"}}'::jsonb,
    '["hero","gallery","reasons","personal_message"]'::jsonb,
    '{"maxPhotos":12,"allowMusic":false,"allowTimeline":false,"fields":[{"key":"senderName","label":"Your Name","type":"text","required":true},{"key":"recipientName","label":"Best Friend\u0027s Name","type":"text","required":true},{"key":"heading","label":"Friendship Title","type":"text","required":true},{"key":"photos","label":"Collage Images & Funny Captions","type":"photos","required":false,"allowCaptions":true,"maxPhotos":12},{"key":"stickers","label":"Moodboard Stickers","type":"stickers","required":false},{"key":"highlights","label":"Friendship Highlights","type":"list","required":false,"maxItems":6},{"key":"message","label":"Personal Message","type":"textarea","required":true}]}'::jsonb,
    '{"preset":"bouncy"}'::jsonb,
    true, true, true, 11, 99
  ),
  (
    'Bestie Scrapbook',
    'best-friend-scrapbook',
    (SELECT id FROM public.occasions WHERE slug = 'best-friend' LIMIT 1),
    'Interactive digital friendship scrapbook with Polaroid photos, paper textures, diagonal washi tape, funny memories, and a tabbed friendship timeline.',
    'classic', 9900, true, 'playful',
    '{"layout":"best-friend-scrapbook","category":"Scrapbook","styleTags":["Scrapbook","Funny","Interactive"],"imageFirst":true,"palette":{"bg":"#FBF5E9","accent":"#2563EB","text":"#24201C","secondary":"#FDE68A"}}'::jsonb,
    '["hero","gallery","timeline","letter","final_message"]'::jsonb,
    '{"maxPhotos":12,"allowMusic":false,"allowTimeline":true,"fields":[{"key":"senderName","label":"Your Name","type":"text","required":true},{"key":"recipientName","label":"Best Friend\u0027s Name","type":"text","required":true},{"key":"heading","label":"Scrapbook Title","type":"text","required":true},{"key":"photos","label":"Polaroid Photos & Captions","type":"photos","required":false,"allowCaptions":true,"maxPhotos":12},{"key":"memories","label":"Funny Memory Cards","type":"list","required":false,"maxItems":6},{"key":"timeline","label":"Friendship Timeline","type":"timeline","required":false,"maxItems":6},{"key":"notes","label":"Handwritten Page Note","type":"textarea","required":true}]}'::jsonb,
    '{"preset":"bouncy"}'::jsonb,
    true, true, true, 12, 97
  ),
  (
    'Friendship Quiz',
    'best-friend-quiz',
    (SELECT id FROM public.occasions WHERE slug = 'best-friend' LIMIT 1),
    'Genuinely interactive best-friend quiz with custom multiple-choice questions, live score calculation, funny result screens, and a surprise ending note.',
    'premium', 19900, true, 'celebration',
    '{"layout":"best-friend-quiz","category":"Interactive","styleTags":["Interactive","Funny"],"imageFirst":false,"palette":{"bg":"#FFF7ED","accent":"#EA580C","text":"#1F1A17","secondary":"#FED7AA"}}'::jsonb,
    '["hero","question","gallery","final_message"]'::jsonb,
    '{"maxPhotos":8,"allowMusic":false,"allowTimeline":false,"fields":[{"key":"senderName","label":"Your Name","type":"text","required":true},{"key":"recipientName","label":"Best Friend\u0027s Name","type":"text","required":true},{"key":"heading","label":"Quiz Title","type":"text","required":true},{"key":"message","label":"Intro Message","type":"textarea","required":true},{"key":"questions","label":"Custom Quiz Questions","type":"quiz","required":true,"maxItems":8},{"key":"resultHigh","label":"High Score Result Message","type":"text","required":true},{"key":"resultLow","label":"Funny Low Score Message","type":"text","required":true},{"key":"closingMessage","label":"Surprise Ending Message","type":"textarea","required":true},{"key":"photos","label":"Bonus Memory Photos","type":"photos","required":false,"allowCaptions":true,"maxPhotos":8}]}'::jsonb,
    '{"preset":"bouncy"}'::jsonb,
    true, true, true, 13, 98
  ),
  (
    'The Unbreakable Duo',
    'best-friend-unbreakable-duo',
    (SELECT id FROM public.occasions WHERE slug = 'best-friend' LIMIT 1),
    'Premium editorial photo story with large friendship photographs, minimal typography, story chapters, background music, and an elegant closing screen.',
    'premium', 19900, true, 'minimal',
    '{"layout":"best-friend-unbreakable-duo","category":"Photo Based","styleTags":["Photo Based","Minimal"],"imageFirst":true,"palette":{"bg":"#FAF8F5","accent":"#1E293B","text":"#18181B","secondary":"#E2E8F0"}}'::jsonb,
    '["hero","gallery","music","final_message"]'::jsonb,
    '{"maxPhotos":16,"allowMusic":true,"allowTimeline":false,"fields":[{"key":"senderName","label":"Your Name","type":"text","required":true},{"key":"recipientName","label":"Best Friend\u0027s Name","type":"text","required":true},{"key":"heading","label":"Editorial Title","type":"text","required":true},{"key":"message","label":"Opening Statement","type":"textarea","required":true},{"key":"photos","label":"Feature Photographs & Captions","type":"photos","required":false,"allowCaptions":true,"maxPhotos":16},{"key":"storySections","label":"Friendship Story Sections","type":"story-sections","required":false,"maxItems":5},{"key":"highlights","label":"Special Memories / Highlights","type":"list","required":false,"maxItems":6},{"key":"musicUrl","label":"Background Music","type":"music","required":false},{"key":"closingMessage","label":"Elegant Closing Message","type":"textarea","required":true}]}'::jsonb,
    '{"preset":"smooth"}'::jsonb,
    false, true, true, 14, 96
  ),
  (
    'Open When...',
    'best-friend-open-when',
    (SELECT id FROM public.occasions WHERE slug = 'best-friend' LIMIT 1),
    'Interactive digital envelope collection where your best friend opens custom letters with animated reveals.',
    'classic', 9900, true, 'dreamy',
    '{"layout":"best-friend-open-when","category":"Interactive","styleTags":["Interactive","Minimal"],"imageFirst":false,"palette":{"bg":"#F8F7FF","accent":"#6366F1","text":"#1E1B4B","secondary":"#E0E7FF"}}'::jsonb,
    '["hero","letter","gallery","final_message"]'::jsonb,
    '{"maxPhotos":8,"allowMusic":false,"allowTimeline":false,"fields":[{"key":"senderName","label":"Your Name","type":"text","required":true},{"key":"recipientName","label":"Best Friend\u0027s Name","type":"text","required":true},{"key":"heading","label":"Collection Heading","type":"text","required":true},{"key":"message","label":"Intro Note","type":"textarea","required":true},{"key":"letters","label":"Open When Letters","type":"open-when-letters","required":true,"maxItems":8},{"key":"photos","label":"Optional Shared Photos","type":"photos","required":false,"allowCaptions":true,"maxPhotos":8}]}'::jsonb,
    '{"preset":"smooth"}'::jsonb,
    true, true, true, 15, 98
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  occasion_id = COALESCE(EXCLUDED.occasion_id, public.templates.occasion_id),
  description = EXCLUDED.description,
  tier = EXCLUDED.tier,
  price_paise = EXCLUDED.price_paise,
  is_premium = EXCLUDED.is_premium,
  theme = EXCLUDED.theme,
  layout_configuration = EXCLUDED.layout_configuration,
  supported_sections = EXCLUDED.supported_sections,
  customization_options = EXCLUDED.customization_options,
  animation_configuration = EXCLUDED.animation_configuration,
  is_featured = EXCLUDED.is_featured,
  is_active = EXCLUDED.is_active,
  is_published = EXCLUDED.is_published,
  display_order = EXCLUDED.display_order,
  popularity_score = EXCLUDED.popularity_score;

INSERT INTO public.occasion_templates (occasion_id, template_id, display_order)
SELECT o.id, t.id, t.display_order
FROM public.occasions o
JOIN public.templates t ON t.slug IN (
  'best-friend-crazy-memories',
  'best-friend-scrapbook',
  'best-friend-quiz',
  'best-friend-unbreakable-duo',
  'best-friend-open-when'
)
WHERE o.slug = 'best-friend'
ON CONFLICT DO NOTHING;
