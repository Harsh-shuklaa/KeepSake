-- ============================================================================
-- Occasion Management System Migration (Idempotent, Non-Destructive)
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Upgrade existing `public.occasions` table without replacing it
alter table public.occasions add column if not exists short_description text;
alter table public.occasions add column if not exists banner_url text;
alter table public.occasions add column if not exists icon text default 'sparkles';
alter table public.occasions add column if not exists theme_color text default '#D96C83';
alter table public.occasions add column if not exists background_color text default '#FAF8F5';
alter table public.occasions add column if not exists display_order int not null default 0;
alter table public.occasions add column if not exists is_featured boolean not null default false;

-- Backfill display_order from sort_order if present
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'occasions' and column_name = 'sort_order'
  ) then
    execute 'update public.occasions set display_order = sort_order where display_order = 0 and sort_order <> 0';
  end if;
end $$;

create unique index if not exists idx_occasions_slug_unique on public.occasions(slug);
create index if not exists idx_occasions_category on public.occasions(category);
create index if not exists idx_occasions_active_order on public.occasions(is_active, display_order);
create index if not exists idx_occasions_featured on public.occasions(is_featured) where is_featured = true;

-- 2. Occasion <-> Template Junction Table
create table if not exists public.occasion_templates (
  id uuid primary key default gen_random_uuid(),
  occasion_id uuid not null references public.occasions(id) on delete cascade,
  template_id uuid not null references public.templates(id) on delete cascade,
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  unique (occasion_id, template_id)
);

create index if not exists idx_occasion_templates_occ on public.occasion_templates(occasion_id, display_order);
create index if not exists idx_occasion_templates_tpl on public.occasion_templates(template_id);

-- 3. RLS Policies
alter table public.occasions enable row level security;
alter table public.occasion_templates enable row level security;

drop policy if exists "Public read active occasions" on public.occasions;
create policy "Public read active occasions" on public.occasions
  for select using (is_active = true or public.is_admin());

drop policy if exists "Admins insert occasions" on public.occasions;
create policy "Admins insert occasions" on public.occasions
  for insert with check (public.is_admin());

drop policy if exists "Admins update occasions" on public.occasions;
create policy "Admins update occasions" on public.occasions
  for update using (public.is_admin());

drop policy if exists "Admins delete occasions" on public.occasions;
create policy "Admins delete occasions" on public.occasions
  for delete using (public.is_admin());

drop policy if exists "Public read occasion_templates" on public.occasion_templates;
create policy "Public read occasion_templates" on public.occasion_templates
  for select using (true);

drop policy if exists "Admins manage occasion_templates" on public.occasion_templates;
create policy "Admins manage occasion_templates" on public.occasion_templates
  for all using (public.is_admin());

-- Ensure anon/authenticated roles have table privileges for public reads
grant select on public.occasions to anon, authenticated;
grant select on public.occasion_templates to anon, authenticated;
grant all on public.occasions to service_role;
grant all on public.occasion_templates to service_role;

-- 4. Storage bucket for occasion thumbnails & banners
insert into storage.buckets (id, name, public)
values ('occasion-assets', 'occasion-assets', true)
on conflict (id) do nothing;

-- 5. Seed 39 Default Occasions (Idempotent: skips existing slugs)
insert into public.occasions
  (name, slug, short_description, description, category, icon, theme_color, background_color, display_order, is_featured, is_active)
