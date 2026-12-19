-- ============================================================================
-- Birthday Occasion Module: 5 Bespoke Birthday Templates (Idempotent)
-- ============================================================================

INSERT INTO public.templates (
  name, slug, occasion_id, description, tier, price_paise, is_premium, theme,
  layout_configuration, supported_sections, customization_options, animation_configuration,
  is_featured, is_active, is_published, display_order, popularity_score
)
VALUES
  (
    'Birthday Moodboard',
    'birthday-moodboard',
    (SELECT id FROM public.occasions WHERE slug = 'birthday' LIMIT 1),
    'Pinterest-inspired asymmetric photo collage with varied frame sizes, decorative stickers, paper textures, handwritten typography, and small captions.',
    'classic', 9900, true, 'romantic',
    '{"layout":"birthday-moodboard","category":"Pinterest Aesthetic","styleTags":["Pinterest Aesthetic","Photo Based"],"imageFirst":true,"palette":{"bg":"#FAF7F2","accent":"#E06D7A","text":"#24211F","secondary":"#F4D8CD"}}'::jsonb,
    '["hero","gallery","personal_message"]'::jsonb,
    '{"maxPhotos":12,"allowMusic":false,"allowTimeline":false,"fields":[{"key":"senderName","label":"Sender Name","type":"text","required":true},{"key":"recipientName","label":"Recipient Name","type":"text","required":true},{"key":"heading","label":"Main Heading","type":"text","required":true},{"key":"birthdayDate","label":"Birthday Date","type":"date","required":false},{"key":"photos","label":"Moodboard Photographs & Captions","type":"photos","required":false,"allowCaptions":true,"maxPhotos":12},{"key":"message","label":"Personal Message","type":"textarea","required":true}]}'::jsonb,
    '{"preset":"smooth"}'::jsonb,
    true, true, true, 1, 99
  ),
  (
    'Memory Scrapbook',
    'birthday-scrapbook',
    (SELECT id FROM public.occasions WHERE slug = 'birthday' LIMIT 1),
    'Tactile digital scrapbook with Polaroid photographs, diagonal washi tape, paper textures, handwritten notes, doodles, and special memory cards.',
    'classic', 9900, true, 'playful',
    '{"layout":"birthday-scrapbook","category":"Scrapbook","styleTags":["Scrapbook","Photo Based"],"imageFirst":true,"palette":{"bg":"#F7F0E3","accent":"#B85D43","text":"#2C241E","secondary":"#E7D5BA"}}'::jsonb,
    '["hero","gallery","reasons","letter","final_message"]'::jsonb,
    '{"maxPhotos":12,"allowMusic":false,"allowTimeline":false,"fields":[{"key":"senderName","label":"Sender Name","type":"text","required":true},{"key":"recipientName","label":"Recipient Name","type":"text","required":true},{"key":"photos","label":"Polaroid Photos & Captions","type":"photos","required":false,"allowCaptions":true,"maxPhotos":12},{"key":"memories","label":"Special Memories","type":"list","required":false,"maxItems":6},{"key":"notes","label":"Personal Notes","type":"textarea","required":true},{"key":"finalMessage","label":"Final Message","type":"textarea","required":true}]}'::jsonb,
    '{"preset":"bouncy"}'::jsonb,
    true, true, true, 2, 97
  ),
  (
    'Surprise Box',
    'birthday-surprise-box',
    (SELECT id FROM public.occasions WHERE slug = 'birthday' LIMIT 1),
    'Interactive gift box reveal with lid-opening animation, confetti burst, hidden birthday message, photo reveal, and celebratory interactive buttons.',
    'premium', 19900, true, 'dreamy',
    '{"layout":"birthday-surprise-box","category":"Interactive","styleTags":["Interactive","Celebration"],"imageFirst":false,"palette":{"bg":"#FFF7F9","accent":"#D9467A","text":"#241B2F","secondary":"#FCE7F3"}}'::jsonb,
    '["hero","gift_reveal","gallery","personal_message","final_message"]'::jsonb,
    '{"maxPhotos":10,"allowMusic":false,"allowTimeline":false,"fields":[{"key":"senderName","label":"Sender Name","type":"text","required":true},{"key":"recipientName","label":"Recipient Name","type":"text","required":true},{"key":"giftBoxMessage","label":"Gift Box Message","type":"text","required":true},{"key":"hiddenMessage","label":"Hidden Reveal Message","type":"textarea","required":true},{"key":"photos","label":"Surprise Photos","type":"photos","required":false,"allowCaptions":true,"maxPhotos":10},{"key":"personalNote","label":"Personal Note","type":"textarea","required":false},{"key":"finalGreeting","label":"Final Greeting","type":"text","required":true}]}'::jsonb,
    '{"preset":"bouncy"}'::jsonb,
    true, true, true, 3, 98
  ),
  (
    'Birthday Memories',
    'birthday-memories',
    (SELECT id FROM public.occasions WHERE slug = 'birthday' LIMIT 1),
    'Cinematic photo gallery with full-screen editorial frames, smooth scroll transitions, elegant typography, and optional background music.',
    'premium', 19900, true, 'elegant',
    '{"layout":"birthday-memories","category":"Photo Based","styleTags":["Photo Based","Pinterest Aesthetic"],"imageFirst":true,"palette":{"bg":"#141211","accent":"#E5B869","text":"#FAF8F5","secondary":"#26211E"}}'::jsonb,
    '["hero","gallery","music","final_message"]'::jsonb,
    '{"maxPhotos":20,"allowMusic":true,"allowTimeline":false,"fields":[{"key":"senderName","label":"Sender Name","type":"text","required":true},{"key":"recipientName","label":"Recipient Name","type":"text","required":true},{"key":"heading","label":"Main Heading","type":"text","required":true},{"key":"photos","label":"Gallery Photographs & Captions","type":"photos","required":false,"allowCaptions":true,"maxPhotos":20},{"key":"musicUrl","label":"Background Music","type":"music","required":false},{"key":"closingMessage","label":"Personal Closing Message","type":"textarea","required":true}]}'::jsonb,
    '{"preset":"cinematic"}'::jsonb,
    false, true, true, 4, 96
  ),
  (
    'Birthday Celebration',
    'birthday-celebration',
    (SELECT id FROM public.occasions WHERE slug = 'birthday' LIMIT 1),
    'Joyful, colorful birthday party experience with floating poppable balloons, interactive birthday cake candles, confetti bursts, and photo highlights.',
    'mini', 4900, false, 'celebration',
    '{"layout":"birthday-celebration","category":"Celebration","styleTags":["Celebration","Interactive"],"imageFirst":false,"palette":{"bg":"#FFF8EB","accent":"#FF5E7E","text":"#241C1A","secondary":"#FFE29A"}}'::jsonb,
    '["hero","personal_message","gallery","final_message"]'::jsonb,
    '{"maxPhotos":8,"allowMusic":false,"allowTimeline":false,"fields":[{"key":"senderName","label":"Sender Name","type":"text","required":true},{"key":"recipientName","label":"Recipient Name","type":"text","required":true},{"key":"heading","label":"Birthday Heading","type":"text","required":true},{"key":"message","label":"Birthday Message","type":"textarea","required":true},{"key":"photos","label":"Celebration Photos","type":"photos","required":false,"allowCaptions":true,"maxPhotos":8},{"key":"birthdayWish","label":"Optional Birthday Wish","type":"text","required":false}]}'::jsonb,
    '{"preset":"bouncy"}'::jsonb,
    true, true, true, 5, 95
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
  'birthday-moodboard',
  'birthday-scrapbook',
  'birthday-surprise-box',
  'birthday-memories',
  'birthday-celebration'
)
WHERE o.slug = 'birthday'
ON CONFLICT DO NOTHING;
