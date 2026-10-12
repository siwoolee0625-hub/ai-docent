-- Read-only. Run this in the Supabase Dashboard SQL Editor before the migration.
-- Save every result grid. The policy grid is the only copy of the current policies.
-- This file does not change data, grants, or policies.
-- Stop if any count in the last query is greater than 0.

select c.relname as table_name,
       c.relrowsecurity as rls_enabled,
       c.relforcerowsecurity as rls_forced
from pg_class as c
join pg_namespace as n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname in ('favorites', 'collections', 'collection_items')
order by c.relname;

select tablename, policyname, roles::text as roles, cmd, qual, with_check
from pg_policies
where schemaname = 'public'
  and tablename in ('favorites', 'collections', 'collection_items')
order by tablename, policyname;

select table_name, grantee, privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in ('favorites', 'collections', 'collection_items')
  and grantee in ('anon', 'authenticated', 'service_role', 'public')
order by table_name, grantee, privilege_type;

select table_name, column_name, data_type, is_nullable
from information_schema.columns
where table_schema = 'public'
  and table_name in ('favorites', 'collections', 'collection_items')
order by table_name, ordinal_position;

select
  (select count(*) from public.favorites) as favorites,
  (select count(*) from public.collections) as collections,
  (select count(*) from public.collection_items) as collection_items;

-- All four numbers must be 0 before applying the migration.
-- orphan_items: a collection item whose parent collection does not exist.
-- favorite_user_missing / collection_user_missing: user_id is not an auth user.
-- personal_owner_mismatch: a saved photo belongs to a different user than the collection.
select
  (
    select count(*)
    from public.collection_items as items
    where not exists (
      select 1
      from public.collections
      where collections.id = items.collection_id
    )
  ) as orphan_items,
  (
    select count(*)
    from public.favorites
    where not exists (
      select 1 from auth.users where auth.users.id = favorites.user_id
    )
  ) as favorite_user_missing,
  (
    select count(*)
    from public.collections
    where not exists (
      select 1 from auth.users where auth.users.id = collections.user_id
    )
  ) as collection_user_missing,
  (
    select count(*)
    from public.collection_items as items
    join public.collections on collections.id = items.collection_id
    join public.personal_artworks
      on personal_artworks.id = items.personal_artwork_id
    where collections.user_id is distinct from personal_artworks.user_id
  ) as personal_owner_mismatch;
