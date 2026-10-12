import { KOREAN_MUST_HAVE_ARTWORKS_DOMESTIC } from "../../data/korean-must-have-artworks-domestic.ts";
import { KOREAN_PRIORITY_ARTISTS } from "../../data/korean-priority-artists.ts";
import {
  USER_AGENT,
  countMissingArtist,
  fetchJson,
  isUsableImageUrl,
  nullableText,
  printImportSummary,
  renderArtworkSeedSql,
  RequestThrottle,
  stripHtml,
  writeSeedFile,
  type ArtworkSeedRow,
  type SkippedRecord,
} from "./artwork-import.ts";
import { decodeXmlText, xmlFirst, xmlItemFields, xmlItems } from "./korean-xml.ts";

export const OUTPUT_SQL = "supabase/seed-korean-domestic-artworks.sql";
export const TARGET_COUNT = 140;
export const CANDIDATE_FETCH_LIMIT = 280;
export const CHA_LIST_URL = "https://www.khs.go.kr/cha/SearchKindOpenapiList.do";
export const CHA_DETAIL_URL = "https://www.khs.go.kr/cha/SearchKindOpenapiDt.do";
export const CHA_IMAGE_URL = "https://www.khs.go.kr/cha/SearchImageOpenapi.do";
export const EMUSEUM_LIST_URL = "https://www.emuseum.go.kr/openapi/relic/list";
export const EMUSEUM_DETAIL_URL = "https://www.emuseum.go.kr/openapi/relic/detail";
export const MMCA_KCISA_URL =
  "https://api.kcisa.kr/openapi/service/rest/meta10/get20150041";

export const NATIONAL_MUSEUM_PATTERN =
  /국립(중앙|경주|부여|공주|광주|진주|청주|전주|대구|김해|제주|춘천|나주|익산|고궁|한글|민속)박물관/;

const PRE_MODERN_ERA =
  /(선사|청동기|철기|원삼국|삼국|고구려|백제|신라|가야|발해|통일신라|고려|조선|대한제국)/;
const MODERN_ERA = /(근대|현대|일제|대한민국|\d{4}\s*년)/;

const FAMOUS_OBJECT_PATTERN =
  /반가사유|미륵보살|청자|백자|분청|금동|금관|금제|은입사|향로|매병|달항아리|풍속|산수|초상|자화상|천마|불화(?!엄)|보살|여래입상|여래좌상|불상|정병|주전자|항아리|기마|신종|대향로|론도|남향집|세한|인왕|금강전|미인도|군선|추성|상감|철화|청화|다다익선|훈민정음|천마총|금관총|십층석탑/;

const LOW_PRIORITY_TITLE_PATTERN =
  /유묵|유품|호적|실록|교서|녹권|문기|일기|일체경|묘법연화경|대반야|화엄경|초조본|감지은니|감지금니|사경|책판|교지|고신|녹패|호패|왕지|비망기|묘지|찰주본기|복장유물/;

const CHA_NAME_SEARCHES = [
  "론도",
  "자화상",
  "남향집",
  "초동",
  "반가사유",
  "청자",
  "백자",
  "분청",
  "금관",
  "불화",
  "향로",
  "달항아리",
  "풍속도",
  "인왕제색",
  "세한도",
  "금동",
  "정선",
  "김홍도",
  "김정희",
  "신윤복",
  "김환기",
  "백남준",
  "이중섭",
  "박수근",
  "천경자",
  "장욱진",
  "이응노",
  "박서보",
  "이우환",
  "윤형근",
  "나혜석",
  "유영국",
];

export const USER_PRIORITY_ARTIST_NAMES = [
  "김환기",
  "이중섭",
  "박수근",
  "천경자",
  "장욱진",
  "유영국",
  "이응노",
  "백남준",
  "박서보",
  "이우환",
  "윤형근",
  "나혜석",
] as const;

const throttle = new RequestThrottle(280);

export type CollectorResult = {
  rows: ArtworkSeedRow[];
  skipped: SkippedRecord[];
  fetchedCount: number;
  duplicateCount: number;
};

function artistEnFor(nameKo: string): string | null {
  const match = KOREAN_PRIORITY_ARTISTS.find((artist) => artist.nameKo === nameKo);
  return match?.nameEn ?? null;
}

function checklistArtistForCha(id: string): string | null {
  const item = KOREAN_MUST_HAVE_ARTWORKS_DOMESTIC.find(
    (entry) => entry.sourceIdentifier === `cha:${id}`,
  );
  return item && item.artist !== "작가 미상" ? item.artist : null;
}

export function isPriorityHoldingInstitution(name: string): boolean {
  return NATIONAL_MUSEUM_PATTERN.test(name) || name === "국립현대미술관";
}

export function parseChaId(identifier: string): {
  kdcd: string;
  asno: string;
  ctcd: string;
} | null {
  const match = identifier.match(/^(?:cha:)?(\d{2}):(\d+):(\d{2})$/);
  if (!match) return null;
  return { kdcd: match[1], asno: match[2], ctcd: match[3] };
}

export function chaExternalId(kdcd: string, asno: string, ctcd: string): string {
  return `${kdcd}:${asno}:${ctcd}`;
}

export function heritageRecordUrl(kdcd: string, asno: string, ctcd: string): string {
  const params = new URLSearchParams({
    ccbaKdcd: kdcd,
    ccbaAsno: asno,
    ccbaCtcd: ctcd,
  });
  return `https://www.heritage.go.kr/heri/cul/culSelectDetail.do?${params.toString()}`;
}

