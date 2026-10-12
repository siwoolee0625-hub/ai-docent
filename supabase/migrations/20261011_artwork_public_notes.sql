-- Public artwork notes. Separate from private artwork_reflections.
-- This migration does not alter artwork_reflections.
-- Existing private reflections are not copied and stay owner-only.
--
-- Content rules for operators:
-- Remove a note, or stop further posts, when it includes personal data
-- (email, phone, address), harassment, sexual content, hate, or ads/spam.
-- Reports stay visible only to the reporter and to operators.
-- Do not apply automatically. Review and run in the Supabase SQL editor.
--
-- Operator procedure (no admin UI). Run as postgres or service_role:
--   Review reports:
--     select id, note_id, reporter_id, reason, created_at
--     from public.artwork_public_note_reports
--     order by created_at desc;
--   Remove one note from public view, keeping the report trail:
--     update public.artwork_public_notes
--     set removed_at = now()
--     where id = '<note id>';
--   Stop that account from publishing more notes. Existing notes stay
--   visible until removed_at is set:
--     update public.profiles
--     set public_notes_disabled = true
--     where id = '<author user id>';
-- Authenticated users cannot read other people's reports or change
-- public_notes_disabled. Do not delete public.artworks.

alter table public.profiles
  add column if not exists nickname text;

alter table public.profiles
  add column if not exists public_notes_disabled boolean not null default false;

alter table public.profiles
  drop constraint if exists profiles_nickname_check;

alter table public.profiles
  add constraint profiles_nickname_check
  check (
    nickname is null
    or (
      char_length(btrim(nickname)) between 1 and 20
      and position('@' in nickname) = 0
      and nickname !~ '[[:cntrl:]]'
    )
  );

comment on column public.profiles.nickname is
  'Name shown on a public artwork note. Not an email address.';

comment on column public.profiles.public_notes_disabled is
  'When true, the account cannot publish public notes. Set only by an operator.';

create or replace function public.protect_public_notes_disabled()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if tg_op = 'UPDATE'
     and new.public_notes_disabled is distinct from old.public_notes_disabled
     and current_user in ('authenticated', 'anon', 'authenticator') then
    raise exception 'public_notes_disabled cannot be changed by the account owner';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_public_notes_disabled on public.profiles;
create trigger profiles_protect_public_notes_disabled
  before update on public.profiles
  for each row
  execute procedure public.protect_public_notes_disabled();

revoke all on function public.protect_public_notes_disabled() from public;

create or replace function public.protect_public_notes_disabled_insert()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if current_user in ('authenticated', 'anon', 'authenticator') then
    new.public_notes_disabled = false;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_public_notes_disabled_insert on public.profiles;
create trigger profiles_protect_public_notes_disabled_insert
  before insert on public.profiles
  for each row
  execute procedure public.protect_public_notes_disabled_insert();

revoke all on function public.protect_public_notes_disabled_insert() from public;

create or replace function public.protect_profile_owner_delete()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if current_user in ('authenticated', 'anon', 'authenticator') then
    raise exception 'profiles cannot be deleted by the account owner';
  end if;
  return old;
end;
$$;

drop trigger if exists profiles_protect_owner_delete on public.profiles;
create trigger profiles_protect_owner_delete
  before delete on public.profiles
  for each row
  execute procedure public.protect_profile_owner_delete();

revoke all on function public.protect_profile_owner_delete() from public;
revoke delete on table public.profiles from public, anon, authenticated;

-- Fail closed. A missing profile is not allowed to publish. Authenticated
-- users have no DELETE grant on profiles, and the delete trigger below
-- blocks an owner from removing the row to clear a posting restriction.
-- Account deletion still removes the profile as service_role, then
-- auth.users cascade removes that account's notes, reports, and hides.
create or replace function public.public_notes_author_allowed(author uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where profiles.id = author
      and profiles.public_notes_disabled = false
  );
$$;

revoke all on function public.public_notes_author_allowed(uuid) from public;
grant execute on function public.public_notes_author_allowed(uuid) to authenticated;

