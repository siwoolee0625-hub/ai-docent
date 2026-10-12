-- Korean modern/contemporary knowledge catalog enrichment (NORMAL app).
-- Review-only. Do NOT apply from the app. Do NOT deploy automatically.
-- MMCA collection images are copyright-restricted: image_url stays NULL.
-- Generated at: 2026-09-26T08:21:53.833Z
-- Updates: 1; Inserts: 52

BEGIN;

-- ============================================================
-- A. UPDATE existing rows (fill missing verified metadata only)
-- ============================================================

-- 다다익선 · 백남준 · existing b732daaf-b2d0-47f5-be29-55eb0715421e
UPDATE public.artworks
SET
  title_ko = COALESCE(title_ko, '다다익선'),
  artist_ko = COALESCE(artist_ko, '백남준'),
  year_text = COALESCE(NULLIF(BTRIM(year_text), ''), '1988'),
  period = COALESCE(NULLIF(BTRIM(period), ''), '1988'),
  medium = COALESCE(NULLIF(BTRIM(medium), ''), '영상 설치; 4채널 영상, 컬러, 사운드; 모니터 1,003대, 철 구조물'),
  museum = COALESCE(NULLIF(BTRIM(museum), ''), '국립현대미술관'),
  country = COALESCE(NULLIF(BTRIM(country), ''), '대한민국'),
  source_url = COALESCE(NULLIF(BTRIM(source_url), ''), 'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=3036'),
  short_description_ko = COALESCE(NULLIF(BTRIM(short_description_ko), ''), '〈다다익선〉은 1988년 서울올림픽을 기념하여 국립현대미술관 과천에 설치한 대규모 영상 설치 작품입니다.'),
  image_license = COALESCE(NULLIF(BTRIM(image_license), ''), '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.'),
  -- Never clear or overwrite a reusable image_url.
  image_url = image_url
WHERE id = 'b732daaf-b2d0-47f5-be29-55eb0715421e';

-- ============================================================
-- B. INSERT new verified MMCA metadata-only works
-- ============================================================

