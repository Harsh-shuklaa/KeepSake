-- ============================================================================
-- Personalized Digital Gifting Platform - Production PostgreSQL Schema & RLS
-- Safe to run on top of existing `public.surprises` table
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES (Linked to Supabase auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  phone text,
  preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. ADMIN USERS (Server-side verified admin roles)
-- ----------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin' check (role in ('super_admin', 'admin', 'moderator')),
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. OCCASIONS
-- ----------------------------------------------------------------------------
create table if not exists public.occasions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  thumbnail_url text,
  category text not null default 'romance',
  pricing_info jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. PLANS (Server-authoritative pricing in paise)
-- ----------------------------------------------------------------------------
create table if not exists public.plans (
  id text primary key,
  name text not null,
  slug text not null unique,
  price_paise int not null check (price_paise >= 0),
  currency text not null default 'INR',
  max_photos int not null default 5,
  max_edits int not null default 3,
  allow_music boolean not null default false,
  allow_timeline boolean not null default false,
  allow_custom_slug boolean not null default false,
  validity_days int, -- null = lifetime
  features jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 5. TEMPLATES (Reusable JSON-driven templates)
-- ----------------------------------------------------------------------------
create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  occasion_id uuid references public.occasions(id) on delete set null,
  description text,
  preview_image_url text,
  thumbnail_url text,
  theme_config jsonb not null default '{}'::jsonb,
  animation_config jsonb not null default '{}'::jsonb,
  supported_fields jsonb not null default '[]'::jsonb,
  is_premium boolean not null default false,
  price_paise int not null default 0 check (price_paise >= 0),
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 6. COUPONS
-- ----------------------------------------------------------------------------
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type text not null check (discount_type in ('percentage', 'flat')),
  discount_value int not null check (discount_value > 0),
  min_order_paise int not null default 0,
  max_uses int,
  used_count int not null default 0,
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 7. SURPRISES (Backwards-compatible upgrade of existing table)
-- ----------------------------------------------------------------------------
create table if not exists public.surprises (
  id text primary key,
  sender_name text not null,
  receiver_name text not null,
  title text,
  letter text[],
  photos jsonb default '[]'::jsonb,
  pin text,
  is_paid boolean default false,
  razorpay_order_id text,
  razorpay_payment_id text,
  created_at timestamptz default now()
);

alter table public.surprises add column if not exists user_id uuid references auth.users(id) on delete set null;
alter table public.surprises add column if not exists slug text;
alter table public.surprises add column if not exists occasion_id uuid references public.occasions(id) on delete set null;
alter table public.surprises add column if not exists template_id uuid references public.templates(id) on delete set null;
alter table public.surprises add column if not exists plan_id text references public.plans(id) on delete set null;
alter table public.surprises add column if not exists status text not null default 'draft' check (status in ('draft', 'published', 'unpublished'));
alter table public.surprises add column if not exists config jsonb not null default '{}'::jsonb;
alter table public.surprises add column if not exists password_hash text;
alter table public.surprises add column if not exists expires_at timestamptz;
alter table public.surprises add column if not exists publish_at timestamptz;
alter table public.surprises add column if not exists edit_count int not null default 0;
alter table public.surprises add column if not exists updated_at timestamptz not null default now();

create unique index if not exists idx_surprises_slug_unique on public.surprises(slug) where slug is not null;
create index if not exists idx_surprises_user_id on public.surprises(user_id);
create index if not exists idx_surprises_status on public.surprises(status);
create index if not exists idx_surprises_occasion_id on public.surprises(occasion_id);

-- ----------------------------------------------------------------------------
-- 8. SURPRISE SECTIONS (Structured content blocks)
-- ----------------------------------------------------------------------------
create table if not exists public.surprise_sections (
  id uuid primary key default gen_random_uuid(),
  surprise_id text not null references public.surprises(id) on delete cascade,
  section_type text not null check (section_type in (
    'hero', 'personal_message', 'gallery', 'timeline', 'letter',
    'reasons', 'question', 'gift_reveal', 'countdown', 'music', 'final_message'
  )),
  sort_order int not null default 0,
  payload jsonb not null default '{}'::jsonb,
  is_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_surprise_sections_surprise on public.surprise_sections(surprise_id, sort_order);

-- ----------------------------------------------------------------------------
-- 9. SURPRISE ASSETS (Storage tracking & cleanup)
-- ----------------------------------------------------------------------------
create table if not exists public.surprise_assets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  surprise_id text references public.surprises(id) on delete set null,
  bucket text not null,
  object_path text not null,
  public_url text,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_surprise_assets_user on public.surprise_assets(user_id);
create index if not exists idx_surprise_assets_surprise on public.surprise_assets(surprise_id);

-- ----------------------------------------------------------------------------
-- 10. ORDERS
-- ----------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  surprise_id text not null references public.surprises(id) on delete cascade,
  plan_id text not null references public.plans(id),
  coupon_id uuid references public.coupons(id) on delete set null,
  gross_amount_paise int not null check (gross_amount_paise >= 0),
  discount_paise int not null default 0 check (discount_paise >= 0),
  final_amount_paise int not null check (final_amount_paise >= 0),
  currency text not null default 'INR',
  razorpay_order_id text unique,
  status text not null default 'created' check (status in ('created', 'pending', 'paid', 'failed', 'refunded')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_user_id on public.orders(user_id);
create index if not exists idx_orders_surprise_id on public.orders(surprise_id);
create index if not exists idx_orders_status on public.orders(status);

-- ----------------------------------------------------------------------------
-- 11. PAYMENTS
-- ----------------------------------------------------------------------------
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete set null,
  user_id uuid references auth.users(id) on delete set null,
  surprise_id text references public.surprises(id) on delete set null,
  razorpay_order_id text not null,
  razorpay_payment_id text not null unique,
  razorpay_signature text,
  amount_paise int not null check (amount_paise >= 0),
  currency text not null default 'INR',
  method text,
  status text not null check (status in ('captured', 'failed', 'pending', 'refunded')),
  raw_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_payments_order_id on public.payments(order_id);
create index if not exists idx_payments_user_id on public.payments(user_id);

-- ----------------------------------------------------------------------------
-- 12. WEBHOOK EVENTS (Idempotency)
-- ----------------------------------------------------------------------------
create table if not exists public.webhook_events (
  event_id text primary key,
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  processed_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 13. REVIEWS & WISHLISTS
-- ----------------------------------------------------------------------------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  surprise_id text references public.surprises(id) on delete set null,
  occasion_id uuid references public.occasions(id) on delete set null,
  rating int not null check (rating between 1 and 5),
  comment text,
  is_approved boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  template_id uuid references public.templates(id) on delete cascade,
  occasion_id uuid references public.occasions(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, template_id)
);

-- ============================================================================
-- SEED DATA: PLANS & OCCASIONS (Idempotent)
-- ============================================================================
insert into public.plans (id, name, slug, price_paise, max_photos, max_edits, allow_music, allow_timeline, allow_custom_slug, validity_days, features, sort_order)
values
  ('basic', 'Basic', 'basic', 4900, 3, 2, false, false, false, 30, '["Basic templates", "Names and personal messages", "Basic animations"]'::jsonb, 1),
  ('silver', 'Silver', 'silver', 9900, 15, 5, true, false, true, 180, '["Photo gallery", "Custom messages", "Additional animations", "Music support"]'::jsonb, 2),
  ('premium', 'Premium', 'premium', 19900, 35, 15, true, true, true, 365, '["Advanced templates", "Memory timeline", "Interactive sections", "More customization"]'::jsonb, 3),
  ('ultimate', 'Ultimate', 'ultimate', 39900, 100, 999, true, true, true, null, '["Premium experience", "Advanced animations", "Multiple interactive sections", "Lifetime validity"]'::jsonb, 4)
on conflict (id) do update set
  price_paise = excluded.price_paise,
  max_photos = excluded.max_photos,
  features = excluded.features;

insert into public.occasions (name, slug, description, category, sort_order)
values
  ('Birthday', 'birthday', 'Celebrate their special day with memories & wishes', 'celebration', 1),
  ('Valentine''s Day', 'valentines-day', 'Romantic surprise made just for your Valentine', 'romance', 2),
  ('Anniversary', 'anniversary', 'Relive every milestone of your journey together', 'romance', 3),
  ('Apology / Say Sorry', 'apology', 'A heartfelt way to say I am truly sorry', 'emotional', 4),
  ('Miss You', 'miss-you', 'Remind them how much they mean to you', 'emotional', 5),
  ('Just Because', 'just-because', 'No occasion needed to make them smile', 'romance', 6),
  ('Marriage Proposal', 'marriage-proposal', 'Pop the biggest question in an unforgettable way', 'romance', 7),
  ('Long Distance Relationship', 'long-distance', 'Bridge the miles with photos, countdowns & letters', 'romance', 8),
  ('Best Friend', 'best-friend', 'Celebrate your partner-in-crime', 'friendship', 9),
  ('Parents'' Anniversary', 'parents-anniversary', 'Honor Mom & Dad''s timeless love story', 'family', 10),
  ('Friendship', 'friendship', 'For the friends who feel like family', 'friendship', 11),
  ('Congratulations', 'congratulations', 'Celebrate achievements, graduations & new beginnings', 'celebration', 12)
on conflict (slug) do nothing;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.admin_users enable row level security;
alter table public.occasions enable row level security;
alter table public.plans enable row level security;
alter table public.templates enable row level security;
alter table public.coupons enable row level security;
alter table public.surprises enable row level security;
alter table public.surprise_sections enable row level security;
alter table public.surprise_assets enable row level security;
alter table public.orders enable row level security;
alter table public.payments enable row level security;
alter table public.webhook_events enable row level security;
alter table public.reviews enable row level security;
alter table public.wishlists enable row level security;

-- Helper: Is current user an admin?
create or replace function public.is_admin() returns boolean
language sql security definer stable as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

-- Profiles: Users manage only their own profile
drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles for select using (auth.uid() = id or public.is_admin());
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);
drop policy if exists "Users insert own profile" on public.profiles;
create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id);

-- Public Catalog Tables (Read active/published, Admin write)
drop policy if exists "Public read active occasions" on public.occasions;
create policy "Public read active occasions" on public.occasions for select using (is_active = true or public.is_admin());
drop policy if exists "Public read active plans" on public.plans;
create policy "Public read active plans" on public.plans for select using (is_active = true or public.is_admin());
drop policy if exists "Public read published templates" on public.templates;
create policy "Public read published templates" on public.templates for select using (is_published = true or public.is_admin());

-- Surprises: Owners read/write own; Public reads published (or legacy anonymous id-based links)
drop policy if exists "Public read surprises" on public.surprises;
create policy "Public read surprises" on public.surprises
  for select using (
    status = 'published'
    or user_id is null
    or auth.uid() = user_id
    or public.is_admin()
  );

drop policy if exists "Users insert own surprises" on public.surprises;
create policy "Users insert own surprises" on public.surprises
  for insert with check (user_id is null or auth.uid() = user_id);

drop policy if exists "Users update own surprises" on public.surprises;
create policy "Users update own surprises" on public.surprises
  for update using (auth.uid() = user_id or public.is_admin());

-- Surprise Sections
drop policy if exists "Read sections of visible surprises" on public.surprise_sections;
create policy "Read sections of visible surprises" on public.surprise_sections
  for select using (
    exists (
      select 1 from public.surprises s
      where s.id = surprise_id
        and (s.status = 'published' or s.user_id = auth.uid() or public.is_admin())
    )
  );

-- Orders & Payments: Strictly private to owner or admin (server uses service_role)
drop policy if exists "Users read own orders" on public.orders;
create policy "Users read own orders" on public.orders for select using (auth.uid() = user_id or public.is_admin());
drop policy if exists "Users read own payments" on public.payments;
create policy "Users read own payments" on public.payments for select using (auth.uid() = user_id or public.is_admin());

-- Assets, Reviews, Wishlists
drop policy if exists "Users manage own assets" on public.surprise_assets;
create policy "Users manage own assets" on public.surprise_assets for all using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Public read approved reviews" on public.reviews;
create policy "Public read approved reviews" on public.reviews for select using (is_approved = true or auth.uid() = user_id or public.is_admin());
drop policy if exists "Users create own reviews" on public.reviews;
create policy "Users create own reviews" on public.reviews for insert with check (auth.uid() = user_id);

drop policy if exists "Users manage own wishlists" on public.wishlists;
create policy "Users manage own wishlists" on public.wishlists for all using (auth.uid() = user_id);

-- ============================================================================
-- STORAGE BUCKETS
-- ============================================================================
insert into storage.buckets (id, name, public)
values
  ('surprise-photos', 'surprise-photos', true),
  ('template-previews', 'template-previews', true),
  ('profile-images', 'profile-images', true),
  ('music-assets', 'music-assets', true)
on conflict (id) do nothing;

notify pgrst, 'reload schema';