export function isPublicDomainEra(era: string | null): boolean {
  if (!era) return false;
  if (MODERN_ERA.test(era) && !PRE_MODERN_ERA.test(era)) return false;
  return PRE_MODERN_ERA.test(era);
}

function artistFromOfficialTitle(titleKo: string): string | null {
  const match = titleKo.match(/^(.+?)\s*필\s+/);
  const name = nullableText(match?.[1]);
  return name && name.length <= 12 ? name : null;
}

function artistFromOfficialContent(content: string | null): string | null {
  const head = stripHtml(decodeXmlText(content ?? ""))?.slice(0, 160) ?? "";
  if (!head) return null;
  for (const artist of KOREAN_PRIORITY_ARTISTS) {
    if (head.includes(artist.nameKo)) return artist.nameKo;
  }
  return null;
}

function checklistEntryForRow(row: ArtworkSeedRow) {
  if (row.external_source === "cha") {
    return KOREAN_MUST_HAVE_ARTWORKS_DOMESTIC.find(
      (item) => item.sourceIdentifier === `cha:${row.external_id}`,
    );
  }
  if (row.external_source === "mmca") {
    return KOREAN_MUST_HAVE_ARTWORKS_DOMESTIC.find(
      (item) =>
        item.source === "mmca" &&
        (item.sourceIdentifier === `wrkinfoSeqno:${row.external_id}` ||
          item.sourceIdentifier === row.external_id),
    );
  }
  if (row.external_source === "emuseum") {
    return KOREAN_MUST_HAVE_ARTWORKS_DOMESTIC.find(
      (item) => item.sourceIdentifier === row.external_id,
    );
  }
  return undefined;
}

export function isMmcaHolding(row: ArtworkSeedRow): boolean {
  return row.external_source === "mmca" || row.museum === "국립현대미술관";
}

export function isNationalMuseumHolding(row: ArtworkSeedRow): boolean {
  return row.external_source === "emuseum" || NATIONAL_MUSEUM_PATTERN.test(row.museum);
}

export function isFamousPriorityArtistRow(row: ArtworkSeedRow): boolean {
  const blob = `${row.artist_ko ?? ""} ${row.title_ko ?? ""} ${row.title}`;
  return KOREAN_PRIORITY_ARTISTS.some((artist) => blob.includes(artist.nameKo));
}

export function isFamousObjectRow(row: ArtworkSeedRow): boolean {
  const blob = `${row.title_ko ?? ""} ${row.title} ${row.medium ?? ""} ${row.historical_context ?? ""}`;
  return FAMOUS_OBJECT_PATTERN.test(blob);
}

export function qualityScore(row: ArtworkSeedRow): number {
  let score = 0;
  if (checklistEntryForRow(row) || isFamousPriorityArtistRow(row) || isFamousObjectRow(row)) {
    score += 5;
  }
  if (row.image_url) score += 4;
  if (row.title_ko) score += 2;
  if (row.artist_ko) score += 2;
  if (row.period) score += 1;
  if (row.medium) score += 1;
  if (row.source_url) score += 1;
  return score;
}

function isLowPriorityTitle(title: string): boolean {
  return LOW_PRIORITY_TITLE_PATTERN.test(title);
}

function isImportantEnoughForMetadataOnly(row: ArtworkSeedRow): boolean {
  return Boolean(
    checklistEntryForRow(row) ||
      isMmcaHolding(row) ||
      isFamousPriorityArtistRow(row) ||
      isFamousObjectRow(row) ||
      row.historical_context?.includes("국보"),
  );
}

export function keepReason(row: ArtworkSeedRow): { keep: true } | { keep: false; reason: string } {
  const title = row.title_ko ?? row.title;
  if (isLowPriorityTitle(title) && !checklistEntryForRow(row)) {
    return {
      keep: false,
      reason: "low-quality: document/relic type is not a famous artwork or object",
    };
  }
  if (
    !checklistEntryForRow(row) &&
    !isMmcaHolding(row) &&
    !isFamousPriorityArtistRow(row) &&
    !isFamousObjectRow(row)
  ) {
    return {
      keep: false,
      reason: "low-quality: not a priority artist, famous object, or checklist work",
    };
  }
  if (!row.image_url && !isImportantEnoughForMetadataOnly(row)) {
    return {
      keep: false,
      reason: "low-quality: metadata-only without famous artist/object importance",
    };
  }
  if (
    qualityScore(row) < 8 &&
    !checklistEntryForRow(row) &&
    !isMmcaHolding(row) &&
    !isFamousPriorityArtistRow(row)
  ) {
    return { keep: false, reason: "low-quality: quality score below threshold" };
  }
  return { keep: true };
}

function rankBucket(row: ArtworkSeedRow): number {
  if (isMmcaHolding(row) && (isFamousPriorityArtistRow(row) || checklistEntryForRow(row))) {
    return 2;
  }
  if (checklistEntryForRow(row) || isFamousObjectRow(row) || isFamousPriorityArtistRow(row)) {
    return 1;
  }
  return 0;
}

export function compareDomesticRank(left: ArtworkSeedRow, right: ArtworkSeedRow): number {
  const bucket = rankBucket(right) - rankBucket(left);
  if (bucket !== 0) return bucket;
  const score = qualityScore(right) - qualityScore(left);
  if (score !== 0) return score;
  const image = Number(Boolean(right.image_url)) - Number(Boolean(left.image_url));
  if (image !== 0) return image;
  return (left.title_ko ?? left.title).localeCompare(right.title_ko ?? right.title, "ko");
}

