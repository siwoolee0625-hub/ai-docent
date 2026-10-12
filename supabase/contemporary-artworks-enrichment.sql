-- Contemporary image-backed enrichment. Not applied.
-- Does not delete rows and does not change schema.
-- A. Verified updates: none.
--    No existing artwork row matches these titles, artists, or source ids.
--    The imageless Korean row 백남준 다다익선 stays metadata-only.

-- B. New artworks. Each image URL below returned HTTP 200 with an image body.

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
  'Kryk2000.jpg',
  'Kryk',
  null,
  'Vitaly Dobrovolsky',
  null,
  '2000',
  null,
  '2000',
  'Painting',
  null,
  null,
  'Painting dated 2000 by Vitaly Dobrovolsky. The Commons file titles it Kryk and gives the dimensions 60 x 80 cm. The artist dedicated the file to the public domain.',
  'Vitaly Dobrovolsky가 2000년에 그린 그림입니다. 위키미디어 공용 파일의 제목은 Kryk이고, 크기는 60 × 80 cm입니다. 작가가 파일을 퍼블릭 도메인으로 공개했습니다.',
  null,
  null,
  'https://upload.wikimedia.org/wikipedia/commons/6/62/Kryk2000.jpg',
  'https://commons.wikimedia.org/wiki/File:Kryk2000.jpg',
  'Public domain. Wikimedia Commons template PD-self. The file page names Vitaly Dobrovolsky as author and source as own work.',
  true
