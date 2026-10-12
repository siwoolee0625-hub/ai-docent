-- Allow unidentified personal finds in existing collections.
-- Catalog rows keep artwork_id. Personal finds use personal_artwork_id.
-- Exactly one of the two may be set. Existing collection rows are preserved.
-- Do not apply automatically. Review and run in the Supabase SQL editor.

-- If collection_items is keyed by (collection_id, artwork_id), switch to a
-- surrogate id so artwork_id can be nullable for personal finds.
do $$
declare
  pk_name text;
  pk_cols text[];
begin
  select c.conname,
    array_agg(a.attname::text order by u.ord)
  into pk_name, pk_cols
  from pg_constraint c
  join pg_class t on t.oid = c.conrelid
  join pg_namespace n on n.oid = t.relnamespace
  join unnest(c.conkey) with ordinality as u(attnum, ord) on true
  join pg_attribute a on a.attrelid = c.conrelid and a.attnum = u.attnum
  where n.nspname = 'public'
    and t.relname = 'collection_items'
    and c.contype = 'p'
  group by c.conname;

  if pk_cols = array['collection_id', 'artwork_id']::text[]
     or pk_cols = array['artwork_id', 'collection_id']::text[] then
    execute format('alter table public.collection_items drop constraint %I', pk_name);

    if not exists (
      select 1
      from information_schema.columns
      where table_schema = 'public'
        and table_name = 'collection_items'
        and column_name = 'id'
    ) then
      alter table public.collection_items
        add column id uuid;
    end if;

    update public.collection_items
    set id = gen_random_uuid()
    where id is null;

    alter table public.collection_items
      alter column id set default gen_random_uuid(),
      alter column id set not null;

    if not exists (
      select 1
      from pg_constraint c
      join pg_class t on t.oid = c.conrelid
      join pg_namespace n on n.oid = t.relnamespace
      where n.nspname = 'public'
        and t.relname = 'collection_items'
        and c.contype = 'p'
    ) then
      alter table public.collection_items
        add constraint collection_items_pkey primary key (id);
    end if;
  end if;
end $$;

-- Replace uniqueness on (collection_id, artwork_id) with partial unique indexes
-- so personal rows (artwork_id null) are not treated as duplicates of each other.
do $$
declare
  rec record;
  cols text[];
begin
  for rec in
    select c.conname
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = 'collection_items'
      and c.contype = 'u'
  loop
    select array_agg(a.attname::text order by u.ord)
    into cols
    from pg_constraint c
    join unnest(c.conkey) with ordinality as u(attnum, ord) on true
    join pg_attribute a on a.attrelid = c.conrelid and a.attnum = u.attnum
    where c.conname = rec.conname
      and c.conrelid = 'public.collection_items'::regclass;

    if cols = array['collection_id', 'artwork_id']::text[]
       or cols = array['artwork_id', 'collection_id']::text[] then
      execute format(
        'alter table public.collection_items drop constraint %I',
        rec.conname
      );
    end if;
  end loop;

  for rec in
    select i.relname as index_name
    from pg_index x
    join pg_class t on t.oid = x.indrelid
    join pg_class i on i.oid = x.indexrelid
    join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = 'collection_items'
      and x.indisunique
      and not x.indisprimary
  loop
    select array_agg(a.attname::text order by u.ord)
    into cols
    from pg_index x
    join pg_class i on i.oid = x.indexrelid
    join unnest(x.indkey) with ordinality as u(attnum, ord) on true
    join pg_attribute a on a.attrelid = x.indrelid and a.attnum = u.attnum
    where i.relname = rec.index_name
      and x.indrelid = 'public.collection_items'::regclass;

    if cols = array['collection_id', 'artwork_id']::text[]
       or cols = array['artwork_id', 'collection_id']::text[] then
      execute format('drop index if exists public.%I', rec.index_name);
    end if;
  end loop;
end $$;

alter table public.collection_items
  alter column artwork_id drop not null;

alter table public.collection_items
  add column if not exists personal_artwork_id uuid;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'collection_items_personal_artwork_id_fkey'
  ) then
    alter table public.collection_items
      add constraint collection_items_personal_artwork_id_fkey
      foreign key (personal_artwork_id)
      references public.personal_artworks (id)
      on delete cascade;
  end if;
end $$;

alter table public.collection_items
  drop constraint if exists collection_items_one_artwork_source;

alter table public.collection_items
  add constraint collection_items_one_artwork_source
  check (
    (artwork_id is not null and personal_artwork_id is null)
    or (artwork_id is null and personal_artwork_id is not null)
  );

create unique index if not exists collection_items_collection_artwork_uidx
  on public.collection_items (collection_id, artwork_id)
  where artwork_id is not null;

create unique index if not exists collection_items_collection_personal_artwork_uidx
  on public.collection_items (collection_id, personal_artwork_id)
  where personal_artwork_id is not null;

create index if not exists collection_items_personal_artwork_id_idx
  on public.collection_items (personal_artwork_id)
  where personal_artwork_id is not null;

comment on column public.collection_items.artwork_id is
  'Catalog artwork. Null when this row is a personal find.';

comment on column public.collection_items.personal_artwork_id is
  'User-owned photographed find. Null when this row is a catalog artwork.';
