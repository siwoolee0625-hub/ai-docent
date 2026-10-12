# Exhibition poster audit

Generated at: 2026-09-21T02:16:21.872Z
Korea calendar date: 2026-09-21

NORMAL app catalog only. Frozen Wanted demo UI/code was not modified.
SQL is proposed for manual review. This script does not write to Supabase.

## Coverage

- Before: **0/38** verified reusable posters
- After SQL applied: **7/38**

## Summary

- Total exhibitions: **38**
- Official source available: **38**
- Official poster/image discovered: **26**
- Reusable image confirmed: **7**
- Image found but reuse unclear / policy-blocked: **19**
- No image found: **12**

## Sources inspected

- OA-15323 (SemaPsgudInfo): license=공공누리 제1유형; available=false; SemaPsgudInfo unavailable (non-JSON). Needs a working SEOUL_OPEN_DATA_KEY; sample key does not serve this dataset.
- OA-15486 (culturalEventInfo): license=공공누리 제1유형; available=true; SEOUL_OPEN_DATA_KEY unset; used Seoul sample key (max 5 rows per TITLE search).
- culture-portal-openapi (B553457 publicperformancedisplays): license=per-record KOGL 0/1 only; available=false; No culture portal Open API key; HTML thumbnails were not scraped.
- mmca-ajax (AjaxExhibitionList.do): license=not reusable (복제허가); available=true; Inspected only to record discovery. Never stored in SQL.
- leeum-list (leeum/exhibition/list): license=not reusable (private museum); available=true; Inspected only to record discovery. Never stored in SQL.

## Reuse rules

- Store image_url only with image_reuse_status kogl_type0 | kogl_type1 | public_domain | wikimedia_commons.
- OA-15323 SemaPsgudInfo MAIN_IMG: KOGL Type 1, store official URL, do not mirror.
- OA-15486 culturalEventInfo MAIN_IMG: live dataset is 공공누리 제1유형, 제3저작권자 없음; SeMA matches only.
- SeMA website FILE_ID and culture.go.kr HTML thumbs: not stored.
- MMCA / Leeum / SAC / DDP: metadata only even if an official poster exists.
- Leeum/private venues: official-site presence is not reuse permission.
- Related education/talk/workshop listings are not used as the exhibition key visual.

## Exhibitions enriched (SQL)

- 2026년 한국 근대 거장전 유영국: 산은 내 안에 있다 · 서울시립미술관 서소문본관 · 공공누리 제1유형 · 1000x1250 126276B
- 권병준: 내 마음속에 너는 · 서울시립 북서울미술관 · 공공누리 제1유형 · 540x764 236438B
- 마틴 파 : We Are Martin Parr · 서울시립 사진미술관 · 공공누리 제1유형 · 1000x1415 239732B
- 2026년 한국 대표 조각가전 조숙진: 지나가는 자리 · 서울시립 남서울미술관 · 공공누리 제1유형 · 1000x1413 115082B
- 2026 타이틀 매치 오인환 vs. 장서영: 휴먼 에러 · 서울시립 북서울미술관 · 공공누리 제1유형 · 540x675 270388B
- 미디어 작가전 김희천: 두더지들 · 서울시립 서서울미술관 · 공공누리 제1유형 · 1000x1249 118872B
- 오윤 · 서울시립 미술아카이브 · 공공누리 제1유형 · 999x1414 552530B

## Skipped — official image found, reuse unclear or forbidden