-- 황소 · 이중섭 · 1950년대 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '10755',
  '황소',
  '황소',
  'LEE Jungseop',
  '이중섭',
  '1950년대',
  NULL,
  '1950년대',
  '종이에 유화 물감 · 26.5×36.7',
  '국립현대미술관',
  '대한민국',
  NULL,
  '한국 전쟁이 끝난 1953-1954년 사이, 그는 통영과 진주에서 작품 제작에 의욕적으로 몰두하여 다수의 ‘황소’, ‘흰 소’ 연작을 남겼습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10755',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 정릉 풍경 · 이중섭 · 1956 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '8217',
  '정릉 풍경',
  '정릉 풍경',
  'LEE Jungseop',
  '이중섭',
  '1956',
  NULL,
  '1956',
  '종이에 연필, 크레용, 유화 물감 · 43.5×29.3',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈정릉 풍경〉(1956)은 1956년 9월 생을 마감하기 전 정릉에 머물렀던 짧은 기간 동안 제작된 작품으로 쓸쓸한 임종을 예견하고 있는 듯, 낮은 위치에서 골짜기의 경사를 올려다보는 불안한 시선을 택하고 있고, 여러 겹의 헝클어진 연필 선 위에 크레파스로 색을 쌓아 올리고, 그 위에 유채로 살짝 덧칠을 가하는 기법을 구사하고 있습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=8217',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 열 명의 아이들 · 이중섭 · 1950년대 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '10773',
  '열 명의 아이들',
  '열 명의 아이들',
  'LEE Jungseop',
  '이중섭',
  '1950년대',
  NULL,
  '1950년대',
  '은지에 새김, 유화 물감 · 10×15.2',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈열 명의 아이들〉에서 아이들은 벌거벗은 채 한 데 포개져 있고 각 얼굴들은 미세하게 모두 다른 표정을 짓고 있습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10773',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 농악 · 박수근 · 1960년대 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '10211',
  '농악',
  '농악',
  'PARK Sookeun',
  '박수근',
  '1960년대',
  NULL,
  '1960년대',
  '캔버스에 유화 물감 · 161.5×96.7',
  '국립현대미술관',
  '대한민국',
  NULL,
  '박수근은 1962년 무렵부터 농악을 소재로 한 작품을 제작하기 시작했고, 현재까지 알려진 것만 7점에 이른습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10211',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 유동(遊童) · 박수근 · 1963 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '10210',
  '유동(遊童)',
  '유동(遊童)',
  'PARK Sookeun',
  '박수근',
  '1963',
  NULL,
  '1963',
  '캔버스에 유화 물감 · 96.6×130.5',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈유동(遊童)〉은 1965년 5월 6일 박수근이 타계한 후, 같은 해 11월에 열린 《제14회 대한민국미술전람회》에 유족이 고인을 대신하여 출품한 작품입니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10210',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 여인들과 항아리 · 김환기 · 1960 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '10038',
  '여인들과 항아리',
  '여인들과 항아리',
  'KIM Whanki',
  '김환기',
  '1960',
  NULL,
  '1960',
  '캔버스에 유화 물감 · 281.5×567',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈여인들과 항아리〉는 개인의 주문을 받아 제작한 작품으로 벽 전면에 걸기 위해 대형 크기로 만들어졌습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10038',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 산울림 19-II-73#307 · 김환기 · 1973 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '10037',
  '산울림 19-II-73#307',
  '산울림 19-II-73#307',
  'KIM Whanki',
  '김환기',
  '1973',
  NULL,
  '1973',
  '캔버스에 유화 물감 · 264×213',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈산울림 19-II-73#307〉은 김환기의 말년 작품으로 비구상적인 대상을 점화로 표현한 것입니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10037',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 4-Ⅵ-69 #65 · 김환기 · 1969 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '22447',
  '4-Ⅵ-69 #65',
  '4-Ⅵ-69 #65',
  'KIM Whanki',
  '김환기',
  '1969',
  NULL,
  '1969',
  '캔버스에 유화 물감 · 178×127',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈4-Ⅵ-69 #65〉는 김환기의 뉴욕 시기에 해당하는 작품으로, 1969년 동안 그는 화면에 십자선을 긋고 그 주위로 색면을 배치하는 작업을 집중적으로 선보였습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=22447',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 가족 · 장욱진 · 1955 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '17965',
  '가족',
  '가족',
  'CHANG Ucchin',
  '장욱진',
  '1955',
  NULL,
  '1955',
  '캔버스에 유화물감 · 6.5×16.5',
  '국립현대미술관',
  '대한민국',
  NULL,
  '가족, 까치, 나무 등 일상적인 소재를 즐겨 그렸으며, 꾸밈없이 단순하게 묘사했습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=17965',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 나무와 까치 · 장욱진 · 1981 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '11012',
  '나무와 까치',
  '나무와 까치',
  'CHANG Ucchin',
  '장욱진',
  '1981',
  NULL,
  '1981',
  '종이에 스크린프린트 · 32.7×25.2',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈나무와 까치〉는 1977년에 그린 매직 그림을 토대로 전후연판화공방에서 검은색 종이에 다색 스크린 판화로 제작한 작품입니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=11012',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 작품 · 유영국 · 1996 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '10404',
  '작품',
  '작품',
  'YOO Youngkuk',
  '유영국',
  '1996',
  NULL,
  '1996',
  '종이에 인타글리오 프린트 · 79.5×79.5',
  '국립현대미술관',
  '대한민국',
  NULL,
  '그는 1950년대 중반 본격적으로 작품 활동을 하기 위해 상경하여, 모던아트협회, 《현대작가초대전》, 신상회(新象會) 등을 주도하며 한국화단의 중추적 인물로 자리매김했습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10404',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 노오란 산책길 · 천경자 · 1983 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '11057',
  '노오란 산책길',
  '노오란 산책길',
  'CHUN Kyungja',
  '천경자',
  '1983',
  NULL,
  '1983',
  '종이에 색 · 96.7×76',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈노오란 산책길〉은 그중 하나로, 기법과 양식의 모색기를 거쳐 완숙기에 이른 기량을 보여주는 작품입니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=11057',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 누가 울어 2 · 천경자 · 1989 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '11056',
  '누가 울어 2',
  '누가 울어 2',
  'CHUN Kyungja',
  '천경자',
  '1989',
  NULL,
  '1989',
  '종이에 색 · 78.5×98',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈누가 울어 2〉는 노을 지는 아프리카의 초원을 배경으로 관능적인 나체의 여성이 비스듬히 누워있습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=11056',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 군상 · 이응노 · 1971 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '10717',
  '군상',
  '군상',
  'LEE Ungno',
  '이응노',
  '1971',
  NULL,
  '1971',
  '종이에 스크린프린트 · 30×24.5',
  '국립현대미술관',
  '대한민국',
  NULL,
  '말년인 1980년대에는 문자 추상을 발전시킨 독자적인 ‘군상(群像)’ 연작을 창출했습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10717',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 구성 · 이응노 · 1973 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '15356',
  '구성',
  '구성',
  'LEE Ungno',
  '이응노',
  '1973',
  NULL,
  '1973',
  '캔버스, 종이에 먹, 색 · 169×129',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈구성〉은 이응노의 1970년대 문자추상 경향을 보여주는 작품으로, 화면에는 여러 형태의 문자 형상이 기호화되어 뒤섞여있습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=15356',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 화령전작약(華寧殿芍藥) · 나혜석 · 1930년대 · 일제강점기
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '10053',
  '화령전작약(華寧殿芍藥)',
  '화령전작약(華寧殿芍藥)',
  'NA Haesuck',
  '나혜석',
  '1930년대',
  NULL,
  '1930년대',
  '패널에 유화 물감 · 33.7×24.5',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈화령전작약(華寧殿芍藥)〉은 나혜석이 1934년 ‘이혼고백서’를 발표한 이후 제작된 것으로 추정되는 작품입니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10053',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 묘법 No.010419-2 · 박서보 · 2001 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '4822',
  '묘법 No.010419-2',
  '묘법 No.010419-2',
  'PARK Seo-Bo',
  '박서보',
  '2001',
  NULL,
  '2001',
  '종이에 리도 크레용, 연필, 수정펜 · 35.6×60.2',
  '국립현대미술관',
  '대한민국',
  NULL,
  '먼저 1957년에서 1960년대 중반까지의 〈묘법 No.010419-2〉연작 시대에는 전후 한국의 어둡고 격정적인 정서를 담은 앵포르멜(Informel) 계열의 표현추상회화가 주를 이루었습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=4822',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 양지(陽地) · 박서보 · 1955 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '6601',
  '양지(陽地)',
  '양지(陽地)',
  'PARK Seo-Bo',
  '박서보',
  '1955',
  NULL,
  '1955',
  '캔버스에 유화 물감 · 116×51',
  '국립현대미술관',
  '대한민국',
  NULL,
  '국립현대미술관 소장 작품입니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=6601',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 점으로부터 · 이우환 · 1976 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '5176',
  '점으로부터',
  '점으로부터',
  'LEE Ufan',
  '이우환',
  '1976',
  NULL,
  '1976',
  '캔버스에 석채 · 117×117',
  '국립현대미술관',
  '대한민국',
  NULL,
  '이우환은 1973년 부터 ''점으로부터'', ''선으로부터'' 연작을 제작하기 시작했습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=5176',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 선으로부터 · 이우환 · 1977 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '10662',
  '선으로부터',
  '선으로부터',
  'LEE Ufan',
  '이우환',
  '1977',
  NULL,
  '1977',
  '종이에 석판 · 42.5×56',
  '국립현대미술관',
  '대한민국',
  NULL,
  '1970년대 부터 아교로 녹인 안료를 붓에 묻힌 후 소모될 때까지 캔버스나 종이에 점 또는 선을 그린 ‘점으로부터’, ‘선으로부터’ 회화 연작을 선보였습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10662',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 다색 · 윤형근 · 1989 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '8687',
  '다색',
  '다색',
  'YUN Hyongkeun',
  '윤형근',
  '1989',
  NULL,
  '1989',
  '마에 유화 물감 · 205×333.5',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈다색〉(1989)은 그의 화력이 최고의 수준에 다다랐을 때 제작된 것입니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=8687',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 69-E8 · 윤형근 · 1969 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '22271',
  '69-E8',
  '69-E8',
  'YUN Hyongkeun',
  '윤형근',
  '1969',
  NULL,
  '1969',
  '캔버스에 유화 물감 · 158.5×140',
  '국립현대미술관',
  '대한민국',
  NULL,
  '“[...] 〈69-E8〉은 윤형근이 1969년 제10회 상파울루 비엔날레에 출품한 기하학적 추상 작품입니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=22271',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 자석 TV · 백남준 · 1963(1995 재제작) · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '4326',
  '자석 TV',
  '자석 TV',
  'PAIK Nam June',
  '백남준',
  '1963(1995 재제작)',
  NULL,
  '1963(1995 재제작)',
  '모니터, 자석 · 50×90×120',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈자석 TV〉는 1965년 뉴욕 뉴스쿨에서 열린 백남준의 첫 미국 개인전 《백남준: 사이버네틱스 예술과 음악》에 선보인 작품입니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=4326',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- TV를 위한 선 · 백남준 · 1963(1995 재제작) · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '4325',
  'TV를 위한 선',
  'TV를 위한 선',
  'PAIK Nam June',
  '백남준',
  '1963(1995 재제작)',
  NULL,
  '1963(1995 재제작)',
  '모니터, 비디오테이프 · 150×70×50',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈TV를 위한 선〉은 1963년 독일 부퍼탈의 갤러리 파르나스에서 열린 백남준의 첫 개인전 《음악의 전시–전자 텔레비전》을 준비하는 과정에서 탄생했습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=4325',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 자화상 · 고희동 · 1910년대 · 일제강점기
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '127',
  '자화상',
  '자화상',
  'KO Huidong',
  '고희동',
  '1910년대',
  NULL,
  '1910년대',
  '캔버스에 유화 물감 · 45.5×33.5',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈자화상〉은 도쿄예술대학(東京藝術大学)에 남아있는 고희동의 〈정자관을 쓴 자화상〉(1915)과 유사한 점이 많습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=127',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 산수 · 고희동 · 1944 · 일제강점기
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '9845',
  '산수',
  '산수',
  'KO Huidong',
  '고희동',
  '1944',
  NULL,
  '1944',
  '종이에 먹 · 21.5×136.2',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈산수〉는 고희동이 수묵으로 광활하게 펼쳐진 바위산을 묘사한 수묵산수화입니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=9845',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 내장산 설경 · 오지호 · 1972 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '10311',
  '내장산 설경',
  '내장산 설경',
  'OH Chiho',
  '오지호',
  '1972',
  NULL,
  '1972',
  '캔버스에 유화 물감 · 52×71.5',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈내장산 설경〉은 눈 내린 산속의 절경을 인상주의 화풍으로 그려낸 작품입니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10311',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 여수항 풍경 · 오지호 · 1978 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '10310',
  '여수항 풍경',
  '여수항 풍경',
  'OH Chiho',
  '오지호',
  '1978',
  NULL,
  '1978',
  '캔버스에 유화 물감 · 90×64.7',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈여수항 풍경〉은 오지호가 여수를 여행하며 감상했던 항구의 풍경을 담은 작품입니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10310',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 산고수장(山高水長) · 이상범 · 1966 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '10630',
  '산고수장(山高水長)',
  '산고수장(山高水長)',
  'LEE Sangbeom',
  '이상범',
  '1966',
  NULL,
  '1966',
  '종이에 먹, 색; 8폭 병풍 · 147×48(×2), 147×53(×6), 208×426',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈산고수장(山高水長)〉은 청전 양식의 대표적인 작품들 중 한 점으로 8폭 병풍입니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10630',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 산가(山家) · 이상범 · 1937 · 일제강점기
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '10627',
  '산가(山家)',
  '산가(山家)',
  'LEE Sangbeom',
  '이상범',
  '1937',
  NULL,
  '1937',
  '종이에 먹, 색 · 22.5×40',
  '국립현대미술관',
  '대한민국',
  NULL,
  '청전(靑田) 이상범(李象範, 1897-1972)은 충남 공주 출신으로 1914년 서화미술회에서 서화를 수련하고 심전(心田) 안중식(安中植, 1861-1919)을 사사했습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10627',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 여인과 수레바퀴 · 권진규 · 1972 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '31142',
  '여인과 수레바퀴',
  '여인과 수레바퀴',
  'KWON Jinkyu',
  '권진규',
  '1972',
  NULL,
  '1972',
  '석고에 수채 물감 · 93×94.5×4.5',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈여인과 수레바퀴〉는 여인이 커다란 수레바퀴에 기댄 자세로 나뭇잎을 들고 있는 모습을 표현한 부조 작품입니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=31142',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 서 있는 말 · 권진규 · 1970년경 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '31141',
  '서 있는 말',
  '서 있는 말',
  'KWON Jinkyu',
  '권진규',
  '1970년경',
  NULL,
  '1970년경',
  '건칠 · 76×32×26.5',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈서 있는 말〉은 앞다리를 들어 올린 채 하늘을 향해 고개를 들고 있는 말의 형상을 표현한 건칠(乾漆) 작품입니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=31141',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 죽림칠현(竹林七賢) · 김기창 · 1986 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '22452',
  '죽림칠현(竹林七賢)',
  '죽림칠현(竹林七賢)',
  'a KIM Kichang a',
  '김기창',
  '1986',
  NULL,
  '1986',
  '비단에 먹, 색 · 67×320',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈죽림칠현(竹林七賢)〉은 대나무 숲에서 술과 음악, 청담(淸談)을 즐겼다는 중국 고사 속 선비들을 그린 고사인물화입니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=22452',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 군마(群馬) · 김기창 · 1955 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '9935',
  '군마(群馬)',
  '군마(群馬)',
  'a KIM Kichang a',
  '김기창',
  '1955',
  NULL,
  '1955',
  '종이에 먹, 색; 4폭 병풍 · 이미지: 212×122(×4), 병풍: 217×492',
  '국립현대미술관',
  '대한민국',
  NULL,
  '김기창은 ‘군마’라는 소재를 즐겨 그렸는데, 특히 〈군마(群馬)〉는 압도적으로 강렬한 인상을 준습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=9935',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 시간의 회상 · 박래현 · 1970년대 초반 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '10162',
  '시간의 회상',
  '시간의 회상',
  'PARK Rehyun',
  '박래현',
  '1970년대 초반',
  NULL,
  '1970년대 초반',
  '종이에 에칭, 애쿼틴트 · 56.3×42.6',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈시간의 회상〉(1970년대 초반)은 1970년대 초반 미국 유학 시기 작품으로, 당시 작가가 애용한 에칭, 애쿼틴트가 사용됐습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10162',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 복숭아 나무 · 이인성 · 1935 · 일제강점기
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '10724',
  '복숭아 나무',
  '복숭아 나무',
  'LEE Insung',
  '이인성',
  '1935',
  NULL,
  '1935',
  '종이에 수채 물감 · 30.5×53',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈복숭아 나무〉는 화면을 가로지르거나 사선으로 교차하는 나뭇가지와 열매를 소재로 스케치 삼아 그린 불투명 수채화입니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10724',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 설경 · 이인성 · 1930년대 · 일제강점기
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '10722',
  '설경',
  '설경',
  'LEE Insung',
  '이인성',
  '1930년대',
  NULL,
  '1930년대',
  '종이에 수채 물감 · 28×38.7',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈설경〉은 야산에 올라 산 아래로 펼쳐지는 경치를 흰색부터 진한 초록색까지 풍부한 색채로 표현한 작품입니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10722',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 섬들처럼 떠 있는 산들 · 최욱경 · 1984 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '15394',
  '섬들처럼 떠 있는 산들',
  '섬들처럼 떠 있는 산들',
  'CHOI Wook-kyung',
  '최욱경',
  '1984',
  NULL,
  '1984',
  '패널, 종이에 아크릴릭 물감 · 71.5×97.5',
  '국립현대미술관',
  '대한민국',
  NULL,
  '최욱경(崔郁卿, 1940-1985)은 1940년 서울에서 출생해 서울예술고등학교와 서울대학교 회화과를 졸업한 뒤 1963년에 도미(渡美)했습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=15394',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 어머니는 자수로 호흡한다 · 최욱경 · 1960년대 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '15366',
  '어머니는 자수로 호흡한다',
  '어머니는 자수로 호흡한다',
  'CHOI Wook-kyung',
  '최욱경',
  '1960년대',
  NULL,
  '1960년대',
  '종이에 잉크 · 43×58',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈어머니는 자수로 호흡한다〉는 ‘어머니는 자수로 호흡한다(Mother Breathing from Embroidery)’라는 영문 텍스트를 화면에 배치함으로써 이 작품이 자신의 어머니라는 여성을 추상화한 것임을 드러낸습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=15366',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 접합 79-21 · 하종현 · 1979 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '8044',
  '접합 79-21',
  '접합 79-21',
  'HA Chonghyun',
  '하종현',
  '1979',
  NULL,
  '1979',
  '마에 유화 물감 · 220×120.2, 220×120, 220×119',
  '국립현대미술관',
  '대한민국',
  NULL,
  '국립현대미술관 소장 작품입니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=8044',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 접합 2002-41(B) · 하종현 · 2002 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '6889',
  '접합 2002-41(B)',
  '접합 2002-41(B)',
  'HA Chonghyun',
  '하종현',
  '2002',
  NULL,
  '2002',
  '마에 유화 물감 · 259×194',
  '국립현대미술관',
  '대한민국',
  NULL,
  '물감과 마포의 만남으로 빚어지는 하종현의 〈접합 2002-41(B)〉연작은 1974년 처음 시작되어 2009년까지 35년 남짓 제작되어 하종현의 작품세계를 대표하고 있습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=6889',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 작품 G-3 · 정상화 · 1972 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '6848',
  '작품 G-3',
  '작품 G-3',
  'CHUNG Sanghwa',
  '정상화',
  '1972',
  NULL,
  '1972',
  '캔버스에 유화 물감 · 190×131',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈작품 G-3〉에서 원형의 유기적인 이미지 사이로 일종의 크랙(crack) 또는 틈으로 보이는 것은 작가가 고안한 조형적 요소입니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=6848',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 무제 07-9-15 · 정상화 · 2007 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '6552',
  '무제 07-9-15',
  '무제 07-9-15',
  'CHUNG Sanghwa',
  '정상화',
  '2007',
  NULL,
  '2007',
  '캔버스에 아크릴릭 물감 · 259×194',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈무제 07-9-15〉는 정상화 특유의 ‘들어내고 메우기’ 기법을 활용한 검은색의 단색화입니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=6552',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 물방울 · 김창열 · 1979 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '32218',
  '물방울',
  '물방울',
  'KIM Tschang-yeul',
  '김창열',
  '1979',
  NULL,
  '1979',
  '마포에 유화 물감 · 27×21.5',
  '국립현대미술관',
  '대한민국',
  NULL,
  '그의 작품은 색면추상 경향으로 변모했다가 1973년에 첫 파리 개인전을 통해 ‘물방울’ 연작을 본격적으로 발표했습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=32218',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 물방울 · 김창열 · 1976 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '10017',
  '물방울',
  '물방울',
  'KIM Tschang-yeul',
  '김창열',
  '1976',
  NULL,
  '1976',
  '한지에 수채 물감 · 118×54',
  '국립현대미술관',
  '대한민국',
  NULL,
  '1973년 파리에서의 첫 개인전을 통해 ‘물방울’ 연작을 본격적으로 발표했으며 이후 2021년 타계하기 전까지 물방울을 소재로 꾸준히 작품을 제작했습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10017',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 바닥 · 서도호 · 1997 - 2000 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '5404',
  '바닥',
  '바닥',
  'SUH Doho',
  '서도호',
  '1997 - 2000',
  NULL,
  '1997 - 2000',
  'PVC 인물상, 유리판, 석탄산판, 폴리우레탄 레진 · 8×100×100×(8)유리판포함',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈바닥〉은 이질적인 혹은 동질적인 문화 속에서의 ‘자아’라는 본질적 의문에 대한 탐구입니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=5404',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 영원한 삶 · 이불 · 2001 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '5277',
  '영원한 삶',
  '영원한 삶',
  'LEE Bul',
  '이불',
  '2001',
  NULL,
  '2001',
  '영상 설치; 단채널 영상, 컬러, 사운드; 자동차 모형 구조물, 가죽 의자, 노래방 기계, 마이크, 해드폰, 리모콘, 모니터 · 96.5×152.4×254',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈영원한 삶〉(2001)은 당시 순회전의 대표적인 작품으로, 한국현대미술을 대표하는 상징적인 의미를 지니는 동시에 한국미술의 국제적인 성가를 상징적으로 보여주는 중요한 작품입니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=5277',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 사이보그 W5 · 이불 · 1999 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '4830',
  '사이보그 W5',
  '사이보그 W5',
  'LEE Bul',
  '이불',
  '1999',
  NULL,
  '1999',
  'FRP에 에바 패널, 폴리우레탄 코팅 · 150×55×90',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈사이보그 W5〉는 일본의 애니메이션 이미지와 서양의 고전적인 조각상의 포즈를 합성시킨 듯하습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=4830',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 월화(月花) · 문신 · 1988 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '15382',
  '월화(月花)',
  '월화(月花)',
  'MOON Shin',
  '문신',
  '1988',
  NULL,
  '1988',
  '흑단 · 71.5×33×19',
  '국립현대미술관',
  '대한민국',
  NULL,
  '좌우대칭과 정면성, 다리 위에 덩어리가 올려져 수직상승하는 듯한 느낌, 매끄러운 표면과 광택 등 문신 조각의 기본적인 특징을 지니는 〈월화(月花)〉는 프랑스 체류 시절 제작했던 작품에 비해 디테일이 단순하여 균제미가 두드러진습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=15382',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 정물 · 문신 · 1959 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '15383',
  '정물',
  '정물',
  'MOON Shin',
  '문신',
  '1959',
  NULL,
  '1959',
  '캔버스에 유화 물감 · 39×52.5',
  '국립현대미술관',
  '대한민국',
  NULL,
  '일제 강점기에 도쿄에서 회화를 공부한 문신은 귀국 후 산과 바다로 둘러싸인 마산의 풍경과 소박한 정물화를 그렸습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=15383',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 작품 72-5 · 김종영 · 1972 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '10012',
  '작품 72-5',
  '작품 72-5',
  'KIM Chongyung',
  '김종영',
  '1972',
  NULL,
  '1972',
  '대리석 · 91×30×13',
  '국립현대미술관',
  '대한민국',
  NULL,
  '김종영은 1953년 《제2회 대한민국미술전람회》에서 한국의 선구적 추상 조각 중 하나인 〈작품 72-5〉를 선보였습니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10012',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

