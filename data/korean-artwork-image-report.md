# Korean artwork image audit

- Korean artworks: 133
- Usable images before: 96 (72.2%)
- Confirmed image responses: 70
- Probe inconclusive (official 공공누리 URL, connection refused during bulk probe; a single request returned HTTP 200 image/jpg): 26
- Blank image_url: 37
- HTTP failure: 0
- HTML or non-image response: 0
- Licensing/reuse unclear: 0
- Newly verified images: 5
- Usable images after enrichment SQL (not applied): 101
- Remaining image-less or broken: 32

## Period coverage (image-backed before enrichment)

| Period | Total | Usable | Unusable |
| --- | ---: | ---: | ---: |
| 삼국시대 | 33 | 33 | 0 |
| 통일신라 | 19 | 17 | 2 |
| 고려 | 31 | 28 | 3 |
| 조선 | 29 | 18 | 11 |
| 개항기·대한제국 | 0 | 0 | 0 |
| 일제강점기 | 5 | 0 | 5 |
| 근현대 | 1 | 0 | 1 |
| 선사·고대 | 1 | 0 | 1 |
| 미분류 | 14 | 0 | 14 |

## Sources

- 국가유산청 SearchImageOpenapi imageUrl with imageNuri A or E only (공공누리 제1유형 또는 제0유형), exact title match, HTTPS image response.

Discovery card grids exclude blank rows and confirmed HTTP, HTML, or unclear-license images before pagination. The 26 bulk-probe failures stay available because the same host returned `image/jpg` on a direct request. Search and detail still resolve every database row.
