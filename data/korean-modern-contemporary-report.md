# Korean modern/contemporary catalog enrichment

Generated at: 2026-09-26T08:21:53.833Z

Review-only SQL. Do not apply from the app. MMCA images are never stored.

## Period classification rule

Existing Korean Explore taxonomy (lib/korean-explore-period.ts): explicit era labels first; otherwise Korean country year boundaries — 1910 일제강점기, 1945 근현대. Decade-only labels like '1950년대' use the decade start year.

## Before (live catalog: 개항기·대한제국 / 일제강점기 / 근현대)

- Total: **11**
- Image-backed: **5**
- Metadata-only: **6**
- By period: {"일제강점기":8,"개항기·대한제국":2,"근현대":1}

## Proposed

- Existing rows enriched (UPDATE): **1**
- New works (INSERT): **52**
- Projected modernish total: **63**
- Reusable images in this SQL: **0**
- Metadata-only (image reuse restricted): **53**
- Duplicate candidates rejected: **0**

## Coverage after this SQL

### By artist

- 김환기: 3
- 백남준: 3
- 이중섭: 3
- 고희동: 2
- 권진규: 2
- 김기창: 2
- 김종영: 2
- 김창열: 2
- 문신: 2
- 박서보: 2
- 박수근: 2
- 오지호: 2
- 윤형근: 2
- 이불: 2
- 이상범: 2
- 이우환: 2
- 이응노: 2
- 이인성: 2
- 장욱진: 2
- 정상화: 2
- 천경자: 2
- 최욱경: 2
- 하종현: 2
- 나혜석: 1
- 박래현: 1
- 서도호: 1
- 유영국: 1

### By decade

- 1970s: 16
- 1960s: 9
- 1980s: 8
- 1950s: 7
- 1930s: 4
- 2000s: 4
- 1990s: 3
- 1910s: 1
- 1940s: 1

### By medium family

- 회화: 23
- 한국화/수묵채색: 10
- 판화: 6
- 조각/설치: 5
- 기타: 4
- 뉴미디어/영상: 4
- 드로잉: 1

### By institution

- 국립현대미술관: 53

### By period bucket

- 근현대: 47
- 일제강점기: 6

## Major remaining gaps

- 유영국: MMCA public collection search is dominated by 1990s prints titled 작품/작품001; major geometric mountain paintings were not verified in this pass.
- 나혜석: only one MMCA collection hit (화령전작약).
- 론도 (김환기) already exists via CHA heritage record — not re-inserted; MMCA artist search did not return a separate 론도 object in this pass.
- 신여성: MMCA collection search returned 0 hits.
- Major paintings by 유영국 / additional Dansaekhwa depth / broader regional museum holdings remain outside this MMCA-first sample.
- Reusable open-access images for these MMCA modern works remain unavailable (copyrightAllowYn / 무단 이용 금지).

## Period classification uncertainty

- Decade-only official dates (예: 1950년대, 1930년대, 1910년대) use the decade start year under the existing Explore rule — classification is stable at the era bucket level but not year-precise.
- 백남준 자석 TV / TV를 위한 선: official date '1963(1995 재제작)' — classified 근현대 from 1963 start year.
- 권진규 서 있는 말: '1970년경' — classified 근현대.
- 박래현 시간의 회상: '1970년대 초반' — classified 근현대 from 1970.
- 서도호 바닥: '1997 - 2000' — classified 근현대 from range start.

## Rejected unverifiable works

- Candidates with empty/undated MMCA search hits or near-duplicate untitled prints were not forced into the curated set.
- 신여성: 0 MMCA collection hits — coverage gap, not inventable.

## Rejected duplicate candidates

- None.

## Every proposed artwork

