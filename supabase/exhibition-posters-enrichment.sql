-- Exhibition poster/key-visual enrichment for the NORMAL app catalog.
-- Review, then paste into the Supabase SQL Editor. Do not apply from the app.
-- Does not change /demo UI. Shared catalog rows may gain verified KOGL posters.
-- Generated at: 2026-09-21T02:16:21.872Z
-- Korea calendar date: 2026-09-21
-- Coverage before: 0/38
-- Coverage after if applied: 7/38
-- Rows in this file: 7

BEGIN;
-- 2026년 한국 근대 거장전 유영국: 산은 내 안에 있다 · 서울시립미술관 서소문본관
-- 1000x1250 image/jpg 126276B
UPDATE public.exhibitions
SET
  image_url = 'https://culture.seoul.go.kr/cmmn/file/getImage.do?atchFileId=1d442b535cae430d8bce0aa89bc234ba',
  image_source_url = 'http://data.seoul.go.kr/dataList/OA-15486/S/1/datasetView.do',
  image_license = '공공누리 제1유형',
  image_reuse_status = 'kogl_type1',
  updated_at = now()
WHERE id = '25069b4c-8af2-40ab-afbc-4b6f260565cd'
  AND (
    image_url IS NULL
    OR image_reuse_status IS NULL
    OR image_reuse_status = 'none'
  );

-- 권병준: 내 마음속에 너는 · 서울시립 북서울미술관
-- 540x764 image/jpg 236438B
UPDATE public.exhibitions
SET
  image_url = 'https://culture.seoul.go.kr/cmmn/file/getImage.do?atchFileId=b719788b82ac44859e6fbcd9e8e58b89',
  image_source_url = 'http://data.seoul.go.kr/dataList/OA-15486/S/1/datasetView.do',
  image_license = '공공누리 제1유형',
  image_reuse_status = 'kogl_type1',
  updated_at = now()
WHERE id = '4f65de80-ee3c-4fad-b352-bc386f562154'
  AND (
    image_url IS NULL
    OR image_reuse_status IS NULL
    OR image_reuse_status = 'none'
  );

-- 마틴 파 : We Are Martin Parr · 서울시립 사진미술관
-- 1000x1415 image/jpg 239732B
UPDATE public.exhibitions
SET
  image_url = 'https://culture.seoul.go.kr/cmmn/file/getImage.do?atchFileId=1dde0d7d300d465f9e977d4aaf2fe0a2',
  image_source_url = 'http://data.seoul.go.kr/dataList/OA-15486/S/1/datasetView.do',
  image_license = '공공누리 제1유형',
  image_reuse_status = 'kogl_type1',
  updated_at = now()
WHERE id = '2d9576df-f914-402f-96bf-b038f283cea3'
  AND (
    image_url IS NULL
    OR image_reuse_status IS NULL
    OR image_reuse_status = 'none'
  );

-- 2026년 한국 대표 조각가전 조숙진: 지나가는 자리 · 서울시립 남서울미술관
-- 1000x1413 image/jpg 115082B
UPDATE public.exhibitions
SET
  image_url = 'https://culture.seoul.go.kr/cmmn/file/getImage.do?atchFileId=aed5b82f656b4da18eed358532b288ae',
  image_source_url = 'http://data.seoul.go.kr/dataList/OA-15486/S/1/datasetView.do',
  image_license = '공공누리 제1유형',
  image_reuse_status = 'kogl_type1',
  updated_at = now()
WHERE id = '4782798d-888d-4cbb-9138-f3eb53d3ea98'
  AND (
    image_url IS NULL
    OR image_reuse_status IS NULL
    OR image_reuse_status = 'none'
  );

-- 2026 타이틀 매치 오인환 vs. 장서영: 휴먼 에러 · 서울시립 북서울미술관
-- 540x675 image/jpg 270388B
UPDATE public.exhibitions
SET
  image_url = 'https://culture.seoul.go.kr/cmmn/file/getImage.do?atchFileId=ddd0a99f208a46c19f18368275621888',
  image_source_url = 'http://data.seoul.go.kr/dataList/OA-15486/S/1/datasetView.do',
  image_license = '공공누리 제1유형',
  image_reuse_status = 'kogl_type1',
  updated_at = now()
WHERE id = 'fb6392b1-ec1c-4fb7-b0bc-0bc507693abc'
  AND (
    image_url IS NULL
    OR image_reuse_status IS NULL
    OR image_reuse_status = 'none'
  );

-- 미디어 작가전 김희천: 두더지들 · 서울시립 서서울미술관
-- 1000x1249 image/jpg 118872B
UPDATE public.exhibitions
SET
  image_url = 'https://culture.seoul.go.kr/cmmn/file/getImage.do?atchFileId=8f9d4ee329554763b4b0ed830c6fdb30',
  image_source_url = 'http://data.seoul.go.kr/dataList/OA-15486/S/1/datasetView.do',
  image_license = '공공누리 제1유형',
  image_reuse_status = 'kogl_type1',
  updated_at = now()
WHERE id = '135bf2f9-d1ed-4a6b-926b-be4b0ec9aef5'
  AND (
    image_url IS NULL
    OR image_reuse_status IS NULL
    OR image_reuse_status = 'none'
  );

-- 오윤 · 서울시립 미술아카이브
-- 999x1414 image/jpg 552530B
UPDATE public.exhibitions
SET
  image_url = 'https://culture.seoul.go.kr/cmmn/file/getImage.do?atchFileId=a829a1c2820447f5aaa9047dc613eeea',
  image_source_url = 'http://data.seoul.go.kr/dataList/OA-15486/S/1/datasetView.do',
  image_license = '공공누리 제1유형',
  image_reuse_status = 'kogl_type1',
  updated_at = now()
WHERE id = 'c4b5ed25-deae-4f78-b308-9a8f14e49c3c'
  AND (
    image_url IS NULL
    OR image_reuse_status IS NULL
    OR image_reuse_status = 'none'
  );
COMMIT;
