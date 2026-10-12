-- Private exhibition visit sessions for the NORMAL authenticated app.
-- Visit items point at existing catalog or personal artworks.
-- Reflections stay in artwork_reflections; this table does not store memos.
-- Do not apply automatically. Review and run in the Supabase SQL editor.
-- Demo UI must not read or write these tables.

create table if not exists public.exhibition_visits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  exhibition_id uuid not null references public.exhibitions (id) on delete cascade,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  created_at timestamptz not null default now()
);

comment on table public.exhibition_visits is
  'User-owned exhibition visit sessions. Private to the owner; not used for recommendations.';

comment on column public.exhibition_visits.ended_at is
  'Set when the visitor ends the session. Null means the visit is still active.';

create index if not exists exhibition_visits_user_started_idx
  on public.exhibition_visits (user_id, started_at desc);

create index if not exists exhibition_visits_user_exhibition_idx
  on public.exhibition_visits (user_id, exhibition_id, started_at desc);

create unique index if not exists exhibition_visits_user_exhibition_active_uidx
  on public.exhibition_visits (user_id, exhibition_id)
  where ended_at is null;

create table if not exists public.exhibition_visit_items (
  id uuid primary key default gen_random_uuid(),
  visit_id uuid not null references public.exhibition_visits (id) on delete cascade,
  artwork_id uuid references public.artworks (id) on delete cascade,
  personal_artwork_id uuid references public.personal_artworks (id) on delete cascade,
  added_at timestamptz not null default now(),
  constraint exhibition_visit_items_one_target_chk
    check (
      (artwork_id is not null and personal_artwork_id is null)
      or (artwork_id is null and personal_artwork_id is not null)
    )
);

comment on table public.exhibition_visit_items is
  'Artworks seen during a visit. Exactly one of artwork_id or personal_artwork_id must be set.';

comment on column public.exhibition_visit_items.artwork_id is
  'Catalog artwork. Exactly one of artwork_id or personal_artwork_id must be set.';

comment on column public.exhibition_visit_items.personal_artwork_id is
  'Personal photographed find. Exactly one of artwork_id or personal_artwork_id must be set.';

create unique index if not exists exhibition_visit_items_visit_artwork_uidx
  on public.exhibition_visit_items (visit_id, artwork_id)
  where artwork_id is not null;

create unique index if not exists exhibition_visit_items_visit_personal_uidx
  on public.exhibition_visit_items (visit_id, personal_artwork_id)
  where personal_artwork_id is not null;

create index if not exists exhibition_visit_items_visit_added_idx
  on public.exhibition_visit_items (visit_id, added_at desc);

alter table public.exhibition_visits enable row level security;
alter table public.exhibition_visit_items enable row level security;

revoke all on table public.exhibition_visits from public, anon;
revoke all on table public.exhibition_visit_items from public, anon;

grant select, insert, update, delete on table public.exhibition_visits to authenticated;
grant select, insert, update, delete on table public.exhibition_visit_items to authenticated;

drop policy if exists exhibition_visits_select_own on public.exhibition_visits;
create policy exhibition_visits_select_own
  on public.exhibition_visits
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists exhibition_visits_insert_own on public.exhibition_visits;
create policy exhibition_visits_insert_own
  on public.exhibition_visits
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists exhibition_visits_update_own on public.exhibition_visits;
create policy exhibition_visits_update_own
  on public.exhibition_visits
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists exhibition_visits_delete_own on public.exhibition_visits;
create policy exhibition_visits_delete_own
  on public.exhibition_visits
  for delete
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists exhibition_visit_items_select_own on public.exhibition_visit_items;
create policy exhibition_visit_items_select_own
  on public.exhibition_visit_items
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.exhibition_visits as visits
      where visits.id = exhibition_visit_items.visit_id
        and visits.user_id = auth.uid()
    )
  );

drop policy if exists exhibition_visit_items_insert_own on public.exhibition_visit_items;
create policy exhibition_visit_items_insert_own
  on public.exhibition_visit_items
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.exhibition_visits as visits
      where visits.id = exhibition_visit_items.visit_id
        and visits.user_id = auth.uid()
        and visits.ended_at is null
    )
  );

drop policy if exists exhibition_visit_items_update_own on public.exhibition_visit_items;
create policy exhibition_visit_items_update_own
  on public.exhibition_visit_items
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.exhibition_visits as visits
      where visits.id = exhibition_visit_items.visit_id
        and visits.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.exhibition_visits as visits
      where visits.id = exhibition_visit_items.visit_id
        and visits.user_id = auth.uid()
    )
  );

drop policy if exists exhibition_visit_items_delete_own on public.exhibition_visit_items;
create policy exhibition_visit_items_delete_own
  on public.exhibition_visit_items
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.exhibition_visits as visits
      where visits.id = exhibition_visit_items.visit_id
        and visits.user_id = auth.uid()
    )
  );
