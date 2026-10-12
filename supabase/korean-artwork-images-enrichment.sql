-- Verified Korean artwork image enrichments.
-- Not applied by this audit. Review before running.
-- Sources: 국가유산청 open data, 공공누리 type 0/1 only, exact title match.
update public.artworks
set image_url = 'https://www.khs.go.kr/unisearch/images/national_treasure/1611509.jpg',
    image_license = '공공누리 제1유형(출처표시); 국가유산청 제공 사진. 출처: 국가유산청',
    source_url = 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0000920000000&ccbaCtcd=11'
where id = '8ba6e16b-7db3-4acf-9b57-389ad05a49a8'
  and (image_url is null or btrim(image_url) = '');

update public.artworks
set image_url = 'https://www.khs.go.kr/unisearch/images/treasure/1613265.jpg',
    image_license = '공공누리 제1유형(출처표시); 국가유산청 제공 사진. 출처: 국가유산청',
    source_url = 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=12&ccbaAsno=0003450000000&ccbaCtcd=11'
where id = 'a65d7396-35a2-471e-8ed4-d68208ffb4a3'
  and (image_url is null or btrim(image_url) = '');

update public.artworks
set image_url = 'https://www.khs.go.kr/unisearch/images/national_treasure/1611483.jpg',
    image_license = '공공누리 제1유형(출처표시); 국가유산청 제공 사진. 출처: 국가유산청',
    source_url = 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=11&ccbaAsno=0000780000000&ccbaCtcd=11'
where id = 'd5bd0b65-dbdd-44fe-a5eb-44df68edbf9f'
  and (image_url is null or btrim(image_url) = '');

update public.artworks
set image_url = 'https://www.khs.go.kr/unisearch/images/treasure/1614794.jpg',
    image_license = '공공누리 제1유형(출처표시); 국가유산청 제공 사진. 출처: 국가유산청',
    source_url = 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=12&ccbaAsno=0013930000000&ccbaCtcd=11'
where id = 'd674b84e-15ff-40ed-96e5-6105366b50ce'
  and (image_url is null or btrim(image_url) = '');

update public.artworks
set image_url = 'https://www.khs.go.kr/unisearch/images/treasure/2019030618324300.jpg',
    image_license = '공공누리 제1유형(출처표시); 국가유산청 제공 사진. 출처: 국가유산청',
    source_url = 'https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=12&ccbaAsno=0020180000000&ccbaCtcd=22'
where id = 'f9b7beea-c752-4ce6-be25-f8d2409b055a'
  and (image_url is null or btrim(image_url) = '');