create table if not exists public.artwork_public_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  -- profiles.id and artworks.id are both uuid in the existing schema.
  artwork_id uuid not null references public.artworks (id) on delete cascade,
  body text not null,
  display_name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  removed_at timestamptz,
  constraint artwork_public_notes_body_length_chk
    check (char_length(btrim(body)) between 1 and 300),
  constraint artwork_public_notes_display_name_chk
    check (
      char_length(btrim(display_name)) between 1 and 20
      and position('@' in display_name) = 0
      and display_name !~ '[[:cntrl:]]'
    )
);

comment on table public.artwork_public_notes is
  'One public note per user per catalog artwork. Not private reflections, photos, or chat.';

-- Authenticated writes may change body and display_name only.
-- updated_at is set here. removed_at stays an operator field.
create or replace function public.protect_artwork_public_note_write()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    if current_user in ('authenticated', 'anon', 'authenticator') then
      new.created_at = now();
      new.updated_at = now();
      new.removed_at = null;
    end if;
    return new;
  end if;

  if current_user in ('authenticated', 'anon', 'authenticator') then
    if new.id is distinct from old.id
       or new.user_id is distinct from old.user_id
       or new.artwork_id is distinct from old.artwork_id
       or new.created_at is distinct from old.created_at
       or new.removed_at is distinct from old.removed_at then
      raise exception 'only body and display_name can be changed';
    end if;
  end if;

  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists artwork_public_notes_protect_write on public.artwork_public_notes;
create trigger artwork_public_notes_protect_write
  before insert or update on public.artwork_public_notes
  for each row
  execute procedure public.protect_artwork_public_note_write();

revoke all on function public.protect_artwork_public_note_write() from public;

create unique index if not exists artwork_public_notes_user_artwork_active_uidx
  on public.artwork_public_notes (user_id, artwork_id)
  where removed_at is null;

create index if not exists artwork_public_notes_artwork_created_idx
  on public.artwork_public_notes (artwork_id, created_at desc)
  where removed_at is null;

create table if not exists public.artwork_public_note_reports (
  id uuid primary key default gen_random_uuid(),
  note_id uuid not null references public.artwork_public_notes (id) on delete cascade,
  reporter_id uuid not null references auth.users (id) on delete cascade,
  reason text not null,
  created_at timestamptz not null default now(),
  constraint artwork_public_note_reports_reason_chk
    check (char_length(btrim(reason)) between 1 and 200),
  constraint artwork_public_note_reports_reporter_note_uidx unique (note_id, reporter_id)
);

comment on table public.artwork_public_note_reports is
  'Reports of public notes. Visible only to the reporter and to operators via service role.';

create table if not exists public.artwork_public_note_hides (
  user_id uuid not null references auth.users (id) on delete cascade,
  note_id uuid not null references public.artwork_public_notes (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, note_id)
);

comment on table public.artwork_public_note_hides is
  'Notes a user chose to hide from their own view.';

alter table public.artwork_public_notes enable row level security;
alter table public.artwork_public_note_reports enable row level security;
alter table public.artwork_public_note_hides enable row level security;

revoke all on table public.artwork_public_notes from public, anon;
revoke all on table public.artwork_public_note_reports from public, anon;
revoke all on table public.artwork_public_note_hides from public, anon;

grant select (
  id,
  artwork_id,
  body,
  display_name,
  created_at,
  updated_at
) on table public.artwork_public_notes to authenticated;
grant insert (
  user_id,
  artwork_id,
  body,
  display_name
) on table public.artwork_public_notes to authenticated;
grant update (body, display_name) on table public.artwork_public_notes to authenticated;
grant delete on table public.artwork_public_notes to authenticated;
grant select, insert on table public.artwork_public_note_reports to authenticated;
grant select, insert, delete on table public.artwork_public_note_hides to authenticated;

