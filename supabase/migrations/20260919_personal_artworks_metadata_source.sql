-- Optional source for user/image-provided personal artwork metadata.
-- Not verified catalog metadata.
-- Do not apply automatically. Review and run in the Supabase SQL editor.

alter table public.personal_artworks
  add column if not exists metadata_source text;

comment on column public.personal_artworks.metadata_source is
  'user_entered | image_label. Never treated as verified catalog metadata.';
