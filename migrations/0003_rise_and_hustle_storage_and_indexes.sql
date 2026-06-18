begin;

insert into storage.buckets (id, name, public)
values ('exports', 'exports', true)
on conflict (id) do nothing;

create index if not exists exports_share_slug_idx on public.exports (share_slug);

commit;
