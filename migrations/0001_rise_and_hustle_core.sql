-- /supabase/migrations/0001_rise_and_hustle_core.sql

begin;

create extension if not exists pgcrypto;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'content_status') then
    create type public.content_status as enum ('draft', 'published', 'archived');
  end if;

  if not exists (select 1 from pg_type where typname = 'worksheet_field_type') then
    create type public.worksheet_field_type as enum (
      'short_text',
      'long_text',
      'number',
      'date',
      'select',
      'checkbox'
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'subscription_plan') then
    create type public.subscription_plan as enum ('free', 'pro', 'team');
  end if;

  if not exists (select 1 from pg_type where typname = 'subscription_status') then
    create type public.subscription_status as enum (
      'inactive',
      'trialing',
      'active',
      'past_due',
      'canceled',
      'unpaid'
    );
  end if;

  if not exists (select 1 from pg_type where typname = 'module_progress_status') then
    create type public.module_progress_status as enum (
      'locked',
      'available',
      'in_progress',
      'completed'
    );
  end if;
end
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;

  insert into public.subscriptions (user_id, plan, status)
  values (new.id, 'free', 'inactive')
  on conflict (user_id) do nothing;

  return new;
end;
$$;

create or replace function public.is_pro_user(p_user_id uuid)
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.subscriptions s
    where s.user_id = p_user_id
      and s.plan in ('pro', 'team')
      and s.status in ('trialing', 'active')
  );
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  avatar_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger set_profiles_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

create table if not exists public.systems (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  outcome text not null,
  design_brief text not null,
  order_index integer not null,
  status public.content_status not null default 'draft',
  preview_enabled boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint systems_title_not_blank check (btrim(title) <> ''),
  constraint systems_slug_not_blank check (btrim(slug) <> ''),
  constraint systems_outcome_not_blank check (btrim(outcome) <> ''),
  constraint systems_design_brief_not_blank check (btrim(design_brief) <> '')
);

create unique index if not exists systems_order_index_uniq
  on public.systems(order_index);

create trigger set_systems_updated_at
before update on public.systems
for each row
execute function public.set_updated_at();

create table if not exists public.modules (
  id uuid primary key default gen_random_uuid(),
  system_id uuid not null references public.systems(id) on delete cascade,
  title text not null,
  slug text not null,
  mission text not null,
  lesson text not null,
  steps jsonb not null default '[]'::jsonb,
  do_this text not null,
  avoid_this text not null,
  transition text not null,
  order_index integer not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint modules_title_not_blank check (btrim(title) <> ''),
  constraint modules_slug_not_blank check (btrim(slug) <> ''),
  constraint modules_mission_not_blank check (btrim(mission) <> ''),
  constraint modules_lesson_not_blank check (btrim(lesson) <> ''),
  constraint modules_do_this_not_blank check (btrim(do_this) <> ''),
  constraint modules_avoid_this_not_blank check (btrim(avoid_this) <> ''),
  constraint modules_transition_not_blank check (btrim(transition) <> ''),
  constraint modules_steps_is_array check (jsonb_typeof(steps) = 'array'),
  constraint modules_system_slug_unique unique (system_id, slug),
  constraint modules_system_order_unique unique (system_id, order_index)
);

create index if not exists modules_system_id_idx
  on public.modules(system_id);

create trigger set_modules_updated_at
before update on public.modules
for each row
execute function public.set_updated_at();

create table if not exists public.worksheet_fields (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules(id) on delete cascade,
  label text not null,
  placeholder text,
  field_type public.worksheet_field_type not null,
  options jsonb,
  order_index integer not null,
  required boolean not null default false,
  row_key text not null default 'default',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint worksheet_fields_label_not_blank check (btrim(label) <> ''),
  constraint worksheet_fields_row_key_not_blank check (btrim(row_key) <> ''),
  constraint worksheet_fields_options_valid check (
    options is null or jsonb_typeof(options) in ('array', 'object')
  ),
  constraint worksheet_fields_module_order_unique unique (module_id, order_index)
);

create index if not exists worksheet_fields_module_id_idx
  on public.worksheet_fields(module_id);

create trigger set_worksheet_fields_updated_at
before update on public.worksheet_fields
for each row
execute function public.set_updated_at();

create table if not exists public.user_system_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  system_id uuid not null references public.systems(id) on delete cascade,
  active_module_id uuid references public.modules(id) on delete set null,
  completion_percent numeric(5,2) not null default 0,
  started_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  completed_at timestamptz,
  constraint user_system_progress_completion_range check (
    completion_percent >= 0 and completion_percent <= 100
  ),
  constraint user_system_progress_user_system_unique unique (user_id, system_id)
);

create index if not exists user_system_progress_user_id_idx
  on public.user_system_progress(user_id);

create index if not exists user_system_progress_system_id_idx
  on public.user_system_progress(system_id);

create index if not exists user_system_progress_active_module_id_idx
  on public.user_system_progress(active_module_id);

create trigger set_user_system_progress_updated_at
before update on public.user_system_progress
for each row
execute function public.set_updated_at();

create table if not exists public.user_module_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  system_id uuid not null references public.systems(id) on delete cascade,
  module_id uuid not null references public.modules(id) on delete cascade,
  status public.module_progress_status not null default 'locked',
  started_at timestamptz,
  completed_at timestamptz,
  updated_at timestamptz not null default timezone('utc', now()),
  constraint user_module_progress_user_module_unique unique (user_id, module_id)
);

create index if not exists user_module_progress_user_system_idx
  on public.user_module_progress(user_id, system_id);

create index if not exists user_module_progress_module_id_idx
  on public.user_module_progress(module_id);

create trigger set_user_module_progress_updated_at
before update on public.user_module_progress
for each row
execute function public.set_updated_at();

create table if not exists public.worksheet_response_rows (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  system_id uuid not null references public.systems(id) on delete cascade,
  module_id uuid not null references public.modules(id) on delete cascade,
  row_index integer not null default 0,
  values jsonb not null default '{}'::jsonb,
  is_complete boolean not null default false,
  saved_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint worksheet_response_rows_values_object check (jsonb_typeof(values) = 'object'),
  constraint worksheet_response_rows_user_module_row_unique unique (user_id, module_id, row_index)
);

create index if not exists worksheet_response_rows_user_system_idx
  on public.worksheet_response_rows(user_id, system_id);

create index if not exists worksheet_response_rows_user_module_idx
  on public.worksheet_response_rows(user_id, module_id);

create trigger set_worksheet_response_rows_updated_at
before update on public.worksheet_response_rows
for each row
execute function public.set_updated_at();

create table if not exists public.exports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  system_id uuid not null references public.systems(id) on delete cascade,
  pdf_url text not null,
  share_slug text not null unique,
  created_at timestamptz not null default timezone('utc', now()),
  constraint exports_pdf_url_not_blank check (btrim(pdf_url) <> ''),
  constraint exports_share_slug_not_blank check (btrim(share_slug) <> '')
);

create index if not exists exports_user_id_idx
  on public.exports(user_id);

create index if not exists exports_system_id_idx
  on public.exports(system_id);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  plan public.subscription_plan not null default 'free',
  status public.subscription_status not null default 'inactive',
  current_period_end timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger set_subscriptions_updated_at
before update on public.subscriptions
for each row
execute function public.set_updated_at();

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.systems enable row level security;
alter table public.modules enable row level security;
alter table public.worksheet_fields enable row level security;
alter table public.user_system_progress enable row level security;
alter table public.user_module_progress enable row level security;
alter table public.worksheet_response_rows enable row level security;
alter table public.exports enable row level security;
alter table public.subscriptions enable row level security;

commit;
