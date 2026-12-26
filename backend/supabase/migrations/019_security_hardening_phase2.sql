-- ============================================================================
-- Migration 019: Phase 2 Security Hardening
--   1. Block direct anon INSERT into recipient_responses for locked surprises
--   2. Atomic coupon usage increment RPC (prevents race-condition double spend)
--   3. Restrict direct unauthenticated anon Storage uploads (require backend API)
--   4. Record schema migration version 019
-- Idempotent & Non-Destructive
-- ============================================================================

-- 1. Tighten recipient_responses INSERT RLS: passcode-protected surprises must
--    go through the backend API (which verifies the signed unlock token).
drop policy if exists "Public submit response to published surprise" on public.recipient_responses;
create policy "Public submit response to published surprise"
  on public.recipient_responses
  for insert
  with check (
    exists (
      select 1
      from public.surprises s
      where s.id = surprise_id
        and s.status = 'published'
        and s.is_paid = true
        and s.password_hash is null
        and (s.pin is null or s.pin = '')
        and (s.expires_at is null or s.expires_at > now())
        and (s.publish_at is null or s.publish_at <= now())
    )
  );

-- 2. Atomic coupon usage increment RPC (prevents concurrent double-redemption)
create or replace function public.increment_coupon_usage(p_coupon_id uuid)
returns table (
  ok boolean,
  used_count int,
  max_uses int,
  reason text
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_coupon public.coupons%rowtype;
begin
  select *
  into v_coupon
  from public.coupons
  where id = p_coupon_id
  for update;

  if not found then
    return query select false, 0, null::int, 'NOT_FOUND'::text;
    return;
  end if;

  if v_coupon.max_uses is not null and v_coupon.used_count >= v_coupon.max_uses then
    return query select false, v_coupon.used_count, v_coupon.max_uses, 'COUPON_EXHAUSTED'::text;
    return;
  end if;

  update public.coupons
  set used_count = coupons.used_count + 1
  where id = p_coupon_id
  returning coupons.used_count into v_coupon.used_count;

  return query select true, v_coupon.used_count, v_coupon.max_uses, 'OK'::text;
end;
$$;

revoke all on function public.increment_coupon_usage(uuid) from public;
grant execute on function public.increment_coupon_usage(uuid) to service_role;

-- 3. Remove unauthenticated `anon` direct upload permission on surprise-photos
--    so all guest uploads pass through backend magic-byte & size validation.
drop policy if exists "Authenticated upload user media" on storage.objects;
create policy "Authenticated upload user media" on storage.objects
  for insert with check (
    (
      bucket_id = 'surprise-photos'
      and auth.role() = 'authenticated'
      and (storage.foldername(name))[1] = auth.uid()::text
    )
    or (
      bucket_id = 'profile-images'
      and auth.role() = 'authenticated'
      and (storage.foldername(name))[1] = auth.uid()::text
    )
    or (
      bucket_id = 'music-assets'
      and auth.role() = 'authenticated'
      and (storage.foldername(name))[1] = 'custom'
      and (storage.foldername(name))[2] = auth.uid()::text
    )
    or (
      bucket_id in ('music-assets', 'surprise-photos', 'profile-images')
      and public.is_admin()
    )
  );

-- 4. Record schema version if app_schema_migrations table exists
do $$
begin
  if exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'app_schema_migrations'
  ) then
    insert into public.app_schema_migrations (version, name)
    values ('019', 'security_hardening_phase2')
    on conflict (version) do nothing;
  end if;
end $$;

notify pgrst, 'reload schema';