export function selectRankedDomesticRows(
  rows: ArtworkSeedRow[],
  skipped: SkippedRecord[],
  limit = TARGET_COUNT,
): ArtworkSeedRow[] {
  const kept: ArtworkSeedRow[] = [];
  const ranked = [...rows].sort(compareDomesticRank);
  for (const row of ranked) {
    const decision = keepReason(row);
    if (!decision.keep) {
      skipped.push({
        identifier: `${row.external_source}:${row.external_id}`,
        reason: decision.reason,
      });
      continue;
    }
    if (kept.length >= limit) {
      skipped.push({
        identifier: `${row.external_source}:${row.external_id}`,
        reason: `low-quality: ranked below the ${limit}-record quality cap (${row.title_ko})`,
      });
      continue;
    }
    kept.push(row);
  }
  return kept;
}

export async function fetchXml(url: string): Promise<{ ok: true; xml: string } | { ok: false; error: string }> {
  try {
    await throttle.wait();
    const response = await fetch(url, {
      headers: {
        Accept: "application/xml,text/xml,*/*",
        "User-Agent": USER_AGENT,
      },
      signal: AbortSignal.timeout(25000),
    });
    if (!response.ok) {
      return { ok: false, error: `HTTP ${response.status} for ${url}` };
    }
    return { ok: true, xml: await response.text() };
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown error";
    return { ok: false, error: message };
  }
}

type ChaListHit = {
  kdcd: string;
  asno: string;
  ctcd: string;
  titleKo: string;
  admin: string;
  designation: string;
};

function parseChaList(xml: string): ChaListHit[] {
  const hits: ChaListHit[] = [];
  for (const chunk of xmlItems(xml)) {
    const fields = xmlItemFields(chunk);
    const kdcd = fields.ccbaKdcd;
    const asno = fields.ccbaAsno;
    const ctcd = fields.ccbaCtcd;
    const titleKo = fields.ccbaMnm1;
    if (!kdcd || !asno || !ctcd || !titleKo) continue;
    hits.push({
      kdcd,
      asno,
      ctcd,
      titleKo,
      admin: fields.ccbaAdmin ?? "",
      designation: fields.ccmaName ?? "",
    });
  }
  return hits;
}

export async function listChaKind(options: {
  kdcd: string;
  pageIndex: number;
  pageUnit?: number;
  name?: string;
}): Promise<{ total: number; hits: ChaListHit[] } | { error: string }> {
  const params = new URLSearchParams({
    pageUnit: String(options.pageUnit ?? 100),
    pageIndex: String(options.pageIndex),
    ccbaKdcd: options.kdcd,
    ccbaCncl: "N",
  });
  if (options.name) params.set("ccbaMnm1", options.name);
  const result = await fetchXml(`${CHA_LIST_URL}?${params.toString()}`);
  if (!result.ok) return { error: result.error };
  const total = Number(xmlFirst(result.xml, "totalCnt") ?? 0);
  return { total, hits: parseChaList(result.xml) };
}

function preferredChaImage(xml: string): { url: string; nuri: string } | null {
  for (const chunk of xmlItems(xml)) {
    const nuri = (xmlFirst(chunk, "imageNuri") ?? "").trim().toUpperCase();
    const url = xmlFirst(chunk, "imageUrl");
    if ((nuri === "A" || nuri === "E") && url) {
      return { url, nuri };
    }
  }
  return null;
}

function toHttpsKhs(url: string): string {
  return url.replace(/^http:\/\/www\.khs\.go\.kr/i, "https://www.khs.go.kr");
}

function koglLicense(nuri: string): string {
  if (nuri === "E") {
    return "공공누리 제0유형; 국가유산청 제공 사진. 출처: 국가유산청";
  }
  return "공공누리 제1유형(출처표시); 국가유산청 제공 사진. 출처: 국가유산청";
}

function isMovableMuseumObject(fields: Record<string, string>, museum: string): boolean {
  const title = fields.ccbaMnm1 ?? "";
  const medium = [fields.gcodeName, fields.bcodeName, fields.mcodeName, fields.scodeName]
    .filter(Boolean)
    .join(" ");
  if (
    /본관|사옥|교회|성당|역 |교$/.test(title) &&
    /등록문화유산|건조물/.test(`${fields.gcodeName ?? ""} ${medium}`)
  ) {
    return false;
  }
  if (isPriorityHoldingInstitution(museum)) {
    return Boolean(title);
  }
  if (/건조물|건물|사적|기념물|천연기념물/.test(medium) && !/동산|유물|회화|조각|도자/.test(medium)) {
    return false;
  }
  return Boolean(title);
}

