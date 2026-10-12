-- Repair artist nationality and missing canonical artist profiles.
-- Generated after auditing live public.artist_profiles on 2026-09-18.
--
-- Paste into the Supabase SQL Editor.
-- Do not run automatically from the app, CI, or import scripts.
-- This file does not modify schema.

-- Findings:
-- * 20/20 existing artist_profiles.nationality values were NULL.
--   Those rows were not filled with artwork/museum/source country, so stored
--   nationality was missing rather than factually inverted.
-- * Vincent van Gogh, Leonardo da Vinci, and Katsushika Hokusai had no profile
--   rows. The UI then showed artwork.country (MoMA United States, Louvre France).
-- * 클로드 모네 birth_year/death_year were 1917/1920 (exhibition painting dates),
--   not Monet's lifespan. Corrected below with nationality.
-- * 김 크리스틴 선 and 방혜자 are left NULL: dual/US nationality is not
--   reduced to a single unverified label.

-- ---------------------------------------------------------------------------
-- Missing canonical profiles for catalog artists
-- ---------------------------------------------------------------------------

INSERT INTO public.artist_profiles (
  canonical_name,
  name_ko,
  name_en,
  birth_year,
  death_year,
  nationality,
  movement,
  short_bio,
  image_url,
  source_url,
  updated_at
)
VALUES (
  'Vincent van Gogh',
  '빈센트 반 고흐',
  'Vincent van Gogh',
  1853,
  1890,
  'Dutch',
  NULL,
  NULL,
  NULL,
  'https://www.wikidata.org/wiki/Q5582',
  now()
)
ON CONFLICT (canonical_name)
DO UPDATE SET
  name_ko = COALESCE(EXCLUDED.name_ko, public.artist_profiles.name_ko),
  name_en = COALESCE(EXCLUDED.name_en, public.artist_profiles.name_en),
  birth_year = COALESCE(EXCLUDED.birth_year, public.artist_profiles.birth_year),
  death_year = COALESCE(EXCLUDED.death_year, public.artist_profiles.death_year),
  nationality = COALESCE(EXCLUDED.nationality, public.artist_profiles.nationality),
  source_url = COALESCE(public.artist_profiles.source_url, EXCLUDED.source_url),
  updated_at = now();

INSERT INTO public.artist_profiles (
  canonical_name,
  name_ko,
  name_en,
  birth_year,
  death_year,
  nationality,
  movement,
  short_bio,
  image_url,
  source_url,
  updated_at
)
VALUES (
  'Leonardo da Vinci',
  '레오나르도 다 빈치',
  'Leonardo da Vinci',
  1452,
  1519,
  'Italian',
  NULL,
  NULL,
  NULL,
  'https://www.wikidata.org/wiki/Q762',
  now()
)
ON CONFLICT (canonical_name)
DO UPDATE SET
  name_ko = COALESCE(EXCLUDED.name_ko, public.artist_profiles.name_ko),
  name_en = COALESCE(EXCLUDED.name_en, public.artist_profiles.name_en),
  birth_year = COALESCE(EXCLUDED.birth_year, public.artist_profiles.birth_year),
  death_year = COALESCE(EXCLUDED.death_year, public.artist_profiles.death_year),
  nationality = COALESCE(EXCLUDED.nationality, public.artist_profiles.nationality),
  source_url = COALESCE(public.artist_profiles.source_url, EXCLUDED.source_url),
  updated_at = now();

INSERT INTO public.artist_profiles (
  canonical_name,
  name_ko,
  name_en,
  birth_year,
  death_year,
  nationality,
  movement,
  short_bio,
  image_url,
  source_url,
  updated_at
)
VALUES (
  'Katsushika Hokusai',
  '가쓰시카 호쿠사이',
  'Katsushika Hokusai',
  1760,
  1849,
  'Japanese',
  NULL,
  NULL,
  NULL,
  'https://www.wikidata.org/wiki/Q5586',
  now()
)
ON CONFLICT (canonical_name)
DO UPDATE SET
  name_ko = COALESCE(EXCLUDED.name_ko, public.artist_profiles.name_ko),
  name_en = COALESCE(EXCLUDED.name_en, public.artist_profiles.name_en),
  birth_year = COALESCE(EXCLUDED.birth_year, public.artist_profiles.birth_year),
  death_year = COALESCE(EXCLUDED.death_year, public.artist_profiles.death_year),
  nationality = COALESCE(EXCLUDED.nationality, public.artist_profiles.nationality),
  source_url = COALESCE(public.artist_profiles.source_url, EXCLUDED.source_url),
  updated_at = now();

-- ---------------------------------------------------------------------------
-- Existing profiles: fill verified nationality only where it is currently NULL
-- ---------------------------------------------------------------------------

UPDATE public.artist_profiles
SET
  nationality = 'Korean',
  name_en = COALESCE(name_en, 'Kim Whanki'),
  updated_at = now()
WHERE canonical_name = '김환기'
  AND nationality IS NULL;

UPDATE public.artist_profiles
SET
  nationality = 'Korean',
  updated_at = now()
WHERE nationality IS NULL
  AND canonical_name IN (
    '공성훈',
    '구정아',
    '김준',
    '박서보',
    '서도호',
    '서세옥',
    '안중식',
    '엄정순',
    '이대원',
    '이정우',
    '이해민선',
    '장우성',
    '전현선',
    '함진',
    '홍진훤'
  );

UPDATE public.artist_profiles
SET
  nationality = 'French',
  name_en = COALESCE(name_en, 'Claude Monet'),
  birth_year = 1840,
  death_year = 1926,
  updated_at = now()
WHERE canonical_name = '클로드 모네';

UPDATE public.artist_profiles
SET
  nationality = 'Chinese',
  name_en = COALESCE(name_en, 'Ai Weiwei'),
  updated_at = now()
WHERE canonical_name = '아이 웨이웨이'
  AND nationality IS NULL;