create or replace function public.public_note_is_other_visible(target uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null
    and exists (
      select 1
      from public.artwork_public_notes notes
      where notes.id = target
        and notes.removed_at is null
        and notes.user_id <> auth.uid()
    );
$$;

revoke all on function public.public_note_is_other_visible(uuid) from public;
grant execute on function public.public_note_is_other_visible(uuid) to authenticated;

create or replace function public.list_artwork_public_notes(p_artwork_id uuid)
returns table (
  id uuid,
  artwork_id uuid,
  body text,
  display_name text,
  created_at timestamptz,
  updated_at timestamptz,
  mine boolean
)
language sql
stable
security definer
set search_path = public
as $$
  select
    notes.id,
    notes.artwork_id,
    notes.body,
    notes.display_name,
    notes.created_at,
    notes.updated_at,
    notes.user_id = auth.uid()
  from public.artwork_public_notes notes
  where auth.uid() is not null
    and notes.artwork_id = p_artwork_id
    and notes.removed_at is null
    and (
      notes.user_id = auth.uid()
      or not exists (
        select 1
        from public.artwork_public_note_hides hides
        where hides.note_id = notes.id
          and hides.user_id = auth.uid()
      )
    )
  order by notes.created_at desc
  limit 40;
$$;

revoke all on function public.list_artwork_public_notes(uuid) from public;
grant execute on function public.list_artwork_public_notes(uuid) to authenticated;

create or replace function public.own_public_note_id(p_artwork_id uuid)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select notes.id
  from public.artwork_public_notes notes
  where auth.uid() is not null
    and notes.artwork_id = p_artwork_id
    and notes.user_id = auth.uid()
    and notes.removed_at is null
  limit 1;
$$;

revoke all on function public.own_public_note_id(uuid) from public;
grant execute on function public.own_public_note_id(uuid) to authenticated;

drop policy if exists artwork_public_notes_select_visible on public.artwork_public_notes;
create policy artwork_public_notes_select_visible
  on public.artwork_public_notes
  for select
  to authenticated
  using (
    removed_at is null
    and (
      user_id = auth.uid()
      or not exists (
        select 1
        from public.artwork_public_note_hides hides
        where hides.note_id = artwork_public_notes.id
          and hides.user_id = auth.uid()
      )
    )
  );

drop policy if exists artwork_public_notes_insert_own on public.artwork_public_notes;
create policy artwork_public_notes_insert_own
  on public.artwork_public_notes
  for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and removed_at is null
    and public.public_notes_author_allowed(auth.uid())
  );

drop policy if exists artwork_public_notes_update_own on public.artwork_public_notes;
create policy artwork_public_notes_update_own
  on public.artwork_public_notes
  for update
  to authenticated
  using (user_id = auth.uid() and removed_at is null)
  with check (
    user_id = auth.uid()
    and removed_at is null
    and public.public_notes_author_allowed(auth.uid())
  );

drop policy if exists artwork_public_notes_delete_own on public.artwork_public_notes;
create policy artwork_public_notes_delete_own
  on public.artwork_public_notes
  for delete
  to authenticated
  using (user_id = auth.uid() and removed_at is null);

drop policy if exists artwork_public_note_reports_select_own on public.artwork_public_note_reports;
create policy artwork_public_note_reports_select_own
  on public.artwork_public_note_reports
  for select
  to authenticated
  using (reporter_id = auth.uid());

drop policy if exists artwork_public_note_reports_insert_own on public.artwork_public_note_reports;
create policy artwork_public_note_reports_insert_own
  on public.artwork_public_note_reports
  for insert
  to authenticated
  with check (
    reporter_id = auth.uid()
    and public.public_note_is_other_visible(note_id)
  );

drop policy if exists artwork_public_note_hides_select_own on public.artwork_public_note_hides;
create policy artwork_public_note_hides_select_own
  on public.artwork_public_note_hides
  for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists artwork_public_note_hides_insert_own on public.artwork_public_note_hides;
create policy artwork_public_note_hides_insert_own
  on public.artwork_public_note_hides
  for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and public.public_note_is_other_visible(note_id)
  );

drop policy if exists artwork_public_note_hides_delete_own on public.artwork_public_note_hides;
create policy artwork_public_note_hides_delete_own
  on public.artwork_public_note_hides
  for delete
  to authenticated
  using (user_id = auth.uid());
