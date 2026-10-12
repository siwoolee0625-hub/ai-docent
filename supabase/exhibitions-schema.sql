-- Korean exhibition catalog schema for AI Docent.
-- Paste into the Supabase SQL Editor. This file does not write data.
-- Do not apply from the app. Do not use service-role keys here.

CREATE TABLE IF NOT EXISTS public.exhibitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  external_source text NOT NULL,
  external_id text NOT NULL,
  title text NOT NULL,
  venue text NOT NULL,
  city text,
  address text,
  start_date date NOT NULL,
  end_date date NOT NULL,
  description text,
  image_url text,
  official_url text,
  ticket_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT exhibitions_external_unique UNIQUE (external_source, external_id),
  CONSTRAINT exhibitions_title_nonempty CHECK (length(btrim(title)) > 0),
  CONSTRAINT exhibitions_venue_nonempty CHECK (length(btrim(venue)) > 0),
  CONSTRAINT exhibitions_dates_ok CHECK (start_date <= end_date)
);

CREATE TABLE IF NOT EXISTS public.exhibition_artists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exhibition_id uuid NOT NULL REFERENCES public.exhibitions (id) ON DELETE CASCADE,
  artist_name text NOT NULL,
  artist_name_ko text,
  CONSTRAINT exhibition_artists_name_nonempty CHECK (length(btrim(artist_name)) > 0),
  CONSTRAINT exhibition_artists_unique UNIQUE (exhibition_id, artist_name)
);

CREATE TABLE IF NOT EXISTS public.exhibition_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exhibition_id uuid NOT NULL REFERENCES public.exhibitions (id) ON DELETE CASCADE,
  movement text,
  period text,
  country text,
  CONSTRAINT exhibition_tags_has_value CHECK (
    movement IS NOT NULL OR period IS NOT NULL OR country IS NOT NULL
  )
);

CREATE INDEX IF NOT EXISTS exhibitions_dates_idx
  ON public.exhibitions (start_date, end_date);

CREATE INDEX IF NOT EXISTS exhibitions_end_date_idx
  ON public.exhibitions (end_date);

CREATE INDEX IF NOT EXISTS exhibitions_city_idx
  ON public.exhibitions (city);

CREATE INDEX IF NOT EXISTS exhibitions_venue_idx
  ON public.exhibitions (venue);

CREATE INDEX IF NOT EXISTS exhibition_artists_name_idx
  ON public.exhibition_artists (artist_name);

CREATE INDEX IF NOT EXISTS exhibition_artists_name_ko_idx
  ON public.exhibition_artists (artist_name_ko);

CREATE INDEX IF NOT EXISTS exhibition_tags_movement_idx
  ON public.exhibition_tags (movement);

CREATE INDEX IF NOT EXISTS exhibition_tags_period_idx
  ON public.exhibition_tags (period);

CREATE INDEX IF NOT EXISTS exhibition_tags_country_idx
  ON public.exhibition_tags (country);

CREATE UNIQUE INDEX IF NOT EXISTS exhibition_tags_unique_idx
  ON public.exhibition_tags (
    exhibition_id,
    COALESCE(movement, ''),
    COALESCE(period, ''),
    COALESCE(country, '')
  );

ALTER TABLE public.exhibitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exhibition_artists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exhibition_tags ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS exhibitions_public_read ON public.exhibitions;
CREATE POLICY exhibitions_public_read
  ON public.exhibitions
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS exhibition_artists_public_read ON public.exhibition_artists;
CREATE POLICY exhibition_artists_public_read
  ON public.exhibition_artists
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS exhibition_tags_public_read ON public.exhibition_tags;
CREATE POLICY exhibition_tags_public_read
  ON public.exhibition_tags
  FOR SELECT
  TO anon, authenticated
  USING (true);

COMMENT ON TABLE public.exhibitions IS
  'Current and upcoming exhibitions from official Korean museum/public sources. Status is derived from start_date/end_date, not stored.';
COMMENT ON TABLE public.exhibition_artists IS
  'Participating artists only when the official exhibition source names them.';
COMMENT ON TABLE public.exhibition_tags IS
  'Recommendation tags copied from source-provided fields. Not verified artist intention.';
