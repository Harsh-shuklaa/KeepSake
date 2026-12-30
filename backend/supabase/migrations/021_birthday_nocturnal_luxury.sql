-- ============================================================================
-- Migration 021: Nocturnal Luxury Birthday Template (3D Cake + Fireworks)
-- Idempotent & Non-Destructive
-- ============================================================================

insert into public.templates (
  name, slug, occasion_id, description, tier, price_paise, is_premium,
  layout_configuration, supported_sections, customization_options,
  animation_configuration, is_featured, is_active, is_published, display_order
)
select
  'Nocturnal Luxury',
  'birthday-nocturnal-luxury',
  o.id,
  'Dark-mode-only nocturnal editorial celebration with 3D golden envelope intro, asymmetric gallery lightbox, interactive 3D two-tier cake (mic blow, slice & wish), story timeline, and fireworks finale.',
  'luxury',
  14900,
  true,
  '{"layout":"birthday-nocturnal-luxury","category":"Celebration","minPlan":"ultimate","styleTags":["Celebration","Interactive"],"imageFirst":false,"palette":{"bg":"#120F16","accent":"#F2CA50","text":"#FBF4E9","secondary":"#F9B4BF"}}'::jsonb,
  '["hero","gallery","timeline","letter","final_message"]'::jsonb,
  '{"maxPhotos":10,"allowMusic":false,"allowTimeline":true}'::jsonb,
  '{"preset":"cinematic"}'::jsonb,
  true,
  true,
  true,
  9
from public.occasions o
where o.slug = 'birthday'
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
select o.id, t.id, 9
from public.occasions o
join public.templates t on t.slug = 'birthday-nocturnal-luxury'
where o.slug = 'birthday'
on conflict (occasion_id, template_id) do update set
  display_order = excluded.display_order;

notify pgrst, 'reload schema';