function mapChaDetail(
  fields: Record<string, string>,
  image: { url: string; nuri: string } | null,
): ArtworkSeedRow | { error: string } {
  const kdcd = fields.ccbaKdcd;
  const asno = fields.ccbaAsno;
  const ctcd = fields.ccbaCtcd;
  const titleKo = nullableText(fields.ccbaMnm1);
  if (!kdcd || !asno || !ctcd || !titleKo) {
    return { error: "missing CHA identifiers or title" };
  }
  const museum =
    nullableText(fields.ccbaAdmin) ??
    nullableText(fields.ccbaPoss) ??
    "소장처 미상";
  if (!isMovableMuseumObject(fields, museum)) {
    return { error: "not a movable museum object" };
  }

  const titleHanja = nullableText(fields.ccbaMnm2);
  const era = nullableText(fields.ccceName);
  const publicDomain = isPublicDomainEra(era);
  const chaId = chaExternalId(kdcd, asno, ctcd);
  const artistKo =
    artistFromOfficialTitle(titleKo) ??
    checklistArtistForCha(chaId) ??
    artistFromOfficialContent(fields.content) ??
    "작가 미상";
  const artist = artistEnFor(artistKo) ?? artistKo;
  const medium = nullableText(
    [fields.bcodeName, fields.mcodeName, fields.scodeName]
      .map((value) => nullableText(value))
      .filter((value): value is string => Boolean(value))
      .join(" / "),
  );
  const designation = nullableText(fields.ccmaName);
  const designatedOn = nullableText(fields.ccbaAsdt);
  const historical = [
    designation,
    designatedOn && designatedOn.length === 8
      ? `지정일 ${designatedOn.slice(0, 4)}-${designatedOn.slice(4, 6)}-${designatedOn.slice(6, 8)}`
      : designatedOn
        ? `지정일 ${designatedOn}`
        : null,
    era ? `시대 ${era}` : null,
  ]
    .filter((part): part is string => Boolean(part))
    .join(". ");

  let imageUrl: string | null = null;
  let imageLicense: string | null =
    "Image not stored (reproduction rights unclear, restricted, or not KOGL Type 1/0).";
  if (image && publicDomain) {
    const httpsUrl = toHttpsKhs(image.url);
    if (isUsableImageUrl(httpsUrl)) {
      imageUrl = httpsUrl;
      imageLicense = koglLicense(image.nuri);
    }
  } else if (!publicDomain) {
    imageLicense =
      "Image not stored (artwork still in copyright or era is modern/contemporary). Metadata from 국가유산청.";
  }

  return {
    external_source: "cha",
    external_id: chaId,
    title: titleHanja ?? titleKo,
    title_ko: titleKo,
    artist,
    artist_ko: artistKo,
    year_text: era,
    movement: null,
    period: era,
    medium,
    museum,
    country: "대한민국",
    short_description: stripHtml(decodeXmlText(fields.content ?? "")) ??
      nullableText(historical),
    historical_context: nullableText(historical),
    image_url: imageUrl,
    source_url: heritageRecordUrl(kdcd, asno, ctcd),
    image_license: imageLicense,
    is_public_domain: publicDomain,
  };
}

export async function fetchChaDetailRow(
  kdcd: string,
  asno: string,
  ctcd: string,
): Promise<ArtworkSeedRow | { error: string }> {
  const detailParams = new URLSearchParams({
    ccbaKdcd: kdcd,
    ccbaAsno: asno,
    ccbaCtcd: ctcd,
  });
  const detail = await fetchXml(`${CHA_DETAIL_URL}?${detailParams.toString()}`);
  if (!detail.ok) return { error: detail.error };
  const itemXml = xmlItems(detail.xml)[0] ?? detail.xml;
  const fields = {
    ...xmlItemFields(itemXml),
    ccbaKdcd: xmlFirst(detail.xml, "ccbaKdcd") ?? "",
    ccbaAsno: xmlFirst(detail.xml, "ccbaAsno") ?? "",
    ccbaCtcd: xmlFirst(detail.xml, "ccbaCtcd") ?? "",
    ccbaCpno: xmlFirst(detail.xml, "ccbaCpno") ?? "",
  };
  const imageXml = await fetchXml(`${CHA_IMAGE_URL}?${detailParams.toString()}`);
  const image = imageXml.ok ? preferredChaImage(imageXml.xml) : null;
  return mapChaDetail(fields, image);
}

function hitPriority(hit: ChaListHit, checklistIds: Set<string>): number {
  const id = chaExternalId(hit.kdcd, hit.asno, hit.ctcd);
  if (checklistIds.has(id)) return 1000;
  if (hit.admin === "국립현대미술관") return 900;
  let score = hit.kdcd === "11" ? 200 : hit.kdcd === "79" ? 100 : 50;
  if (FAMOUS_OBJECT_PATTERN.test(hit.titleKo)) score += 80;
  if (KOREAN_PRIORITY_ARTISTS.some((artist) => hit.titleKo.includes(artist.nameKo))) {
    score += 80;
  }
  if (isLowPriorityTitle(hit.titleKo)) score -= 200;
  return score;
}

function checklistChaTargets(): ChaListHit[] {
  const hits: ChaListHit[] = [];
  for (const item of KOREAN_MUST_HAVE_ARTWORKS_DOMESTIC) {
    const parsed = item.sourceIdentifier ? parseChaId(item.sourceIdentifier) : null;
    if (!parsed) continue;
    hits.push({
      kdcd: parsed.kdcd,
      asno: parsed.asno,
      ctcd: parsed.ctcd,
      titleKo: item.title,
      admin: item.institution,
      designation: "",
    });
  }
  return hits;
}

