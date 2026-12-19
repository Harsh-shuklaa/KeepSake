-- ============================================================================
-- Migration 013: Schema Version Tracking & Public Read Grant Fix for music_tracks
-- Idempotent & Non-Destructive
-- ============================================================================

-- 1. Application-level schema migration version tracking table
--    (Admin-only SELECT; written by controlled migration workflow / service_role)
create table if not exists public.app_schema_migrations (
  version text primary key,
  name text not null,
  checksum text,
  applied_at timestamptz not null default now(),
  notes text
);

alter table public.app_schema_migrations enable row level security;

drop policy if exists "Admins read app_schema_migrations" on public.app_schema_migrations;
create policy "Admins read app_schema_migrations"
  on public.app_schema_migrations
  for select
  using (public.is_admin());

revoke all on public.app_schema_migrations from anon;
grant select on public.app_schema_migrations to authenticated;
grant all on public.app_schema_migrations to service_role;

-- 2. Fix missing SELECT grant on public.music_tracks (RLS still enforces is_active = true or is_admin())
grant select on public.music_tracks to anon, authenticated;
grant all on public.music_tracks to service_role;

-- 3. Record baseline migrations as tracked versions (idempotent)
insert into public.app_schema_migrations (version, name, notes)
values
  ('001', '001_production_schema.sql', 'Core production schema & RLS'),
  ('002', '002_occasions_system.sql', 'Occasions & occasion_templates junction table'),
  ('003', '003_templates_marketplace.sql', 'Template marketplace schema & initial 15 templates'),
  ('004a', '004_occasion_design_system.sql', 'Occasion design tokens & 8 additional templates'),
  ('004b', '004_security_and_fixes.sql', 'RLS hardening & storage policies'),
  ('005', '005_platform_completion.sql', 'Support tickets, coupon_redemptions & grants'),
  ('006', '006_aesthetic_templates_extension.sql', '12 aesthetic template extensions'),
  ('007a', '007_anniversary_templates.sql', '5 anniversary templates (fixed sort_order -> display_order)'),
  ('007b', '007_birthday_module.sql', '5 birthday templates'),
  ('008a', '008_best_friend_module.sql', '5 best friend templates'),
  ('008b', '008_valentines_day_templates.sql', '5 valentine templates'),
  ('009', '009_fixed_global_pricing.sql', 'Fixed global pricing ₹49/₹79/₹99'),
  ('010', '010_music_library.sql', 'Centralized music_tracks table & storage policies'),
  ('011', '011_recipient_experience.sql', 'password_hint, recipient_responses, passcode_attempts'),
  ('012', '012_post_purchase_tracking.sql', 'surprise_views, view_count, atomic RPCs'),
  ('013', '013_schema_metadata.sql', 'Schema version tracking table & music_tracks read grant')
on conflict (version) do nothing;

notify pgrst, 'reload schema';