| Action | Title | Artist | Year | Period | Museum | Image | Source |
| --- | --- | --- | --- | --- | --- | --- | --- |
| update | 다다익선 | 백남준 | 1988 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 3036](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=3036) |
| insert | 황소 | 이중섭 | 1950년대 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 10755](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10755) |
| insert | 정릉 풍경 | 이중섭 | 1956 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 8217](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=8217) |
| insert | 열 명의 아이들 | 이중섭 | 1950년대 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 10773](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10773) |
| insert | 농악 | 박수근 | 1960년대 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 10211](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10211) |
| insert | 유동(遊童) | 박수근 | 1963 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 10210](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10210) |
| insert | 여인들과 항아리 | 김환기 | 1960 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 10038](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10038) |
| insert | 산울림 19-II-73#307 | 김환기 | 1973 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 10037](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10037) |
| insert | 4-Ⅵ-69 #65 | 김환기 | 1969 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 22447](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=22447) |
| insert | 가족 | 장욱진 | 1955 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 17965](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=17965) |
| insert | 나무와 까치 | 장욱진 | 1981 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 11012](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=11012) |
| insert | 작품 | 유영국 | 1996 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 10404](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10404) |
| insert | 노오란 산책길 | 천경자 | 1983 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 11057](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=11057) |
| insert | 누가 울어 2 | 천경자 | 1989 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 11056](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=11056) |
| insert | 군상 | 이응노 | 1971 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 10717](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10717) |
| insert | 구성 | 이응노 | 1973 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 15356](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=15356) |
| insert | 화령전작약(華寧殿芍藥) | 나혜석 | 1930년대 | 일제강점기 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 10053](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10053) |
| insert | 묘법 No.010419-2 | 박서보 | 2001 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 4822](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=4822) |
| insert | 양지(陽地) | 박서보 | 1955 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 6601](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=6601) |
| insert | 점으로부터 | 이우환 | 1976 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 5176](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=5176) |
| insert | 선으로부터 | 이우환 | 1977 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 10662](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10662) |
| insert | 다색 | 윤형근 | 1989 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 8687](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=8687) |
| insert | 69-E8 | 윤형근 | 1969 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 22271](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=22271) |
| insert | 자석 TV | 백남준 | 1963(1995 재제작) | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 4326](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=4326) |
| insert | TV를 위한 선 | 백남준 | 1963(1995 재제작) | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 4325](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=4325) |
| insert | 자화상 | 고희동 | 1910년대 | 일제강점기 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 127](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=127) |
| insert | 산수 | 고희동 | 1944 | 일제강점기 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 9845](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=9845) |
| insert | 내장산 설경 | 오지호 | 1972 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 10311](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10311) |
| insert | 여수항 풍경 | 오지호 | 1978 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 10310](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10310) |
| insert | 산고수장(山高水長) | 이상범 | 1966 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 10630](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10630) |
| insert | 산가(山家) | 이상범 | 1937 | 일제강점기 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 10627](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10627) |
| insert | 여인과 수레바퀴 | 권진규 | 1972 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 31142](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=31142) |
| insert | 서 있는 말 | 권진규 | 1970년경 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 31141](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=31141) |
| insert | 죽림칠현(竹林七賢) | 김기창 | 1986 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 22452](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=22452) |
| insert | 군마(群馬) | 김기창 | 1955 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 9935](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=9935) |
| insert | 시간의 회상 | 박래현 | 1970년대 초반 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 10162](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10162) |
| insert | 복숭아 나무 | 이인성 | 1935 | 일제강점기 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 10724](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10724) |
| insert | 설경 | 이인성 | 1930년대 | 일제강점기 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 10722](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10722) |
| insert | 섬들처럼 떠 있는 산들 | 최욱경 | 1984 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 15394](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=15394) |
| insert | 어머니는 자수로 호흡한다 | 최욱경 | 1960년대 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 15366](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=15366) |
| insert | 접합 79-21 | 하종현 | 1979 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 8044](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=8044) |
| insert | 접합 2002-41(B) | 하종현 | 2002 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 6889](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=6889) |
| insert | 작품 G-3 | 정상화 | 1972 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 6848](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=6848) |
| insert | 무제 07-9-15 | 정상화 | 2007 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 6552](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=6552) |
| insert | 물방울 | 김창열 | 1979 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 32218](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=32218) |
| insert | 물방울 | 김창열 | 1976 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 10017](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10017) |
| insert | 바닥 | 서도호 | 1997 - 2000 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 5404](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=5404) |
| insert | 영원한 삶 | 이불 | 2001 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 5277](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=5277) |
| insert | 사이보그 W5 | 이불 | 1999 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 4830](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=4830) |
| insert | 월화(月花) | 문신 | 1988 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 15382](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=15382) |
| insert | 정물 | 문신 | 1959 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 15383](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=15383) |
| insert | 작품 72-5 | 김종영 | 1972 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 10012](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10012) |
| insert | 작품 70-1 | 김종영 | 1970 | 근현대 | 국립현대미술관 | B_reuse_unclear_or_prohibited | [MMCA 10011](https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=10011) |

