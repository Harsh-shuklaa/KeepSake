-- ============================================================================
-- Migration 016: Latest 3 Stitch Valentine's Day ₹49 Templates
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
    'The Love Letter',
    'valentine-the-love-letter',
    (SELECT id FROM public.occasions WHERE slug = 'valentines-day' LIMIT 1),
    'Romantic stationery with cotton paper grain, vintage air-mail stamp, interactive animated envelope reveal, editable two-paragraph letter, 6 independent portrait photo slots, and a wax-seal postscript.',
    'mini',
    4900,
    false,
    '/valentine-stitch/love_letter_1.jpg',
    '/valentine-stitch/love_letter_1.jpg',
    jsonb_build_object(
      'layout', 'valentine-the-love-letter',
      'category', 'Love Letters',
      'styleTags', jsonb_build_array('Love Letters', 'Romantic', 'Minimal', 'Photo Based'),
      'headingFont', 'Cormorant Infant',
      'bodyFont', 'Merriweather Sans',
      'palette', jsonb_build_object('bg', '#FDF9F3', 'accent', '#7C242C', 'text', '#1C1C18', 'secondary', '#FFDADB')
    ),
    jsonb_build_array('hero', 'letter', 'gallery', 'final_message'),
    jsonb_build_object('maxPhotos', 6, 'allowMusic', true, 'allowTimeline', false),
    jsonb_build_object('preset', 'smooth'),
    true,
    true,
    true
  ),
  (
    'Our Little World',
    'valentine-our-little-world',
    (SELECT id FROM public.occasions WHERE slug = 'valentines-day' LIMIT 1),
    'A warm scrapbook memory edition with dot-grid paper, tilted tape-pinned Polaroids, 6 independent square frames + cover Polaroid, 3 milestone timeline cards, and a blush closing stamp.',
    'mini',
    4900,
    false,
    '/valentine-stitch/world_1.jpg',
    '/valentine-stitch/world_1.jpg',
    jsonb_build_object(
      'layout', 'valentine-our-little-world',
      'category', 'Pinterest Aesthetic',
      'styleTags', jsonb_build_array('Pinterest Aesthetic', 'Photo Based', 'Romantic'),
      'headingFont', 'Playfair',
      'bodyFont', 'Poppins',
      'palette', jsonb_build_object('bg', '#FDF9F4', 'accent', '#A03E3C', 'text', '#1C1C19', 'secondary', '#F8DCE0')
    ),
    jsonb_build_array('hero', 'gallery', 'timeline', 'personal_message', 'final_message'),
    jsonb_build_object('maxPhotos', 7, 'allowMusic', true, 'allowTimeline', true),
    jsonb_build_object('preset', 'smooth'),
    true,
    true,
    true
  ),
  (
    'Midnight Romance',
    'valentine-midnight-romance',
    (SELECT id FROM public.occasions WHERE slug = 'valentines-day' LIMIT 1),
    'A dark cinematic editorial experience with ambient champagne glow, widescreen hero frame, 6 independent archival portrait plates, personalized love quote, after-hours letter, and an animated final surprise reveal.',
    'mini',
    4900,
    false,
    '/valentine-stitch/midnight_hero.jpg',
    '/valentine-stitch/midnight_hero.jpg',
    jsonb_build_object(
      'layout', 'valentine-midnight-romance',
      'category', 'Cinematic',
      'styleTags', jsonb_build_array('Cinematic', 'Romantic', 'Photo Based'),
      'headingFont', 'Playfair Display',
      'bodyFont', 'Raleway',
      'palette', jsonb_build_object('bg', '#181214', 'accent', '#FAB4C1', 'text', '#EDDFE2', 'secondary', '#DDC399')
    ),
    jsonb_build_array('hero', 'gallery', 'personal_message', 'letter', 'final_message'),
    jsonb_build_object('maxPhotos', 7, 'allowMusic', true, 'allowTimeline', false),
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

-- Link all three templates to the valentines-day occasion in public.occasion_templates
INSERT INTO public.occasion_templates (occasion_id, template_id, display_order)
SELECT o.id, t.id, v.display_order
FROM (VALUES
  ('valentine-the-love-letter', 1),
  ('valentine-our-little-world', 2),
  ('valentine-midnight-romance', 3)
) AS v(slug, display_order)
JOIN public.occasions o ON o.slug = 'valentines-day'
JOIN public.templates t ON t.slug = v.slug
ON CONFLICT (occasion_id, template_id) DO UPDATE SET display_order = EXCLUDED.display_order;
