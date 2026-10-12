-- Rolls back the Cleveland artist corrections applied from docs/cleveland-artist-audit.md.
-- Restores only rows that still have the corrected artist values.
-- A row that was never updated, or was edited again afterward, is left alone.
-- If any targeted row still has a non-original artist after these restores, the transaction aborts.

begin;

do $rollback$
declare
  restored integer := 0;
  n integer := 0;
  remaining integer := 0;
begin
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '48298e0d-4a47-4c00-92de-410778d567a4'
    and external_source = 'cleveland'
    and external_id = '127573'
    and artist = 'studio of Rembrandt van Rijn'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 48298e0d-4a47-4c00-92de-410778d567a4', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'a32c3ead-ac45-4c6e-8316-2b8836c787e3'
    and external_source = 'cleveland'
    and external_id = '122166'
    and artist = 'Jean-Honoré Fragonard'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for a32c3ead-ac45-4c6e-8316-2b8836c787e3', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '86b0aee1-1645-4dfa-a4af-cb9eeb1bbe1d'
    and external_source = 'cleveland'
    and external_id = '131819'
    and artist = 'Anthony van Dyck'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 86b0aee1-1645-4dfa-a4af-cb9eeb1bbe1d', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '1daca323-8e9b-42f8-8486-fa708eef910b'
    and external_source = 'cleveland'
    and external_id = '122348'
    and artist = 'Rembrandt van Rijn and Studio'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 1daca323-8e9b-42f8-8486-fa708eef910b', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '6fc88e83-eb1d-4961-941c-8cdbfba2e927'
    and external_source = 'cleveland'
    and external_id = '135299'
    and artist = 'Vincent van Gogh'
    and artist_ko = '빈센트 반 고흐';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 6fc88e83-eb1d-4961-941c-8cdbfba2e927', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'f3c99faf-7729-4165-a3d8-259220319de0'
    and external_source = 'cleveland'
    and external_id = '134620'
    and artist = 'Titian and Workshop'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for f3c99faf-7729-4165-a3d8-259220319de0', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '492ec40c-36a2-45a0-907d-ec5f905b924d'
    and external_source = 'cleveland'
    and external_id = '143195'
    and artist = 'follower of Rembrandt van Rijn'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 492ec40c-36a2-45a0-907d-ec5f905b924d', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'e9dc6745-a145-4738-8b2b-b7c5c251c4c2'
    and external_source = 'cleveland'
    and external_id = '142298'
    and artist = 'Jean-Auguste-Dominique Ingres'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for e9dc6745-a145-4738-8b2b-b7c5c251c4c2', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'ee3c2399-736f-4360-9e06-66ebd78f8d80'
    and external_source = 'cleveland'
    and external_id = '141932'
    and artist = 'Alessandro Algardi'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for ee3c2399-736f-4360-9e06-66ebd78f8d80', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '4c7253d3-d726-4a22-b9fd-3a7bb1a3bd86'
    and external_source = 'cleveland'
    and external_id = '127746'
    and artist = 'workshop of Jacopo Tintoretto'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 4c7253d3-d726-4a22-b9fd-3a7bb1a3bd86', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'a4c04569-922d-4d55-9008-c94805c2abad'
    and external_source = 'cleveland'
    and external_id = '118159'
    and artist = 'Pierre-Auguste Renoir'
    and artist_ko = '피에르 오귀스트 르누아르';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for a4c04569-922d-4d55-9008-c94805c2abad', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '6d590b81-83a4-4478-bbf4-25065f3b7f68'
    and external_source = 'cleveland'
    and external_id = '135336'
    and artist = 'Édouard Manet'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 6d590b81-83a4-4478-bbf4-25065f3b7f68', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '6cac161d-1dad-42a3-94b5-303f1119fd2f'
    and external_source = 'cleveland'
    and external_id = '95291'
    and artist = 'attributed to The Group of Cleveland 16.1061'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 6cac161d-1dad-42a3-94b5-303f1119fd2f', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'a7a7502c-9bad-429e-b0d0-f037871d3ec0'
    and external_source = 'cleveland'
    and external_id = '119697'
    and artist = 'Édouard Manet'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for a7a7502c-9bad-429e-b0d0-f037871d3ec0', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '4353413f-56eb-4816-bcc6-97896cf7b24e'
    and external_source = 'cleveland'
    and external_id = '519604'
    and artist = 'Seifū Yohei III'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 4353413f-56eb-4816-bcc6-97896cf7b24e', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'f0f88598-c5c7-494b-b00a-7267b668e7cf'
    and external_source = 'cleveland'
    and external_id = '519605'
    and artist = 'Seifū Yohei III'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for f0f88598-c5c7-494b-b00a-7267b668e7cf', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '908f3ea4-4d97-43c3-b5dc-2f7b5091a72e'
    and external_source = 'cleveland'
    and external_id = '519606'
    and artist = 'Seifū Yohei III'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 908f3ea4-4d97-43c3-b5dc-2f7b5091a72e', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'd56d4b1b-e183-4277-a3a0-ec3d207bb769'
    and external_source = 'cleveland'
    and external_id = '147017'
    and artist = 'John Constable'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for d56d4b1b-e183-4277-a3a0-ec3d207bb769', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'e77ba0d3-140c-43af-81f6-eff35c1f17dc'
    and external_source = 'cleveland'
    and external_id = '97999'
    and artist = 'Derby Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for e77ba0d3-140c-43af-81f6-eff35c1f17dc', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '43e85939-1b20-4932-93fc-29104cf8d474'
    and external_source = 'cleveland'
    and external_id = '97998'
    and artist = 'Derby Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 43e85939-1b20-4932-93fc-29104cf8d474', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '18c93f9f-501a-4ed0-a5f4-e82d393e87d4'
    and external_source = 'cleveland'
    and external_id = '141290'
    and artist = 'Saint Cloud Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 18c93f9f-501a-4ed0-a5f4-e82d393e87d4', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '72209c78-b8f9-4cd7-970b-2192c9afa9c9'
    and external_source = 'cleveland'
    and external_id = '125207'
    and artist = 'Saint Cloud Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 72209c78-b8f9-4cd7-970b-2192c9afa9c9', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '2479f12a-cf98-42cd-839d-f1b22805e559'
    and external_source = 'cleveland'
    and external_id = '129386'
    and artist = 'El Greco'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 2479f12a-cf98-42cd-839d-f1b22805e559', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'cb27aba2-6d7b-4056-8318-d3e0f066b443'
    and external_source = 'cleveland'
    and external_id = '135371'
    and artist = 'Piet Mondrian'
    and artist_ko = '피에트 몬드리안';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for cb27aba2-6d7b-4056-8318-d3e0f066b443', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '37e601f5-8947-4bf4-8f84-5b2b17a88559'
    and external_source = 'cleveland'
    and external_id = '143278'
    and artist = 'Piet Mondrian'
    and artist_ko = '피에트 몬드리안';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 37e601f5-8947-4bf4-8f84-5b2b17a88559', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '3c79595d-149c-482c-9784-735ba5543a07'
    and external_source = 'cleveland'
    and external_id = '147523'
    and artist = 'imitator of Eugène Delacroix'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 3c79595d-149c-482c-9784-735ba5543a07', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '6642a39c-c36b-485f-9f44-dd4b4bb09729'
    and external_source = 'cleveland'
    and external_id = '138448'
    and artist = 'Saint Cloud Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 6642a39c-c36b-485f-9f44-dd4b4bb09729', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '72fb1a7e-0c10-489f-9bcc-24a238b42aff'
    and external_source = 'cleveland'
    and external_id = '138451'
    and artist = 'Saint Cloud Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 72fb1a7e-0c10-489f-9bcc-24a238b42aff', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '473823ef-4ace-48a5-9f41-91a75831e927'
    and external_source = 'cleveland'
    and external_id = '123676'
    and artist = 'Vincennes Porcelain Manufactory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 473823ef-4ace-48a5-9f41-91a75831e927', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '2200ad0d-7316-4bca-8a6d-a98f9da54433'
    and external_source = 'cleveland'
    and external_id = '129888'
    and artist = 'attributed to Louis-Denis Armand'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 2200ad0d-7316-4bca-8a6d-a98f9da54433', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '9e726026-b492-4e84-9b70-cdd214b6ec23'
    and external_source = 'cleveland'
    and external_id = '126717'
    and artist = 'Sèvres Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 9e726026-b492-4e84-9b70-cdd214b6ec23', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'b1b75c56-ecdf-47f1-b181-9f2ed91b066d'
    and external_source = 'cleveland'
    and external_id = '128315'
    and artist = 'Josiah Wedgwood and Sons'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for b1b75c56-ecdf-47f1-b181-9f2ed91b066d', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '5caade99-c823-477a-9b7e-ce1c92aa8716'
    and external_source = 'cleveland'
    and external_id = '146749'
    and artist = 'Saint Cloud Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 5caade99-c823-477a-9b7e-ce1c92aa8716', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'ad158119-5a09-452e-8709-c9e0e358927f'
    and external_source = 'cleveland'
    and external_id = '141276'
    and artist = 'Chantilly Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for ad158119-5a09-452e-8709-c9e0e358927f', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'bce8f5a4-a621-4559-b797-486cf1e0a7bf'
    and external_source = 'cleveland'
    and external_id = '145463'
    and artist = 'Orazio Gentileschi'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for bce8f5a4-a621-4559-b797-486cf1e0a7bf', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '585765aa-7d02-4d55-bee1-b09b7a6f4888'
    and external_source = 'cleveland'
    and external_id = '172659'
    and artist = 'Edgar Degas'
    and artist_ko = '에드가 드가';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 585765aa-7d02-4d55-bee1-b09b7a6f4888', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '6e52a548-d200-4d74-8a6d-8e4356c20326'
    and external_source = 'cleveland'
    and external_id = '135661'
    and artist = 'Peter Paul Rubens and Workshop'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 6e52a548-d200-4d74-8a6d-8e4356c20326', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'f183a9bd-172f-4b56-93a7-eaeab0956680'
    and external_source = 'cleveland'
    and external_id = '106088'
    and artist = 'Winslow Homer'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for f183a9bd-172f-4b56-93a7-eaeab0956680', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '0d0072ca-9804-47b6-9074-f2b0daeb2a74'
    and external_source = 'cleveland'
    and external_id = '128392'
    and artist = 'Camille Pissarro'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 0d0072ca-9804-47b6-9074-f2b0daeb2a74', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '7064ee9d-08b6-4db8-b80f-5821d685e1ba'
    and external_source = 'cleveland'
    and external_id = '146023'
    and artist = 'Piet Mondrian'
    and artist_ko = '피에트 몬드리안';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 7064ee9d-08b6-4db8-b80f-5821d685e1ba', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'ca54b9f9-73bc-45b9-b0c6-17c8eb4c8b23'
    and external_source = 'cleveland'
    and external_id = '124734'
    and artist = 'Orléans Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for ca54b9f9-73bc-45b9-b0c6-17c8eb4c8b23', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '186a5f55-cd92-4aa4-b518-12e0b5888b0b'
    and external_source = 'cleveland'
    and external_id = '142470'
    and artist = 'after a design by François Boucher'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 186a5f55-cd92-4aa4-b518-12e0b5888b0b', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'a234f5a7-5da8-455a-88bd-cc99a6ffeadf'
    and external_source = 'cleveland'
    and external_id = '142469'
    and artist = 'after a design by François Boucher'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for a234f5a7-5da8-455a-88bd-cc99a6ffeadf', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '6a9ba72c-2d21-497c-b444-2434d3a3311a'
    and external_source = 'cleveland'
    and external_id = '124388'
    and artist = 'Bow Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 6a9ba72c-2d21-497c-b444-2434d3a3311a', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'b31ac825-ff87-40af-a75a-c21b15dc915a'
    and external_source = 'cleveland'
    and external_id = '124403'
    and artist = 'Bow Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for b31ac825-ff87-40af-a75a-c21b15dc915a', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '78181ce7-35dd-4db1-9044-1b1f0f741ab5'
    and external_source = 'cleveland'
    and external_id = '97972'
    and artist = 'Bristol Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 78181ce7-35dd-4db1-9044-1b1f0f741ab5', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'f0538304-af69-4ce8-b2ac-61af89ff218f'
    and external_source = 'cleveland'
    and external_id = '125723'
    and artist = 'Chantilly Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for f0538304-af69-4ce8-b2ac-61af89ff218f', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '633901c8-0a49-4660-b00a-356c0e4716f0'
    and external_source = 'cleveland'
    and external_id = '97973'
    and artist = 'Bristol Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 633901c8-0a49-4660-b00a-356c0e4716f0', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '5d8e0477-5fb2-491c-bd23-6e938bf13a70'
    and external_source = 'cleveland'
    and external_id = '97974'
    and artist = 'Bristol Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 5d8e0477-5fb2-491c-bd23-6e938bf13a70', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'fabbf4b9-f569-4371-bc0d-5ed395df24f4'
    and external_source = 'cleveland'
    and external_id = '136532'
    and artist = 'after a design by François Boucher'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for fabbf4b9-f569-4371-bc0d-5ed395df24f4', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '9c41278c-d88b-4ab5-b43a-65ef3d226e24'
    and external_source = 'cleveland'
    and external_id = '151498'
    and artist = 'Chantilly Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 9c41278c-d88b-4ab5-b43a-65ef3d226e24', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '8e6aff05-4292-408f-bb02-3ca6d9519f17'
    and external_source = 'cleveland'
    and external_id = '97971'
    and artist = 'Bristol Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 8e6aff05-4292-408f-bb02-3ca6d9519f17', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'dd8d3b01-d64e-4f38-8917-b035aead686f'
    and external_source = 'cleveland'
    and external_id = '74228'
    and artist = 'Camille Pissarro'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for dd8d3b01-d64e-4f38-8917-b035aead686f', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '94661b4f-74bb-4ac6-8d2d-304b3f3983f4'
    and external_source = 'cleveland'
    and external_id = '448370'
    and artist = 'Seifū Yohei III'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 94661b4f-74bb-4ac6-8d2d-304b3f3983f4', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'e75e460e-2a16-4052-837d-ff9b42cae145'
    and external_source = 'cleveland'
    and external_id = '125104'
    and artist = 'Edgar Degas'
    and artist_ko = '에드가 드가';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for e75e460e-2a16-4052-837d-ff9b42cae145', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'bb3cb9b4-6cd2-446a-832f-e2c5278bb18d'
    and external_source = 'cleveland'
    and external_id = '95272'
    and artist = 'Claude Monet'
    and artist_ko = '클로드 모네';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for bb3cb9b4-6cd2-446a-832f-e2c5278bb18d', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '0e1398ab-4b04-49f4-a44e-5d63b96c7114'
    and external_source = 'cleveland'
    and external_id = '520329'
    and artist = 'Seifū Yohei III'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 0e1398ab-4b04-49f4-a44e-5d63b96c7114', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '532a8a92-abf3-49f7-92d0-b6b8c604e958'
    and external_source = 'cleveland'
    and external_id = '152003'
    and artist = 'Chelsea Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 532a8a92-abf3-49f7-92d0-b6b8c604e958', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '9a8789d2-a20f-4c61-acb1-a4f60622c0b3'
    and external_source = 'cleveland'
    and external_id = '447826'
    and artist = 'Seifū Yohei III'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 9a8789d2-a20f-4c61-acb1-a4f60622c0b3', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '0e7d4bb5-1e90-4a06-b3f2-e638d2673f77'
    and external_source = 'cleveland'
    and external_id = '149410'
    and artist = 'Paul Gauguin'
    and artist_ko = '폴 고갱';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 0e7d4bb5-1e90-4a06-b3f2-e638d2673f77', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '4f6ffe81-e05b-467a-8446-28b769df3bb9'
    and external_source = 'cleveland'
    and external_id = '141287'
    and artist = 'Saint Cloud Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 4f6ffe81-e05b-467a-8446-28b769df3bb9', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '91575128-e20b-41ce-ab9e-8a77d4fd8c76'
    and external_source = 'cleveland'
    and external_id = '140078'
    and artist = 'Jean Baptiste Camille Corot'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 91575128-e20b-41ce-ab9e-8a77d4fd8c76', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '408fd826-e02b-40a6-99bf-0cf4b6879777'
    and external_source = 'cleveland'
    and external_id = '137331'
    and artist = 'Jacob van Ruisdael'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 408fd826-e02b-40a6-99bf-0cf4b6879777', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'a0f844a8-95a7-4b3a-a597-14bc8847fc14'
    and external_source = 'cleveland'
    and external_id = '143234'
    and artist = 'Jacob van Ruisdael'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for a0f844a8-95a7-4b3a-a597-14bc8847fc14', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'a607cb4d-e786-4f72-8dba-ab2571613f8b'
    and external_source = 'cleveland'
    and external_id = '138430'
    and artist = 'Jean Baptiste Camille Corot'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for a607cb4d-e786-4f72-8dba-ab2571613f8b', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '8295470a-d472-4642-8e03-ac26d740a80f'
    and external_source = 'cleveland'
    and external_id = '125234'
    and artist = 'Claude Monet'
    and artist_ko = '클로드 모네';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 8295470a-d472-4642-8e03-ac26d740a80f', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '0c6b81f7-136e-414d-a87f-dfd70d47c9c9'
    and external_source = 'cleveland'
    and external_id = '143602'
    and artist = 'Jacob van Ruisdael'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 0c6b81f7-136e-414d-a87f-dfd70d47c9c9', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'ea66b9b9-15f6-4127-9c2a-569098e2cc4e'
    and external_source = 'cleveland'
    and external_id = '138369'
    and artist = 'Eugène Delacroix'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for ea66b9b9-15f6-4127-9c2a-569098e2cc4e', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'b083af7d-777e-4e15-8c19-3e1e64c29645'
    and external_source = 'cleveland'
    and external_id = '137259'
    and artist = 'Gustave Courbet'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for b083af7d-777e-4e15-8c19-3e1e64c29645', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '35f85833-a9a7-4b4e-93d1-c946af6d7af1'
    and external_source = 'cleveland'
    and external_id = '135185'
    and artist = 'Paul Cezanne'
    and artist_ko = '폴 세잔';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 35f85833-a9a7-4b4e-93d1-c946af6d7af1', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '98a228b8-b1bb-4e3b-81eb-7ec92123b8bd'
    and external_source = 'cleveland'
    and external_id = '108555'
    and artist = 'Nicolas Poussin'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 98a228b8-b1bb-4e3b-81eb-7ec92123b8bd', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '3c077ffd-1adb-4028-a599-d8ca605b17d3'
    and external_source = 'cleveland'
    and external_id = '123679'
    and artist = 'Saint Cloud Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 3c077ffd-1adb-4028-a599-d8ca605b17d3', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'fa6a9366-5ae0-497b-b015-f438da221c7e'
    and external_source = 'cleveland'
    and external_id = '97997'
    and artist = 'Derby Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for fa6a9366-5ae0-497b-b015-f438da221c7e', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '703a80c5-e7db-46dc-be09-8460f57da92c'
    and external_source = 'cleveland'
    and external_id = '130499'
    and artist = 'Sèvres Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 703a80c5-e7db-46dc-be09-8460f57da92c', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '528963bb-0608-479c-b4cf-3940c92d9a5f'
    and external_source = 'cleveland'
    and external_id = '137099'
    and artist = 'Vincennes Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 528963bb-0608-479c-b4cf-3940c92d9a5f', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'fd6d149b-7dd1-4726-a7f0-84bd90359c5c'
    and external_source = 'cleveland'
    and external_id = '97957'
    and artist = 'Chelsea Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for fd6d149b-7dd1-4726-a7f0-84bd90359c5c', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '11236409-1730-415c-9baf-7ab86675b421'
    and external_source = 'cleveland'
    and external_id = '141168'
    and artist = 'Gustave Courbet'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 11236409-1730-415c-9baf-7ab86675b421', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'e09610b8-659d-4ec4-b2e3-705bbc52c849'
    and external_source = 'cleveland'
    and external_id = '135238'
    and artist = 'Edgar Degas'
    and artist_ko = '에드가 드가';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for e09610b8-659d-4ec4-b2e3-705bbc52c849', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '22357827-ae7f-4698-8999-9673bd21049c'
    and external_source = 'cleveland'
    and external_id = '101706'
    and artist = 'circle of Domenego da Venezia'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 22357827-ae7f-4698-8999-9673bd21049c', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '1741fd50-81ac-47ac-956f-ec870fd84e96'
    and external_source = 'cleveland'
    and external_id = '128834'
    and artist = 'Meissen Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 1741fd50-81ac-47ac-956f-ec870fd84e96', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '26e07156-3afa-4acc-8852-4e340ae184bd'
    and external_source = 'cleveland'
    and external_id = '138441'
    and artist = 'Arras Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 26e07156-3afa-4acc-8852-4e340ae184bd', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '4d78821d-d234-4b87-bfc2-3b1f1098d7f2'
    and external_source = 'cleveland'
    and external_id = '141275'
    and artist = 'Chantilly Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 4d78821d-d234-4b87-bfc2-3b1f1098d7f2', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '94a83652-835d-42dd-be17-92ca595753f9'
    and external_source = 'cleveland'
    and external_id = '155795'
    and artist = 'Kamisaka Sekka'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 94a83652-835d-42dd-be17-92ca595753f9', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '9f0d0a0a-cd88-473b-b951-197c76f7dd04'
    and external_source = 'cleveland'
    and external_id = '124078'
    and artist = 'Jean Baptiste Camille Corot'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 9f0d0a0a-cd88-473b-b951-197c76f7dd04', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '0691a3ef-3780-43b6-8923-7f58fa394310'
    and external_source = 'cleveland'
    and external_id = '99259'
    and artist = 'Josiah Wedgwood and Sons'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 0691a3ef-3780-43b6-8923-7f58fa394310', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '94af6b88-5049-49ba-8831-57b1ad568126'
    and external_source = 'cleveland'
    and external_id = '124089'
    and artist = 'Rembrandt van Rijn and Studio'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 94af6b88-5049-49ba-8831-57b1ad568126', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'eb1d5935-4d62-4263-87b5-a968e230698a'
    and external_source = 'cleveland'
    and external_id = '125895'
    and artist = 'Frans Hals'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for eb1d5935-4d62-4263-87b5-a968e230698a', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '52805cce-29a6-41cb-be31-b8c0d69c0681'
    and external_source = 'cleveland'
    and external_id = '109507'
    and artist = 'Paolo Veronese'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 52805cce-29a6-41cb-be31-b8c0d69c0681', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '8687c66e-7f28-4a02-8bf7-60e0849c738b'
    and external_source = 'cleveland'
    and external_id = '123490'
    and artist = 'Francisco de Goya'
    and artist_ko = '프란시스코 고야';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 8687c66e-7f28-4a02-8bf7-60e0849c738b', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '62d73c6c-193f-4dd4-896f-cc60d30d5086'
    and external_source = 'cleveland'
    and external_id = '145999'
    and artist = 'Thomas Gainsborough'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 62d73c6c-193f-4dd4-896f-cc60d30d5086', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '4f45f4f7-8af7-44d2-8372-9d934251847b'
    and external_source = 'cleveland'
    and external_id = '142311'
    and artist = 'Anton Raphael Mengs'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 4f45f4f7-8af7-44d2-8372-9d934251847b', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '576a89bf-1c1c-43ce-aa8f-bd7beb99f2fb'
    and external_source = 'cleveland'
    and external_id = '125247'
    and artist = 'Peter Paul Rubens'
    and artist_ko = '페테르 파울 루벤스';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 576a89bf-1c1c-43ce-aa8f-bd7beb99f2fb', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'aac36ab1-e726-42fd-bea4-7b6f8a025308'
    and external_source = 'cleveland'
    and external_id = '160289'
    and artist = 'John Singer Sargent'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for aac36ab1-e726-42fd-bea4-7b6f8a025308', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '77d33020-1321-4222-b384-97e9bec2ec84'
    and external_source = 'cleveland'
    and external_id = '122344'
    and artist = 'Gainsborough Dupont'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 77d33020-1321-4222-b384-97e9bec2ec84', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'ea5c5621-d911-43e0-b6d9-8c62827a703e'
    and external_source = 'cleveland'
    and external_id = '124080'
    and artist = 'Thomas Gainsborough'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for ea5c5621-d911-43e0-b6d9-8c62827a703e', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'c4d081d4-19f5-47fd-a08e-ca718f368b1a'
    and external_source = 'cleveland'
    and external_id = '141549'
    and artist = 'Diego Velázquez'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for c4d081d4-19f5-47fd-a08e-ca718f368b1a', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '8a616598-4001-450a-8e12-2b93fac804e3'
    and external_source = 'cleveland'
    and external_id = '160885'
    and artist = 'Frans Hals'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 8a616598-4001-450a-8e12-2b93fac804e3', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '0ce4857a-f279-436a-b574-abb7200c923f'
    and external_source = 'cleveland'
    and external_id = '138447'
    and artist = 'Saint Cloud Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 0ce4857a-f279-436a-b574-abb7200c923f', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '6bfd7ee7-1815-48bd-9590-3f9ef36f3b94'
    and external_source = 'cleveland'
    and external_id = '138446'
    and artist = 'Saint Cloud Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 6bfd7ee7-1815-48bd-9590-3f9ef36f3b94', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'c8894825-eaec-4a1e-a12c-4d443039aa76'
    and external_source = 'cleveland'
    and external_id = '138449'
    and artist = 'Saint Cloud Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for c8894825-eaec-4a1e-a12c-4d443039aa76', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '5ff7a780-96c4-4941-9590-8eaf69e7d01b'
    and external_source = 'cleveland'
    and external_id = '142466'
    and artist = 'Mennecy Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 5ff7a780-96c4-4941-9590-8eaf69e7d01b', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '0a4f137b-1e46-4904-bb78-4efbf5cef858'
    and external_source = 'cleveland'
    and external_id = '117714'
    and artist = 'Worcester Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 0a4f137b-1e46-4904-bb78-4efbf5cef858', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '8244362f-2e47-4d80-9d40-0400f90b7521'
    and external_source = 'cleveland'
    and external_id = '95263'
    and artist = 'imitator of Joseph Mallord William Turner'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 8244362f-2e47-4d80-9d40-0400f90b7521', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '66afad5b-1472-4420-942d-9ba99dba6fa0'
    and external_source = 'cleveland'
    and external_id = '128072'
    and artist = 'Berthe Morisot'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 66afad5b-1472-4420-942d-9ba99dba6fa0', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'b3a79cfe-5862-4468-96a9-97cc5bc9e4ca'
    and external_source = 'cleveland'
    and external_id = '146752'
    and artist = 'Jean-François Millet'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for b3a79cfe-5862-4468-96a9-97cc5bc9e4ca', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '0aa8a7a8-53ff-47ad-b3d6-a58ec2d54ce5'
    and external_source = 'cleveland'
    and external_id = '152006'
    and artist = 'Thomas Gainsborough'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 0aa8a7a8-53ff-47ad-b3d6-a58ec2d54ce5', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '2cfb72ac-12aa-4e3a-bada-fcb23816f1b2'
    and external_source = 'cleveland'
    and external_id = '121188'
    and artist = 'Pierre-Auguste Renoir'
    and artist_ko = '피에르 오귀스트 르누아르';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 2cfb72ac-12aa-4e3a-bada-fcb23816f1b2', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '10806ba4-d605-4a82-be8c-6e346eafcdab'
    and external_source = 'cleveland'
    and external_id = '120286'
    and artist = 'Pierre-Auguste Renoir'
    and artist_ko = '피에르 오귀스트 르누아르';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 10806ba4-d605-4a82-be8c-6e346eafcdab', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'b9185916-cf93-425d-ad8b-bdbaef381add'
    and external_source = 'cleveland'
    and external_id = '144588'
    and artist = 'Francisco de Goya'
    and artist_ko = '프란시스코 고야';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for b9185916-cf93-425d-ad8b-bdbaef381add', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '64cd2d36-fd47-439b-a8c8-933e580f611b'
    and external_source = 'cleveland'
    and external_id = '136760'
    and artist = 'Alfred Sisley'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 64cd2d36-fd47-439b-a8c8-933e580f611b', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '97157621-bea9-4076-b92b-848154f5493e'
    and external_source = 'cleveland'
    and external_id = '447103'
    and artist = 'Seifū Yohei II'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 97157621-bea9-4076-b92b-848154f5493e', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'bf26279d-fa46-4118-ad96-bc992b2b1b7f'
    and external_source = 'cleveland'
    and external_id = '447836'
    and artist = 'Seifū Yohei III'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for bf26279d-fa46-4118-ad96-bc992b2b1b7f', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '4e28c7fc-1c12-4aad-af56-c0d5d73b46b0'
    and external_source = 'cleveland'
    and external_id = '299445'
    and artist = 'Seifū Yohei IV'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 4e28c7fc-1c12-4aad-af56-c0d5d73b46b0', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'e1e2fbe6-364f-4a13-a673-a6fae972025b'
    and external_source = 'cleveland'
    and external_id = '130391'
    and artist = 'Claude Monet'
    and artist_ko = '클로드 모네';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for e1e2fbe6-364f-4a13-a673-a6fae972025b', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '0a909666-8d96-4b6f-98a7-acc1dd34ed6d'
    and external_source = 'cleveland'
    and external_id = '135265'
    and artist = 'Edgar Degas'
    and artist_ko = '에드가 드가';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 0a909666-8d96-4b6f-98a7-acc1dd34ed6d', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'd64ac652-a33c-4542-8989-4f720ec52fb7'
    and external_source = 'cleveland'
    and external_id = '135512'
    and artist = 'Georges Seurat'
    and artist_ko = '조르주 쇠라';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for d64ac652-a33c-4542-8989-4f720ec52fb7', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '7114088a-9b6a-45bc-9686-7dad05db9142'
    and external_source = 'cleveland'
    and external_id = '151517'
    and artist = 'Peter Paul Rubens'
    and artist_ko = '페테르 파울 루벤스';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 7114088a-9b6a-45bc-9686-7dad05db9142', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '42e09a01-736a-49d8-8ff0-60361a3e724a'
    and external_source = 'cleveland'
    and external_id = '447765'
    and artist = 'Seifū Yohei III'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 42e09a01-736a-49d8-8ff0-60361a3e724a', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '950bd4c0-cc08-4f9c-8291-d1c4c45b9d1b'
    and external_source = 'cleveland'
    and external_id = '447713'
    and artist = 'Seifū Yohei IV'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 950bd4c0-cc08-4f9c-8291-d1c4c45b9d1b', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '14d41086-4ddf-4620-bbe1-912dd6f2df8b'
    and external_source = 'cleveland'
    and external_id = '123682'
    and artist = 'Chantilly Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 14d41086-4ddf-4620-bbe1-912dd6f2df8b', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'f868a432-2ba0-4472-94fd-86c4d961b336'
    and external_source = 'cleveland'
    and external_id = '149406'
    and artist = 'Nonomura Ninsei'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for f868a432-2ba0-4472-94fd-86c4d961b336', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '50914bdd-7c50-45a8-a2ac-7068dd2e1011'
    and external_source = 'cleveland'
    and external_id = '98627'
    and artist = 'Auguste Rodin'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 50914bdd-7c50-45a8-a2ac-7068dd2e1011', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '8d0af69f-fbc3-49ee-aa14-2861d13c2217'
    and external_source = 'cleveland'
    and external_id = '127572'
    and artist = 'Paolo Veronese and Workshop'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 8d0af69f-fbc3-49ee-aa14-2861d13c2217', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'a85e33ec-70e0-4c60-a6eb-d0c57929c520'
    and external_source = 'cleveland'
    and external_id = '135480'
    and artist = 'Pierre-Auguste Renoir'
    and artist_ko = '피에르 오귀스트 르누아르';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for a85e33ec-70e0-4c60-a6eb-d0c57929c520', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '6624db07-1425-4cc9-8af3-e2ed0594f8ac'
    and external_source = 'cleveland'
    and external_id = '124040'
    and artist = 'Winslow Homer'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 6624db07-1425-4cc9-8af3-e2ed0594f8ac', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '7a136e81-7cfc-47cb-b464-2cd547a6080c'
    and external_source = 'cleveland'
    and external_id = '135173'
    and artist = 'Paul Cezanne'
    and artist_ko = '폴 세잔';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 7a136e81-7cfc-47cb-b464-2cd547a6080c', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'd37811a7-22c3-4af5-b57b-3173f59e8127'
    and external_source = 'cleveland'
    and external_id = '122351'
    and artist = 'Joseph Mallord William Turner'
    and artist_ko = 'J. M. W. 터너';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for d37811a7-22c3-4af5-b57b-3173f59e8127', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '0e0153f2-f1d2-4ef3-872b-4fade7b9c052'
    and external_source = 'cleveland'
    and external_id = '123168'
    and artist = 'Paul Gauguin'
    and artist_ko = '폴 고갱';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 0e0153f2-f1d2-4ef3-872b-4fade7b9c052', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '2fac5857-c5c7-4464-a997-d103e0c83bd6'
    and external_source = 'cleveland'
    and external_id = '148758'
    and artist = 'Caravaggio'
    and artist_ko = '카라바조';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 2fac5857-c5c7-4464-a997-d103e0c83bd6', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'cdb96ada-a0c1-45df-aba6-4ce9e99ab26a'
    and external_source = 'cleveland'
    and external_id = '150389'
    and artist = 'Nicolas Poussin'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for cdb96ada-a0c1-45df-aba6-4ce9e99ab26a', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '4dff6d13-e465-44f7-9a12-441263a68958'
    and external_source = 'cleveland'
    and external_id = '108541'
    and artist = 'El Greco'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 4dff6d13-e465-44f7-9a12-441263a68958', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'c6e33314-f156-485f-985b-1e1202372449'
    and external_source = 'cleveland'
    and external_id = '125249'
    and artist = 'Vincent van Gogh'
    and artist_ko = '빈센트 반 고흐';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for c6e33314-f156-485f-985b-1e1202372449', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'd88576df-6598-4b8f-8789-92c740369de1'
    and external_source = 'cleveland'
    and external_id = '148297'
    and artist = 'Paul Gauguin'
    and artist_ko = '폴 고갱';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for d88576df-6598-4b8f-8789-92c740369de1', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '0a7a8156-41bb-49ef-8ea8-7969905b8266'
    and external_source = 'cleveland'
    and external_id = '155626'
    and artist = 'Camille Pissarro'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 0a7a8156-41bb-49ef-8ea8-7969905b8266', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '0368d41a-ba07-496f-a558-62d05c88be57'
    and external_source = 'cleveland'
    and external_id = '115405'
    and artist = 'Paul Cezanne'
    and artist_ko = '폴 세잔';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 0368d41a-ba07-496f-a558-62d05c88be57', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'ab0fc7c9-6b78-4ec3-ae41-213aa3fb20f7'
    and external_source = 'cleveland'
    and external_id = '128371'
    and artist = 'Jean Baptiste Camille Corot'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for ab0fc7c9-6b78-4ec3-ae41-213aa3fb20f7', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '6ffc3982-00ba-4d46-a8b9-c72b3a5590bd'
    and external_source = 'cleveland'
    and external_id = '135382'
    and artist = 'Claude Monet'
    and artist_ko = '클로드 모네';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 6ffc3982-00ba-4d46-a8b9-c72b3a5590bd', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'bc41995a-9cd6-4fae-a3b7-62f3a589d72c'
    and external_source = 'cleveland'
    and external_id = '130392'
    and artist = 'Nicolas Poussin'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for bc41995a-9cd6-4fae-a3b7-62f3a589d72c', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'e5f612ad-9c55-4130-9230-7bfc5eb1c27c'
    and external_source = 'cleveland'
    and external_id = '135310'
    and artist = 'Vincent van Gogh'
    and artist_ko = '빈센트 반 고흐';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for e5f612ad-9c55-4130-9230-7bfc5eb1c27c', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '4ce262cf-2dbe-4c36-8e6a-1265a81e11d8'
    and external_source = 'cleveland'
    and external_id = '125737'
    and artist = 'attributed to Saint Cloud Porcelain Factory'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 4ce262cf-2dbe-4c36-8e6a-1265a81e11d8', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '5e350fea-b4e2-402e-8ba7-0c1b7b4e787f'
    and external_source = 'cleveland'
    and external_id = '128316'
    and artist = 'Josiah Wedgwood and Sons'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 5e350fea-b4e2-402e-8ba7-0c1b7b4e787f', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '1559fd49-e39b-47c7-b866-21d9e50e4125'
    and external_source = 'cleveland'
    and external_id = '447710'
    and artist = 'Seifū Yohei III'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 1559fd49-e39b-47c7-b866-21d9e50e4125', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '14a88cae-2442-48f5-8dd3-7eff75cef86f'
    and external_source = 'cleveland'
    and external_id = '447759'
    and artist = 'Seifū Yohei IV'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 14a88cae-2442-48f5-8dd3-7eff75cef86f', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '024fb9c5-c410-4873-8f4e-d1b9f0560367'
    and external_source = 'cleveland'
    and external_id = '128355'
    and artist = 'Jacopo Sansovino'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 024fb9c5-c410-4873-8f4e-d1b9f0560367', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '4d1f17da-6e82-4bf5-af4d-44746a2e86b5'
    and external_source = 'cleveland'
    and external_id = '447727'
    and artist = 'Seifū Yohei III'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 4d1f17da-6e82-4bf5-af4d-44746a2e86b5', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'e3ce4e58-cf24-4419-9430-56d325727e46'
    and external_source = 'cleveland'
    and external_id = '136510'
    and artist = 'Claude Monet'
    and artist_ko = '클로드 모네';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for e3ce4e58-cf24-4419-9430-56d325727e46', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'fcc0abc2-064e-4424-a85d-2d77386e195b'
    and external_source = 'cleveland'
    and external_id = '135323'
    and artist = 'Winslow Homer'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for fcc0abc2-064e-4424-a85d-2d77386e195b', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '54d94d6c-a033-4e38-9d10-bf2bf7b97bc0'
    and external_source = 'cleveland'
    and external_id = '95275'
    and artist = 'Jean Baptiste Camille Corot'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 54d94d6c-a033-4e38-9d10-bf2bf7b97bc0', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'd81d6562-97f9-4acb-891d-7f89f82c838a'
    and external_source = 'cleveland'
    and external_id = '126773'
    and artist = 'copy after Jean Baptiste Camille Corot'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for d81d6562-97f9-4acb-891d-7f89f82c838a', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = 'f8ac47e0-fdff-4ba2-9e0a-262036a6c184'
    and external_source = 'cleveland'
    and external_id = '139816'
    and artist = 'Jacob van Ruisdael'
    and artist_ko is null;
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for f8ac47e0-fdff-4ba2-9e0a-262036a6c184', n;
  end if;
  restored := restored + n;
  update public.artworks
  set artist = 'Unknown',
      artist_ko = '작가 미상'
  where id = '7c28c053-d8a2-4597-9d5f-3045947694d2'
    and external_source = 'cleveland'
    and external_id = '128364'
    and artist = 'Pierre-Auguste Renoir'
    and artist_ko = '피에르 오귀스트 르누아르';
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for 7c28c053-d8a2-4597-9d5f-3045947694d2', n;
  end if;
  restored := restored + n;

  if restored > 151 then
    raise exception 'rollback restored % rows, expected at most 151', restored;
  end if;

  select count(*) into remaining
  from public.artworks
  where id in ('48298e0d-4a47-4c00-92de-410778d567a4', 'a32c3ead-ac45-4c6e-8316-2b8836c787e3', '86b0aee1-1645-4dfa-a4af-cb9eeb1bbe1d', '1daca323-8e9b-42f8-8486-fa708eef910b', '6fc88e83-eb1d-4961-941c-8cdbfba2e927', 'f3c99faf-7729-4165-a3d8-259220319de0', '492ec40c-36a2-45a0-907d-ec5f905b924d', 'e9dc6745-a145-4738-8b2b-b7c5c251c4c2', 'ee3c2399-736f-4360-9e06-66ebd78f8d80', '4c7253d3-d726-4a22-b9fd-3a7bb1a3bd86', 'a4c04569-922d-4d55-9008-c94805c2abad', '6d590b81-83a4-4478-bbf4-25065f3b7f68', '6cac161d-1dad-42a3-94b5-303f1119fd2f', 'a7a7502c-9bad-429e-b0d0-f037871d3ec0', '4353413f-56eb-4816-bcc6-97896cf7b24e', 'f0f88598-c5c7-494b-b00a-7267b668e7cf', '908f3ea4-4d97-43c3-b5dc-2f7b5091a72e', 'd56d4b1b-e183-4277-a3a0-ec3d207bb769', 'e77ba0d3-140c-43af-81f6-eff35c1f17dc', '43e85939-1b20-4932-93fc-29104cf8d474', '18c93f9f-501a-4ed0-a5f4-e82d393e87d4', '72209c78-b8f9-4cd7-970b-2192c9afa9c9', '2479f12a-cf98-42cd-839d-f1b22805e559', 'cb27aba2-6d7b-4056-8318-d3e0f066b443', '37e601f5-8947-4bf4-8f84-5b2b17a88559', '3c79595d-149c-482c-9784-735ba5543a07', '6642a39c-c36b-485f-9f44-dd4b4bb09729', '72fb1a7e-0c10-489f-9bcc-24a238b42aff', '473823ef-4ace-48a5-9f41-91a75831e927', '2200ad0d-7316-4bca-8a6d-a98f9da54433', '9e726026-b492-4e84-9b70-cdd214b6ec23', 'b1b75c56-ecdf-47f1-b181-9f2ed91b066d', '5caade99-c823-477a-9b7e-ce1c92aa8716', 'ad158119-5a09-452e-8709-c9e0e358927f', 'bce8f5a4-a621-4559-b797-486cf1e0a7bf', '585765aa-7d02-4d55-bee1-b09b7a6f4888', '6e52a548-d200-4d74-8a6d-8e4356c20326', 'f183a9bd-172f-4b56-93a7-eaeab0956680', '0d0072ca-9804-47b6-9074-f2b0daeb2a74', '7064ee9d-08b6-4db8-b80f-5821d685e1ba', 'ca54b9f9-73bc-45b9-b0c6-17c8eb4c8b23', '186a5f55-cd92-4aa4-b518-12e0b5888b0b', 'a234f5a7-5da8-455a-88bd-cc99a6ffeadf', '6a9ba72c-2d21-497c-b444-2434d3a3311a', 'b31ac825-ff87-40af-a75a-c21b15dc915a', '78181ce7-35dd-4db1-9044-1b1f0f741ab5', 'f0538304-af69-4ce8-b2ac-61af89ff218f', '633901c8-0a49-4660-b00a-356c0e4716f0', '5d8e0477-5fb2-491c-bd23-6e938bf13a70', 'fabbf4b9-f569-4371-bc0d-5ed395df24f4', '9c41278c-d88b-4ab5-b43a-65ef3d226e24', '8e6aff05-4292-408f-bb02-3ca6d9519f17', 'dd8d3b01-d64e-4f38-8917-b035aead686f', '94661b4f-74bb-4ac6-8d2d-304b3f3983f4', 'e75e460e-2a16-4052-837d-ff9b42cae145', 'bb3cb9b4-6cd2-446a-832f-e2c5278bb18d', '0e1398ab-4b04-49f4-a44e-5d63b96c7114', '532a8a92-abf3-49f7-92d0-b6b8c604e958', '9a8789d2-a20f-4c61-acb1-a4f60622c0b3', '0e7d4bb5-1e90-4a06-b3f2-e638d2673f77', '4f6ffe81-e05b-467a-8446-28b769df3bb9', '91575128-e20b-41ce-ab9e-8a77d4fd8c76', '408fd826-e02b-40a6-99bf-0cf4b6879777', 'a0f844a8-95a7-4b3a-a597-14bc8847fc14', 'a607cb4d-e786-4f72-8dba-ab2571613f8b', '8295470a-d472-4642-8e03-ac26d740a80f', '0c6b81f7-136e-414d-a87f-dfd70d47c9c9', 'ea66b9b9-15f6-4127-9c2a-569098e2cc4e', 'b083af7d-777e-4e15-8c19-3e1e64c29645', '35f85833-a9a7-4b4e-93d1-c946af6d7af1', '98a228b8-b1bb-4e3b-81eb-7ec92123b8bd', '3c077ffd-1adb-4028-a599-d8ca605b17d3', 'fa6a9366-5ae0-497b-b015-f438da221c7e', '703a80c5-e7db-46dc-be09-8460f57da92c', '528963bb-0608-479c-b4cf-3940c92d9a5f', 'fd6d149b-7dd1-4726-a7f0-84bd90359c5c', '11236409-1730-415c-9baf-7ab86675b421', 'e09610b8-659d-4ec4-b2e3-705bbc52c849', '22357827-ae7f-4698-8999-9673bd21049c', '1741fd50-81ac-47ac-956f-ec870fd84e96', '26e07156-3afa-4acc-8852-4e340ae184bd', '4d78821d-d234-4b87-bfc2-3b1f1098d7f2', '94a83652-835d-42dd-be17-92ca595753f9', '9f0d0a0a-cd88-473b-b951-197c76f7dd04', '0691a3ef-3780-43b6-8923-7f58fa394310', '94af6b88-5049-49ba-8831-57b1ad568126', 'eb1d5935-4d62-4263-87b5-a968e230698a', '52805cce-29a6-41cb-be31-b8c0d69c0681', '8687c66e-7f28-4a02-8bf7-60e0849c738b', '62d73c6c-193f-4dd4-896f-cc60d30d5086', '4f45f4f7-8af7-44d2-8372-9d934251847b', '576a89bf-1c1c-43ce-aa8f-bd7beb99f2fb', 'aac36ab1-e726-42fd-bea4-7b6f8a025308', '77d33020-1321-4222-b384-97e9bec2ec84', 'ea5c5621-d911-43e0-b6d9-8c62827a703e', 'c4d081d4-19f5-47fd-a08e-ca718f368b1a', '8a616598-4001-450a-8e12-2b93fac804e3', '0ce4857a-f279-436a-b574-abb7200c923f', '6bfd7ee7-1815-48bd-9590-3f9ef36f3b94', 'c8894825-eaec-4a1e-a12c-4d443039aa76', '5ff7a780-96c4-4941-9590-8eaf69e7d01b', '0a4f137b-1e46-4904-bb78-4efbf5cef858', '8244362f-2e47-4d80-9d40-0400f90b7521', '66afad5b-1472-4420-942d-9ba99dba6fa0', 'b3a79cfe-5862-4468-96a9-97cc5bc9e4ca', '0aa8a7a8-53ff-47ad-b3d6-a58ec2d54ce5', '2cfb72ac-12aa-4e3a-bada-fcb23816f1b2', '10806ba4-d605-4a82-be8c-6e346eafcdab', 'b9185916-cf93-425d-ad8b-bdbaef381add', '64cd2d36-fd47-439b-a8c8-933e580f611b', '97157621-bea9-4076-b92b-848154f5493e', 'bf26279d-fa46-4118-ad96-bc992b2b1b7f', '4e28c7fc-1c12-4aad-af56-c0d5d73b46b0', 'e1e2fbe6-364f-4a13-a673-a6fae972025b', '0a909666-8d96-4b6f-98a7-acc1dd34ed6d', 'd64ac652-a33c-4542-8989-4f720ec52fb7', '7114088a-9b6a-45bc-9686-7dad05db9142', '42e09a01-736a-49d8-8ff0-60361a3e724a', '950bd4c0-cc08-4f9c-8291-d1c4c45b9d1b', '14d41086-4ddf-4620-bbe1-912dd6f2df8b', 'f868a432-2ba0-4472-94fd-86c4d961b336', '50914bdd-7c50-45a8-a2ac-7068dd2e1011', '8d0af69f-fbc3-49ee-aa14-2861d13c2217', 'a85e33ec-70e0-4c60-a6eb-d0c57929c520', '6624db07-1425-4cc9-8af3-e2ed0594f8ac', '7a136e81-7cfc-47cb-b464-2cd547a6080c', 'd37811a7-22c3-4af5-b57b-3173f59e8127', '0e0153f2-f1d2-4ef3-872b-4fade7b9c052', '2fac5857-c5c7-4464-a997-d103e0c83bd6', 'cdb96ada-a0c1-45df-aba6-4ce9e99ab26a', '4dff6d13-e465-44f7-9a12-441263a68958', 'c6e33314-f156-485f-985b-1e1202372449', 'd88576df-6598-4b8f-8789-92c740369de1', '0a7a8156-41bb-49ef-8ea8-7969905b8266', '0368d41a-ba07-496f-a558-62d05c88be57', 'ab0fc7c9-6b78-4ec3-ae41-213aa3fb20f7', '6ffc3982-00ba-4d46-a8b9-c72b3a5590bd', 'bc41995a-9cd6-4fae-a3b7-62f3a589d72c', 'e5f612ad-9c55-4130-9230-7bfc5eb1c27c', '4ce262cf-2dbe-4c36-8e6a-1265a81e11d8', '5e350fea-b4e2-402e-8ba7-0c1b7b4e787f', '1559fd49-e39b-47c7-b866-21d9e50e4125', '14a88cae-2442-48f5-8dd3-7eff75cef86f', '024fb9c5-c410-4873-8f4e-d1b9f0560367', '4d1f17da-6e82-4bf5-af4d-44746a2e86b5', 'e3ce4e58-cf24-4419-9430-56d325727e46', 'fcc0abc2-064e-4424-a85d-2d77386e195b', '54d94d6c-a033-4e38-9d10-bf2bf7b97bc0', 'd81d6562-97f9-4acb-891d-7f89f82c838a', 'f8ac47e0-fdff-4ba2-9e0a-262036a6c184', '7c28c053-d8a2-4597-9d5f-3045947694d2')
    and external_source = 'cleveland'
    and artist is distinct from 'Unknown';

  if remaining <> 0 then
    raise exception 'rollback incomplete: % targeted rows still have a non-original artist', remaining;
  end if;

  raise notice 'restored % Cleveland artist rows', restored;
end
$rollback$;

commit;
