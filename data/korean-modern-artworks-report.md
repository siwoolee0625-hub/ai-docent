# Korean modern artwork enrichment

SQL was not applied. No existing row is updated.

The app period buckets are unchanged. A Korean work whose `period` and `year_text` are a year is classified from that year: 1876–1909 개항기·대한제국, 1910–1944 일제강점기, 1945 and after 근현대. 현대 is not a separate filter.

## Counts

- Candidates investigated: 28 artwork-level records (5 existing catalog rows, 1 Cleveland Open Access painting, 22 Commons artwork files). Search noise such as sports photos and scanned books was not counted.
- Rejected: 25
- Existing rows receiving a verified image: 0
- New artworks proposed: 3

### By period (proposed inserts)

| Period | Proposed | Notes |
| --- | ---: | --- |
| 개항기·대한제국 | 0 | An Jung-sik, Paysage, 1900 was public-domain on Commons, but the image URL returned HTTP 429 rather than an image. |
| 일제강점기 | 3 | Two appear in 국내 because the holding museum is unset and the country is 대한민국. The Cleveland portrait is held overseas, so 국내 browse does not list it. |
| 근현대 | 0 | No post-1945 work had both a public-domain artist and a verified reusable image. |

### By source

| Source | Accepted | License |
| --- | ---: | --- |
| Wikimedia Commons, image from 한국저작권위원회 공유마당 | 2 | Public domain. Commons categories CC-PD-Mark and “Author died more than 70 years ago”. |
| Cleveland Museum of Art Open Access | 1 | CC0 |

## Image-backed inventory

Before this file, and before `korean-artwork-images-enrichment.sql`:

| Period | Works | Image-backed |
| --- | ---: | ---: |
| 삼국시대 | 33 | 33 |
| 통일신라 | 19 | 17 |
| 고려 | 31 | 28 |
| 조선 | 29 | 18 |
| 개항기·대한제국 | 0 | 0 |
| 일제강점기 | 5 | 0 |
| 근현대 | 1 | 0 |

`korean-artwork-images-enrichment.sql` adds 5 국가유산청 images to older treasures. It does not add an 일제강점기, 근현대, or 개항기 image.

After both SQL files, image-backed counts become:

| Period | Image-backed |
| --- | ---: |
| 개항기·대한제국 | 0 |
| 일제강점기, visible in 국내 | 2 |
| 일제강점기, Cleveland holding (해외) | 1 |
| 근현대 | 0 |

Overall Korean image-backed inventory moves from 96 to 104. That is 96 before, plus 5 heritage images, plus these 3. The 5 existing imageless colonial and modern rows remain.

근현대 still has no usable image. Filling it would require copyrighted MMCA or museum images, which this pass does not use.

## Accepted works

| Title | Artist | Year | Period bucket | Museum | Image source | Reuse |
| --- | --- | --- | ---: | --- | --- | --- |
| Seongjaesugan | 안중식 / An Jung-sik | 1911 | 일제강점기 | not stated | Commons file from 공유마당 | Public domain, author died more than 70 years ago |
| Cheonboguyeo | 안중식 / An Jung-sik | 1914 | 일제강점기 | not stated | Commons file from 공유마당 | Public domain, author died more than 70 years ago |
| Portrait of a Government Official | Chae Yongshin | 1921 | 일제강점기 | The Cleveland Museum of Art | Cleveland Open Access | CC0 |

Korean titles were not invented for these three. The sources give romanized or English titles only.

## Rejected

- 이상범 초동, 김환기 론도, 이영일 시골소녀, 고희동 부채를 든 자화상: already in the catalog, still in copyright. 국가유산청 did not provide a 공공누리 type 0/1 image for them.
- 백남준 다다익선: MMCA states collection images may not be copied.
- Commons files credited to MMCA (Calla by Lee Insung, Portrait of JEON Woo): not used, because MMCA reuse is not granted.
- 백악춘효 가을본: image credit is a news site, not an open-data file.
- 나혜석 무희: a visitor photograph taken inside MMCA.
- 나혜석 자화상 (180×256): too small for a discovery card, and the image host returned HTTP 429.
- An Jung-sik 백악춘효 여름본, 도원문진, 영광 산수, 산수 1900, 채용신 십장생도, 메트로폴리탄 학자 초상, 나혜석 자화상 circa 1928: license text was public domain or CC, but the image URL returned HTTP 429 instead of an image during this check, so they are not inserted.
- e뮤지엄 token URLs: not stable.
