-- AI Docent Korean display fields.
-- Adds Korean-first catalog text columns without replacing original-language
-- source fields. Paste into the Supabase SQL Editor. Do not apply from the app.

-- ---------------------------------------------------------------------------
-- artworks
-- ---------------------------------------------------------------------------

ALTER TABLE public.artworks
  ADD COLUMN IF NOT EXISTS short_description_ko text;

ALTER TABLE public.artworks
  ADD COLUMN IF NOT EXISTS historical_context_ko text;

ALTER TABLE public.artworks
  ADD COLUMN IF NOT EXISTS recommendation_text text;

ALTER TABLE public.artworks
  ADD COLUMN IF NOT EXISTS recommendation_text_ko text;

COMMENT ON COLUMN public.artworks.short_description IS
  'Original-language short description from the museum or catalog source.';
COMMENT ON COLUMN public.artworks.short_description_ko IS
  'Korean display description. Keep original short_description for provenance.';
COMMENT ON COLUMN public.artworks.historical_context IS
  'Original-language historical context from the source.';
COMMENT ON COLUMN public.artworks.historical_context_ko IS
  'Korean display historical context. Keep original historical_context for provenance.';
COMMENT ON COLUMN public.artworks.recommendation_text IS
  'Original-language recommendation copy when provided by a source.';
COMMENT ON COLUMN public.artworks.recommendation_text_ko IS
  'Korean display recommendation copy. Keep original recommendation_text for provenance.';

-- ---------------------------------------------------------------------------
-- artist_profiles
-- ---------------------------------------------------------------------------

ALTER TABLE public.artist_profiles
  ADD COLUMN IF NOT EXISTS short_bio_ko text;

COMMENT ON COLUMN public.artist_profiles.short_bio IS
  'Original-language artist bio from Wikidata, museum pages, or official sources.';
COMMENT ON COLUMN public.artist_profiles.short_bio_ko IS
  'Korean display bio. Keep original short_bio for provenance.';

-- ---------------------------------------------------------------------------
-- exhibitions
-- ---------------------------------------------------------------------------

ALTER TABLE public.exhibitions
  ADD COLUMN IF NOT EXISTS description_ko text;

COMMENT ON COLUMN public.exhibitions.description IS
  'Original exhibition introduction copied from the official source.';
COMMENT ON COLUMN public.exhibitions.description_ko IS
  'Korean display introduction. If the official source is already Korean, store that text here as well. Keep original description for provenance.';
