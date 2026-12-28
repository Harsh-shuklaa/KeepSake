-- ============================================================================
-- Migration 022: Keepsake Anniversary - 149 (Our Love Story Interactive)
-- Idempotent & Non-Destructive
-- ============================================================================

insert into public.templates (
  name, slug, occasion_id, description, tier, price_paise, is_premium,
  layout_configuration, supported_sections, customization_options,
  animation_configuration, is_featured, is_active, is_published, display_order
)
select
  'Keepsake Anniversary - 149',
  'anniversary-our-love-story-149',
  o.id,
  'Interactive ₹149 anniversary edition with cinematic floating-photo opening, 6-card Love Wrapped recap, replayable chat with voice note, 4-chapter movie switcher, Polaroid scrapbook, PIN vault (1410), 5 Open-When envelopes, future roadmap, and Forever finale.',
  'luxury',
  14900,
  true,
  '{"layout":"anniversary-our-love-story-149","category":"Cinematic","minPlan":"ultimate","styleTags":["Cinematic","Interactive","Luxury"],"imageFirst":true,"palette":{"bg":"#0B0914","accent":"#E11D48","text":"#E6E0F1","secondary":"#DDB8FF"}}'::jsonb,
  '["hero","gallery","timeline","letter","final_message"]'::jsonb,
  '{"maxPhotos":17,"allowMusic":true,"allowTimeline":true}'::jsonb,
  '{"preset":"cinematic-reveal"}'::jsonb,
  true,
  true,
  true,
  13
from public.occasions o
where o.slug = 'anniversary'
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
select o.id, t.id, 13
from public.occasions o
join public.templates t on t.slug = 'anniversary-our-love-story-149'
where o.slug = 'anniversary'
on conflict (occasion_id, template_id) do update set
  display_order = excluded.display_order;

notify pgrst, 'reload schema';
