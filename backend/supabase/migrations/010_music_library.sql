-- ============================================================================
-- Migration 010: Centralized Music Library & Hardened Audio Storage Policies
-- Idempotent & Non-Destructive
-- ============================================================================

-- 1. Centralized Music Library Table
create table if not exists public.music_tracks (
  id text primary key,
  name text not null,
  occasion text not null check (occasion in ('birthday', 'anniversary', 'best-friend', 'valentines-day', 'apology', 'general')),
  mood text not null,
  storage_path text not null unique,
  duration_sec integer not null default 0 check (duration_sec >= 0),
  icon text default 'music',
  license_info text not null default '',
  attribution text not null default '',
  is_active boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_music_tracks_occasion_active
  on public.music_tracks (occasion, is_active, sort_order);

alter table public.music_tracks enable row level security;

drop policy if exists "Public read active music tracks" on public.music_tracks;
create policy "Public read active music tracks" on public.music_tracks
  for select using (is_active = true or public.is_admin());

drop policy if exists "Admins manage music tracks" on public.music_tracks;
create policy "Admins manage music tracks" on public.music_tracks
  for all using (public.is_admin())
  with check (public.is_admin());

-- 2. Seed catalog metadata (inactive until licensed MP3 files are uploaded to Supabase Storage)
insert into public.music_tracks (id, name, occasion, mood, storage_path, duration_sec, icon, license_info, attribution, is_active, sort_order)
values
  ('bday-happy-celebration', 'Happy Celebration', 'birthday', 'Happy Celebration', 'library/birthday/happy-celebration.mp3', 0, 'party', 'Pending licensed audio asset upload', '', false, 1),
  ('bday-fun-instrumental', 'Fun Instrumental', 'birthday', 'Fun Instrumental', 'library/birthday/fun-instrumental.mp3', 0, 'sparkles', 'Pending licensed audio asset upload', '', false, 2),
  ('bday-emotional-memories', 'Emotional Memories', 'birthday', 'Emotional Memories', 'library/birthday/emotional-memories.mp3', 0, 'heart', 'Pending licensed audio asset upload', '', false, 3),
  ('anniv-romantic-instrumental', 'Romantic Instrumental', 'anniversary', 'Romantic Instrumental', 'library/anniversary/romantic-instrumental.mp3', 0, 'heart', 'Pending licensed audio asset upload', '', false, 4),
  ('anniv-soft-piano', 'Soft Piano', 'anniversary', 'Soft Piano', 'library/anniversary/soft-piano.mp3', 0, 'piano', 'Pending licensed audio asset upload', '', false, 5),
  ('anniv-emotional-love', 'Emotional Love', 'anniversary', 'Emotional Love', 'library/anniversary/emotional-love.mp3', 0, 'heart', 'Pending licensed audio asset upload', '', false, 6),
  ('bff-happy', 'Happy Vibes', 'best-friend', 'Happy', 'library/best-friend/happy.mp3', 0, 'smile', 'Pending licensed audio asset upload', '', false, 7),
  ('bff-fun', 'Fun Times', 'best-friend', 'Fun', 'library/best-friend/fun.mp3', 0, 'sparkles', 'Pending licensed audio asset upload', '', false, 8),
  ('bff-nostalgic', 'Nostalgic Days', 'best-friend', 'Nostalgic', 'library/best-friend/nostalgic.mp3', 0, 'clock', 'Pending licensed audio asset upload', '', false, 9),
  ('val-romantic', 'Romantic Evening', 'valentines-day', 'Romantic', 'library/valentines-day/romantic.mp3', 0, 'heart', 'Pending licensed audio asset upload', '', false, 10),
  ('val-dreamy', 'Dreamy Atmosphere', 'valentines-day', 'Dreamy', 'library/valentines-day/dreamy.mp3', 0, 'moon', 'Pending licensed audio asset upload', '', false, 11),
  ('val-soft-piano', 'Soft Piano Love', 'valentines-day', 'Soft Piano', 'library/valentines-day/soft-piano.mp3', 0, 'piano', 'Pending licensed audio asset upload', '', false, 12),
  ('apol-emotional', 'Emotional Reflection', 'apology', 'Emotional', 'library/apology/emotional.mp3', 0, 'feather', 'Pending licensed audio asset upload', '', false, 13),
  ('apol-calm', 'Calm Horizon', 'apology', 'Calm', 'library/apology/calm.mp3', 0, 'wind', 'Pending licensed audio asset upload', '', false, 14),
  ('apol-gentle-piano', 'Gentle Piano', 'apology', 'Gentle Piano', 'library/apology/gentle-piano.mp3', 0, 'piano', 'Pending licensed audio asset upload', '', false, 15)
on conflict (id) do nothing;

-- 3. Tighten `music-assets` storage policies (replace broad anon insert policy)
-- Keep `surprise-photos` and `profile-images` unaffected; enforce owner-scoped paths for `music-assets`.
drop policy if exists "Authenticated upload user media" on storage.objects;
create policy "Authenticated upload user media" on storage.objects
  for insert with check (
    (
      bucket_id in ('surprise-photos', 'profile-images')
      and (auth.role() = 'authenticated' or auth.role() = 'anon')
    )
    or (
      bucket_id = 'music-assets'
      and auth.role() = 'authenticated'
      and (storage.foldername(name))[1] = 'custom'
      and (storage.foldername(name))[2] = auth.uid()::text
    )
    or (
      bucket_id = 'music-assets'
      and public.is_admin()
    )
  );

drop policy if exists "Users delete own custom music" on storage.objects;
create policy "Users delete own custom music" on storage.objects
  for delete using (
    bucket_id = 'music-assets'
    and (
      (
        auth.role() = 'authenticated'
        and (storage.foldername(name))[1] = 'custom'
        and (storage.foldername(name))[2] = auth.uid()::text
      )
      or public.is_admin()
    )
  );

drop policy if exists "Admins manage music library storage" on storage.objects;
create policy "Admins manage music library storage" on storage.objects
  for all using (
    bucket_id = 'music-assets'
    and (storage.foldername(name))[1] = 'library'
    and public.is_admin()
  )
  with check (
    bucket_id = 'music-assets'
    and (storage.foldername(name))[1] = 'library'
    and public.is_admin()
  );

notify pgrst, 'reload schema';
