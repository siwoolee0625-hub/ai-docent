-- Read-only. Run after supabase/migrations/20261009_library_owner_rls.sql commits.
-- This file does not change data, grants, or policies.

-- Expect rls_enabled = true for all three tables.
select c.relname as table_name,
       c.relrowsecurity as rls_enabled,
       c.relforcerowsecurity as rls_forced
from pg_class as c
join pg_namespace as n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname in ('favorites', 'collections', 'collection_items')
order by c.relname;

-- Expect 12 rows: SELECT, INSERT, UPDATE, DELETE for each table.
-- Every roles value must be {authenticated}. qual and with_check must not be true.
select tablename, policyname, roles::text as roles, cmd, qual, with_check
from pg_policies
where schemaname = 'public'
  and tablename in ('favorites', 'collections', 'collection_items')
order by tablename, cmd, policyname;

-- Expect zero rows. A row here means a broad or anonymous policy survived.
select tablename, policyname, roles::text as roles, cmd, qual, with_check
from pg_policies
where schemaname = 'public'
  and tablename in ('favorites', 'collections', 'collection_items')
  and (
    roles::text like '%anon%'
    or roles::text like '%public%'
    or coalesce(qual, '') ~ '^\(?true\)?$'
    or coalesce(with_check, '') ~ '^\(?true\)?$'
  );

-- Expect no anon and no public grants.
-- Expect authenticated and service_role to each have SELECT, INSERT, UPDATE, DELETE.
select table_name, grantee, privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in ('favorites', 'collections', 'collection_items')
  and grantee in ('anon', 'authenticated', 'service_role', 'public')
order by table_name, grantee, privilege_type;

-- Compare these counts with the precheck counts. They must be unchanged.
select
  (select count(*) from public.favorites) as favorites,
  (select count(*) from public.collections) as collections,
  (select count(*) from public.collection_items) as collection_items;
