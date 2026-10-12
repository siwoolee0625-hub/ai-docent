-- Optional user-provided artist/title for personal photographed finds.
-- Not verified catalog metadata.
-- Do not apply automatically. Review and run in the Supabase SQL editor.

alter table public.personal_artworks
  add column if not exists user_artist text;

alter table public.personal_artworks
  add column if not exists user_title text;

comment on column public.personal_artworks.user_artist is
  'Optional user-provided artist name. Never treated as verified catalog artist.';

comment on column public.personal_artworks.user_title is
  'Optional user-provided artwork title. Never treated as verified catalog title.';
