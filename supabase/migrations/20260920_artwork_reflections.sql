-- Personal viewing notes. One reflection per user per artwork (catalog or personal).
-- Not public. Does not affect favorites, collections, or recommendations.
-- Do not apply automatically. Review and run in the Supabase SQL editor.

create table if not exists public.artwork_reflections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  artwork_id uuid references public.artworks (id) on delete cascade,
  personal_artwork_id uuid references public.personal_artworks (id) on delete cascade,
  reflection_text text not null,
  keywords text[] not null default '{}',
  viewed_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint artwork_reflections_one_target_chk
    check (
      (artwork_id is not null and personal_artwork_id is null)
      or (artwork_id is null and personal_artwork_id is not null)
    ),
  constraint artwork_reflections_text_length_chk
    check (char_length(reflection_text) between 1 and 300),
  constraint artwork_reflections_keywords_limit_chk
    check (cardinality(keywords) <= 3)
);

comment on table public.artwork_reflections is
  'User-owned personal viewing notes. Private journal text; never public and not used for recommendations.';

comment on column public.artwork_reflections.artwork_id is
  'Catalog artwork target. Exactly one of artwork_id or personal_artwork_id must be set.';

comment on column public.artwork_reflections.personal_artwork_id is
  'Personal photographed find target. Exactly one of artwork_id or personal_artwork_id must be set.';

comment on column public.artwork_reflections.keywords is
  'User-written keywords only. Never AI-generated.';

create unique index if not exists artwork_reflections_user_artwork_uidx
  on public.artwork_reflections (user_id, artwork_id)
  where artwork_id is not null;

create unique index if not exists artwork_reflections_user_personal_artwork_uidx
  on public.artwork_reflections (user_id, personal_artwork_id)
  where personal_artwork_id is not null;

create index if not exists artwork_reflections_user_updated_idx
  on public.artwork_reflections (user_id, updated_at desc);

alter table public.artwork_reflections enable row level security;

revoke all on table public.artwork_reflections from public, anon;
grant select, insert, update, delete on table public.artwork_reflections to authenticated;

drop policy if exists artwork_reflections_select_own on public.artwork_reflections;
create policy artwork_reflections_select_own
  on public.artwork_reflections
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists artwork_reflections_insert_own on public.artwork_reflections;
create policy artwork_reflections_insert_own
  on public.artwork_reflections
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists artwork_reflections_update_own on public.artwork_reflections;
create policy artwork_reflections_update_own
  on public.artwork_reflections
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists artwork_reflections_delete_own on public.artwork_reflections;
create policy artwork_reflections_delete_own
  on public.artwork_reflections
  for delete
  to authenticated
  using (auth.uid() = user_id);
