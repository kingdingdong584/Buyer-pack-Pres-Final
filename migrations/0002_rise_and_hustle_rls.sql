-- /supabase/migrations/0002_rise_and_hustle_rls.sql

begin;

-- Content tables are public-read for published systems only.
alter table public.profiles enable row level security;
alter table public.systems enable row level security;
alter table public.modules enable row level security;
alter table public.worksheet_fields enable row level security;
alter table public.user_system_progress enable row level security;
alter table public.user_module_progress enable row level security;
alter table public.worksheet_response_rows enable row level security;
alter table public.exports enable row level security;
alter table public.subscriptions enable row level security;

-- Profiles

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
on public.profiles
for select
to authenticated
using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
on public.profiles
for insert
to authenticated
with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

-- Public content read

drop policy if exists "systems_public_read_published" on public.systems;
create policy "systems_public_read_published"
on public.systems
for select
to anon, authenticated
using (status = 'published');

drop policy if exists "modules_public_read_published_parent" on public.modules;
create policy "modules_public_read_published_parent"
on public.modules
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.systems s
    where s.id = modules.system_id
      and s.status = 'published'
  )
);

drop policy if exists "worksheet_fields_public_read_published_parent" on public.worksheet_fields;
create policy "worksheet_fields_public_read_published_parent"
on public.worksheet_fields
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.modules m
    join public.systems s on s.id = m.system_id
    where m.id = worksheet_fields.module_id
      and s.status = 'published'
  )
);

-- User system progress

drop policy if exists "user_system_progress_select_own" on public.user_system_progress;
create policy "user_system_progress_select_own"
on public.user_system_progress
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "user_system_progress_insert_own" on public.user_system_progress;
create policy "user_system_progress_insert_own"
on public.user_system_progress
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "user_system_progress_update_own" on public.user_system_progress;
create policy "user_system_progress_update_own"
on public.user_system_progress
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- User module progress

drop policy if exists "user_module_progress_select_own" on public.user_module_progress;
create policy "user_module_progress_select_own"
on public.user_module_progress
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "user_module_progress_insert_own" on public.user_module_progress;
create policy "user_module_progress_insert_own"
on public.user_module_progress
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "user_module_progress_update_own" on public.user_module_progress;
create policy "user_module_progress_update_own"
on public.user_module_progress
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- Worksheet response rows

drop policy if exists "worksheet_response_rows_select_own" on public.worksheet_response_rows;
create policy "worksheet_response_rows_select_own"
on public.worksheet_response_rows
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "worksheet_response_rows_insert_own" on public.worksheet_response_rows;
create policy "worksheet_response_rows_insert_own"
on public.worksheet_response_rows
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "worksheet_response_rows_update_own" on public.worksheet_response_rows;
create policy "worksheet_response_rows_update_own"
on public.worksheet_response_rows
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "worksheet_response_rows_delete_own" on public.worksheet_response_rows;
create policy "worksheet_response_rows_delete_own"
on public.worksheet_response_rows
for delete
to authenticated
using (auth.uid() = user_id);

-- Exports

drop policy if exists "exports_select_own" on public.exports;
create policy "exports_select_own"
on public.exports
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "exports_insert_own" on public.exports;
create policy "exports_insert_own"
on public.exports
for insert
to authenticated
with check (auth.uid() = user_id);

-- Subscriptions

drop policy if exists "subscriptions_select_own" on public.subscriptions;
create policy "subscriptions_select_own"
on public.subscriptions
for select
to authenticated
using (auth.uid() = user_id);

-- Optional service-role helpers for future server-side RPCs.

create or replace function public.user_can_access_system(p_user_id uuid, p_system_id uuid)
returns boolean
language sql
stable
as $$
  select
    exists (
      select 1
      from public.systems s
      where s.id = p_system_id
        and s.status = 'published'
        and s.preview_enabled = true
    )
    or exists (
      select 1
      from public.subscriptions sub
      where sub.user_id = p_user_id
        and sub.plan in ('pro', 'team')
        and sub.status in ('trialing', 'active')
    );
$$;

commit;
