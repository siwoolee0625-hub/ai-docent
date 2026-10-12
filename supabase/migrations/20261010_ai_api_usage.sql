-- Additive AI quota storage. Run this whole file once in the Supabase SQL editor.
-- It creates public.ai_api_usage and public.consume_ai_api_quota only.
-- It does not alter, update, or delete existing tables or rows.
-- The application blocks an AI request when this function is missing or errors.
-- Apply this file before deploying that application code.

begin;

create table if not exists public.ai_api_usage (
  subject text not null,
  window_kind text not null,
  window_start timestamptz not null,
  request_count integer not null,
  constraint ai_api_usage_pkey primary key (subject, window_kind, window_start),
  constraint ai_api_usage_kind_check check (window_kind in ('burst', 'day')),
  constraint ai_api_usage_count_check check (request_count >= 0 and request_count <= 100000),
  constraint ai_api_usage_subject_check check (char_length(subject) between 8 and 200)
);

alter table public.ai_api_usage enable row level security;

revoke all on table public.ai_api_usage from public, anon, authenticated, service_role;

create or replace function public.consume_ai_api_quota(
  p_subject text,
  p_cost integer,
  p_burst_limit integer,
  p_day_limit integer,
  p_now timestamptz
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  burst_start timestamptz;
  day_start timestamptz;
  burst_count integer;
  day_count integer;
begin
  if p_subject is null
     or p_subject !~* '^(user:[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}|ip:[0-9a-f]{64})$'
     or p_cost < 1
     or p_cost > 20
     or p_burst_limit < 1
     or p_burst_limit > 10000
     or p_day_limit < 1
     or p_day_limit > 100000
     or p_now is null then
    raise exception 'invalid ai quota arguments';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_subject, 0));

  burst_start := to_timestamp(floor(extract(epoch from p_now) / 600) * 600);
  day_start := ((p_now at time zone 'Asia/Seoul')::date::timestamp) at time zone 'Asia/Seoul';

  select request_count into burst_count
  from public.ai_api_usage
  where subject = p_subject
    and window_kind = 'burst'
    and window_start = burst_start
  for update;

  select request_count into day_count
  from public.ai_api_usage
  where subject = p_subject
    and window_kind = 'day'
    and window_start = day_start
  for update;

  burst_count := coalesce(burst_count, 0);
  day_count := coalesce(day_count, 0);

  if burst_count + p_cost > p_burst_limit then
    return jsonb_build_object('allowed', false, 'reason', 'rate');
  end if;

  if day_count + p_cost > p_day_limit then
    return jsonb_build_object('allowed', false, 'reason', 'daily');
  end if;

  insert into public.ai_api_usage (subject, window_kind, window_start, request_count)
  values (p_subject, 'burst', burst_start, p_cost)
  on conflict (subject, window_kind, window_start)
  do update set request_count = public.ai_api_usage.request_count + excluded.request_count;

  insert into public.ai_api_usage (subject, window_kind, window_start, request_count)
  values (p_subject, 'day', day_start, p_cost)
  on conflict (subject, window_kind, window_start)
  do update set request_count = public.ai_api_usage.request_count + excluded.request_count;

  delete from public.ai_api_usage
  where subject = p_subject
    and window_start < p_now - interval '3 days';

  return jsonb_build_object('allowed', true, 'reason', 'ok');
end;
$$;

revoke all on function public.consume_ai_api_quota(text, integer, integer, integer, timestamptz)
  from public, anon, authenticated;

grant execute on function public.consume_ai_api_quota(text, integer, integer, integer, timestamptz)
  to service_role;

do $$
begin
  if exists (
    select 1
    from information_schema.routine_privileges
    where routine_schema = 'public'
      and routine_name = 'consume_ai_api_quota'
      and grantee in ('anon', 'authenticated', 'PUBLIC', 'public')
      and privilege_type = 'EXECUTE'
  ) then
    raise exception 'consume_ai_api_quota is still executable by anon, authenticated, or public';
  end if;

  if exists (
    select 1
    from information_schema.role_table_grants
    where table_schema = 'public'
      and table_name = 'ai_api_usage'
      and grantee in ('anon', 'authenticated', 'PUBLIC', 'public', 'service_role')
  ) then
    raise exception 'ai_api_usage is still granted to anon, authenticated, public, or service_role';
  end if;
end $$;

commit;