- 특별수장고: 국립현대미술관 드로잉·일본 현대 판화 소장품 · 국립현대미술관 청주 · MMCA 복제허가 / metadata-only policy. Not stored.
- 미술은행 20주년 특별전 «돌아온 미래: 형태와 생각의 발현» · 국립현대미술관 청주 · MMCA 복제허가 / metadata-only policy. Not stored.
- MMCA 해외 명작: 수련과 샹들리에 · 국립현대미술관 과천 · MMCA 복제허가 / metadata-only policy. Not stored.
- MMCA 다원예술 2026: 탐정의 시간 · 국립현대미술관 서울 · MMCA 복제허가 / metadata-only policy. Not stored.
- 그래도 해보던 날들 · 국립현대미술관 서울 · MMCA 복제허가 / metadata-only policy. Not stored.
- MMCA 과천 상설전 «한국근현대미술 I» · 국립현대미술관 과천 · MMCA 복제허가 / metadata-only policy. Not stored.
- MMCA 과천 상설전 «한국근현대미술 II» · 국립현대미술관 과천 · MMCA 복제허가 / metadata-only policy. Not stored.
- 방혜자 - 천지에 마음의 빛 뿌리며 간다 · 국립현대미술관 청주 · MMCA 복제허가 / metadata-only policy. Not stored.
- 오~감각미술관 · 국립현대미술관 어린이미술관 · MMCA 복제허가 / metadata-only policy. Not stored.
- 로드 무비: 1945년 이후 한·일 미술 · 국립현대미술관 과천 · MMCA 복제허가 / metadata-only policy. Not stored.
- 이것은 개념미술이 (아니)다 · 국립현대미술관 서울 · MMCA 복제허가 / metadata-only policy. Not stored.
- 과천관 40주년 프로젝트: 빛의 상상들 · 국립현대미술관 과천 · MMCA 복제허가 / metadata-only policy. Not stored.
- 올해의 작가상 2026 · 국립현대미술관 서울 · MMCA 복제허가 / metadata-only policy. Not stored.
- MMCA×LG OLED 시리즈 2026 · 국립현대미술관 서울 · MMCA 복제허가 / metadata-only policy. Not stored.
- 이대원: 당신을 슬프게 하는 것은 하나도 없다 · 국립현대미술관 덕수궁 · MMCA 복제허가 / metadata-only policy. Not stored.
- 사각사각 소곤소곤 · 국립현대미술관 서울 · MMCA 복제허가 / metadata-only policy. Not stored.
- 서도호 · 국립현대미술관 서울 · MMCA 복제허가 / metadata-only policy. Not stored.
- 읽기의 기술: 종이에서 픽셀로 · 국립현대미술관 서울 · MMCA 복제허가 / metadata-only policy. Not stored.
- 파리의 이방인 · 국립현대미술관 덕수궁 · MMCA 복제허가 / metadata-only policy. Not stored.

## Skipped — no verified image

- 2025 공공수장고 야외 전시 프로젝트 강주현: 연결의 비정형 · 제주현대미술관 · Culture portal Open API key missing. HTML/SNS thumbnails were not scraped.
- 다른 공간 안으로: 여성 작가들의 공감각적 환경 1956-1976 · 리움미술관 · Leeum metadata-only policy; no reusable image API.
- K-아트 2026: 전통을 번역하다, 미래를 상상하다 · 사비나미술관 · Culture portal Open API key missing. HTML/SNS thumbnails were not scraped.
- 2026 이응노미술관 기획전 이응노·김창열 · 대전 이응노미술관 · Culture portal Open API key missing. HTML/SNS thumbnails were not scraped.
- 스페인의 거장 고야: 이성이 잠들 때, 괴물이 깨어난다 · 예술의전당 한가람미술관 · Venue policy is metadata-only (MMCA/Leeum/SAC/DDP). Official posters are not stored.
- 예술입은 한복 · 사비나미술관 · Culture portal Open API key missing. HTML/SNS thumbnails were not scraped.
- 20주년 우리의 여름에게 · 경기도미술관 · Culture portal Open API key missing. HTML/SNS thumbnails were not scraped.
- MMCA 이건희컬렉션: 이중섭 · 대전시립미술관 · Culture portal Open API key missing. HTML/SNS thumbnails were not scraped.
- 2026 아르코미술관 주제기획전 예술 학교: 우리가 서로의 학교가 될 때, · 아르코미술관 · Culture portal Open API key missing. HTML/SNS thumbnails were not scraped.
- 구정아: 우스모스 · 리움미술관 · Leeum metadata-only policy; no reusable image API.
- 아이디어 뮤지엄, 내일 이후 · 리움미술관 · Leeum metadata-only policy; no reusable image API.
- 린 허쉬만 리슨: 나의 [나]들 · 서울시립미술관 서소문본관 · OA-15323 unavailable (SemaPsgudInfo unavailable (non-JSON). Needs a working SEOUL_OPEN_DATA_KEY; sample key does not serve this dataset.); no OA-15486 exhibition match.

