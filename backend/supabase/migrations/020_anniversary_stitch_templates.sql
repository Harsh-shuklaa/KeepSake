-- ============================================================================
-- Migration 020: 4 Stitch Editorial Anniversary Templates (₹49 / Basic Tier)
--   1. The Eternal Love Story (the-eternal-love-story)
--   2. Starlit Vows (starlit-vows)
--   3. Pressed Botanicals (pressed-botanicals)
--   4. Our Love Film (our-love-film)
-- Idempotent & Non-Destructive
-- ============================================================================

insert into public.templates (
  name, slug, occasion_id, description, tier, price_paise, is_premium,
  layout_configuration, supported_sections, customization_options,
  animation_configuration, is_featured, is_active, is_published, display_order
)
select
  v.name,
  v.slug,
  o.id,
  v.description,
  'mini',
  4900,
  false,
  v.layout_configuration::jsonb,
  v.supported_sections::jsonb,
  v.customization_options::jsonb,
  v.animation_configuration::jsonb,
  true,
  true,
  true,
  v.display_order
from (
  values
    (
      'The Eternal Love Story',
      'the-eternal-love-story',
      'Flagship wedding-invitation editorial in deep burgundy, champagne gold, and warm ivory with a double-gold heart portrait frame, floating petals, asymmetrical 3-frame memories gallery, and burgundy wax-sealed love letter.',
      '{"layout":"the-eternal-love-story","minPlan":"basic","category":"Luxury","styleTags":["Luxury","Romantic"],"imageFirst":true,"palette":{"bg":"#FDF9F2","accent":"#5C1628","text":"#1C1C18","secondary":"#E4C285"}}',
      '["hero","gallery","letter","final_message"]',
      '{"maxPhotos":4,"allowMusic":false,"allowTimeline":false}',
      '{"preset":"smooth-silk"}',
      9
    ),
    (
      'Starlit Vows',
      'starlit-vows',
      'Midnight celestial edition in deep navy, starlight gold, and moonlight pearl featuring a twinkling starfield, crescent-moon circular portrait medallion, live milestone counter, 3 date-and-city memory cards, and foldable love letter.',
      '{"layout":"starlit-vows","minPlan":"basic","category":"Cinematic","styleTags":["Cinematic","Romantic"],"imageFirst":true,"palette":{"bg":"#0D1021","accent":"#E6C67C","text":"#F7F3EA","secondary":"#151A33"}}',
      '["hero","gallery","letter","final_message"]',
      '{"maxPhotos":4,"allowMusic":false,"allowTimeline":false}',
      '{"preset":"graceful-fade"}',
      10
    ),
    (
      'Pressed Botanicals',
      'pressed-botanicals',
      'Sunlit heirloom scrapbook in sage parchment, forest olive, terracotta rose, and brushed brass with a cathedral-arch portrait frame, 3 tilted scrapbook photo cards, and a lined botanical journal love letter.',
      '{"layout":"pressed-botanicals","minPlan":"basic","category":"Scrapbook","styleTags":["Scrapbook","Minimal"],"imageFirst":true,"palette":{"bg":"#F7F5EE","accent":"#9E4A47","text":"#243B2E","secondary":"#EAECE3"}}',
      '["hero","gallery","letter","final_message"]',
      '{"maxPhotos":4,"allowMusic":false,"allowTimeline":false}',
      '{"preset":"smooth-silk"}',
      11
    ),
    (
      'Our Love Film',
      'our-love-film',
      'Vintage 35mm cinema & vinyl edition in espresso noir, celluloid cream, amber marquee gold, and velvet crimson with a spinning vinyl soundtrack player, sprocket-hole filmstrip gallery, director script letter, and Fin. closing.',
      '{"layout":"our-love-film","minPlan":"basic","category":"Cinematic","styleTags":["Cinematic","Luxury"],"imageFirst":true,"palette":{"bg":"#0F0B0A","accent":"#D9A05B","text":"#F5EDE2","secondary":"#8C2332"}}',
      '["hero","gallery","letter","final_message"]',
      '{"maxPhotos":4,"allowMusic":false,"allowTimeline":false}',
      '{"preset":"cinematic-reveal"}',
      12
    )
) as v(name, slug, description, layout_configuration, supported_sections, customization_options, animation_configuration, display_order)
join public.occasions o on o.slug = 'anniversary'
on conflict (slug) do update set
  name = excluded.name,
  occasion_id = excluded.occasion_id,
  description = excluded.description,
  price_paise = excluded.price_paise,
  layout_configuration = excluded.layout_configuration,
  supported_sections = excluded.supported_sections,
  customization_options = excluded.customization_options,
  animation_configuration = excluded.animation_configuration,
  is_featured = true,
  is_active = true,
  is_published = true,
  display_order = excluded.display_order,
  updated_at = now();

insert into public.occasion_templates (occasion_id, template_id, display_order)
select o.id, t.id, t.display_order
from public.occasions o
join public.templates t on t.slug in (
  'the-eternal-love-story',
  'starlit-vows',
  'pressed-botanicals',
  'our-love-film'
)
where o.slug = 'anniversary'
on conflict (occasion_id, template_id) do update set
  display_order = excluded.display_order;

notify pgrst, 'reload schema';
