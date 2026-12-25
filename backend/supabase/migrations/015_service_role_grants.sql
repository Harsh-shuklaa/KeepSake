-- ============================================================================
-- Migration 015: Grant service_role privileges on public schema tables
-- Fixes PostgREST 403 (42501): permission denied for table surprises (and
-- other backend-managed tables: plans, coupons, orders, payments, etc.)
-- ============================================================================

grant usage on schema public to service_role;

-- Grant full access on all existing tables and sequences in public to service_role
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;

-- Ensure future tables/sequences created in public also grant access to service_role
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;

-- Public read grants for catalog/pricing tables used without user JWT
grant select on public.plans to anon, authenticated;

-- Reload PostgREST schema cache
notify pgrst, 'reload schema';