-- 작품 70-1 · 김종영 · 1970 · 근현대
INSERT INTO public.artworks (
  external_source, external_id, title, title_ko, artist, artist_ko,
  year_text, movement, period, medium, museum, country,
  short_description, short_description_ko, historical_context, historical_context_ko,
  image_url, source_url, image_license, is_public_domain
)
VALUES (
  'mmca',
  '10011',
  '작품 70-1',
  '작품 70-1',
  'KIM Chongyung',
  '김종영',
  '1970',
  NULL,
  '1970',
  '나무 · 44×37×20, 좌대: 4×51×36',
  '국립현대미술관',
  '대한민국',
  NULL,
  '〈작품 70-1〉은 사각형의 네 귀퉁이를 살짝 들어 올린 듯한 단순한 형태로 나무를 깎아 긴장감을 불어넣은 작품입니다.',
  NULL,
  NULL,
  NULL,
  'https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10011',
  '국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.',
  FALSE
)
ON CONFLICT (external_source, external_id)
DO UPDATE SET
  title = EXCLUDED.title,
  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),
  artist = EXCLUDED.artist,
  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),
  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),
  period = COALESCE(EXCLUDED.period, public.artworks.period),
  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),
  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),
  country = COALESCE(EXCLUDED.country, public.artworks.country),
  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),
  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),
  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),
  -- Never overwrite a verified reusable image_url with NULL.
  image_url = public.artworks.image_url;

COMMIT;
