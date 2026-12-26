-- ============================================================================
-- Migration 018: Latest 3 Valentine's Day ₹99 Signature Collection Templates
-- Idempotent upsert into existing public.templates and public.occasion_templates
-- NO duplicate tables or storage buckets created.
-- ============================================================================

INSERT INTO public.templates (
  name,
  slug,
  occasion_id,
  description,
  tier,
  price_paise,
  is_premium,
  preview_image_url,
  thumbnail_url,
  layout_configuration,
  supported_sections,
  customization_options,
  animation_configuration,
  is_featured,
  is_active,
  is_published
)
VALUES
  (
    'The Love Vault',
    'valentine-the-love-vault',
    (SELECT id FROM public.occasions WHERE slug = 'valentines-day' LIMIT 1),
    'Secret luxury dark vault in obsidian, burgundy, and champagne gold. Includes an animated vault door, 15 independent memory slots, 3 secret envelopes, editable 5-question quiz, voice & video message players, letter, and final treasure reveal.',
    'luxury',
    9900,
    true,
    '/valentine-stitch/midnight_hero.jpg',
    '/valentine-stitch/midnight_hero.jpg',
    jsonb_build_object(
      'layout', 'valentine-the-love-vault',
      'category', 'Cinematic',
      'minPlan', 'ultimate',
      'styleTags', jsonb_build_array('Cinematic', 'Interactive', 'Romantic', 'Photo Based'),
      'headingFont', 'Cormorant Garamond',
      'bodyFont', 'Plus Jakarta Sans',
      'palette', jsonb_build_object('bg', '#151214', 'accent', '#E7C185', 'text', '#E8E0E3', 'secondary', '#5E1224')
    ),
    jsonb_build_array('hero', 'gallery', 'reasons', 'letter', 'music', 'final_message'),
    jsonb_build_object('maxPhotos', 15, 'allowMusic', true, 'allowTimeline', false),
    jsonb_build_object('preset', 'cinematic'),
    true,
    true,
    true
  ),
  (
    'The Cinematic Us',
    'valentine-the-cinematic-us',
    (SELECT id FROM public.occasions WHERE slug = 'valentines-day' LIMIT 1),
    'Romantic movie premiere editorial with film-slate opening credits, 5-scene timeline, 15-frame reel gallery, editable 5-question trivia quiz, soundtrack voice player, 16:9 premiere video player, director’s letter, and closing credits finale.',
    'luxury',
    9900,
    true,
    '/valentine-stitch/midnight_2.jpg',
    '/valentine-stitch/midnight_2.jpg',
    jsonb_build_object(
      'layout', 'valentine-the-cinematic-us',
      'category', 'Cinematic',
      'minPlan', 'ultimate',
      'styleTags', jsonb_build_array('Cinematic', 'Interactive', 'Romantic', 'Photo Based'),
      'headingFont', 'Cinzel',
      'bodyFont', 'DM Sans',
      'palette', jsonb_build_object('bg', '#161214', 'accent', '#E1C293', 'text', '#EAE0E3', 'secondary', '#6B1120')
    ),
    jsonb_build_array('hero', 'timeline', 'gallery', 'reasons', 'letter', 'music', 'final_message'),
    jsonb_build_object('maxPhotos', 15, 'allowMusic', true, 'allowTimeline', true),
    jsonb_build_object('preset', 'cinematic'),
    true,
    true,
    true
  ),
  (
    'The Enchanted Universe',
    'valentine-the-enchanted-universe',
    (SELECT id FROM public.occasions WHERE slug = 'valentines-day' LIMIT 1),
    'Midnight starlight editorial with animated SVG butterflies, twinkling stars, interactive 5-star SVG constellation map, 12 memory star slots, 5 hidden whispers, 3 surprise reveals, voice & video players, love letter, and final starlight reveal.',
    'luxury',
    9900,
    true,
    '/valentine-stitch/midnight_6.jpg',
    '/valentine-stitch/midnight_6.jpg',
    jsonb_build_object(
      'layout', 'valentine-the-enchanted-universe',
      'category', 'Interactive',
      'minPlan', 'ultimate',
      'styleTags', jsonb_build_array('Interactive', 'Cinematic', 'Romantic', 'Photo Based'),
      'headingFont', 'Playfair Display',
      'bodyFont', 'Plus Jakarta Sans',
      'palette', jsonb_build_object('bg', '#0C1225', 'accent', '#F3B5D1', 'text', '#DCE1FC', 'secondary', '#D1BCFF')
    ),
    jsonb_build_array('hero', 'gallery', 'reasons', 'letter', 'music', 'final_message'),
    jsonb_build_object('maxPhotos', 12, 'allowMusic', true, 'allowTimeline', false),
    jsonb_build_object('preset', 'cinematic'),
    true,
    true,
    true
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  occasion_id = EXCLUDED.occasion_id,
  description = EXCLUDED.description,
  tier = EXCLUDED.tier,
  price_paise = EXCLUDED.price_paise,
  is_premium = EXCLUDED.is_premium,
  preview_image_url = EXCLUDED.preview_image_url,
  thumbnail_url = EXCLUDED.thumbnail_url,
  layout_configuration = EXCLUDED.layout_configuration,
  supported_sections = EXCLUDED.supported_sections,
  customization_options = EXCLUDED.customization_options,
  animation_configuration = EXCLUDED.animation_configuration,
  is_featured = EXCLUDED.is_featured,
  is_active = EXCLUDED.is_active,
  is_published = EXCLUDED.is_published;

-- Link all three ₹99 Signature templates to the valentines-day occasion
INSERT INTO public.occasion_templates (occasion_id, template_id, display_order)
SELECT o.id, t.id, v.display_order
FROM (VALUES
  ('valentine-the-love-vault', 7),
  ('valentine-the-cinematic-us', 8),
  ('valentine-the-enchanted-universe', 9)
) AS v(slug, display_order)
JOIN public.occasions o ON o.slug = 'valentines-day'
JOIN public.templates t ON t.slug = v.slug
ON CONFLICT (occasion_id, template_id) DO UPDATE SET display_order = EXCLUDED.display_order;
