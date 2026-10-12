-- Owner-only access for saved artworks and collections.
-- Dashboard: open this whole file, run it once. Do not run it statement by statement.
-- Do not apply until supabase/manual/20261009_library_owner_rls_precheck.sql
-- has been run and its results are saved.
-- This script does not insert, update, or delete any library rows.
--
-- Live schema this policy set was written against (read-only OpenAPI, 2026-10-09):
--   favorites: user_id uuid (PK), artwork_id uuid (PK, FK artworks.id), created_at timestamptz
--   collections: id uuid (PK), user_id uuid, name text, description text, created_at timestamptz
--   collection_items: id uuid (PK), collection_id uuid (FK collections.id),
--     artwork_id uuid (FK artworks.id, nullable), personal_artwork_id uuid
--     (FK personal_artworks.id, nullable), created_at timestamptz
-- collection_items has no user_id. Ownership is the parent collection.
--
-- Permissive policies are OR'd. Any existing policy on these tables is dropped
-- inside this transaction so a broad USING (true) policy cannot remain beside
-- the owner checks. Re-run is safe: it drops and recreates only these policies.
-- If the precheck below raises, the transaction rolls back and policies stay as they were.

begin;

do $$
declare
  orphan_items bigint;
  favorite_user_missing bigint;
  collection_user_missing bigint;
  personal_owner_mismatch bigint;
begin
  select count(*) into orphan_items
  from public.collection_items as items
  where not exists (
    select 1
    from public.collections
    where collections.id = items.collection_id
  );

  select count(*) into favorite_user_missing
  from public.favorites
  where not exists (
    select 1
    from auth.users
    where auth.users.id = favorites.user_id
  );

  select count(*) into collection_user_missing
  from public.collections
  where not exists (
    select 1
    from auth.users
    where auth.users.id = collections.user_id
  );

  select count(*) into personal_owner_mismatch
  from public.collection_items as items
  join public.collections on collections.id = items.collection_id
  join public.personal_artworks
    on personal_artworks.id = items.personal_artwork_id
  where collections.user_id is distinct from personal_artworks.user_id;

  if orphan_items > 0
     or favorite_user_missing > 0
     or collection_user_missing > 0
     or personal_owner_mismatch > 0 then
    raise exception
      'library RLS precheck failed: orphan_items=%, favorite_user_missing=%, collection_user_missing=%, personal_owner_mismatch=%',
      orphan_items,
      favorite_user_missing,
      collection_user_missing,
      personal_owner_mismatch;
  end if;
end $$;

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
