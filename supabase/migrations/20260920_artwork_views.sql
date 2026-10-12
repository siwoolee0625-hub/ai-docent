-- Private recently viewed catalog artworks.
-- Authenticated users only. Not used for recommendation scoring yet.
-- Do not apply automatically. Review and run in the Supabase SQL editor.

create table if not exists public.artwork_views (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  artwork_id uuid not null references public.artworks (id) on delete cascade,
  viewed_at timestamptz not null default now(),
  constraint artwork_views_user_artwork_key unique (user_id, artwork_id)
);

comment on table public.artwork_views is
  'User-owned recent catalog artwork views. Private history only; not a public signal and not yet used for recommendations.';

comment on column public.artwork_views.artwork_id is
  'Catalog artwork only. Personal/unmatched artworks are not recorded.';

create index if not exists artwork_views_user_viewed_idx
  on public.artwork_views (user_id, viewed_at desc);

alter table public.artwork_views enable row level security;

revoke all on table public.artwork_views from public, anon;
grant select, insert, update, delete on table public.artwork_views to authenticated;

drop policy if exists artwork_views_select_own on public.artwork_views;
create policy artwork_views_select_own
  on public.artwork_views
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists artwork_views_insert_own on public.artwork_views;
create policy artwork_views_insert_own
  on public.artwork_views
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists artwork_views_update_own on public.artwork_views;
create policy artwork_views_update_own
  on public.artwork_views
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists artwork_views_delete_own on public.artwork_views;
create policy artwork_views_delete_own
  on public.artwork_views
  for delete
  to authenticated
  using (auth.uid() = user_id);
