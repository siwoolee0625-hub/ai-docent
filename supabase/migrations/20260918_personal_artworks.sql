-- Personal photographed finds. Not catalog artworks.
-- Do not apply automatically. Review and run in the Supabase SQL editor.

create table if not exists public.personal_artworks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  image_path text not null,
  created_at timestamptz not null default now(),
  visual_summary text,
  colors text,
  object_category text,
  material text,
  style_notes text,
  title text
);

comment on table public.personal_artworks is
  'User-owned photographed objects saved after scan fallback. Never catalog artwork_id.';

create index if not exists personal_artworks_user_created_idx
  on public.personal_artworks (user_id, created_at desc);

alter table public.personal_artworks enable row level security;

revoke all on table public.personal_artworks from public, anon;
grant select, insert, update, delete on table public.personal_artworks to authenticated;

drop policy if exists personal_artworks_select_own on public.personal_artworks;
create policy personal_artworks_select_own
  on public.personal_artworks
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists personal_artworks_insert_own on public.personal_artworks;
create policy personal_artworks_insert_own
  on public.personal_artworks
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists personal_artworks_update_own on public.personal_artworks;
create policy personal_artworks_update_own
  on public.personal_artworks
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists personal_artworks_delete_own on public.personal_artworks;
create policy personal_artworks_delete_own
  on public.personal_artworks
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- Private user-owned photo bucket. Not public.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'personal-artworks',
  'personal-artworks',
  false,
  8388608,
  array['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists personal_artworks_storage_select_own on storage.objects;
create policy personal_artworks_storage_select_own
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'personal-artworks'
    and split_part(name, '/', 1) = auth.uid()::text
  );

drop policy if exists personal_artworks_storage_insert_own on storage.objects;
create policy personal_artworks_storage_insert_own
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'personal-artworks'
    and split_part(name, '/', 1) = auth.uid()::text
  );

drop policy if exists personal_artworks_storage_update_own on storage.objects;
create policy personal_artworks_storage_update_own
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'personal-artworks'
    and split_part(name, '/', 1) = auth.uid()::text
  )
  with check (
    bucket_id = 'personal-artworks'
    and split_part(name, '/', 1) = auth.uid()::text
  );

drop policy if exists personal_artworks_storage_delete_own on storage.objects;
create policy personal_artworks_storage_delete_own
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'personal-artworks'
    and split_part(name, '/', 1) = auth.uid()::text
  );
