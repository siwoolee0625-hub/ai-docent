-- Verified image-backed Korean works for the colonial and later periods.
-- Not applied. Does not delete rows and does not change schema.
-- A. No existing row is updated. The imageless 일제강점기/근현대 rows already
--    in the catalog (이상범 초동, 김환기 론도, 이영일 시골소녀, 고희동 자화상,
--    백남준 다다익선) stay metadata-only: artwork copyright or MMCA reuse
--    terms do not allow an image update.

-- B. New artworks. Each image URL returned HTTP 200 with an image body.

insert into public.artworks (
  external_source,
  external_id,
  title,
  title_ko,
  artist,
  artist_ko,
  year_text,
  movement,
  period,
  medium,
  museum,
  country,
  short_description,
  short_description_ko,
  historical_context,
  historical_context_ko,
  image_url,
  source_url,
  image_license,
  is_public_domain
)
select
  'commons',
  'An_Jung-sik_Seongjaesugan_(1911).jpg',
  'Seongjaesugan',
  null,
  'An Jung-sik',
  '안중식',
  '1911',
  null,
  '1911',
  null,
  null,
  '대한민국',
  'An Jung-sik painting dated 1911. The Commons record titles it Seongjaesugan.',
  '안중식의 1911년 그림입니다. 제목은 위키미디어 공용 기록의 표기 Seongjaesugan을 따릅니다.',
  null,
  null,
  'https://upload.wikimedia.org/wikipedia/commons/7/7f/An_Jung-sik_Seongjaesugan_%281911%29.jpg',
  'https://commons.wikimedia.org/wiki/File:An_Jung-sik_Seongjaesugan_(1911).jpg',
  'Public domain. Wikimedia Commons categories: CC-PD-Mark; Author died more than 70 years ago. Image credit: 한국저작권위원회 공유마당 (gongu.copyright.or.kr).',
  true
where not exists (
  select 1 from public.artworks
  where external_source = 'commons'
    and external_id = 'An_Jung-sik_Seongjaesugan_(1911).jpg'
);

insert into public.artworks (
  external_source,
  external_id,
  title,
  title_ko,
  artist,
  artist_ko,
  year_text,
  movement,
  period,
  medium,
  museum,
  country,
  short_description,
  short_description_ko,
  historical_context,
  historical_context_ko,
  image_url,
  source_url,
  image_license,
  is_public_domain
)
select
  'commons',
  'An_Jung-sik_Cheonboguyeo.jpg',
  'Cheonboguyeo',
  null,
  'An Jung-sik',
  '안중식',
  '1914',
  null,
  '1914',
  null,
  null,
  '대한민국',
  'An Jung-sik painting dated 1914. The Commons record titles it Cheonboguyeo.',
  '안중식의 1914년 그림입니다. 제목은 위키미디어 공용 기록의 표기 Cheonboguyeo를 따릅니다.',
  null,
  null,
  'https://upload.wikimedia.org/wikipedia/commons/0/06/An_Jung-sik_Cheonboguyeo.jpg',
  'https://commons.wikimedia.org/wiki/File:An_Jung-sik_Cheonboguyeo.jpg',
  'Public domain. Wikimedia Commons categories: CC-PD-Mark; Author died more than 70 years ago. Image credit: 한국저작권위원회 공유마당 (gongu.copyright.or.kr).',
  true
where not exists (
  select 1 from public.artworks
  where external_source = 'commons'
    and external_id = 'An_Jung-sik_Cheonboguyeo.jpg'
);

insert into public.artworks (
  external_source,
  external_id,
  title,
  title_ko,
  artist,
  artist_ko,
  year_text,
  movement,
  period,
  medium,
  museum,
  country,
  short_description,
  short_description_ko,
  historical_context,
  historical_context_ko,
  image_url,
  source_url,
  image_license,
  is_public_domain
)
select
  'cleveland',
  '2020.259',
  'Portrait of a Government Official',
  null,
  'Chae Yongshin',
  null,
  '1921',
  null,
  '1921',
  'Hanging scroll; ink and color on silk',
  'The Cleveland Museum of Art',
  '대한민국',
  'Hanging scroll painted in 1921 by Chae Yongshin (1850–1941). Cleveland Museum of Art 2020.259, Korea, Japanese colonial period.',
  'Chae Yongshin이 1921년에 그린 족자 초상입니다. 비단 위에 먹과 채색으로 그렸고, 클리블랜드 미술관이 CC0로 공개했습니다.',
  null,
  null,
  'https://openaccess-cdn.clevelandart.org/2020.259/2020.259_web.jpg',
  'https://clevelandart.org/art/2020.259',
  'CC0. Cleveland Museum of Art Open Access.',
  true
where not exists (
  select 1 from public.artworks
  where external_source = 'cleveland'
    and external_id = '2020.259'
);
