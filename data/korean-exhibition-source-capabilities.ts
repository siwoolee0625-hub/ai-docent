/**
 * Research notes for Korean exhibition acquisition.
 * Not a database seed. Prefer official structured JSON/Open API over HTML.
 * Do not scrape blogs or social media.
 */

export type ExhibitionImageReusePolicy =
  | "kogl_type1_or_0_official_url_ok"
  | "metadata_only_do_not_use_images"
  | "unclear_do_not_use_images";

export type KoreanExhibitionSourceCapability = {
  source: string;
  currentExhibitionsAvailable: boolean;
  upcomingExhibitionsAvailable: boolean;
  structuredSourceAvailable: boolean;
  structuredSource: string;
  officialDetailUrl: string;
  imageReuse: string;
  imageReusePolicy: ExhibitionImageReusePolicy;
  artistInformation: string;
  initialImportEligible: boolean;
  notes: string;
};

export const KOREAN_EXHIBITION_SOURCE_CAPABILITIES: KoreanExhibitionSourceCapability[] =
  [
    {
      source: "국립현대미술관",
      currentExhibitionsAvailable: true,
      upcomingExhibitionsAvailable: true,
      structuredSourceAvailable: true,
      structuredSource:
        "Official museum JSON: POST/GET https://www.mmca.go.kr/exhibitions/AjaxExhibitionList.do . exhFlag=1 current, exhFlag=2 upcoming. Fields include exhId, exhTitle, exhArtist, exhStDt, exhEdDt, exhPlaNm, exhPlaDtl, exhContents, bookingUrl. No service key. data.go.kr 15058313 / 15137158 describe MMCA exhibition datasets but the live catalogue used here is the museum's own AjaxExhibitionList endpoint.",
      officialDetailUrl:
        "https://www.mmca.go.kr/exhibitions/exhibitionsDetail.do?exhFlag={1|2}&exhId={exhId}",
      imageReuse:
        "MMCA pages state collection and exhibition images may not be copied without 미술작품 복제허가. Do not store or mirror poster/thumbnail URLs.",
      imageReusePolicy: "metadata_only_do_not_use_images",
      artistInformation:
        "exhArtist is source-provided. Named artists may be stored. Placeholders such as '-' or '9인' are skipped. Do not infer additional names from prose unless the artist field lists them.",
      initialImportEligible: true,
      notes:
        "Eligible for metadata-only import without an API key. Ticket URLs use booking.mmca.go.kr when the JSON includes bookingUrl. Permanent status labels in JSON are ignored; classify from dates.",
    },
    {
      source: "국립중앙박물관",
      currentExhibitionsAvailable: true,
      upcomingExhibitionsAvailable: true,
      structuredSourceAvailable: true,
      structuredSource:
        "Official catalogue pages at museum.go.kr (M0201000000 current, affiliated museum list M0207000000). data.go.kr 15105222 (국립지방박물관 전시 통합정보) and 15105232 (국립박물관 전시도록 / culture.go.kr openapi id=552) are documented structured sources and require a data.go.kr service key. Direct museum.go.kr fetches can fail from some networks.",
      officialDetailUrl: "https://www.museum.go.kr/ exhibition content pages with official ids",
      imageReuse:
        "National Museum object/exhibition photographs are generally not open for unrestricted product reuse. Do not store images unless a record is explicitly 공공누리 제0/1유형.",
      imageReusePolicy: "unclear_do_not_use_images",
      artistInformation:
        "Special exhibitions sometimes name artists or cultures on official pages. Store only explicitly listed names. Historical artefact shows often have no artist list.",
      initialImportEligible: true,
      notes:
        "Import via 문화포털 records that cite 국립중앙박물관 / 국립*박물관 as venue when the museum host is unreachable. Prefer data.go.kr 15105222 when DATA_GO_KR_SERVICE_KEY is configured. Do not scrape news articles.",
    },
    {
      source: "서울시립미술관",
      currentExhibitionsAvailable: true,
      upcomingExhibitionsAvailable: true,
      structuredSourceAvailable: true,
      structuredSource:
        "Official SeMA Whatson HTML lists: /kr/whatson/landing?whatsonMenuDivList=EX&whenType=FROM_TODAY (current) and whenType=PLAN_DAY (upcoming). Detail: /kr/whatson/exhibition/detail?exNo={exNo}. Seoul Open Data OA-15323 SemaPsgudInfo JSON API (http://openapi.seoul.go.kr:8088/{KEY}/json/SemaPsgudInfo/{start}/{end}/) is KOGL Type 1 and requires SEOUL_OPEN_DATA_KEY. The sample key currently returns ERROR-500. Seoul Open Data OA-15486 culturalEventInfo JSON API (http://openapi.seoul.go.kr:8088/{KEY}/json/culturalEventInfo/{start}/{end}/{CODENAME}/{TITLE}/) is also 공공누리 제1유형 with 제3저작권자 없음; the sample key returns live rows (max 5). Use TITLE search and keep only the exhibition record, not 연계 프로그램.",
      officialDetailUrl:
        "https://sema.seoul.go.kr/kr/whatson/exhibition/detail?exNo={exNo}",
      imageReuse:
        "Seoul Open Data dataset OA-15323 is 공공누리 제1유형, so official image URLs from that API may be stored without mirroring. OA-15486 culturalEventInfo MAIN_IMG URLs (culture.seoul.go.kr atchFileId) inherit the same KOGL Type 1 grant with 제3저작권자 없음 on the live dataset page; store those official URLs without mirroring when the row matches a SeMA exhibition. SeMA website FILE_ID image endpoints and culture.seoul.go.kr files found only by HTML scraping are not a stated KOGL grant; do not store those.",
      imageReusePolicy: "kogl_type1_or_0_official_url_ok",
      artistInformation:
        "Artist names appear in exhibition titles (e.g. 유영국, 오윤) and on detail pages. Store only names the official page attributes as participating artists.",
      initialImportEligible: true,
      notes:
        "Initial import uses the official Whatson EX lists. Skip education (EC), events (EP), and outdoor (EO) rows. Overseas touring shows hosted outside Korea are excluded.",
    },
    {
      source: "예술의전당",
      currentExhibitionsAvailable: true,
      upcomingExhibitionsAvailable: true,
      structuredSourceAvailable: true,
      structuredSource:
        "Official JSON: GET https://www.sac.or.kr/site/main/show/dataList?cp={page}&PAGE_SIZE=10&catePriArr=6 (전시장). Detail: /site/main/show/show_view?SN={SN}. data.go.kr 3076480 is a file/Open API dump of SAC programmes (performances and exhibitions) and requires a portal key; update cycle is annual so the live dataList endpoint is preferred.",
      officialDetailUrl: "https://www.sac.or.kr/site/main/show/show_view?SN={SN}",
      imageReuse:
        "SAC programme images are venue marketing assets without a public-domain/KOGL grant for this product. Do not store.",
      imageReusePolicy: "metadata_only_do_not_use_images",
      artistInformation:
        "dataList fields include PROGRAM_SUBJECT and venue. Artist names are stored only when the JSON/detail page lists them. Hangaram Museum is closed for remodeling through this period; other SAC exhibition halls may still appear.",
      initialImportEligible: true,
      notes:
        "Filter catePriArr=6 (전시장) to drop concerts and opera. Drop records whose venue is a concert hall/opera house.",
    },
    {
      source: "리움미술관",
      currentExhibitionsAvailable: true,
      upcomingExhibitionsAvailable: true,
      structuredSourceAvailable: true,
      structuredSource:
        "Official JSON: POST https://www.leeumhoam.org/leeum/exhibition/list with found=LM, tab=present|expect, state=1|2. Detail: https://www.leeumhoam.org/leeum/exhibition/{exhibitionSeq}. No public data.go.kr API. Leeum Archive is a research catalogue, not a live exhibition API.",
      officialDetailUrl: "https://www.leeumhoam.org/leeum/exhibition/{exhibitionSeq}",
      imageReuse:
        "Leeum is a private museum. Exhibition images are not an open-access grant. Do not store or mirror.",
      imageReusePolicy: "metadata_only_do_not_use_images",
      artistInformation:
        "List JSON includes title and location; artist names are taken from official detail pages when the source names them (e.g. 구정아).",
      initialImportEligible: true,
      notes:
        "state=1 current, state=2 upcoming. The list JSON can return an empty list without a session; the importer then reads dated banners on /leeum and /leeum/exhibition. Skip open-ended rows whose endDate is missing or 9999-12-31. Do not import Hoam unless found=HM is requested later.",
    },
    {
      source: "DDP / 서울디자인재단",
      currentExhibitionsAvailable: true,
      upcomingExhibitionsAvailable: true,
      structuredSourceAvailable: true,
      structuredSource:
        "Official programme board HTML: https://www.ddp.or.kr/index.html?menuno=240 (전시). Records include bbsno, title, date range, venue, and official view URL. No dedicated public Open API was found.",
      officialDetailUrl:
        "https://ddp.or.kr/index.html?menuno=240&siteno=2&bbsno={bbsno}&boardno=15&act=view&subno=1",
      imageReuse:
        "DDP board thumbnails are promotional assets without a KOGL Type 0/1 grant for this catalog. Do not store.",
      imageReusePolicy: "unclear_do_not_use_images",
      artistInformation:
        "The exhibition board list does not include a structured artist field. Do not infer participating artists from the title. Skip pop-up/beauty/character events.",
      initialImportEligible: true,
      notes:
        "Keep visual art and design exhibitions. Exclude ended rows, Seoul Light festival dates after close, Baby Shark character shows, and K-beauty pop-ups.",
    },
    {
      source: "문화포털 / 한국문화정보원",
      currentExhibitionsAvailable: true,
      upcomingExhibitionsAvailable: true,
      structuredSourceAvailable: true,
      structuredSource:
        "Official Open API (service key required): https://apis.data.go.kr/B553457/nopenapi/rest/publicperformancedisplays/{period,area,realm,detail} documented at culture.go.kr menuNo=200155 and data.go.kr 15000341. realmCode D000 = 미술. Newer cultureinfo/period2 uses serviceTp=A. Website list: /portal/cltInfo/oneCltInfo/list.do with srvcSeCdTab=02 (전시). Detail: oneCltInfoView.do?pblprfrSn={seq}.",
      officialDetailUrl:
        "https://www.culture.go.kr/portal/cltInfo/oneCltInfo/oneCltInfoView.do?pblprfrSn={seq}",
      imageReuse:
        "Some KCISA datasets are 이용허락범위 제한 없음 / KOGL. Culture portal thumbnails are often rights of the originating venue. Store image_url only from the Open API when the record is KOGL Type 0/1; otherwise metadata only.",
      imageReusePolicy: "kogl_type1_or_0_official_url_ok",
      artistInformation:
        "Detail payload may include related people. Store artists only when the API/page names them. Do not treat venue staff as artists.",
      initialImportEligible: true,
      notes:
        "Use DATA_GO_KR_SERVICE_KEY / KCISA_SERVICE_KEY when present. Without a key, import the official 전시 tab HTML for visual-art venues only (미술관, 국립현대미술관, 서울시립미술관, 리움, DDP, 한가람 등). Drop performances, sports, books, and undated rows.",
    },
  ];
