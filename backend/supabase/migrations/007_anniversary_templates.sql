-- ============================================================================
-- Migration 007: Complete Anniversary Occasion Templates (Idempotent)
-- ============================================================================

alter table public.templates add column if not exists preview_url text;
alter table public.templates add column if not exists tier text not null default 'mini';
alter table public.templates add column if not exists theme text not null default 'minimal';
alter table public.templates add column if not exists layout_configuration jsonb not null default '{}'::jsonb;
alter table public.templates add column if not exists supported_sections jsonb not null default '[]'::jsonb;
alter table public.templates add column if not exists customization_options jsonb not null default '{}'::jsonb;
alter table public.templates add column if not exists animation_configuration jsonb not null default '{}'::jsonb;
alter table public.templates add column if not exists is_featured boolean not null default false;
alter table public.templates add column if not exists is_active boolean not null default true;
alter table public.templates add column if not exists display_order int not null default 0;
alter table public.templates add column if not exists popularity_score int not null default 0;

-- Ensure Anniversary occasion exists with luxury champagne/ivory/rose-gold identity
insert into public.occasions
  (name, slug, short_description, description, category, icon, theme_color, background_color, primary_color, secondary_color, accent_color, heading_font, body_font, is_featured, is_active, display_order)
values
  (
    'Anniversary', 'anniversary',
    'Relive every milestone of your journey together',
    'Timeless champagne, ivory, and rose-gold digital keepsakes honoring every chapter of your love story.',
    'Love & Relationships', 'gem',
    '#B8925A', '#FBF7F0', '#B8925A', '#E8C9C3', '#C5A367',
    'DM Serif Display', 'Lora',
    true, true, 3
  )
on conflict (slug) do update set
  primary_color = excluded.primary_color,
  secondary_color = excluded.secondary_color,
  accent_color = excluded.accent_color,
  background_color = excluded.background_color,
  heading_font = excluded.heading_font,
  body_font = excluded.body_font,
  is_active = true;

-- Seed 5 unique Anniversary templates
insert into public.templates (
  name, slug, occasion_id, description, tier, price_paise, is_premium, theme,
  layout_configuration, supported_sections, customization_options, animation_configuration,
  is_featured, is_active, is_published, display_order, popularity_score
)
values
  (
    'Our Love Story',
    'our-love-story',
    (select id from public.occasions where slug = 'anniversary' limit 1),
    'A romantic editorial website with a timeless ivory and champagne opening, couple photography, story chapters, special memories, and a heartfelt anniversary letter.',
    'classic', 4900, false, 'romantic',
    '{"layout":"our-love-story","category":"Romantic","styleTags":["Romantic","Luxury"],"imageFirst":true,"palette":{"bg":"#FBF7F0","accent":"#B8925A","text":"#2B221E","secondary":"#E8C9C3"}}'::jsonb,
    '["hero","personal_message","gallery","reasons","final_message"]'::jsonb,
    '{"maxPhotos":15,"allowMusic":true,"allowTimeline":false}'::jsonb,
    '{"preset":"smooth-silk"}'::jsonb,
    true, true, true, 31, 98
  ),
  (
    'Memories Timeline',
    'memories-timeline',
    (select id from public.occasions where slug = 'anniversary' limit 1),
    'An interactive vertical relationship timeline chronicling your first meeting, first date, and every milestone with animated progression and dated photographs.',
    'premium', 4900, false, 'elegant',
    '{"layout":"memories-timeline","category":"Timeline","styleTags":["Timeline","Romantic"],"imageFirst":false,"palette":{"bg":"#FAF5EE","accent":"#A67C52","text":"#261E1A","secondary":"#DFC5B8"}}'::jsonb,
    '["hero","timeline","gallery","final_message"]'::jsonb,
    '{"maxPhotos":20,"allowMusic":true,"allowTimeline":true}'::jsonb,
    '{"preset":"graceful-fade"}'::jsonb,
    true, true, true, 32, 95
  ),
  (
    'Love Scrapbook',
    'love-scrapbook',
    (select id from public.occasions where slug = 'anniversary' limit 1),
    'A tactile digital keepsake scrapbook featuring tilted Polaroid photos, parchment textures, handwritten love notes, gilded stickers, and flip-page transitions.',
    'classic', 4900, false, 'romantic',
    '{"layout":"love-scrapbook","category":"Scrapbook","styleTags":["Scrapbook","Romantic"],"imageFirst":true,"palette":{"bg":"#F6EFE4","accent":"#C18B7F","text":"#2D2420","secondary":"#E5D3BD"}}'::jsonb,
    '["hero","gallery","letter","final_message"]'::jsonb,
    '{"maxPhotos":15,"allowMusic":true,"allowTimeline":false}'::jsonb,
    '{"preset":"gentle-flip"}'::jsonb,
    true, true, true, 33, 93
  ),
  (
    'Forever Together',
    'forever-together',
    (select id from public.occasions where slug = 'anniversary' limit 1),
    'Ultra-refined minimal luxury in ivory, cream, and champagne gold. Oversized photography, poised serif typography, and calm editorial elegance.',
    'mini', 4900, false, 'minimal',
    '{"layout":"forever-together","category":"Minimal","styleTags":["Minimal","Luxury"],"imageFirst":true,"palette":{"bg":"#FDFBF7","accent":"#C5A367","text":"#211C19","secondary":"#EFE7DA"}}'::jsonb,
    '["hero","gallery","personal_message","final_message"]'::jsonb,
    '{"maxPhotos":6,"allowMusic":false,"allowTimeline":false}'::jsonb,
    '{"preset":"calm-minimal"}'::jsonb,
    false, true, true, 34, 91
  ),
  (
    'Our Journey',
    'our-journey',
    (select id from public.occasions where slug = 'anniversary' limit 1),
    'A cinematic visual storytelling experience with a full-screen curtain opening, dramatic story chapters, interactive memory reveals, and background music.',
    'luxury', 4900, false, 'elegant',
    '{"layout":"our-journey","category":"Cinematic","styleTags":["Cinematic","Luxury"],"imageFirst":true,"palette":{"bg":"#1A1514","accent":"#D6B278","text":"#F9F3EB","secondary":"#C9988D"}}'::jsonb,
    '["hero","timeline","gallery","gift_reveal","music","final_message"]'::jsonb,
    '{"maxPhotos":30,"allowMusic":true,"allowTimeline":true}'::jsonb,
    '{"preset":"cinematic-reveal"}'::jsonb,
    true, true, true, 35, 97
  )
on conflict (slug) do update set
  name = excluded.name,
  occasion_id = excluded.occasion_id,
  description = excluded.description,
  tier = excluded.tier,
  price_paise = excluded.price_paise,
  is_premium = excluded.is_premium,
  layout_configuration = excluded.layout_configuration,
  supported_sections = excluded.supported_sections,
  customization_options = excluded.customization_options,
  animation_configuration = excluded.animation_configuration,
  is_featured = excluded.is_featured,
  is_active = true,
  is_published = true,
  updated_at = now();

-- Link templates to Anniversary in `public.occasion_templates`
insert into public.occasion_templates (occasion_id, template_id, display_order)
select o.id, t.id, t.display_order
from public.occasions o
join public.templates t on t.slug in ('our-love-story', 'memories-timeline', 'love-scrapbook', 'forever-together', 'our-journey')
where o.slug = 'anniversary'
on conflict (occasion_id, template_id) do nothing;

grant select on public.occasions, public.templates, public.occasion_templates to anon, authenticated;
notify pgrst, 'reload schema';
