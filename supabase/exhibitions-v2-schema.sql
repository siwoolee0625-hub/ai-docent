-- AI Docent exhibition catalog v2.
-- Adds artist profiles, confirmed exhibition works, major-work links,
-- and image reuse metadata. Paste into the Supabase SQL Editor after
-- supabase/exhibitions-schema.sql. Do not apply from the app.

-- ---------------------------------------------------------------------------
-- exhibitions: official image / introduction provenance
-- ---------------------------------------------------------------------------

ALTER TABLE public.exhibitions
  ADD COLUMN IF NOT EXISTS image_source_url text;

ALTER TABLE public.exhibitions
  ADD COLUMN IF NOT EXISTS image_license text;

ALTER TABLE public.exhibitions
  ADD COLUMN IF NOT EXISTS image_reuse_status text;

ALTER TABLE public.exhibitions
  ADD COLUMN IF NOT EXISTS description_source_url text;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'exhibitions_image_reuse_status_ok'
  ) THEN
    ALTER TABLE public.exhibitions
      ADD CONSTRAINT exhibitions_image_reuse_status_ok
      CHECK (
        image_reuse_status IS NULL
        OR image_reuse_status IN (
          'none',
          'kogl_type0',
          'kogl_type1',
          'public_domain',
          'wikimedia_commons'
        )
      );
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'exhibitions_image_url_requires_reuse'
  ) THEN
    ALTER TABLE public.exhibitions
      ADD CONSTRAINT exhibitions_image_url_requires_reuse
      CHECK (
        (
          image_url IS NULL
          AND (
            image_reuse_status IS NULL
            OR image_reuse_status = 'none'
          )
        )
        OR (
          image_url IS NOT NULL
          AND image_reuse_status IN (
            'kogl_type0',
            'kogl_type1',
            'public_domain',
            'wikimedia_commons'
          )
        )
      );
  END IF;
END
$$;

COMMENT ON COLUMN public.exhibitions.image_url IS
  'Official reusable exhibition poster/key visual URL only. Null when reuse is not granted.';
COMMENT ON COLUMN public.exhibitions.image_source_url IS
  'Page or API record the image_url was taken from.';
COMMENT ON COLUMN public.exhibitions.image_license IS
  'License label from the official source, e.g. KOGL Type 1.';
COMMENT ON COLUMN public.exhibitions.image_reuse_status IS
  'Machine-readable reuse status. Do not store posters without an allowed status.';
COMMENT ON COLUMN public.exhibitions.description_source_url IS
  'Official page or API the exhibition introduction was copied from.';

-- ---------------------------------------------------------------------------
-- artist_profiles: reusable factual artist records
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.artist_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  canonical_name text NOT NULL,
  name_ko text,
  name_en text,
  birth_year integer,
  death_year integer,
  nationality text,
  movement text,
  short_bio text,
  image_url text,
  source_url text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT artist_profiles_canonical_nonempty CHECK (length(btrim(canonical_name)) > 0),
  CONSTRAINT artist_profiles_canonical_unique UNIQUE (canonical_name),
  CONSTRAINT artist_profiles_years_ok CHECK (
    birth_year IS NULL
    OR death_year IS NULL
    OR birth_year <= death_year
  )
);

CREATE INDEX IF NOT EXISTS artist_profiles_name_ko_idx
  ON public.artist_profiles (name_ko);

CREATE INDEX IF NOT EXISTS artist_profiles_name_en_idx
  ON public.artist_profiles (name_en);

COMMENT ON TABLE public.artist_profiles IS
  'Source-grounded artist facts from museum pages, Wikidata, or official bios. Not duplicated per exhibition.';

-- ---------------------------------------------------------------------------
-- exhibition_artists: link exhibitions to named artists
-- ---------------------------------------------------------------------------

ALTER TABLE public.exhibition_artists
  ADD COLUMN IF NOT EXISTS artist_id uuid REFERENCES public.artist_profiles (id) ON DELETE SET NULL;

ALTER TABLE public.exhibition_artists
  ADD COLUMN IF NOT EXISTS role text;

ALTER TABLE public.exhibition_artists
  ADD COLUMN IF NOT EXISTS display_order integer NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS exhibition_artists_artist_id_idx
  ON public.exhibition_artists (artist_id);

CREATE INDEX IF NOT EXISTS exhibition_artists_display_order_idx
  ON public.exhibition_artists (exhibition_id, display_order);

COMMENT ON COLUMN public.exhibition_artists.artist_id IS
  'Optional link to artist_profiles when a factual profile exists.';
COMMENT ON COLUMN public.exhibition_artists.role IS
  'Source-provided role when present, e.g. 개인전 or 참여 작가.';

-- ---------------------------------------------------------------------------
-- artist_major_works: notable catalog works for an artist
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.artist_major_works (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  artist_id uuid NOT NULL REFERENCES public.artist_profiles (id) ON DELETE CASCADE,
  artwork_id uuid NOT NULL REFERENCES public.artworks (id) ON DELETE CASCADE,
  importance_rank integer NOT NULL DEFAULT 1,
  source_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT artist_major_works_rank_ok CHECK (importance_rank >= 1),
  CONSTRAINT artist_major_works_unique UNIQUE (artist_id, artwork_id)
);

CREATE INDEX IF NOT EXISTS artist_major_works_artist_idx
  ON public.artist_major_works (artist_id, importance_rank);

COMMENT ON TABLE public.artist_major_works IS
  'Notable works from the existing AI Docent artwork catalog. Not a claim that the work is on view.';

-- ---------------------------------------------------------------------------
-- exhibition_works: works confirmed by an official exhibition source
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.exhibition_works (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exhibition_id uuid NOT NULL REFERENCES public.exhibitions (id) ON DELETE CASCADE,
  artwork_id uuid REFERENCES public.artworks (id) ON DELETE SET NULL,
  title text NOT NULL,
  artist_name text,
  year_text text,
  image_url text,
  source_url text NOT NULL,
  display_order integer NOT NULL DEFAULT 0,
  verification_status text NOT NULL DEFAULT 'confirmed',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT exhibition_works_title_nonempty CHECK (length(btrim(title)) > 0),
  CONSTRAINT exhibition_works_source_nonempty CHECK (length(btrim(source_url)) > 0),
  CONSTRAINT exhibition_works_verified_ok CHECK (verification_status = 'confirmed')
);

CREATE UNIQUE INDEX IF NOT EXISTS exhibition_works_unique_idx
  ON public.exhibition_works (
    exhibition_id,
    lower(btrim(title)),
    lower(btrim(COALESCE(artist_name, '')))
  );

CREATE INDEX IF NOT EXISTS exhibition_works_exhibition_idx
  ON public.exhibition_works (exhibition_id, display_order);

COMMENT ON TABLE public.exhibition_works IS
  'Artworks an official exhibition checklist, page, press release, gallery text, or caption explicitly identifies. Never inferred from artist fame.';

-- ---------------------------------------------------------------------------
-- RLS: public catalog read
-- ---------------------------------------------------------------------------

ALTER TABLE public.artist_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.artist_major_works ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exhibition_works ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS artist_profiles_public_read ON public.artist_profiles;
CREATE POLICY artist_profiles_public_read
  ON public.artist_profiles
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS artist_major_works_public_read ON public.artist_major_works;
CREATE POLICY artist_major_works_public_read
  ON public.artist_major_works
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS exhibition_works_public_read ON public.exhibition_works;
CREATE POLICY exhibition_works_public_read
  ON public.exhibition_works
  FOR SELECT
  TO anon, authenticated
  USING (true);
