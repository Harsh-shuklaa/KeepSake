-- ============================================================================
-- Migration 014: Owner-Scoped Photo Upload Security & Guest Asset Tracking
-- Idempotent & Non-Destructive
-- ============================================================================

-- 1. Extend `public.surprise_assets` for guest session tracking & crop metadata
alter table public.surprise_assets
  add column if not exists guest_session_id text,
  add column if not exists crop_meta jsonb not null default '{}'::jsonb;

create index if not exists idx_surprise_assets_guest_session
  on public.surprise_assets (guest_session_id)
  where guest_session_id is not null;

create index if not exists idx_surprise_assets_abandoned
  on public.surprise_assets (bucket, created_at)
  where surprise_id is null;

-- 2. Tighten `surprise-photos` Storage RLS policies
-- Authenticated users (including Supabase anonymous auth users) can only write/delete
-- inside their own `<auth.uid()>/...` prefix.
-- Unauthenticated `anon` writes are restricted strictly to `guests/guest-<id>/...`
-- (never root, never any user's `<user_id>/...` folder, and never DELETE/UPDATE).
drop policy if exists "Authenticated upload user media" on storage.objects;
create policy "Authenticated upload user media" on storage.objects
  for insert with check (
    (
      bucket_id = 'surprise-photos'
      and (
        (
          auth.role() = 'authenticated'
          and (storage.foldername(name))[1] = auth.uid()::text
        )
        or (
          auth.role() = 'anon'
          and (storage.foldername(name))[1] = 'guests'
          and coalesce((storage.foldername(name))[2], '') ~ '^guest-[a-zA-Z0-9_-]{8,}$'
        )
      )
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

drop policy if exists "Users manage own surprise photos" on storage.objects;
create policy "Users manage own surprise photos" on storage.objects
  for update using (
    bucket_id = 'surprise-photos'
    and (
      (auth.role() = 'authenticated' and (storage.foldername(name))[1] = auth.uid()::text)
      or public.is_admin()
    )
  );

drop policy if exists "Users delete own surprise photos" on storage.objects;
create policy "Users delete own surprise photos" on storage.objects
  for delete using (
    bucket_id = 'surprise-photos'
    and (
      (auth.role() = 'authenticated' and (storage.foldername(name))[1] = auth.uid()::text)
      or public.is_admin()
    )
  );

notify pgrst, 'reload schema';
