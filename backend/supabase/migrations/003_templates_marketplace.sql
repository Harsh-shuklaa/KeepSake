-- ============================================================================
-- Template Marketplace & Tiered Pricing Migration (Idempotent)
-- ============================================================================

-- 1. Upgrade `public.templates` with marketplace & tier columns
alter table public.templates add column if not exists preview_url text;
alter table public.templates add column if not exists tier text not null default 'mini' check (tier in ('mini', 'classic', 'premium', 'luxury'));
alter table public.templates add column if not exists theme text not null default 'minimal';
alter table public.templates add column if not exists layout_configuration jsonb not null default '{}'::jsonb;
alter table public.templates add column if not exists supported_sections jsonb not null default '[]'::jsonb;
alter table public.templates add column if not exists customization_options jsonb not null default '{}'::jsonb;
alter table public.templates add column if not exists animation_configuration jsonb not null default '{}'::jsonb;
alter table public.templates add column if not exists is_featured boolean not null default false;
alter table public.templates add column if not exists is_active boolean not null default true;
alter table public.templates add column if not exists display_order int not null default 0;
alter table public.templates add column if not exists popularity_score int not null default 0;

create index if not exists idx_templates_tier on public.templates(tier);
create index if not exists idx_templates_active_order on public.templates(is_active, is_published, display_order);
create index if not exists idx_templates_featured on public.templates(is_featured) where is_featured = true;

-- 2. Add Mini, Classic, Premium, Luxury tiers to `public.plans` (preserving existing basic/silver)
insert into public.plans (id, name, slug, price_paise, max_photos, max_edits, allow_music, allow_timeline, allow_custom_slug, validity_days, features, sort_order)
values
  ('mini', 'Mini', 'mini', 4900, 3, 3, false, false, false, 30, '["Minimal layouts", "Simple animations", "Personalized names & messages", "Basic photo support"]'::jsonb, 1),
  ('classic', 'Classic', 'classic', 9900, 15, 6, true, false, true, 180, '["Multiple content sections", "Photo gallery", "Music support", "Smooth animations"]'::jsonb, 2),
  ('premium', 'Premium', 'premium', 19900, 35, 15, true, true, true, 365, '["Advanced visual layouts", "Interactive sections", "Memory timelines", "Gift reveal animations"]'::jsonb, 3),
  ('luxury', 'Luxury', 'luxury', 39900, 100, 999, true, true, true, null, '["Cinematic experiences", "Advanced animations", "3D interactions", "Lifetime validity"]'::jsonb, 4)
on conflict (id) do update set
  name = excluded.name,
  price_paise = excluded.price_paise,
  max_photos = excluded.max_photos,
  features = excluded.features;

