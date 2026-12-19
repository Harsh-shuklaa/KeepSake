-- ============================================================================
-- Migration 012: Post-Purchase Dashboard Tracking & Atomic Edit Limits
--   1. Engagement aggregate columns on public.surprises
--      (view_count, first_opened_at, last_opened_at)
--   2. Dedicated privacy-friendly public.surprise_views event log table
--   3. Strict RLS policies (owner-only read, no public reads or PII)
--   4. Atomic RPC: record_surprise_view(p_surprise_id, p_view_type)
--   5. Atomic RPC: increment_surprise_edit_if_allowed(...)
-- Idempotent & Non-Destructive
-- ============================================================================

-- 1. Add aggregate view tracking columns to existing public.surprises table
alter table public.surprises
  add column if not exists view_count int not null default 0 check (view_count >= 0);

alter table public.surprises
  add column if not exists first_opened_at timestamptz;

alter table public.surprises
  add column if not exists last_opened_at timestamptz;

comment on column public.surprises.view_count is
  'Total verified recipient views (excludes creator previews, drafts, expired links, bots, and failed passcode attempts).';
comment on column public.surprises.first_opened_at is
  'Timestamp of the first verified recipient opening.';
comment on column public.surprises.last_opened_at is
  'Timestamp of the most recent verified recipient opening.';

create index if not exists idx_surprises_user_views
  on public.surprises (user_id, view_count);

create index if not exists idx_surprises_expires_at
  on public.surprises (expires_at)
  where expires_at is not null;

-- 2. Dedicated surprise_views event table (privacy-minimal: NO IP addresses or PII)
create table if not exists public.surprise_views (
  id uuid primary key default gen_random_uuid(),
  surprise_id text not null references public.surprises(id) on delete cascade,
  viewed_at timestamptz not null default now(),
  view_type text not null default 'recipient' check (view_type in ('recipient', 'unlock'))
);

create index if not exists idx_surprise_views_surprise_time
  on public.surprise_views (surprise_id, viewed_at desc);

alter table public.surprise_views enable row level security;

-- Only the surprise owner or admin can SELECT view events for their own surprises
drop policy if exists "Owners read own surprise views" on public.surprise_views;
create policy "Owners read own surprise views"
  on public.surprise_views
  for select
  using (
    exists (
      select 1
      from public.surprises s
      where s.id = surprise_id
        and (s.user_id = auth.uid() or public.is_admin())
    )
  );

-- No direct client INSERT/UPDATE/DELETE policies.
-- View events are written exclusively via the backend / record_surprise_view() RPC.
drop policy if exists "Admins delete surprise views" on public.surprise_views;
create policy "Admins delete surprise views"
  on public.surprise_views
  for delete
  using (public.is_admin());

-- 3. Atomic RPC to record a verified recipient view
--    Validates published, paid, non-expired, and non-scheduled status inside a row lock.
create or replace function public.record_surprise_view(
  p_surprise_id text,
  p_view_type text default 'recipient'
)
returns table (
  recorded boolean,
  view_count int,
  first_opened_at timestamptz,
  last_opened_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_type text;
  v_now timestamptz := now();
  v_row public.surprises%rowtype;
begin
  v_type := case
    when p_view_type in ('recipient', 'unlock') then p_view_type
    else 'recipient'
  end;

  select *
  into v_row
  from public.surprises
  where id = p_surprise_id
  for update;

  if not found then
    return query select false, 0, null::timestamptz, null::timestamptz;
    return;
  end if;

  -- Only record for published, paid, currently active (not scheduled, not expired) surprises
  if v_row.status <> 'published'
     or coalesce(v_row.is_paid, false) = false
     or (v_row.publish_at is not null and v_row.publish_at > v_now)
     or (v_row.expires_at is not null and v_row.expires_at <= v_now)
  then
    return query select false, coalesce(v_row.view_count, 0), v_row.first_opened_at, v_row.last_opened_at;
    return;
  end if;

  insert into public.surprise_views (surprise_id, viewed_at, view_type)
  values (v_row.id, v_now, v_type);

  update public.surprises
  set
    view_count = coalesce(surprises.view_count, 0) + 1,
    first_opened_at = coalesce(surprises.first_opened_at, v_now),
    last_opened_at = v_now
  where id = v_row.id
  returning surprises.view_count, surprises.first_opened_at, surprises.last_opened_at
  into v_row.view_count, v_row.first_opened_at, v_row.last_opened_at;

  return query select true, v_row.view_count, v_row.first_opened_at, v_row.last_opened_at;
end;
$$;

revoke all on function public.record_surprise_view(text, text) from public;
grant execute on function public.record_surprise_view(text, text) to service_role;

-- 4. Atomic RPC to reserve/apply an edit slot safely under concurrent requests
--    Checks ownership and edit_count < max_edits inside a SELECT ... FOR UPDATE row lock.
create or replace function public.consume_surprise_edit(
  p_surprise_id text,
  p_user_id uuid,
  p_max_edits int default null
)
returns table (
  allowed boolean,
  edit_count int,
  max_edits int,
  reason text
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.surprises%rowtype;
  v_plan_max int;
  v_effective_max int;
begin
  select *
  into v_row
  from public.surprises
  where id = p_surprise_id
  for update;

  if not found then
    return query select false, 0, coalesce(p_max_edits, 0), 'NOT_FOUND'::text;
    return;
  end if;

  if v_row.user_id is distinct from p_user_id then
    return query select false, coalesce(v_row.edit_count, 0), coalesce(p_max_edits, 0), 'FORBIDDEN'::text;
    return;
  end if;

  if v_row.plan_id is not null then
    select p.max_edits into v_plan_max from public.plans p where p.id = v_row.plan_id;
  end if;

  v_effective_max := coalesce(v_plan_max, p_max_edits);

  if v_effective_max is not null and coalesce(v_row.edit_count, 0) >= v_effective_max then
    return query select false, coalesce(v_row.edit_count, 0), v_effective_max, 'EDIT_LIMIT_REACHED'::text;
    return;
  end if;

  update public.surprises
  set
    edit_count = coalesce(surprises.edit_count, 0) + 1,
    updated_at = now()
  where id = v_row.id
  returning surprises.edit_count into v_row.edit_count;

  return query select true, v_row.edit_count, v_effective_max, 'OK'::text;
end;
$$;

revoke all on function public.consume_surprise_edit(text, uuid, int) from public;
grant execute on function public.consume_surprise_edit(text, uuid, int) to service_role;

notify pgrst, 'reload schema';