where not exists (
  select 1 from public.artworks
  where external_source = 'commons'
    and external_id = 'Kryk2000.jpg'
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
  '2001 - ''Le Lys Noir'' - Marie-Claire Lefébure.JPG',
  'Le Lys Noir',
  null,
  'Marie-Claire Lefébure',
  null,
  '2001',
  null,
  '2001',
  'Watercolor',
  null,
  'France',
  'Watercolor painted in 2001 by Marie-Claire Lefébure. The file page titles it Le Lys Noir and releases the artist''s own file under CC BY 4.0 and GFDL.',
  'Marie-Claire Lefébure가 2001년에 그린 수채화입니다. 파일 페이지의 제목은 Le Lys Noir이고, 작가 본인의 파일을 CC BY 4.0과 GFDL로 공개했습니다.',
  null,
  null,
  'https://upload.wikimedia.org/wikipedia/commons/1/13/2001_-_%27Le_Lys_Noir%27_-_Marie-Claire_Lef%C3%A9bure.JPG',
  'https://commons.wikimedia.org/wiki/File:2001_-_%27Le_Lys_Noir%27_-_Marie-Claire_Lef%C3%A9bure.JPG',
  'CC BY 4.0. Also released under GFDL. Wikimedia Commons template self, source own work, author Marie-Claire Lefébure.',
  false
where not exists (
  select 1 from public.artworks
  where external_source = 'commons'
    and external_id = '2001 - ''Le Lys Noir'' - Marie-Claire Lefébure.JPG'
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
  '2001 - ''Le Renard'' - Marie-Claire Lefébure.JPG',
  'Le Renard',
  null,
  'Marie-Claire Lefébure',
  null,
  '2001',
  null,
  '2001',
  'Watercolor',
  null,
  'France',
  'Watercolor painted in 2001 by Marie-Claire Lefébure. The file page titles it Le Renard and releases the artist''s own file under CC BY 4.0 and GFDL.',
  'Marie-Claire Lefébure가 2001년에 그린 수채화입니다. 파일 페이지의 제목은 Le Renard이고, 작가 본인의 파일을 CC BY 4.0과 GFDL로 공개했습니다.',
  null,
  null,
  'https://upload.wikimedia.org/wikipedia/commons/1/1b/2001_-_%27Le_Renard%27_-_Marie-Claire_Lef%C3%A9bure.JPG',
  'https://commons.wikimedia.org/wiki/File:2001_-_%27Le_Renard%27_-_Marie-Claire_Lef%C3%A9bure.JPG',
  'CC BY 4.0. Also released under GFDL. Wikimedia Commons template self, source own work, author Marie-Claire Lefébure.',
  false
where not exists (
  select 1 from public.artworks
  where external_source = 'commons'
    and external_id = '2001 - ''Le Renard'' - Marie-Claire Lefébure.JPG'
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
  'Thomas Gatzemeier Altarbild Onolzheim 2002 Öl auf kaschierter Leinwand 7,14 m x 8,50 m.jpg',
  'Altarpiece, Onolzheim',
  null,
  'Thomas Gatzemeier',
  null,
  '2002',
  null,
  '2002',
  'Oil on laminated canvas',
  null,
  'Germany',
  'Altarpiece painted in 2002 by Thomas Gatzemeier for Onolzheim. Oil on laminated canvas, 7.14 m x 8.50 m. The artist released the file under CC BY-SA 3.0 Germany.',
  'Thomas Gatzemeier가 2002년에 오놀츠하임을 위해 그린 제단화입니다. 합지에 배접한 캔버스에 유채로 그렸고, 크기는 7.14 m × 8.50 m입니다. 작가가 파일을 CC BY-SA 3.0 독일로 공개했습니다.',
  null,
  null,
  'https://upload.wikimedia.org/wikipedia/commons/2/20/Thomas_Gatzemeier_Altarbild_Onolzheim_2002_%C3%96l_auf_kaschierter_Leinwand_7%2C14_m_x_8%2C50_m.jpg',
  'https://commons.wikimedia.org/wiki/File:Thomas_Gatzemeier_Altarbild_Onolzheim_2002_%C3%96l_auf_kaschierter_Leinwand_7,14_m_x_8,50_m.jpg',
  'CC BY-SA 3.0 Germany. Wikimedia Commons template self. Author and copyright holder named on the file page: Thomas Gatzemeier. Commons permission ticket 2013082410006384.',
  false
where not exists (
  select 1 from public.artworks
  where external_source = 'commons'
    and external_id = 'Thomas Gatzemeier Altarbild Onolzheim 2002 Öl auf kaschierter Leinwand 7,14 m x 8,50 m.jpg'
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
  'Graba'' schilderij Inferno canto 17.jpg',
  'Inferno, Canto 17',
  null,
  'Ignace Graba',
  null,
  '2003',
  null,
  '2003',
  'Painting',
  null,
  'Belgium',
  'Painting dated 2003 by Ignace Graba. The file page describes it as a painting of Inferno, canto 17, from La Divina Commedia. The artist released the file under CC BY-SA 3.0.',
  'Ignace Graba가 2003년에 그린 그림입니다. 파일 페이지는 단테의 신곡 지옥편 17곡을 그린 그림이라고 적고 있습니다. 작가가 파일을 CC BY-SA 3.0으로 공개했습니다.',
  null,
  null,
  'https://upload.wikimedia.org/wikipedia/commons/f/ff/Graba%27_schilderij_Inferno_canto_17.jpg',
  'https://commons.wikimedia.org/wiki/File:Graba%27_schilderij_Inferno_canto_17.jpg',
  'CC BY-SA 3.0. Also released under GFDL and earlier CC BY-SA versions. Wikimedia Commons template self, author Ignace Graba, source own work. Commons permission ticket 2009031610065183.',
  false
where not exists (
  select 1 from public.artworks
  where external_source = 'commons'
    and external_id = 'Graba'' schilderij Inferno canto 17.jpg'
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
  'Derringer and jj.jpg',
  'Derringer and Jessi James',
  null,
  'Tomasz Steifer',
  null,
  '2004',
  null,
  '2004',
  'Oil',
  null,
  'Poland',
  'Oil painting dated 2004 by Tomasz Steifer. The file description titles it Derringer and Jessi James. The artist released the file under CC BY 2.5, CC BY-SA 3.0, and GFDL.',
  'Tomasz Steifer가 2004년에 그린 유화입니다. 파일 설명의 제목은 Derringer and Jessi James입니다. 작가가 파일을 CC BY 2.5, CC BY-SA 3.0, GFDL로 공개했습니다.',
  null,
  null,
  'https://upload.wikimedia.org/wikipedia/commons/b/b1/Derringer_and_jj.jpg',
  'https://commons.wikimedia.org/wiki/File:Derringer_and_jj.jpg',
  'CC BY 2.5. Also released under CC BY-SA 3.0 and GFDL. Wikimedia Commons template self, source own work, author Tomasz Steifer, Gdansk.',
  false
where not exists (
  select 1 from public.artworks
  where external_source = 'commons'
    and external_id = 'Derringer and jj.jpg'
);