export async function collectChaMuseumHoldings(options: {
  skipped: SkippedRecord[];
  existing: Set<string>;
  limit: number;
}): Promise<CollectorResult> {
  const rows: ArtworkSeedRow[] = [];
  const skipped = options.skipped;
  let fetchedCount = 0;
  let duplicateCount = 0;
  const queue: ChaListHit[] = [];
  const queued = new Set<string>();
  let omittedLowQuality = 0;
  const checklistIds = new Set(
    checklistChaTargets().map((hit) => chaExternalId(hit.kdcd, hit.asno, hit.ctcd)),
  );

  for (const hit of checklistChaTargets()) {
    const id = chaExternalId(hit.kdcd, hit.asno, hit.ctcd);
    queued.add(id);
    queue.push(hit);
  }

  const enqueue = (hit: ChaListHit, requireNationalMuseum: boolean) => {
    const id = chaExternalId(hit.kdcd, hit.asno, hit.ctcd);
    if (queued.has(id) || options.existing.has(`cha:${id}`)) return;
    if (checklistIds.has(id)) {
      queued.add(id);
      queue.push(hit);
      return;
    }
    if (isLowPriorityTitle(hit.titleKo)) {
      omittedLowQuality += 1;
      return;
    }
    if (requireNationalMuseum && !isPriorityHoldingInstitution(hit.admin)) return;
    if (
      !FAMOUS_OBJECT_PATTERN.test(hit.titleKo) &&
      hit.admin !== "국립현대미술관" &&
      !KOREAN_PRIORITY_ARTISTS.some((artist) => hit.titleKo.includes(artist.nameKo))
    ) {
      omittedLowQuality += 1;
      return;
    }
    if (hit.kdcd === "12" && !FAMOUS_OBJECT_PATTERN.test(hit.titleKo) && hit.admin !== "국립현대미술관") {
      omittedLowQuality += 1;
      return;
    }
    queued.add(id);
    queue.push(hit);
  };

  console.log("Searching 국가유산청 for famous titles and priority artists...");
  const modernArtistSearches = new Set<string>(USER_PRIORITY_ARTIST_NAMES);
  for (const name of CHA_NAME_SEARCHES) {
    const kdcds = modernArtistSearches.has(name) ? ["79"] : ["11", "12", "79"];
    for (const kdcd of kdcds) {
      const listed = await listChaKind({ kdcd, pageIndex: 1, name });
      if ("error" in listed) {
        skipped.push({ identifier: `cha search ${kdcd} ${name}`, reason: listed.error });
        continue;
      }
      for (const hit of listed.hits) {
        enqueue(hit, hit.admin !== "국립현대미술관");
      }
    }
  }

  console.log("Listing 국가유산청 designated objects...");
  for (const kdcd of ["11", "12", "79"]) {
    const maxPages = kdcd === "11" ? 4 : kdcd === "79" ? 8 : 3;
    for (let page = 1; page <= maxPages; page += 1) {
      console.log(`CHA list kdcd=${kdcd} page=${page}`);
      const listed = await listChaKind({ kdcd, pageIndex: page });
      if ("error" in listed) {
        skipped.push({ identifier: `cha list ${kdcd} page ${page}`, reason: listed.error });
        break;
      }
      for (const hit of listed.hits) {
        if (kdcd === "79" && hit.admin !== "국립현대미술관") continue;
        enqueue(hit, true);
      }
      if (page * 100 >= listed.total) break;
    }
  }

  console.log(`CHA detail queue: ${queue.length}`);
  if (omittedLowQuality > 0) {
    skipped.push({
      identifier: "cha list filter",
      reason: `low-quality: omitted ${omittedLowQuality} designated-object list hits that were documents or not famous types`,
    });
  }
  queue.sort((left, right) => hitPriority(right, checklistIds) - hitPriority(left, checklistIds));
  for (const hit of queue) {
    if (rows.length >= options.limit) break;
    const id = chaExternalId(hit.kdcd, hit.asno, hit.ctcd);
    const key = `cha:${id}`;
    if (options.existing.has(key)) {
      duplicateCount += 1;
      continue;
    }
    fetchedCount += 1;
    const mapped = await fetchChaDetailRow(hit.kdcd, hit.asno, hit.ctcd);
    if ("error" in mapped) {
      skipped.push({ identifier: key, reason: mapped.error });
      continue;
    }
    options.existing.add(key);
    rows.push(mapped);
    console.log(`OK  cha ${mapped.title_ko} — ${mapped.museum} (${mapped.external_id})`);
  }

  return { rows, skipped, fetchedCount, duplicateCount };
}

export function collectVerifiedMmcaChecklistRows(options: {
  skipped: SkippedRecord[];
  existing: Set<string>;
}): CollectorResult {
  const rows: ArtworkSeedRow[] = [];
  let duplicateCount = 0;
  for (const item of KOREAN_MUST_HAVE_ARTWORKS_DOMESTIC) {
    if (item.source !== "mmca" || !item.sourceIdentifier) continue;
    const match = item.sourceIdentifier.match(/wrkinfoSeqno:(\d+)/);
    if (!match) {
      options.skipped.push({
        identifier: item.sourceIdentifier,
        reason: "MMCA checklist item is missing a wrkinfoSeqno",
      });
      continue;
    }
    const id = match[1];
    const key = `mmca:${id}`;
    if (options.existing.has(key)) {
      duplicateCount += 1;
      continue;
    }
    options.existing.add(key);
    rows.push({
      external_source: "mmca",
      external_id: id,
      title: item.titleEn ?? item.title,
      title_ko: item.title,
      artist: artistEnFor(item.artist) ?? item.artist,
      artist_ko: item.artist,
      year_text: item.yearText ?? null,
      movement: null,
      period: item.yearText ?? null,
      medium: item.medium ?? null,
      museum: item.institution,
      country: "대한민국",
      short_description: null,
      historical_context: null,
      image_url: null,
      source_url: item.sourceUrl,
      image_license:
        "국립현대미술관 소장품 이미지는 무단 복제·전송·배포할 수 없음 (MMCA 저작권 안내). Metadata only.",
      is_public_domain: false,
    });
    console.log(`OK  mmca ${item.title} — ${item.artist} (${id})`);
  }
  return {
    rows,
    skipped: options.skipped,
    fetchedCount: rows.length,
    duplicateCount,
  };
}

