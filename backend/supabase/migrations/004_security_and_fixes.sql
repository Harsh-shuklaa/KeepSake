-- ============================================================================
-- Migration 004: Security Hardening, Schema Alignment & Storage RLS Policies
-- Idempotent & Non-Destructive
-- ============================================================================

-- 1. Ensure `animation_configuration` exists on `public.templates` (003 compatibility)
alter table public.templates
  add column if not exists animation_configuration jsonb not null default '{}'::jsonb;

do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'templates' and column_name = 'animation_config'
  ) then
    execute 'update public.templates set animation_configuration = animation_config where animation_configuration = ''{}''::jsonb and animation_config <> ''{}''::jsonb';
  end if;
end $$;

-- 2. Tighten `public.surprises` RLS: never expose unpaid/draft surprises publicly
drop policy if exists "Public read surprises" on public.surprises;
create policy "Public read surprises" on public.surprises
  for select using (
    (status = 'published' and is_paid = true)
    or auth.uid() = user_id
    or public.is_admin()
  );

-- 3. Tighten `public.surprise_sections` RLS to match
drop policy if exists "Read sections of visible surprises" on public.surprise_sections;
create policy "Read sections of visible surprises" on public.surprise_sections
  for select using (
    exists (
      select 1 from public.surprises s
      where s.id = surprise_id
        and ((s.status = 'published' and s.is_paid = true) or s.user_id = auth.uid() or public.is_admin())
    )
  );

-- 4. Allow owners to insert/update/delete their own surprise_sections
drop policy if exists "Owners manage own surprise_sections" on public.surprise_sections;
create policy "Owners manage own surprise_sections" on public.surprise_sections
  for all using (
    exists (
      select 1 from public.surprises s
      where s.id = surprise_id
        and (s.user_id = auth.uid() or public.is_admin())
    )
  );

-- 5. Auto-create `public.profiles` row when a user signs up in `auth.users`
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 6. Storage RLS Policies for Public Read & Authenticated/Admin Write
drop policy if exists "Public read keepsake buckets" on storage.objects;
create policy "Public read keepsake buckets" on storage.objects
  for select using (
    bucket_id in ('surprise-photos', 'template-previews', 'profile-images', 'music-assets', 'occasion-assets')
  );

drop policy if exists "Authenticated upload user media" on storage.objects;
create policy "Authenticated upload user media" on storage.objects
  for insert with check (
    bucket_id in ('surprise-photos', 'profile-images', 'music-assets')
    and (auth.role() = 'authenticated' or auth.role() = 'anon')
  );

drop policy if exists "Admins manage catalog storage" on storage.objects;
create policy "Admins manage catalog storage" on storage.objects
  for all using (
    bucket_id in ('occasion-assets', 'template-previews')
    and public.is_admin()
  );

notify pgrst, 'reload schema';
