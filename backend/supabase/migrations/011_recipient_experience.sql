-- ============================================================================
-- Migration 011: Recipient Experience
--   1. Optional Passcode Hint column on public.surprises
--   2. Private recipient_responses table with strict RLS
--   3. Private recipient-voice-notes Storage bucket & policies
--   4. Optional passcode_attempts table for durable brute-force protection
-- Idempotent & Non-Destructive
-- ============================================================================

-- 1. Optional Passcode Hint on surprises (NEVER stores plaintext passcodes)
alter table public.surprises
  add column if not exists password_hint text;

comment on column public.surprises.password_hint is
  'Optional non-sensitive hint displayed only when a recipient clicks "Need a hint?".';

-- 2. Recipient Responses Table (Reactions, Text Replies, Voice Notes)
create table if not exists public.recipient_responses (
  id uuid primary key default gen_random_uuid(),
  surprise_id text not null references public.surprises(id) on delete cascade,
  response_type text not null check (response_type in ('reaction', 'message', 'voice', 'combined')),
  reaction text,
  message text check (message is null or char_length(message) <= 1000),
  voice_storage_path text,
  voice_mime_type text,
  voice_size_bytes bigint check (voice_size_bytes is null or (voice_size_bytes > 0 and voice_size_bytes <= 10485760)),
  voice_duration_sec numeric check (voice_duration_sec is null or (voice_duration_sec >= 0 and voice_duration_sec <= 300)),
  is_read boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_response_has_content check (
    reaction is not null
    or (message is not null and char_length(btrim(message)) > 0)
    or voice_storage_path is not null
  )
);

create index if not exists idx_recipient_responses_surprise
  on public.recipient_responses (surprise_id, created_at desc);

create index if not exists idx_recipient_responses_unread
  on public.recipient_responses (surprise_id, is_read)
  where is_read = false;

alter table public.recipient_responses enable row level security;

-- Public recipients may INSERT only for eligible published, paid, non-expired surprises.
-- Note: For passcode-protected surprises, the backend validates the signed unlock token
-- before inserting via service_role.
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
        and (s.expires_at is null or s.expires_at > now())
        and (s.publish_at is null or s.publish_at <= now())
    )
  );

-- Recipients CANNOT read responses. Only the owning sender or admin can SELECT.
drop policy if exists "Owners read own surprise responses" on public.recipient_responses;
create policy "Owners read own surprise responses"
  on public.recipient_responses
  for select
  using (
    exists (
      select 1
      from public.surprises s
      where s.id = surprise_id
        and (s.user_id = auth.uid() or public.is_admin())
    )
  );

-- Only the owning sender or admin can UPDATE read/unread status.
drop policy if exists "Owners update own surprise responses" on public.recipient_responses;
create policy "Owners update own surprise responses"
  on public.recipient_responses
  for update
  using (
    exists (
      select 1
      from public.surprises s
      where s.id = surprise_id
        and (s.user_id = auth.uid() or public.is_admin())
    )
  )
  with check (
    exists (
      select 1
      from public.surprises s
      where s.id = surprise_id
        and (s.user_id = auth.uid() or public.is_admin())
    )
  );

-- Only admins may DELETE responses (unauthorized users & recipients cannot delete).
drop policy if exists "Admins delete responses" on public.recipient_responses;
create policy "Admins delete responses"
  on public.recipient_responses
  for delete
  using (public.is_admin());

-- 3. Private Storage Bucket for Recipient Voice Notes
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'recipient-voice-notes',
  'recipient-voice-notes',
  false,
  5242880, -- 5 MB default cap
  array['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/wav', 'audio/x-m4a']
)
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Voice notes are private: only the owning surprise sender or admin can read them.
-- Uploads happen exclusively through the backend server using service_role after validation.
drop policy if exists "Owners read voice notes for own surprises" on storage.objects;
create policy "Owners read voice notes for own surprises"
  on storage.objects
  for select
  using (
    bucket_id = 'recipient-voice-notes'
    and exists (
      select 1
      from public.surprises s
      where s.id = (storage.foldername(name))[1]
        and (s.user_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "Admins manage voice notes storage" on storage.objects;
create policy "Admins manage voice notes storage"
  on storage.objects
  for delete
  using (
    bucket_id = 'recipient-voice-notes'
    and public.is_admin()
  );

-- 4. Passcode Verification Attempt Tracking (for server-side brute-force lockout)
create table if not exists public.passcode_attempts (
  attempt_key text primary key,
  surprise_id text not null references public.surprises(id) on delete cascade,
  failed_count int not null default 0,
  window_start timestamptz not null default now(),
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.passcode_attempts enable row level security;
-- No public policies: accessed exclusively by backend service_role.

notify pgrst, 'reload schema';
