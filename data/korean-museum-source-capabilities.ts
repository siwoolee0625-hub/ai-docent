/**
 * Research notes for Korean museum / heritage acquisition.
 * Not a database seed. Do not scrape HTML when a documented structured source exists.
 */

export type ImageReusePolicy =
  | "official_open_access_url_ok"
  | "kogl_type1_or_0_official_url_ok"
  | "external_url_only_do_not_mirror"
  | "metadata_only_do_not_use_images"
  | "unclear_do_not_use_images";

export type KoreanMuseumSourceCapability = {
  museum: string;
  structuredSourceAvailable: boolean;
  structuredSource: string;
  metadataReuse: string;
  imageReuse: string;
  imageReusePolicy: ImageReusePolicy;
  stableIdentifiers: string;
  officialRecordUrlFormat: string;
  initialImportEligible: boolean;
  notes: string;
};

export const KOREAN_MUSEUM_SOURCE_CAPABILITIES: KoreanMuseumSourceCapability[] = [
  {
    museum: "국립현대미술관",
    structuredSourceAvailable: true,
    structuredSource:
      "Official KCISA / 문화공공데이터광장 REST API: GET https://api.kcisa.kr/openapi/service/rest/meta10/get20150041 (data.go.kr 15121513; culture.go.kr openapiView id=330). Requires a registered serviceKey. Parameters: serviceKey (required), numOfRows, pageNo. Website collection pages are HTML only (wrkinfoSeqno).",
    metadataReuse:
      "data.go.kr lists 이용허락범위 제한 없음 for the open dataset. Treat as reusable collection metadata with attribution to 국립현대미술관 / 한국문화정보원. Do not treat website prose as a separate licence.",
    imageReuse:
      "MMCA collection pages state that collection images may not be copied, transmitted, distributed, or commercially used without permission. Reproduction requires 미술작품 복제허가. Do not store or mirror MMCA images.",
    imageReusePolicy: "metadata_only_do_not_use_images",
    stableIdentifiers:
      "wrkinfoSeqno on official collection URLs (example 3036 = 다다익선); accession 관리번호 (example 03036). KCISA records use their own item identifiers when the API key is available.",
    officialRecordUrlFormat:
      "https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno={wrkinfoSeqno}",
    initialImportEligible: true,
    notes:
      "Eligible for metadata-only import when KCISA_SERVICE_KEY / DATA_GO_KR_SERVICE_KEY is configured. Without a key the live KCISA endpoint returns 401/403. A small set of MMCA-held designated works is also available from the 국가유산청 Open API (see that row). Do not scrape collectionsList.do.",
  },
  {
    museum: "국립중앙박물관 / e뮤지엄",
    structuredSourceAvailable: true,
    structuredSource:
      "Official e뮤지엄 Open API documented at https://www.emuseum.go.kr/openApi and data.go.kr 15159017. Hosts: https://www.emuseum.go.kr/openapi/relic/{code,list,detail} and https://apis.data.go.kr/1371027/openapi/{code,list,detail}. JSON when Accept: application/json. serviceKey required. Documented example key `testkey` is demo-locked to sample queries (name=백제 / id=PS0100100101101235600000) and is not a bulk harvest key.",
    metadataReuse:
      "data.go.kr lists 공공저작물 자유이용 (제0유형) for the open API dataset. e뮤지엄 copyright policy still requires checking the 공공누리 mark on each object for associated media.",
    imageReuse:
      "Per-object 공공누리. List/detail JSON includes imgUri / imgThumUri* but those image URLs embed rotating serviceKey and imageId tokens and are not stable catalog permalinks. Do not mirror. Store image_url only when a stable official URL and KOGL Type 1 or 0 are both explicit. Otherwise metadata only, with source_url = https://www.emuseum.go.kr/detail?relicId={id}.",
    imageReusePolicy: "kogl_type1_or_0_official_url_ok",
    stableIdentifiers:
      "e뮤지엄 id (example PS0100100100100278900000); relicNo + museumCode; public permalink relicId.",
    officialRecordUrlFormat: "https://www.emuseum.go.kr/detail?relicId={id}",
    initialImportEligible: true,
    notes:
      "Bulk list/detail harvest needs EMUSEUM_SERVICE_KEY (data.go.kr 활용신청 for 15159017). National Museum of Korea is museumCode prefix PS01001001 in live JSON. e뮤지엄 covers 400+ partner museums; this pipeline keeps 국립1 national museums unless a checklist item is held elsewhere.",
  },
  {
    museum: "국가유산청 (지정유산 기록 — 국립박물관·MMCA 소장분)",
    structuredSourceAvailable: true,
    structuredSource:
      "Official 국가유산청 Open API (no service key): list https://www.khs.go.kr/cha/SearchKindOpenapiList.do ; detail https://www.khs.go.kr/cha/SearchKindOpenapiDt.do ; images https://www.khs.go.kr/cha/SearchImageOpenapi.do . Documented at khs.go.kr Open API 개방목록. XML. Identifiers: ccbaKdcd + ccbaAsno + ccbaCtcd (and ccbaCpno).",
    metadataReuse:
      "Public heritage designation records from 국가유산청. Reuse with attribution to 국가유산청. This is a designation catalogue, not a substitute e뮤지엄 object record; do not merge with e뮤지엄 ids.",
    imageReuse:
      "SearchImageOpenapi imageNuri: A=공공누리 제1유형, B=제2유형, C=제3유형, D=제4유형, E=제0유형. Use image_url only for A or E, only as the official khs.go.kr URL, and only when the work itself is public-domain (pre-modern). Do not use B/D. Do not use photographs of in-copyright modern/contemporary art even if imageNuri is A. Do not mirror.",
    imageReusePolicy: "kogl_type1_or_0_official_url_ok",
    stableIdentifiers:
      "ccbaKdcd (11 국보, 12 보물, 79 국가등록문화유산) + ccbaAsno + ccbaCtcd; ccbaCpno permalink.",
    officialRecordUrlFormat:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd={kdcd}&ccbaAsno={asno}&ccbaCtcd={ctcd}",
    initialImportEligible: true,
    notes:
      "Used for the initial SQL seed because it is official structured XML that works without a private key, and ccbaAdmin / ccbaPoss identify 국립중앙박물관, regional national museums, and 국립현대미술관. Different museum objects with the same popular title (example: 간송 국보 청자 상감운학문 매병 vs 국립중앙박물관 보물) must stay separate rows.",
  },
];
