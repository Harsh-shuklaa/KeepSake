-- ============================================================================
-- Valentine's Day 5 Bespoke Templates Migration (Idempotent)
-- ============================================================================

insert into public.templates (
  name, slug, occasion_id, description, tier, price_paise, is_premium, theme,
  layout_configuration, supported_sections, customization_options, animation_configuration,
  is_featured, is_active, is_published, display_order, popularity_score
)
values
  (
    'A Letter For You',
    'valentine-letter-for-you',
    (select id from public.occasions where slug = 'valentines-day' limit 1),
    'An animated wax-sealed envelope that opens to reveal a handwritten romantic letter, optional keepsake photograph, signature, and a glowing closing animation.',
    'classic', 9900, true, 'romantic',
    '{"layout":"valentine-letter-for-you","category":"Love Letters","styleTags":["Love Letters","Romantic","Minimal"],"imageFirst":false,"palette":{"bg":"#FDF8F5","accent":"#7A1631","text":"#2D0A14"}}'::jsonb,
    '["hero","letter","gallery","final_message"]'::jsonb,
    '{"maxPhotos":4,"allowMusic":true,"allowTimeline":false}'::jsonb,
    '{"preset":"smooth"}'::jsonb,
    true, true, true, 1, 99
  ),
  (
    'Reasons I Love You',
    'valentine-reasons-i-love-you',
    (select id from public.occasions where slug = 'valentines-day' limit 1),
    'Interactive numbered love cards that reveal one reason at a time with custom photographs, personal notes, and a final surprise reveal.',
    'classic', 9900, true, 'romantic',
    '{"layout":"valentine-reasons-i-love-you","category":"Interactive","styleTags":["Interactive","Romantic"],"imageFirst":false,"palette":{"bg":"#FFF7F8","accent":"#B81D43","text":"#2B0913"}}'::jsonb,
    '["hero","reasons","gallery","final_message"]'::jsonb,
    '{"maxPhotos":8,"allowMusic":true,"allowTimeline":false}'::jsonb,
    '{"preset":"bouncy"}'::jsonb,
    true, true, true, 2, 97
  ),
  (
    'Our Romantic Universe',
    'valentine-romantic-universe',
    (select id from public.occasions where slug = 'valentines-day' limit 1),
    'A dreamy starlit cinematic experience with glowing constellations, romantic photo gallery, personalized story, music option, and luminous finale.',
    'luxury', 39900, true, 'elegant',
    '{"layout":"valentine-romantic-universe","category":"Cinematic","styleTags":["Cinematic","Romantic","Photo Based"],"imageFirst":false,"palette":{"bg":"#16070D","accent":"#E8A4B8","text":"#FDF8F5"}}'::jsonb,
    '["hero","letter","gallery","music","final_message"]'::jsonb,
    '{"maxPhotos":25,"allowMusic":true,"allowTimeline":true}'::jsonb,
    '{"preset":"cinematic"}'::jsonb,
    true, true, true, 3, 98
  ),
  (
    'Be My Valentine?',
    'valentine-be-my-valentine',
    (select id from public.occasions where slug = 'valentines-day' limit 1),
    'A full-screen interactive Valentine question with accessible Yes/No responses, playful celebration confetti, and a personalized confirmation screen.',
    'mini', 4900, false, 'romantic',
    '{"layout":"valentine-be-my-valentine","category":"Interactive","styleTags":["Interactive","Romantic","Minimal"],"imageFirst":false,"palette":{"bg":"#FFF5F7","accent":"#C81E4A","text":"#3B0A18"}}'::jsonb,
    '["hero","question","gallery","final_message"]'::jsonb,
    '{"maxPhotos":4,"allowMusic":true,"allowTimeline":false}'::jsonb,
    '{"preset":"bouncy"}'::jsonb,
    false, true, true, 4, 96
  ),
  (
    'Love Through Polaroids',
    'valentine-love-polaroids',
    (select id from public.occasions where slug = 'valentines-day' limit 1),
    'Pinterest-inspired romantic photo collage with tilted Polaroid frames, soft paper textures, handwritten captions, stickers, and interactive photo reveals.',
    'premium', 19900, true, 'romantic',
    '{"layout":"valentine-love-polaroids","category":"Pinterest Aesthetic","styleTags":["Pinterest Aesthetic","Photo Based","Romantic"],"imageFirst":true,"palette":{"bg":"#FAF4F0","accent":"#9E2A47","text":"#2D0A14"}}'::jsonb,
    '["hero","gallery","personal_message"]'::jsonb,
    '{"maxPhotos":15,"allowMusic":true,"allowTimeline":false}'::jsonb,
    '{"preset":"smooth"}'::jsonb,
    true, true, true, 5, 95
  )
on conflict (slug) do update set
  layout_configuration = excluded.layout_configuration,
  supported_sections = excluded.supported_sections,
  description = excluded.description,
  is_published = true,
  is_active = true;

insert into public.occasion_templates (occasion_id, template_id, display_order)
select o.id, t.id, t.display_order
from public.occasions o
join public.templates t on t.slug in (
  'valentine-letter-for-you',
  'valentine-reasons-i-love-you',
  'valentine-romantic-universe',
  'valentine-be-my-valentine',
  'valentine-love-polaroids'
)
where o.slug = 'valentines-day'
on conflict (occasion_id, template_id) do nothing;
