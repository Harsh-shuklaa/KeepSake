-- ============================================================================
-- Migration 005: Canonical Plans, Coupon Redemptions & Support Tickets
-- Idempotent & Non-Destructive
-- ============================================================================

-- 1. Ensure canonical 4 plans exist (Mini ₹49, Classic ₹99, Premium ₹199, Luxury ₹399)
insert into public.plans (
  id, name, slug, price_paise, max_photos, max_edits,
  allow_music, allow_timeline, allow_custom_slug, validity_days, features, is_active, sort_order
)
values
  (
    'mini', 'Mini', 'mini', 4900, 3, 3,
    false, false, false, 30,
    '["Basic personalized surprise", "Name and message customization", "Essential animations", "30-day live link"]'::jsonb,
    true, 1
  ),
  (
    'classic', 'Classic', 'classic', 9900, 15, 10,
    true, false, true, 180,
    '["Multiple personal messages", "Photo gallery (up to 15 photos)", "Additional animations", "Background music support", "180-day live link"]'::jsonb,
    true, 2
  ),
  (
    'premium', 'Premium', 'premium', 19900, 35, 25,
    true, true, true, 365,
    '["Multiple interactive sections", "Music support & custom slug", "Memory timeline & flip cards", "Advanced photo gallery", "1-year live link"]'::jsonb,
    true, 3
  ),
  (
    'luxury', 'Luxury', 'luxury', 39900, 100, 999,
    true, true, true, null,
    '["All premium layouts & effects", "Special reveal animations", "Unlimited customization & edits", "Priority support", "Lifetime live link"]'::jsonb,
    true, 4
  )
on conflict (id) do update set
  name = excluded.name,
  slug = excluded.slug,
  price_paise = excluded.price_paise,
  max_photos = excluded.max_photos,
  max_edits = excluded.max_edits,
  allow_music = excluded.allow_music,
  allow_timeline = excluded.allow_timeline,
  allow_custom_slug = excluded.allow_custom_slug,
  validity_days = excluded.validity_days,
  features = excluded.features,
  sort_order = excluded.sort_order,
  updated_at = now();

-- 2. Coupon Redemptions tracking
create table if not exists public.coupon_redemptions (
  id uuid primary key default gen_random_uuid(),
  coupon_id uuid not null references public.coupons(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  user_id uuid references auth.users(id) on delete set null,
  discount_paise int not null default 0 check (discount_paise >= 0),
  redeemed_at timestamptz not null default now()
);

create index if not exists idx_coupon_redemptions_coupon on public.coupon_redemptions(coupon_id);
create index if not exists idx_coupon_redemptions_user on public.coupon_redemptions(user_id);

alter table public.coupon_redemptions enable row level security;

drop policy if exists "Users read own redemptions" on public.coupon_redemptions;
create policy "Users read own redemptions" on public.coupon_redemptions
  for select using (auth.uid() = user_id or public.is_admin());

-- 3. Support Tickets
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  email text not null,
  subject text not null,
  category text not null default 'general',
  message text not null,
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved', 'closed')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_support_tickets_user on public.support_tickets(user_id);
create index if not exists idx_support_tickets_status on public.support_tickets(status);

alter table public.support_tickets enable row level security;

drop policy if exists "Users read own tickets" on public.support_tickets;
create policy "Users read own tickets" on public.support_tickets
  for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users create own tickets" on public.support_tickets;
create policy "Users create own tickets" on public.support_tickets
  for insert with check (user_id is null or auth.uid() = user_id);

drop policy if exists "Admins manage support tickets" on public.support_tickets;
create policy "Admins manage support tickets" on public.support_tickets
  for all using (public.is_admin());

-- 4. Allow owners to delete their own unpublished/draft surprises
drop policy if exists "Users delete own surprises" on public.surprises;
create policy "Users delete own surprises" on public.surprises
  for delete using (auth.uid() = user_id or public.is_admin());

-- 5. Table-level Grants for PostgREST (anon & authenticated)
grant usage on schema public to anon, authenticated;
grant select on public.plans, public.occasions, public.templates, public.occasion_templates, public.reviews to anon, authenticated;
grant select, insert, update, delete on public.surprises, public.surprise_sections, public.surprise_assets, public.wishlists, public.support_tickets, public.profiles to authenticated;
grant select on public.orders, public.payments, public.coupon_redemptions to authenticated;

notify pgrst, 'reload schema';
