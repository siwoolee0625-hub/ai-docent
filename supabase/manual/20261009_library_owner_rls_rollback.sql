-- Restores the owner-only policies from 20261009_library_owner_rls.sql.
-- Run this only if a partial run removed policies and signed-in users cannot
-- see their own saves. Do not disable row level security.
--
-- This does not put back whatever policies existed before that migration.
-- Those exist only in the policy grid saved from the precheck file.
-- This file does not insert, update, or delete library rows.

begin;

alter table public.favorites enable row level security;
alter table public.collections enable row level security;
alter table public.collection_items enable row level security;

revoke all on table public.favorites from public, anon;
revoke all on table public.collections from public, anon;
revoke all on table public.collection_items from public, anon;

grant select, insert, update, delete on table public.favorites to authenticated, service_role;
grant select, insert, update, delete on table public.collections to authenticated, service_role;
grant select, insert, update, delete on table public.collection_items to authenticated, service_role;

do $$
declare
  pol record;
begin
  for pol in
    select tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('favorites', 'collections', 'collection_items')
  loop
    execute format(
      'drop policy if exists %I on public.%I',
      pol.policyname,
      pol.tablename
    );
  end loop;
end $$;

create policy favorites_select_own
  on public.favorites
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy favorites_insert_own
  on public.favorites
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy favorites_update_own
  on public.favorites
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy favorites_delete_own
  on public.favorites
  for delete
  to authenticated
  using (auth.uid() = user_id);

create policy collections_select_own
  on public.collections
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy collections_insert_own
  on public.collections
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy collections_update_own
  on public.collections
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy collections_delete_own
  on public.collections
  for delete
  to authenticated
  using (auth.uid() = user_id);

create policy collection_items_select_own
  on public.collection_items
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.collections
      where collections.id = collection_items.collection_id
        and collections.user_id = auth.uid()
    )
  );

create policy collection_items_insert_own
  on public.collection_items
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.collections
      where collections.id = collection_items.collection_id
        and collections.user_id = auth.uid()
    )
    and (
      personal_artwork_id is null
      or exists (
        select 1
        from public.personal_artworks
        where personal_artworks.id = collection_items.personal_artwork_id
          and personal_artworks.user_id = auth.uid()
      )
    )
  );

create policy collection_items_update_own
  on public.collection_items
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.collections
      where collections.id = collection_items.collection_id
        and collections.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.collections
      where collections.id = collection_items.collection_id
        and collections.user_id = auth.uid()
    )
    and (
      personal_artwork_id is null
      or exists (
        select 1
        from public.personal_artworks
        where personal_artworks.id = collection_items.personal_artwork_id
          and personal_artworks.user_id = auth.uid()
      )
    )
  );

create policy collection_items_delete_own
  on public.collection_items
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.collections
      where collections.id = collection_items.collection_id
        and collections.user_id = auth.uid()
    )
  );

commit;