type EmuseumListItem = {
  id?: string;
  name?: string;
  nameKr?: string;
  nameEn?: string;
  nameCn?: string;
  museumName2?: string;
  museumCode?: string;
  relicNo?: string;
  nationalityCode?: string;
  materialCode?: string;
  imgUri?: string;
  glsv?: string;
};

type EmuseumListResponse = {
  resultCode?: string;
  resultMsg?: string;
  params?: Record<string, string>;
  list?: EmuseumListItem[];
  totalCount?: number;
};

type EmuseumDetailResponse = EmuseumListResponse & {
  list?: Array<
    EmuseumListItem & {
      desc?: string;
      nationalityName1?: string;
      nationalityName2?: string;
      materialName1?: string;
      purposeName1?: string;
      purposeName2?: string;
      purposeName3?: string;
      sizeInfo?: string;
    }
  >;
};

export function emuseumServiceKey(): string | null {
  return (
    nullableText(process.env.EMUSEUM_SERVICE_KEY) ??
    nullableText(process.env.DATA_GO_KR_SERVICE_KEY) ??
    nullableText(process.env.DATA_GO_KR_API_KEY)
  );
}

export function kcisaServiceKey(): string | null {
  return (
    nullableText(process.env.KCISA_SERVICE_KEY) ??
    nullableText(process.env.CULTURE_API_KEY) ??
    nullableText(process.env.DATA_GO_KR_SERVICE_KEY) ??
    nullableText(process.env.DATA_GO_KR_API_KEY)
  );
}

function isDemoLockedList(
  requestedName: string,
  response: EmuseumListResponse,
): boolean {
  const echoed = nullableText(response.params?.name);
  if (!echoed) return false;
  return echoed !== requestedName && echoed === "백제";
}

function mapEmuseumDetail(
  item: NonNullable<EmuseumDetailResponse["list"]>[number],
): ArtworkSeedRow | { error: string } {
  const id = nullableText(item.id);
  const titleKo = nullableText(item.nameKr) ?? nullableText(item.name);
  if (!id || !titleKo) return { error: "missing eMuseum id or title" };
  const museum = nullableText(item.museumName2) ?? "e뮤지엄";
  const titleEn = nullableText(item.nameEn);
  const era = nullableText(item.nationalityName2) ?? nullableText(item.nationalityName1);
  const publicDomain = isPublicDomainEra(era);
  const koglType1 = item.glsv === "1";
  const medium = nullableText(
    [item.purposeName3, item.purposeName2, item.materialName1, item.sizeInfo]
      .map((value) => nullableText(value))
      .filter((value): value is string => Boolean(value))
      .join(" / "),
  );

  return {
    external_source: "emuseum",
    external_id: id,
    title: titleEn ?? nullableText(item.name) ?? titleKo,
    title_ko: titleKo,
    artist: "작가 미상",
    artist_ko: "작가 미상",
    year_text: era,
    movement: null,
    period: era,
    medium,
    museum,
    country: item.nationalityName1 === "한국" ? "대한민국" : null,
    short_description: stripHtml(item.desc),
    historical_context: null,
    image_url: null,
    source_url: `https://www.emuseum.go.kr/detail?relicId=${id}`,
    image_license: koglType1
      ? "e뮤지엄 기록상 공공누리 표시(glsv=1)가 있으나 이미지 URL이 토큰 만료형이라 저장하지 않음. 출처: e뮤지엄."
      : "Image not stored (e뮤지엄 이미지 토큰 URL은 불안정하고, 객체별 공공누리를 이 파이프라인에서 안정적으로 확인하지 못함).",
    is_public_domain: publicDomain,
  };
}

