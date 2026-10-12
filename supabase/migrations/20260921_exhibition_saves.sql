-- Private saved exhibitions for the NORMAL authenticated app.
-- Not used for recommendation scoring yet.
-- Do not apply automatically. Review and run in the Supabase SQL editor.
-- Demo UI must not read or write this table.

create table if not exists public.exhibition_saves (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  exhibition_id uuid not null references public.exhibitions (id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint exhibition_saves_user_exhibition_key unique (user_id, exhibition_id)
);

comment on table public.exhibition_saves is
  'User-owned saved exhibitions. Private to the owner; not a public signal and not yet used for recommendations.';

comment on column public.exhibition_saves.exhibition_id is
  'Public catalog exhibition only.';

create index if not exists exhibition_saves_user_created_idx
  on public.exhibition_saves (user_id, created_at desc);

alter table public.exhibition_saves enable row level security;

revoke all on table public.exhibition_saves from public, anon;
grant select, insert, delete on table public.exhibition_saves to authenticated;

drop policy if exists exhibition_saves_select_own on public.exhibition_saves;
create policy exhibition_saves_select_own
  on public.exhibition_saves
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists exhibition_saves_insert_own on public.exhibition_saves;
create policy exhibition_saves_insert_own
  on public.exhibition_saves
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists exhibition_saves_delete_own on public.exhibition_saves;
create policy exhibition_saves_delete_own
  on public.exhibition_saves
  for delete
  to authenticated
  using (auth.uid() = user_id);
