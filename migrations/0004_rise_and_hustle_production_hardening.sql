begin;

update storage.buckets
set public = false
where id = 'exports';

create table if not exists public.stripe_webhook_events (
  id uuid primary key default gen_random_uuid(),
  event_id text not null unique,
  event_type text not null,
  payload jsonb not null,
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.stripe_webhook_events enable row level security;

drop policy if exists "stripe_webhook_events_service_role_only" on public.stripe_webhook_events;
create policy "stripe_webhook_events_service_role_only"
on public.stripe_webhook_events
for all
to authenticated
using (false)
with check (false);

create index if not exists stripe_webhook_events_created_at_idx
  on public.stripe_webhook_events(created_at desc);

commit;