export async function collectEmuseumApiRows(options: {
  skipped: SkippedRecord[];
  existing: Set<string>;
  limit: number;
}): Promise<CollectorResult> {
  const key = emuseumServiceKey();
  const skipped = options.skipped;
  if (!key) {
    skipped.push({
      identifier: "emuseum",
      reason:
        "EMUSEUM_SERVICE_KEY / DATA_GO_KR_SERVICE_KEY is not set. Official e뮤지엄 Open API requires a registered data.go.kr key. Documented testkey is demo-locked.",
    });
    return { rows: [], skipped, fetchedCount: 0, duplicateCount: 0 };
  }

  const rows: ArtworkSeedRow[] = [];
  let fetchedCount = 0;
  let duplicateCount = 0;
  const queries = [
    ...KOREAN_MUST_HAVE_ARTWORKS_DOMESTIC.filter((item) => item.source === "emuseum").map(
      (item) => item.title,
    ),
    ...KOREAN_PRIORITY_ARTISTS.map((artist) => artist.nameKo),
    "금동 반가 사유상",
    "청자",
    "백자 달항아리",
    "풍속도",
    "인왕제색도",
    "세한도",
  ];

  for (const query of queries) {
    if (rows.length >= options.limit) break;
    const params = new URLSearchParams({
      serviceKey: key,
      name: query,
      numOfRows: "10",
      pageNo: "1",
    });
    const listed = await fetchJson<EmuseumListResponse>(
      `${EMUSEUM_LIST_URL}?${params.toString()}`,
      { throttle },
    );
    if (!listed.ok) {
      skipped.push({ identifier: `emuseum search ${query}`, reason: listed.error });
      continue;
    }
    if (isDemoLockedList(query, listed.data)) {
      skipped.push({
        identifier: "emuseum",
        reason:
          "API echoed the documented sample query (백제) instead of the requested name. The key is demo-locked; register a real service key.",
      });
      break;
    }
    for (const hit of listed.data.list ?? []) {
      if (rows.length >= options.limit) break;
      const id = nullableText(hit.id);
      if (!id) continue;
      const keyId = `emuseum:${id}`;
      if (options.existing.has(keyId)) {
        duplicateCount += 1;
        continue;
      }
      fetchedCount += 1;
      const detail = await fetchJson<EmuseumDetailResponse>(
        `${EMUSEUM_DETAIL_URL}?${new URLSearchParams({ serviceKey: key, id }).toString()}`,
        { throttle },
      );
      if (!detail.ok) {
        skipped.push({ identifier: keyId, reason: detail.error });
        continue;
      }
      const item = detail.data.list?.[0];
      if (!item) {
        skipped.push({ identifier: keyId, reason: "detail returned no item" });
        continue;
      }
      const mapped = mapEmuseumDetail(item);
      if ("error" in mapped) {
        skipped.push({ identifier: keyId, reason: mapped.error });
        continue;
      }
      if (
        !NATIONAL_MUSEUM_PATTERN.test(mapped.museum) &&
        mapped.museum !== "국립현대미술관"
      ) {
        skipped.push({
          identifier: keyId,
          reason: `held by ${mapped.museum}; initial import keeps national museums`,
        });
        continue;
      }
      const decision = keepReason(mapped);
      if (!decision.keep) {
        skipped.push({ identifier: keyId, reason: decision.reason });
        continue;
      }
      options.existing.add(keyId);
      rows.push(mapped);
      console.log(`OK  emuseum ${mapped.title_ko} — ${mapped.museum} (${mapped.external_id})`);
    }
  }

  return { rows, skipped, fetchedCount, duplicateCount };
}

type KcisaItem = Record<string, string>;

function parseKcisaItems(xml: string): KcisaItem[] {
  return xmlItems(xml).map(xmlItemFields);
}

function mapMmcaKcisa(item: KcisaItem): ArtworkSeedRow | { error: string } {
  const titleKo =
    nullableText(item.title) ??
    nullableText(item.alternativeTitle) ??
    nullableText(item.Title);
  const identifier =
    nullableText(item.identifier) ??
    nullableText(item.referenceIdentifier) ??
    nullableText(item.url) ??
    nullableText(item.URL);
  if (!titleKo || !identifier) {
    return { error: "MMCA KCISA item missing title or identifier" };
  }
  const artistKo =
    nullableText(item.creator) ??
    nullableText(item.author) ??
    nullableText(item.Creator) ??
    "작가 미상";
  const year =
    nullableText(item.regDate) ??
    nullableText(item.temporalCoverage) ??
    nullableText(item.issued);
  const sourceUrl =
    nullableText(item.url) ??
    nullableText(item.URL) ??
    nullableText(item.referenceIdentifier);
  const wrkMatch = identifier.match(/(\d{3,})/);

  return {
    external_source: "mmca",
    external_id: identifier,
    title: nullableText(item.alternativeTitle) ?? titleKo,
    title_ko: titleKo,
    artist: artistEnFor(artistKo) ?? artistKo,
    artist_ko: artistKo,
    year_text: year,
    movement: null,
    period: year,
    medium: nullableText(item.extent) ?? nullableText(item.format) ?? nullableText(item.medium),
    museum: "국립현대미술관",
    country: "대한민국",
    short_description: stripHtml(item.description),
    historical_context: null,
    image_url: null,
    source_url:
      sourceUrl ??
      (wrkMatch
        ? `https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=${wrkMatch[1]}`
        : "https://www.mmca.go.kr/collections/collectionsList.do"),
    image_license:
      "국립현대미술관 소장품 이미지는 무단 복제·전송·배포할 수 없음 (MMCA 저작권 안내). Metadata only.",
    is_public_domain: false,
  };
}

