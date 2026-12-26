-- ============================================================================
-- Migration 017: Latest 3 Valentine's Day ₹79 Premium Editorial Templates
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
    'The Royal Romance',
    'valentine-the-royal-romance',
    (SELECT id FROM public.occasions WHERE slug = 'valentines-day' LIMIT 1),
    'Luxury floral editorial in warm ivory, dusty rose, muted burgundy, and champagne gold. Includes a hero portrait plate, 12 independent gallery slots, 5-moment timeline, 6 reasons, wax-sealed letter reveal, and special surprise.',
    'premium',
    7900,
    true,
    '/valentine-stitch/love_letter_6.jpg',
    '/valentine-stitch/love_letter_6.jpg',
    jsonb_build_object(
      'layout', 'valentine-the-royal-romance',
      'category', 'Romantic',
      'minPlan', 'premium',
      'styleTags', jsonb_build_array('Romantic', 'Photo Based', 'Love Letters'),
      'headingFont', 'Playfair',
      'bodyFont', 'Poppins',
      'palette', jsonb_build_object('bg', '#FBF7F2', 'accent', '#7A2234', 'text', '#2B1B1F', 'secondary', '#C5A46D')
    ),
    jsonb_build_array('hero', 'gallery', 'timeline', 'reasons', 'letter', 'final_message'),
    jsonb_build_object('maxPhotos', 13, 'allowMusic', true, 'allowTimeline', true),
    jsonb_build_object('preset', 'smooth'),
    true,
    true,
    true
  ),
  (
    'The Parisian Love Story',
    'valentine-the-parisian-love-story',
    (SELECT id FROM public.occasions WHERE slug = 'valentines-day' LIMIT 1),
    'French vintage postcard editorial with airmail stripes, SVG postage stamps, 12 Carte memory collage slots, 5 café souvenir cards, interactive envelope letter, and a cassette-inspired music player (UI-only).',
    'premium',
    7900,
    true,
    '/valentine-stitch/love_letter_2.jpg',
    '/valentine-stitch/love_letter_2.jpg',
    jsonb_build_object(
      'layout', 'valentine-the-parisian-love-story',
      'category', 'Pinterest Aesthetic',
      'minPlan', 'premium',
      'styleTags', jsonb_build_array('Pinterest Aesthetic', 'Romantic', 'Love Letters', 'Photo Based'),
      'headingFont', 'Cormorant Garamond',
      'bodyFont', 'Varela Round',
      'palette', jsonb_build_object('bg', '#FBF5EE', 'accent', '#7A2332', 'text', '#2F1F21', 'secondary', '#FBE8EC')
    ),
    jsonb_build_array('hero', 'gallery', 'timeline', 'letter', 'final_message'),
    jsonb_build_object('maxPhotos', 13, 'allowMusic', true, 'allowTimeline', true),
    jsonb_build_object('preset', 'smooth'),
    true,
    true,
    true
  ),
  (
    'The Golden Hour',
    'valentine-the-golden-hour',
    (SELECT id FROM public.occasions WHERE slug = 'valentines-day' LIMIT 1),
    'Cinematic 35mm sunset editorial in burnt orange, champagne beige, espresso, and cream. Features a widescreen hero, 15-frame contact sheet with timecodes, 5-act timeline, 6 favourite things, letter, future reel, and post-credits surprise.',
    'premium',
    7900,
    true,
    '/valentine-stitch/world_5.jpg',
    '/valentine-stitch/world_5.jpg',
    jsonb_build_object(
      'layout', 'valentine-the-golden-hour',
      'category', 'Cinematic',
      'minPlan', 'premium',
      'styleTags', jsonb_build_array('Cinematic', 'Romantic', 'Photo Based'),
      'headingFont', 'Playfair',
      'bodyFont', 'Afacad Flux',
      'palette', jsonb_build_object('bg', '#FBF4EA', 'accent', '#B84A1E', 'text', '#2B1D16', 'secondary', '#F2B880')
    ),
    jsonb_build_array('hero', 'gallery', 'timeline', 'reasons', 'letter', 'final_message'),
    jsonb_build_object('maxPhotos', 16, 'allowMusic', true, 'allowTimeline', true),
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

-- Link all three ₹79 templates to the valentines-day occasion
INSERT INTO public.occasion_templates (occasion_id, template_id, display_order)
SELECT o.id, t.id, v.display_order
FROM (VALUES
  ('valentine-the-royal-romance', 4),
  ('valentine-the-parisian-love-story', 5),
  ('valentine-the-golden-hour', 6)
) AS v(slug, display_order)
JOIN public.occasions o ON o.slug = 'valentines-day'
JOIN public.templates t ON t.slug = v.slug
ON CONFLICT (occasion_id, template_id) DO UPDATE SET display_order = EXCLUDED.display_order;
