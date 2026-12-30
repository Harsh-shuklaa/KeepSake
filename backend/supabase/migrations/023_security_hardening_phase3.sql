-- ============================================================================
-- Migration 023: Phase 3 Security, Payment Integrity & Performance Hardening
-- Idempotent & Non-Destructive (DO NOT run automatically on production)
-- ============================================================================

-- 1. Prevent a single Razorpay payment ID from being linked to multiple surprises
create unique index if not exists idx_surprises_razorpay_payment_id_unique
  on public.surprises(razorpay_payment_id)
  where razorpay_payment_id is not null and razorpay_payment_id <> '';

-- 2. Add missing payment lookup indexes (used by payment-status & webhooks)
create index if not exists idx_payments_razorpay_order_id
  on public.payments(razorpay_order_id);

create index if not exists idx_payments_surprise_id
  on public.payments(surprise_id)
  where surprise_id is not null;

-- 3. Prevent percentage coupons exceeding 100%
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'coupons_percentage_max_100'
      and conrelid = 'public.coupons'::regclass
  ) then
    alter table public.coupons
      add constraint coupons_percentage_max_100
      check (discount_type <> 'percentage' or discount_value <= 100);
  end if;
end $$;

-- 4. Remove direct anon SELECT access on raw `public.surprises` table so callers
--    cannot query sensitive columns (password_hash, pin, user_id, razorpay_*, guestSessionId).
--    The backend API safely proxies public reads using `service_role`.
drop policy if exists "Public read surprises" on public.surprises;
drop policy if exists "Owners and admins read surprises" on public.surprises;
create policy "Owners and admins read surprises" on public.surprises
  for select using (
    auth.uid() = user_id
    or public.is_admin()
  );

-- Optional restricted public view exposing ONLY non-sensitive columns for published gifts
create or replace view public.public_published_surprises as
select
  s.id,
  s.slug,
  s.sender_name,
  s.receiver_name,
  s.title,
  s.occasion_id,
  s.template_id,
  s.plan_id,
  s.status,
  s.is_paid,
  s.expires_at,
  s.publish_at,
  (s.password_hash is not null or (s.pin is not null and s.pin <> '')) as is_locked,
  (s.config - 'guestSessionId' - 'guest_session_id' - 'guestToken' - 'passwordHash' - 'password_hash' - 'pin') as config,
  s.letter,
  s.photos,
  s.created_at,
  s.updated_at
from public.surprises s
where s.status = 'published'
  and s.is_paid = true
  and (s.expires_at is null or s.expires_at > now());

grant select on public.public_published_surprises to anon, authenticated, service_role;

-- 5. Server-side SQL aggregation RPC for admin analytics (avoids loading full tables into RAM)
create or replace function public.get_admin_analytics()
returns jsonb
language sql
security definer
set search_path = public
stable
as $$
  select jsonb_build_object(
    'totalUsers', (select count(*) from public.profiles),
    'totalSurprises', (select count(*) from public.surprises),
    'publishedSurprises', (select count(*) from public.surprises where status = 'published' or is_paid = true),
    'totalOrders', (select count(*) from public.orders),
    'successfulPayments', (select count(*) from public.payments where status = 'captured'),
    'failedPayments', (select count(*) from public.payments where status = 'failed'),
    'revenuePaise', coalesce((select sum(amount_paise) from public.payments where status = 'captured'), 0)
  );
$$;

revoke all on function public.get_admin_analytics() from public;
grant execute on function public.get_admin_analytics() to service_role;

-- 6. Record schema migrations 020-023 in app_schema_migrations if present
do $$
begin
  if exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'app_schema_migrations'
  ) then
    insert into public.app_schema_migrations (version, name, notes)
    values
      ('020', '020_anniversary_stitch_templates.sql', 'Anniversary Stitch templates'),
      ('021', '021_birthday_nocturnal_luxury.sql', 'Nocturnal Luxury ₹149 birthday template'),
      ('022', '022_anniversary_149_our_love_story.sql', 'Our Love Story ₹149 anniversary template'),
      ('023', '023_security_hardening_phase3.sql', 'Payment uniqueness, indexes, coupon check, restricted public view, analytics RPC')
    on conflict (version) do nothing;
  end if;
end $$;

notify pgrst, 'reload schema';

-- ============================================================================
-- ROLLBACK NOTES (run manually only if needed)
-- ----------------------------------------------------------------------------
-- drop view if exists public.public_published_surprises;
-- drop function if exists public.get_admin_analytics();
-- drop index if exists public.idx_surprises_razorpay_payment_id_unique;
-- drop index if exists public.idx_payments_razorpay_order_id;
-- drop index if exists public.idx_payments_surprise_id;
-- alter table public.coupons drop constraint if exists coupons_percentage_max_100;
-- drop policy if exists "Owners and admins read surprises" on public.surprises;
-- create policy "Public read surprises" on public.surprises
--   for select using ((status = 'published' and is_paid = true) or auth.uid() = user_id or public.is_admin());
-- delete from public.app_schema_migrations where version = '023';
-- ============================================================================