export async function collectMmcaKcisaRows(options: {
  skipped: SkippedRecord[];
  existing: Set<string>;
  limit: number;
}): Promise<CollectorResult> {
  const key = kcisaServiceKey();
  const skipped = options.skipped;
  if (!key) {
    skipped.push({
      identifier: "mmca",
      reason:
        "KCISA_SERVICE_KEY / DATA_GO_KR_SERVICE_KEY is not set. Official MMCA collection API https://api.kcisa.kr/openapi/service/rest/meta10/get20150041 requires a registered serviceKey.",
    });
    return { rows: [], skipped, fetchedCount: 0, duplicateCount: 0 };
  }

  const rows: ArtworkSeedRow[] = [];
  let fetchedCount = 0;
  let duplicateCount = 0;
  const priorityNames = new Set(KOREAN_PRIORITY_ARTISTS.map((artist) => artist.nameKo));

  for (let page = 1; page <= 20 && rows.length < options.limit; page += 1) {
    const params = new URLSearchParams({
      serviceKey: key,
      numOfRows: "50",
      pageNo: String(page),
    });
    const xml = await fetchXml(`${MMCA_KCISA_URL}?${params.toString()}`);
    if (!xml.ok) {
      skipped.push({ identifier: `mmca page ${page}`, reason: xml.error });
      break;
    }
    const items = parseKcisaItems(xml.xml);
    if (items.length === 0) break;
    const ranked = [...items].sort((left, right) => {
      const leftCreator = left.creator ?? left.Creator ?? "";
      const rightCreator = right.creator ?? right.Creator ?? "";
      const leftScore = [...priorityNames].some((name) => leftCreator.includes(name)) ? 1 : 0;
      const rightScore = [...priorityNames].some((name) => rightCreator.includes(name)) ? 1 : 0;
      return rightScore - leftScore;
    });
    for (const item of ranked) {
      if (rows.length >= options.limit) break;
      fetchedCount += 1;
      const mapped = mapMmcaKcisa(item);
      if ("error" in mapped) {
        skipped.push({ identifier: `mmca page ${page}`, reason: mapped.error });
        continue;
      }
      const keyId = `mmca:${mapped.external_id}`;
      if (options.existing.has(keyId)) {
        duplicateCount += 1;
        continue;
      }
      if (!isFamousPriorityArtistRow(mapped) && !checklistEntryForRow(mapped)) {
        skipped.push({
          identifier: keyId,
          reason: "low-quality: MMCA record is not a priority-artist or checklist holding",
        });
        continue;
      }
      options.existing.add(keyId);
      rows.push(mapped);
      console.log(`OK  mmca ${mapped.title_ko} — ${mapped.artist_ko} (${mapped.external_id})`);
    }
  }

  return { rows, skipped, fetchedCount, duplicateCount };
}

export function crossSourceDuplicateComments(rows: ArtworkSeedRow[]): SkippedRecord[] {
  const notes: SkippedRecord[] = [];
  for (let i = 0; i < rows.length; i += 1) {
    const left = rows[i];
    for (let j = i + 1; j < rows.length; j += 1) {
      const right = rows[j];
      if (left.external_source === right.external_source) continue;
      const leftTitle = (left.title_ko ?? left.title).replace(/\s+/g, "");
      const rightTitle = (right.title_ko ?? right.title).replace(/\s+/g, "");
      if (leftTitle.length < 2 || leftTitle !== rightTitle) continue;
      if ((left.artist_ko ?? "") !== (right.artist_ko ?? "")) continue;
      notes.push({
        identifier: `${left.external_source}:${left.external_id} ~ ${right.external_source}:${right.external_id}`,
        reason: `likely same famous work recorded by two sources; not merged (${left.title_ko} / ${left.artist_ko})`,
      });
    }
  }
  return notes;
}

export function coverageReportLines(rows: ArtworkSeedRow[], skipped: SkippedRecord[]): string[] {
  const withImages = rows.filter((row) => row.image_url).length;
  const mmcaCount = rows.filter(isMmcaHolding).length;
  const nationalCount = rows.filter(isNationalMuseumHolding).length;
  const famousObjectCount = rows.filter(isFamousObjectRow).length;
  const metadataOnly = rows.length - withImages;
  const lowQualitySkipped = skipped.reduce((total, item) => {
    if (!item.reason.startsWith("low-quality")) return total;
    const omitted = item.reason.match(/omitted (\d+)/);
    return total + (omitted ? Number(omitted[1]) : 1);
  }, 0);
  const artistLines = USER_PRIORITY_ARTIST_NAMES.map((name) => {
    const count = rows.filter((row) => `${row.artist_ko ?? ""} ${row.title_ko ?? ""}`.includes(name)).length;
    return `  ${name}: ${count}`;
  });
  return [
    `MMCA records: ${mmcaCount}`,
    `National Museum/eMuseum records: ${nationalCount}`,
    `image coverage: ${withImages}/${rows.length}`,
    "priority-artist coverage:",
    ...artistLines,
    `famous-object coverage: ${famousObjectCount}`,
    `metadata-only count: ${metadataOnly}`,
    `skipped low-quality count: ${lowQualitySkipped}`,
  ];
}

export async function writeDomesticSeed(options: {
  generator: string;
  sourceLabel: string;
  collected: CollectorResult;
}): Promise<void> {
  const skipped = [...options.collected.skipped];
  const rows = selectRankedDomesticRows(options.collected.rows, skipped);
  const duplicateNotes = crossSourceDuplicateComments(rows);
  const allSkipped = [...skipped, ...duplicateNotes];
  const coverage = coverageReportLines(rows, allSkipped);
  const sql = [
    ...coverage.map((line) => `-- ${line}`),
    renderArtworkSeedSql({
      generator: options.generator,
      sourceLabel: options.sourceLabel,
      rows,
      skipped: allSkipped,
    }),
  ].join("\n");
  const outputPath = await writeSeedFile(OUTPUT_SQL, sql);
  printImportSummary({
    fetchedCount: options.collected.fetchedCount,
    validCount: rows.length,
    skippedCount: allSkipped.length,
    duplicateCount: options.collected.duplicateCount,
    missingArtistCount: countMissingArtist(allSkipped),
    missingImageCount: rows.filter((row) => !row.image_url).length,
    sqlRowCount: rows.length,
    outputPath,
  });
  for (const line of coverage) {
    console.log(line);
  }
}