values
  -- A. LOVE & RELATIONSHIPS
  ('Valentine''s Day', 'valentines-day', 'Romantic keepsake for your Valentine', 'Celebrate love with curated memories, heartfelt letters, and interactive reveals.', 'Love & Relationships', 'heart', '#D96C83', '#F9EDF0', 1, true, true),
  ('Anniversary', 'anniversary', 'Relive every milestone together', 'Honor the journey you have shared with a timeline of your favorite moments.', 'Love & Relationships', 'sparkles', '#8C6D4F', '#F6F1EB', 2, true, true),
  ('Proposal', 'proposal', 'Ask the biggest question memorably', 'A cinematic interactive experience leading up to the moment you ask forever.', 'Love & Relationships', 'gem', '#B58E3E', '#FAF6EE', 3, true, true),
  ('Just Because', 'just-because', 'No occasion needed to make them smile', 'Remind someone how special they are on an ordinary day.', 'Love & Relationships', 'sun', '#D96C83', '#F8F1F2', 4, false, true),
  ('First Date', 'first-date', 'Remember where it all began', 'Capture the butterflies and memories from your very first date.', 'Love & Relationships', 'coffee', '#9D5C63', '#FAF2F3', 5, false, true),
  ('First Kiss', 'first-kiss', 'Freeze that unforgettable spark', 'A romantic tribute to the moment everything changed.', 'Love & Relationships', 'heart', '#C85A72', '#F8ECEF', 6, false, true),
  ('Miss You', 'miss-you', 'Bridge the distance with warmth', 'Let them feel your presence even when you are miles apart.', 'Love & Relationships', 'moon', '#8478B8', '#F1EFF8', 7, false, true),
  ('Long Distance Love', 'long-distance', 'Stay close across every time zone', 'Countdowns, voice notes, and shared memories for long-distance couples.', 'Love & Relationships', 'globe', '#5C6FA8', '#EEF1F9', 8, true, true),
  ('Love Confession', 'love-confession', 'Say what your heart has been holding', 'Express your true feelings in a thoughtful, unforgettable way.', 'Love & Relationships', 'mail', '#D96C83', '#F9EDF0', 9, false, true),
  ('Romantic Surprise', 'romantic-surprise', 'An evening of memories and affection', 'A multi-section romantic gift built around your story.', 'Love & Relationships', 'heart', '#B84A62', '#F8ECEF', 10, false, true),

  -- B. CELEBRATIONS
  ('Birthday', 'birthday', 'Make their birthday unforgettable', 'Interactive birthday wishes, photo memories, and a custom celebration.', 'Celebrations', 'cake', '#B45309', '#FDF6EC', 11, true, true),
  ('Wedding Anniversary', 'wedding-anniversary', 'Celebrate years of togetherness', 'A timeless digital album honoring your marriage.', 'Celebrations', 'gem', '#8C6D4F', '#F6F1EB', 12, false, true),
  ('Engagement', 'engagement', 'Celebrate saying yes to forever', 'Share your engagement story and favorite photos in style.', 'Celebrations', 'sparkles', '#B58E3E', '#FAF6EE', 13, false, true),
  ('Graduation', 'graduation', 'Honor their hard-earned milestone', 'Celebrate years of dedication with proud memories and wishes.', 'Celebrations', 'award', '#4F46E5', '#EEF2FF', 14, false, true),
  ('Congratulations', 'congratulations', 'Cheer on their big win', 'A celebratory keepsake for any proud moment.', 'Celebrations', 'trophy', '#6A5ACD', '#F4F3FA', 15, false, true),
  ('New Job', 'new-job', 'Wish them success in their new chapter', 'Encourage them as they step into an exciting new role.', 'Celebrations', 'briefcase', '#2F5A3E', '#EEF5F0', 16, false, true),
  ('Promotion', 'promotion', 'Toast to their well-deserved rise', 'Celebrate their growth and hard work with a personalized surprise.', 'Celebrations', 'trending-up', '#0F766E', '#F0FDFA', 17, false, true),
  ('Achievement', 'achievement', 'Mark a proud personal victory', 'Highlight every step that led to this milestone.', 'Celebrations', 'star', '#B45309', '#FDF6EC', 18, false, true),

  -- C. EMOTIONAL EXPERIENCES
  ('Say Sorry', 'apology', 'A sincere, heartfelt apology', 'Say I am sorry with honesty, memories, and a gentle question.', 'Emotional Experiences', 'feather', '#475569', '#EFF2F5', 19, true, true),
  ('Make Them Smile', 'make-them-smile', 'Instant warmth for their day', 'Little reminders and sweet notes designed to bring a smile.', 'Emotional Experiences', 'smile', '#D97706', '#FFFBEB', 20, false, true),
  ('Feeling Sad', 'feeling-sad', 'Comfort when things feel heavy', 'A gentle space filled with care, reassurance, and happy memories.', 'Emotional Experiences', 'cloud-sun', '#64748B', '#F1F5F9', 21, false, true),
  ('Thank You', 'thank-you', 'Express deep gratitude', 'Show how much their kindness and support truly mean.', 'Emotional Experiences', 'heart-handshake', '#0D9488', '#F0FDFA', 22, false, true),
  ('Get Well Soon', 'get-well-soon', 'Warm wishes for a speedy recovery', 'Send comfort, positive energy, and encouragement from afar.', 'Emotional Experiences', 'sun', '#16A34A', '#F0FDF4', 23, false, true),
  ('I Miss You', 'i-miss-you', 'Let them know they are on your mind', 'A quiet, emotional note for someone you cannot wait to see.', 'Emotional Experiences', 'moon', '#7C6FB0', '#F1EFF8', 24, false, true),
  ('Open When You Are Sad', 'open-when-sad', 'A virtual hug for tough days', 'Comforting letters, compliments, and happy memories whenever they need a lift.', 'Emotional Experiences', 'mail', '#8478B8', '#F1EFF8', 25, true, true),
  ('Appreciation', 'appreciation', 'Recognize everything they do', 'A thoughtful tribute to someone who deserves to feel valued.', 'Emotional Experiences', 'sparkles', '#9333EA', '#FAF5FF', 26, false, true),

  -- D. FRIENDSHIP & FAMILY
  ('Best Friend', 'best-friend', 'Celebrate your partner-in-crime', 'Inside jokes, throwback photos, and reasons they are irreplaceable.', 'Friendship & Family', 'users', '#3F7A54', '#EEF5F0', 27, true, true),
  ('Friendship Day', 'friendship-day', 'Honor a bond that lasts forever', 'Toast to the friends who feel like home.', 'Friendship & Family', 'smile', '#42756D', '#F0F5F4', 28, false, true),
  ('Parents'' Anniversary', 'parents-anniversary', 'Honor Mom & Dad''s love story', 'A family tribute celebrating decades of love and sacrifice.', 'Friendship & Family', 'home', '#8B6B4A', '#F7F3EE', 29, true, true),
  ('Mother''s Day', 'mothers-day', 'Thank Mom for everything', 'A heartfelt digital keepsake filled with gratitude and family photos.', 'Friendship & Family', 'flower', '#D96C83', '#F9EDF0', 30, false, true),
  ('Father''s Day', 'fathers-day', 'Celebrate Dad''s strength & love', 'Honor your hero with memories and personal notes.', 'Friendship & Family', 'shield', '#334155', '#F1F5F9', 31, false, true),
  ('Sibling Surprise', 'sibling-surprise', 'For the one who grew up beside you', 'Fun memories and heartfelt appreciation for your brother or sister.', 'Friendship & Family', 'gift', '#7C3AED', '#F5F3FF', 32, false, true),
  ('Family Memories', 'family-memories', 'Preserve moments that matter most', 'A shared digital album for your whole family.', 'Friendship & Family', 'camera', '#8C6D4F', '#F6F1EB', 33, false, true),

  -- E. FESTIVALS & SPECIAL DAYS
  ('New Year', 'new-year', 'Ring in a fresh chapter together', 'Look back on the year gone by and wish them joy ahead.', 'Festivals & Special Days', 'sparkles', '#B45309', '#FEF3C7', 34, false, true),
  ('Christmas', 'christmas', 'Warm holiday wishes & memories', 'Cozy festive notes and winter memories.', 'Festivals & Special Days', 'gift', '#B91C1C', '#FEF2F2', 35, false, true),
  ('Diwali', 'diwali', 'Festival of lights & togetherness', 'Send warm Diwali wishes and family moments.', 'Festivals & Special Days', 'flame', '#D97706', '#FFFBEB', 36, false, true),
  ('Holi', 'holi', 'Celebrate colors, joy & friendship', 'Brighten their day with colorful memories and wishes.', 'Festivals & Special Days', 'palette', '#DB2777', '#FDF2F8', 37, false, true),
  ('Women''s Day', 'womens-day', 'Celebrate inspiring women', 'Honor the strength, grace, and achievements of the women in your life.', 'Festivals & Special Days', 'award', '#9333EA', '#FAF5FF', 38, false, true),
  ('Children''s Day', 'childrens-day', 'Celebrate pure joy & wonder', 'Sweet memories and playful wishes for the little ones.', 'Festivals & Special Days', 'star', '#0284C7', '#F0F9FF', 39, false, true)
on conflict (slug) do nothing;

notify pgrst, 'reload schema';
