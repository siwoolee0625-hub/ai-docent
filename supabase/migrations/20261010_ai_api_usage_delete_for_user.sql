-- Account-deletion cleanup for one signed-in user's AI quota rows.
-- Run this whole file once in the Supabase SQL editor after 20261010_ai_api_usage.sql.
-- It does not schedule a job and does not change existing rows by itself.
-- service_role cannot write ai_api_usage directly, so deletion goes through
-- security definer functions. anon and authenticated cannot execute them.

begin;

create or replace function public.delete_ai_api_usage_for_user(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_user_id is null then
    raise exception 'invalid ai usage deletion subject';
  end if;

  delete from public.ai_api_usage
  where lower(subject) = 'user:' || lower(p_user_id::text);
end;
$$;

create or replace function public.purge_ai_api_usage_older_than_3_days(
  p_now timestamptz default now()
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  removed integer;
begin
  if p_now is null then
    raise exception 'invalid ai usage purge time';
  end if;

  delete from public.ai_api_usage
  where window_start < p_now - interval '3 days';

  get diagnostics removed = row_count;
  return removed;
end;
$$;

revoke all on function public.delete_ai_api_usage_for_user(uuid)
  from public, anon, authenticated;

revoke all on function public.purge_ai_api_usage_older_than_3_days(timestamptz)
  from public, anon, authenticated;

grant execute on function public.delete_ai_api_usage_for_user(uuid)
  to service_role;

grant execute on function public.purge_ai_api_usage_older_than_3_days(timestamptz)
  to service_role;

do $$
begin
  if exists (
    select 1
    from information_schema.routine_privileges
    where routine_schema = 'public'
      and routine_name in (
        'delete_ai_api_usage_for_user',
        'purge_ai_api_usage_older_than_3_days'
      )
      and grantee in ('anon', 'authenticated', 'PUBLIC', 'public')
      and privilege_type = 'EXECUTE'
  ) then
    raise exception 'ai usage cleanup functions are still executable by anon, authenticated, or public';
  end if;
end $$;

commit;
