-- ============================================================================
-- Seed Script 001: Idempotent Template Catalog & Occasion-Template Sync
-- Safe to run multiple times. Never deletes data or touches user surprises,
-- orders, payments, or published content.
-- ============================================================================

-- 1. Ensure core Anniversary occasion exists (non-destructive)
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
on conflict (slug) do nothing;

-- 2. Insert missing Anniversary templates (keeps global price_paise = 4900)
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
  layout_configuration = excluded.layout_configuration,
  supported_sections = excluded.supported_sections,
  customization_options = excluded.customization_options,
  animation_configuration = excluded.animation_configuration,
  price_paise = 4900,
  is_premium = false,
  updated_at = now()
where public.templates.slug = 'our-love-story'
  and coalesce(public.templates.layout_configuration->>'layout', '') <> 'our-love-story';

-- 3. Idempotently ensure occasion_templates relationships for all core occasions
do $$
declare
  v_mapping record;
  v_occ_id uuid;
  v_tpl_id uuid;
  v_inserted int := 0;
begin
  for v_mapping in
    select * from (values
      -- Valentine's Day
      ('valentines-day', 'valentine-letter-for-you', 1),
      ('valentines-day', 'valentine-reasons-i-love-you', 2),
      ('valentines-day', 'valentine-romantic-universe', 3),
      ('valentines-day', 'valentine-be-my-valentine', 4),
      ('valentines-day', 'valentine-love-polaroids', 5),
      -- Anniversary
      ('anniversary', 'our-love-story', 1),
      ('anniversary', 'memories-timeline', 2),
      ('anniversary', 'love-scrapbook', 3),
      ('anniversary', 'forever-together', 4),
      ('anniversary', 'our-journey', 5),
      -- Birthday
      ('birthday', 'birthday-moodboard', 1),
      ('birthday', 'birthday-scrapbook', 2),
      ('birthday', 'birthday-surprise-box', 3),
      ('birthday', 'birthday-memories', 4),
      ('birthday', 'birthday-celebration', 5),
      -- Best Friend
      ('best-friend', 'best-friend-crazy-memories', 11),
      ('best-friend', 'best-friend-scrapbook', 12),
      ('best-friend', 'best-friend-quiz', 13),
      ('best-friend', 'best-friend-unbreakable-duo', 14),
      ('best-friend', 'best-friend-open-when', 15)
    ) as t(occ_slug, tpl_slug, disp_order)
  loop
    select id into v_occ_id from public.occasions where slug = v_mapping.occ_slug limit 1;
    select id into v_tpl_id from public.templates where slug = v_mapping.tpl_slug limit 1;

    if v_occ_id is null then
      raise notice '[WARN] Missing occasion slug "%" for template "%"', v_mapping.occ_slug, v_mapping.tpl_slug;
    elsif v_tpl_id is null then
      raise notice '[WARN] Missing template slug "%" for occasion "%"', v_mapping.tpl_slug, v_mapping.occ_slug;
    else
      insert into public.occasion_templates (occasion_id, template_id, display_order)
      values (v_occ_id, v_tpl_id, v_mapping.disp_order)
      on conflict (occasion_id, template_id) do nothing;
      if found then
        v_inserted := v_inserted + 1;
      end if;
    end if;
  end loop;

  raise notice '[OK] occasion_templates sync complete. Newly inserted mappings: %', v_inserted;
end $$;

notify pgrst, 'reload schema';
