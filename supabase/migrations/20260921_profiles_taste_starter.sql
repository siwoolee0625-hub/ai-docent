-- Normal-app user profile fields, starting with Taste Starter completion.
-- Do not apply automatically. Review and run in the Supabase SQL editor.
-- Frozen demo UI must not read or write this table.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  taste_starter_status text,
  taste_starter_updated_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists taste_starter_status text;

alter table public.profiles
  add column if not exists taste_starter_updated_at timestamptz;

alter table public.profiles
  add column if not exists created_at timestamptz not null default now();

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'profiles_taste_starter_status_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_taste_starter_status_check
      check (
        taste_starter_status is null
        or taste_starter_status in ('completed', 'skipped')
      );
  end if;
end
$$;

comment on table public.profiles is
  'Private user profile for the authenticated app. Not used by the frozen demo.';

comment on column public.profiles.taste_starter_status is
  'Taste Starter completion: completed after saving at least 5 works, skipped if dismissed.';

comment on column public.profiles.taste_starter_updated_at is
  'When Taste Starter was last completed or skipped.';

alter table public.profiles enable row level security;

revoke all on table public.profiles from public, anon;
grant select, insert, update on table public.profiles to authenticated;

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);