-- 3. Seed 15 Distinct Templates (Idempotent: ON CONFLICT (slug) DO NOTHING)
insert into public.templates (
  name, slug, occasion_id, description, tier, price_paise, is_premium, theme,
  layout_configuration, supported_sections, customization_options, animation_configuration,
  is_featured, is_active, is_published, display_order, popularity_score
)
values
  -- BIRTHDAY (5)
  (
    'Minimal Birthday',
    'minimal-birthday',
    (select id from public.occasions where slug = 'birthday' limit 1),
    'Clean editorial birthday card with warm typography, a personal note, and a favorite photo.',
    'mini', 4900, false, 'minimal',
    '{"layout":"editorial-card","palette":{"bg":"#FAF8F5","accent":"#B45309"},"demo":{"title":"Happy Birthday, Aarav","subtitle":"Wishing you a year as bright and kind as you are."}}'::jsonb,
    '["hero","personal_message","gallery","final_message"]'::jsonb,
    '{"maxPhotos":3,"allowMusic":false,"allowTimeline":false}'::jsonb,
    '{"preset":"subtle"}'::jsonb,
    true, true, true, 1, 95
  ),
  (
    'Cute Birthday',
    'cute-birthday',
    (select id from public.occasions where slug = 'birthday' limit 1),
    'Playful confetti greeting with polaroid photos, warm wishes, and a cheerful soundtrack.',
    'classic', 9900, true, 'playful',
    '{"layout":"polaroid-grid","palette":{"bg":"#FFF8EB","accent":"#E11D48"},"demo":{"title":"It''s Your Day!","subtitle":"Another trip around the sun with my favorite human."}}'::jsonb,
    '["hero","personal_message","gallery","music","final_message"]'::jsonb,
    '{"maxPhotos":15,"allowMusic":true,"allowTimeline":false}'::jsonb,
    '{"preset":"bouncy"}'::jsonb,
    false, true, true, 2, 88
  ),
  (
    'Luxury Birthday',
    'luxury-birthday',
    (select id from public.occasions where slug = 'birthday' limit 1),
    'Dark charcoal and champagne gold editorial tribute with a countdown, gallery, and gift reveal.',
    'luxury', 39900, true, 'elegant',
    '{"layout":"cinematic-editorial","palette":{"bg":"#1C1917","accent":"#D4AF37"},"demo":{"title":"Twenty-Four & Timeless","subtitle":"A curated digital keepsake crafted just for you."}}'::jsonb,
    '["hero","countdown","letter","gallery","timeline","gift_reveal","music","final_message"]'::jsonb,
    '{"maxPhotos":100,"allowMusic":true,"allowTimeline":true}'::jsonb,
    '{"preset":"cinematic"}'::jsonb,
    true, true, true, 3, 98
  ),
  (
    'Interactive Cake',
    'interactive-cake',
    (select id from public.occasions where slug = 'birthday' limit 1),
    'Make a wish and blow out the interactive birthday candles before revealing your surprise.',
    'premium', 19900, true, 'celebration',
    '{"layout":"interactive-cake","palette":{"bg":"#FDF4F5","accent":"#BE185D"},"demo":{"title":"Make a Wish","subtitle":"Tap the candles to blow them out and unlock your gift."}}'::jsonb,
    '["hero","question","gallery","gift_reveal","final_message"]'::jsonb,
    '{"maxPhotos":35,"allowMusic":true,"allowTimeline":true}'::jsonb,
    '{"preset":"celebration"}'::jsonb,
    true, true, true, 4, 96
  ),
  (
    'Birthday Memory Lane',
    'birthday-memory-lane',
    (select id from public.occasions where slug = 'birthday' limit 1),
    'Walk through milestones year by year with a scrollable memory timeline and photo stories.',
    'premium', 19900, true, 'romantic',
    '{"layout":"timeline-scroll","palette":{"bg":"#FAF5F6","accent":"#C85A72"},"demo":{"title":"Through the Years","subtitle":"Every chapter with you gets better."}}'::jsonb,
    '["hero","timeline","gallery","letter","final_message"]'::jsonb,
    '{"maxPhotos":35,"allowMusic":true,"allowTimeline":true}'::jsonb,
    '{"preset":"smooth"}'::jsonb,
    false, true, true, 5, 84
  ),

  -- ROMANTIC (4)
  (
    'Digital Love Letter',
    'digital-love-letter',
    (select id from public.occasions where slug = 'valentines-day' limit 1),
    'An intimate, distraction-free envelope and letter layout focused on your words.',
    'mini', 4900, false, 'romantic',
    '{"layout":"envelope-letter","palette":{"bg":"#FAF5F6","accent":"#D96C83"},"demo":{"title":"For Priya","subtitle":"Some feelings deserve more than a text message."}}'::jsonb,
    '["hero","letter","final_message"]'::jsonb,
    '{"maxPhotos":3,"allowMusic":false,"allowTimeline":false}'::jsonb,
    '{"preset":"subtle"}'::jsonb,
    true, true, true, 6, 94
  ),
  (
    'Our Love Story',
    'our-love-story',
    (select id from public.occasions where slug = 'anniversary' limit 1),
    'Chronicle your relationship from Day 1 with a visual timeline, music, and photo gallery.',
    'luxury', 39900, true, 'elegant',
    '{"layout":"cinematic-timeline","palette":{"bg":"#1C1917","accent":"#D4AF37"},"demo":{"title":"Our Story So Far","subtitle":"From our first hello to every tomorrow."}}'::jsonb,
    '["hero","countdown","timeline","gallery","letter","music","final_message"]'::jsonb,
    '{"maxPhotos":100,"allowMusic":true,"allowTimeline":true}'::jsonb,
    '{"preset":"cinematic"}'::jsonb,
    true, true, true, 7, 99
  ),
  (
    'Reasons I Love You',
    'reasons-i-love-you',
    (select id from public.occasions where slug = 'just-because' limit 1),
    'Interactive flip cards revealing all the little things you adore about them.',
    'classic', 9900, true, 'romantic',
    '{"layout":"flip-cards","palette":{"bg":"#F8ECEF","accent":"#C85A72"},"demo":{"title":"Why You Matter","subtitle":"Tap each card to uncover a reason."}}'::jsonb,
    '["hero","reasons","gallery","music","final_message"]'::jsonb,
    '{"maxPhotos":15,"allowMusic":true,"allowTimeline":false}'::jsonb,
    '{"preset":"flip"}'::jsonb,
    false, true, true, 8, 91
  ),
  (
    'Romantic Gift Reveal',
    'romantic-gift-reveal',
    (select id from public.occasions where slug = 'proposal' limit 1),
    'Build anticipation with a personal message, interactive question, and animated gift box reveal.',
    'premium', 19900, true, 'dreamy',
    '{"layout":"gift-box-reveal","palette":{"bg":"#F3F0FA","accent":"#7C6FB0"},"demo":{"title":"A Question For You","subtitle":"Open the box when you are ready."}}'::jsonb,
    '["hero","personal_message","question","gift_reveal","gallery","final_message"]'::jsonb,
    '{"maxPhotos":35,"allowMusic":true,"allowTimeline":true}'::jsonb,
    '{"preset":"cinematic"}'::jsonb,
    true, true, true, 9, 93
  ),

  -- APOLOGY (2)
  (
    'A Letter From My Heart',
    'a-letter-from-my-heart',
    (select id from public.occasions where slug = 'apology' limit 1),
    'Quiet, sincere layout designed for an honest apology without clutter.',
    'mini', 4900, false, 'minimal',
    '{"layout":"quiet-letter","palette":{"bg":"#EFF2F5","accent":"#475569"},"demo":{"title":"I Am Truly Sorry","subtitle":"Please read this when you have a quiet moment."}}'::jsonb,
    '["hero","letter","final_message"]'::jsonb,
    '{"maxPhotos":3,"allowMusic":false,"allowTimeline":false}'::jsonb,
    '{"preset":"subtle"}'::jsonb,
    false, true, true, 10, 82
  ),
  (
    'Please Forgive Me',
    'please-forgive-me',
    (select id from public.occasions where slug = 'apology' limit 1),
    'Sincere apology letter paired with shared memories, reasons they matter, and a forgiveness prompt.',
    'classic', 9900, true, 'minimal',
    '{"layout":"apology-flow","palette":{"bg":"#FAF8F5","accent":"#475569"},"demo":{"title":"You Mean Everything To Me","subtitle":"I messed up, and I want to make it right."}}'::jsonb,
    '["hero","letter","reasons","gallery","question","final_message"]'::jsonb,
    '{"maxPhotos":15,"allowMusic":true,"allowTimeline":false}'::jsonb,
    '{"preset":"gentle"}'::jsonb,
    false, true, true, 11, 86
  ),

  -- FRIENDSHIP (2)
  (
    'Best Friend Forever',
    'best-friend-forever',
    (select id from public.occasions where slug = 'best-friend' limit 1),
    'Clean bento-style appreciation page for your partner-in-crime.',
    'mini', 4900, false, 'playful',
    '{"layout":"bento-grid","palette":{"bg":"#EEF5F0","accent":"#3F7A54"},"demo":{"title":"To My Best Friend","subtitle":"Life is infinitely better with you in my corner."}}'::jsonb,
    '["hero","personal_message","reasons","final_message"]'::jsonb,
    '{"maxPhotos":3,"allowMusic":false,"allowTimeline":false}'::jsonb,
    '{"preset":"subtle"}'::jsonb,
    false, true, true, 12, 85
  ),
  (
    'Our Crazy Memories',
    'our-crazy-memories',
    (select id from public.occasions where slug = 'friendship-day' limit 1),
    'Dynamic photo collage and music-backed throwback gallery for unforgettable friendships.',
    'classic', 9900, true, 'playful',
    '{"layout":"polaroid-grid","palette":{"bg":"#F0F5F4","accent":"#42756D"},"demo":{"title":"Partners in Crime","subtitle":"A collection of our favorite unfiltered moments."}}'::jsonb,
    '["hero","gallery","reasons","music","final_message"]'::jsonb,
    '{"maxPhotos":15,"allowMusic":true,"allowTimeline":false}'::jsonb,
    '{"preset":"bouncy"}'::jsonb,
    false, true, true, 13, 87
  ),

  -- MISS YOU (2)
  (
    'Thinking About You',
    'thinking-about-you',
    (select id from public.occasions where slug = 'miss-you' limit 1),
    'Warm long-distance note with a countdown to when you meet next.',
    'classic', 9900, true, 'dreamy',
    '{"layout":"dusk-countdown","palette":{"bg":"#EEF1F9","accent":"#5C6FA8"},"demo":{"title":"Miles Apart, Close at Heart","subtitle":"Counting down every day until I see you again."}}'::jsonb,
    '["hero","countdown","letter","gallery","final_message"]'::jsonb,
    '{"maxPhotos":15,"allowMusic":true,"allowTimeline":false}'::jsonb,
    '{"preset":"smooth"}'::jsonb,
    false, true, true, 14, 89
  ),
  (
    'Virtual Hug Experience',
    'virtual-hug-experience',
    (select id from public.occasions where slug = 'open-when-sad' limit 1),
    'Interactive virtual hug button, comforting compliments, and happy memories for tough days.',
    'premium', 19900, true, 'dreamy',
    '{"layout":"virtual-hug","palette":{"bg":"#F1EFF8","accent":"#8478B8"},"demo":{"title":"Sending You a Virtual Hug","subtitle":"Whenever today feels heavy, open this space."}}'::jsonb,
    '["hero","gift_reveal","reasons","gallery","letter","final_message"]'::jsonb,
    '{"maxPhotos":35,"allowMusic":true,"allowTimeline":true}'::jsonb,
    '{"preset":"warm"}'::jsonb,
    true, true, true, 15, 97
  )
on conflict (slug) do nothing;

-- 4. Link seeded templates in `occasion_templates` junction table
insert into public.occasion_templates (occasion_id, template_id, display_order)
select t.occasion_id, t.id, t.display_order
from public.templates t
where t.occasion_id is not null
on conflict (occasion_id, template_id) do nothing;

-- Public & admin policies for templates
drop policy if exists "Admins manage templates" on public.templates;
create policy "Admins manage templates" on public.templates for all using (public.is_admin());
grant select on public.templates to anon, authenticated;
grant all on public.templates to service_role;

notify pgrst, 'reload schema';
