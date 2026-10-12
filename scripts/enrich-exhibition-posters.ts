/**
 * Offline exhibition poster/key-visual enrichment for the NORMAL app.
 *
 * Second comprehensive pass (v2). Reads current/upcoming exhibition rows,
 * inspects approved official APIs, validates image bytes, and writes:
 *   data/exhibition-poster-audit-v2.json
 *   data/exhibition-poster-report-v2.md
 *   supabase/exhibition-posters-enrichment-v2.sql
 *
 * Categories:
 *   A reusable_confirmed — verified reusable (SQL only for newly proposed)
 *   B official_image_found_reuse_unclear — poster exists, reuse unclear
 *   C official_image_found_reuse_prohibited — poster exists, reuse forbidden
 *   D no_image_found — no official poster found
 *
 * Does not mutate Supabase. Do not run this from /exhibitions page requests.
 *
 * Run: npm run enrich:exhibition-posters
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { koreaTodayIso } from "../lib/exhibitions.ts";
import { sqlLiteral, USER_AGENT } from "./lib/artwork-import.ts";
import { loadLocalEnvFiles } from "./lib/local-env.ts";

const AUDIT_JSON_PATH = path.join("data", "exhibition-poster-audit-v2.json");
const AUDIT_MD_PATH = path.join("data", "exhibition-poster-report-v2.md");
const SQL_PATH = path.join("supabase", "exhibition-posters-enrichment-v2.sql");

const OA_15323_SOURCE =
  "http://data.seoul.go.kr/dataList/OA-15323/S/1/datasetView.do";
const OA_15486_SOURCE =
  "http://data.seoul.go.kr/dataList/OA-15486/S/1/datasetView.do";
const KOGL_TYPE1_LABEL = "공공누리 제1유형";

const MIN_IMAGE_BYTES = 8_000;
const MAX_IMAGE_BYTES = 8_000_000;
const MIN_SHORT_SIDE = 200;
const MAX_ASPECT = 3.2;

const RELATED_PROGRAM_PATTERN =
  /연계|강연|워크숍|워크샵|프로그램|학술대회|해설사|특강|강좌|북토크|교육 프로그램|도슨트|투어|아티스트 토크|런치박스/;

const BLOCKED_VENUE_PATTERN =
  /국립현대미술관|리움|Leeum|예술의전당|한가람|DDP|동대문디자인/;

const IMAGE_FIELD_PATTERN = /img|image|thumb|poster|fileurl|file_url|main_img/i;

const SEARCH_STOPWORDS = new Set([
  "나의",
  "우리",
  "서울",
  "전시",
  "기획",
  "특별",
  "대표",
  "한국",
  "근대",
  "거장전",
  "미디어",
  "작가전",
  "타이틀",
  "매치",
  "산은",
  "안에",
  "있다",
  "너는",
  "자리",
  "이후",
  "공간",
  "안으로",
  "하나",
  "이야기",
]);

type ImageReuseStatus =
  | "none"
  | "kogl_type0"
  | "kogl_type1"
  | "public_domain"
  | "wikimedia_commons";

type AuditStatus =
  | "reusable_confirmed"
  | "official_image_found_reuse_unclear"
  | "official_image_found_reuse_prohibited"
  | "no_image_found";

type AuditCategory = "A" | "B" | "C" | "D";

type ExhibitionRow = {
  id: string;
  title: string;
  venue: string;
  official_url: string | null;
  external_source: string | null;
  external_id: string | null;
  start_date: string;
  end_date: string;
  description: string | null;
  image_url: string | null;
  image_source_url: string | null;
  image_license: string | null;
  image_reuse_status: string | null;
};

type ValidatedImage = {
  url: string;
  contentType: string;
  bytes: number;
  width: number | null;
  height: number | null;
};

type ProposedPoster = {
  image_url: string;
  image_source_url: string;
  image_license: string;
  image_reuse_status: ImageReuseStatus;
  api_title: string;
  validation: ValidatedImage;
};

type AuditRecord = {
  id: string;
  title: string;
  venue: string;
  official_url: string | null;
  external_source: string | null;
  external_id: string | null;
  start_date: string;
  end_date: string;
  status: "current" | "upcoming";
  current_image_url: string | null;
  current_image_reuse_status: string | null;
  official_source_available: boolean;
  discovered_image_url: string | null;
  discovered_source: string | null;
  discovered_license: string | null;
  discovered_reuse_status: ImageReuseStatus | null;
  audit_status: AuditStatus;
  category: AuditCategory;
  skip_reason: string | null;
  proposed: boolean;
  validation: ValidatedImage | null;
  http_status: number | null;
  mime_type: string | null;
  dimensions: { width: number | null; height: number | null } | null;
  rights_reuse_statement: string | null;
  image_url_stable: boolean | null;
};

type SeoulEventRow = Record<string, string>;

const usedImageUrls = new Set<string>();

async function main(): Promise<void> {
  await loadLocalEnvFiles();
  const today = koreaTodayIso();
  const exhibitions = await loadCurrentUpcomingExhibitions(today);

  const seoulKey =
    nullableText(process.env.SEOUL_OPEN_DATA_KEY) ?? "sample";
  const usingSampleSeoulKey = !nullableText(process.env.SEOUL_OPEN_DATA_KEY);
  const cultureKey =
    nullableText(process.env.DATA_GO_KR_SERVICE_KEY) ??
    nullableText(process.env.DATA_GO_KR_API_KEY) ??
    nullableText(process.env.KCISA_SERVICE_KEY);

  const semaFeed = await loadSemaPsgudInfo(seoulKey);
  const mmcaImages = await discoverMmcaOfficialImages();
  const leeumImages = await discoverLeeumOfficialImages();

  const audits: AuditRecord[] = [];
  const proposed: Array<{ exhibition: ExhibitionRow; poster: ProposedPoster }> =
    [];

  for (const exhibition of exhibitions) {
    const audit = await auditExhibition(exhibition, {
      today,
      seoulKey,
      usingSampleSeoulKey,
      cultureKey,
      semaFeed,
      mmcaImages,
      leeumImages,
    });
    audits.push(audit);
    if (
      audit.proposed &&
      audit.discovered_image_url &&
      audit.validation &&
      audit.discovered_reuse_status
    ) {
      proposed.push({
        exhibition,
        poster: {
          image_url: audit.discovered_image_url,
          image_source_url: audit.discovered_source ?? OA_15486_SOURCE,
          image_license: audit.discovered_license ?? KOGL_TYPE1_LABEL,
          image_reuse_status: audit.discovered_reuse_status,
          api_title: exhibition.title,
          validation: audit.validation,
        },
      });
    }
  }

  const coverageBefore = exhibitions.filter((row) =>
    isReusable(row.image_url, row.image_reuse_status),
  ).length;
  const coverageAfter = audits.filter(
    (row) => row.audit_status === "reusable_confirmed",
  ).length;

  const payload = {
    generated_at: new Date().toISOString(),
    korea_today: today,
    notes: [
      "NORMAL app catalog data only. Demo UI/code was not modified.",
      "SQL is proposed only. Do not apply automatically.",
      "image_url is set only when reuse is KOGL Type 0/1 (or equivalent allowed status).",
      "Categories: A reusable_confirmed, B reuse_unclear, C reuse_prohibited, D no_poster_found.",
      "B/C never write image_url. Detail pages keep the official-link text fallback.",
    ],
    coverage_before: { reusable: coverageBefore, total: exhibitions.length },
    coverage_after_if_sql_applied: {
      reusable: coverageAfter,
      total: exhibitions.length,
    },
    summary: summarize(audits, exhibitions),
    sources_inspected: [
      {
        id: "OA-15323",
        service: "SemaPsgudInfo",
        license: KOGL_TYPE1_LABEL,
        third_party_rights: "없음 (live dataset page)",
        available: semaFeed.ok,
        detail: semaFeed.detail,
      },
      {
        id: "OA-15486",
        service: "culturalEventInfo",
        license: KOGL_TYPE1_LABEL,
        third_party_rights: "없음 (live dataset page 2026-09-21)",
        available: true,
        detail: usingSampleSeoulKey
          ? "SEOUL_OPEN_DATA_KEY unset; used Seoul sample key (max 5 rows per TITLE search)."
          : "Used SEOUL_OPEN_DATA_KEY.",
      },
      {
        id: "culture-portal-openapi",
        service: "B553457 publicperformancedisplays",
        license: "per-record KOGL 0/1 only",
        available: Boolean(cultureKey),
        detail: cultureKey
          ? "DATA_GO_KR / KCISA key present."
          : "No culture portal Open API key; HTML thumbnails were not scraped.",
      },
      {
        id: "mmca-ajax",
        service: "AjaxExhibitionList.do",
        license: "not reusable (복제허가)",
        available: true,
        detail: "Inspected only to record discovery. Never stored in SQL.",
      },
      {
        id: "leeum-list",
        service: "leeum/exhibition/list",
        license: "not reusable (private museum)",
        available: true,
        detail: "Inspected only to record discovery. Never stored in SQL.",
      },
    ],
    reuse_rules: [
      "Store image_url only with image_reuse_status kogl_type0 | kogl_type1 | public_domain | wikimedia_commons.",
      "OA-15323 SemaPsgudInfo MAIN_IMG: KOGL Type 1, store official URL, do not mirror.",
      "OA-15486 culturalEventInfo MAIN_IMG: live dataset is 공공누리 제1유형, 제3저작권자 없음; SeMA matches only.",
      "SeMA website FILE_ID and culture.go.kr HTML thumbs: not stored.",
      "MMCA / Leeum / SAC / DDP: metadata only even if an official poster exists.",
      "Leeum/private venues: official-site presence is not reuse permission.",
      "Related education/talk/workshop listings are not used as the exhibition key visual.",
    ],
    exhibitions: audits,
  };

  await mkdir(path.dirname(AUDIT_JSON_PATH), { recursive: true });
  await mkdir(path.dirname(SQL_PATH), { recursive: true });
  await writeFile(AUDIT_JSON_PATH, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  await writeFile(AUDIT_MD_PATH, renderMarkdown(payload), "utf8");
  await writeFile(SQL_PATH, renderSql(proposed, payload), "utf8");

  console.log(`Exhibitions audited: ${exhibitions.length}`);
  console.log(`Coverage before: ${coverageBefore}/${exhibitions.length}`);
  console.log(`Proposed reusable posters: ${proposed.length}`);
  console.log(`Wrote ${AUDIT_JSON_PATH}`);
  console.log(`Wrote ${AUDIT_MD_PATH}`);
  console.log(`Wrote ${SQL_PATH}`);
}

async function auditExhibition(
  exhibition: ExhibitionRow,
  context: {
    today: string;
    seoulKey: string;
    usingSampleSeoulKey: boolean;
    cultureKey: string | null;
    semaFeed: { ok: boolean; rows: SeoulEventRow[]; detail: string };
    mmcaImages: Map<string, string>;
    leeumImages: Map<string, string>;
  },
): Promise<AuditRecord> {
  const status =
    exhibition.start_date > context.today ? "upcoming" : "current";
  const base: AuditRecord = {
    id: exhibition.id,
    title: exhibition.title,
    venue: exhibition.venue,
    official_url: exhibition.official_url,
    external_source: exhibition.external_source,
    external_id: exhibition.external_id,
    start_date: exhibition.start_date,
    end_date: exhibition.end_date,
    status,
    current_image_url: exhibition.image_url,
    current_image_reuse_status: exhibition.image_reuse_status,
    official_source_available: Boolean(nullableText(exhibition.official_url)),
    discovered_image_url: null,
    discovered_source: null,
    discovered_license: null,
    discovered_reuse_status: null,
    audit_status: "no_image_found",
    category: "D",
    skip_reason: null,
    proposed: false,
    validation: null,
    http_status: null,
    mime_type: null,
    dimensions: null,
    rights_reuse_statement: null,
    image_url_stable: null,
  };

  if (isReusable(exhibition.image_url, exhibition.image_reuse_status)) {
    return {
      ...base,
      discovered_image_url: exhibition.image_url,
      discovered_source: exhibition.image_source_url,
      discovered_license: exhibition.image_license,
      discovered_reuse_status: exhibition.image_reuse_status as ImageReuseStatus,
      audit_status: "reusable_confirmed",
      category: "A",
      proposed: false,
      skip_reason: "Already has a verified reusable image_url.",
      rights_reuse_statement: exhibition.image_license,
      image_url_stable: true,
    };
  }

  const source = exhibition.external_source ?? "";

  if (source === "mmca") {
    const found =
      (exhibition.external_id &&
        context.mmcaImages.get(exhibition.external_id)) ||
      findLooseImage(context.mmcaImages, exhibition.title);
    if (found) {
      return prohibited(
        base,
        found,
        "mmca AjaxExhibitionList",
        "MMCA 복제허가 / metadata-only policy. Not stored.",
      );
    }
    return none(base, "MMCA metadata-only policy; no reusable image API.");
  }

  if (source === "leeum") {
    const found =
      (exhibition.external_id &&
        context.leeumImages.get(exhibition.external_id)) ||
      findLooseImage(context.leeumImages, exhibition.title);
    if (found) {
      return prohibited(
        base,
        found,
        "leeum exhibition list JSON",
        "Leeum is a private museum. Official-site images are not a reuse grant.",
      );
    }
    return none(base, "Leeum metadata-only policy; no reusable image API.");
  }

  if (BLOCKED_VENUE_PATTERN.test(`${exhibition.venue} ${exhibition.title}`)) {
    const found =
      findLooseImage(context.mmcaImages, exhibition.title) ||
      findLooseImage(context.leeumImages, exhibition.title);
    if (found) {
      return prohibited(
        base,
        found,
        "blocked-venue official list",
        "Venue policy is metadata-only (MMCA/Leeum/SAC/DDP). Official posters are not stored.",
      );
    }
    return none(
      base,
      "Venue policy is metadata-only (MMCA/Leeum/SAC/DDP). Official posters are not stored.",
    );
  }

  if (source === "sema") {
    const fromSema = matchSemaPsgudRow(exhibition, context.semaFeed.rows);
    if (fromSema?.image) {
      const validated = await validateImageUrl(fromSema.image);
      if (validated.ok) {
        return confirm(base, {
          url: validated.image.url,
          source: OA_15323_SOURCE,
          license: KOGL_TYPE1_LABEL,
          validation: validated.image,
          apiTitle: fromSema.title,
        });
      }
      if (validated.discovered) {
        return unclear(
          base,
          validated.discovered,
          OA_15323_SOURCE,
          validated.reason,
        );
      }
    }

    const fromCulture = await findCulturalEventPoster(
      exhibition,
      context.seoulKey,
    );
    if (fromCulture) {
      if (fromCulture.reusable && fromCulture.validation) {
        return confirm(base, {
          url: fromCulture.validation.url,
          source: OA_15486_SOURCE,
          license: KOGL_TYPE1_LABEL,
          validation: fromCulture.validation,
          apiTitle: fromCulture.apiTitle,
        });
      }
      return unclear(
        base,
        fromCulture.url,
        OA_15486_SOURCE,
        fromCulture.reason ?? "Official culturalEventInfo image found but not reusable.",
      );
    }

    return none(
      base,
      context.semaFeed.ok
        ? "No matching SeMA KOGL image in OA-15323 or OA-15486."
        : `OA-15323 unavailable (${context.semaFeed.detail}); no OA-15486 exhibition match.`,
    );
  }

  if (source === "culture-portal") {
    if (!context.cultureKey) {
      return none(
        base,
        "Culture portal Open API key missing. HTML/SNS thumbnails were not scraped.",
      );
    }
    const openApi = await findCulturePortalKoglImage(
      exhibition,
      context.cultureKey,
    );
    if (openApi?.reusable && openApi.validation) {
      const reuse: ImageReuseStatus =
        openApi.kogl === "0" ? "kogl_type0" : "kogl_type1";
      usedImageUrls.add(openApi.validation.url);
      return {
        ...base,
        discovered_image_url: openApi.validation.url,
        discovered_source: openApi.source,
        discovered_license: openApi.license,
        discovered_reuse_status: reuse,
        audit_status: "reusable_confirmed",
        category: "A",
        proposed: true,
        validation: openApi.validation,
        skip_reason: null,
        http_status: 200,
        mime_type: openApi.validation.contentType,
        dimensions: {
          width: openApi.validation.width,
          height: openApi.validation.height,
        },
        rights_reuse_statement: openApi.license,
        image_url_stable: true,
      };
    }
    if (openApi?.url) {
      return unclear(
        base,
        openApi.url,
        openApi.source,
        openApi.reason ?? "Culture portal image present without KOGL 0/1.",
      );
    }
    return none(base, "Culture portal Open API had no KOGL Type 0/1 image for this row.");
  }

  return none(base, `No approved reusable image source for ${source || "unknown source"}.`);
}

function confirm(
  base: AuditRecord,
  options: {
    url: string;
    source: string;
    license: string;
    validation: ValidatedImage;
    apiTitle: string;
  },
): AuditRecord {
  if (usedImageUrls.has(options.url)) {
    return unclear(
      base,
      options.url,
      options.source,
      "Duplicate image URL already assigned to another exhibition.",
    );
  }
  usedImageUrls.add(options.url);
  return {
    ...base,
    discovered_image_url: options.url,
    discovered_source: options.source,
    discovered_license: options.license,
    discovered_reuse_status: "kogl_type1",
    audit_status: "reusable_confirmed",
    category: "A",
    proposed: true,
    validation: options.validation,
    skip_reason: null,
    http_status: 200,
    mime_type: options.validation.contentType,
    dimensions: {
      width: options.validation.width,
      height: options.validation.height,
    },
    rights_reuse_statement: options.license,
    image_url_stable: true,
  };
}

function unclear(
  base: AuditRecord,
  url: string,
  source: string,
  reason: string,
): AuditRecord {
  return {
    ...base,
    discovered_image_url: url,
    discovered_source: source,
    discovered_license: null,
    discovered_reuse_status: null,
    audit_status: "official_image_found_reuse_unclear",
    category: "B",
    proposed: false,
    skip_reason: reason,
    rights_reuse_statement: reason,
    image_url_stable: null,
  };
}

function prohibited(
  base: AuditRecord,
  url: string,
  source: string,
  reason: string,
): AuditRecord {
  return {
    ...base,
    discovered_image_url: url,
    discovered_source: source,
    discovered_license: null,
    discovered_reuse_status: null,
    audit_status: "official_image_found_reuse_prohibited",
    category: "C",
    proposed: false,
    skip_reason: reason,
    rights_reuse_statement: reason,
    image_url_stable: null,
  };
}

function none(base: AuditRecord, reason: string): AuditRecord {
  return {
    ...base,
    audit_status: "no_image_found",
    category: "D",
    proposed: false,
    skip_reason: reason,
    rights_reuse_statement: reason,
  };
}

async function loadCurrentUpcomingExhibitions(
  today: string,
): Promise<ExhibitionRow[]> {
  const url = nullableText(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key =
    nullableText(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) ??
    nullableText(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  if (!url || !key) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL / publishable key missing.");
  }

  const supabase: SupabaseClient = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await supabase
    .from("exhibitions")
    .select(
      "id, title, venue, official_url, external_source, external_id, start_date, end_date, description, image_url, image_source_url, image_license, image_reuse_status",
    )
    .gte("end_date", today)
    .order("start_date", { ascending: true });

  if (error) {
    throw new Error(`Failed to load exhibitions: ${error.message}`);
  }

  return (data ?? []).map((row) => ({
    id: String(row.id),
    title: String(row.title ?? ""),
    venue: String(row.venue ?? ""),
    official_url: nullableText(row.official_url),
    external_source: nullableText(row.external_source),
    external_id: nullableText(row.external_id),
    start_date: String(row.start_date ?? ""),
    end_date: String(row.end_date ?? ""),
    description: nullableText(row.description),
    image_url: nullableText(row.image_url),
    image_source_url: nullableText(row.image_source_url),
    image_license: nullableText(row.image_license),
    image_reuse_status: nullableText(row.image_reuse_status),
  }));
}

async function loadSemaPsgudInfo(
  key: string,
): Promise<{ ok: boolean; rows: SeoulEventRow[]; detail: string }> {
  const url = `http://openapi.seoul.go.kr:8088/${encodeURIComponent(key)}/json/SemaPsgudInfo/1/${key === "sample" ? 5 : 100}/`;
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(15000),
    });
    const text = await response.text();
    if (
      text.trimStart().startsWith("<") ||
      /ERROR-500|ERROR-336|ERROR-310|ERROR-331/i.test(text)
    ) {
      const code = text.match(/<CODE>([^<]+)<\/CODE>/i)?.[1] ?? "non-JSON";
      return {
        ok: false,
        rows: [],
        detail: `SemaPsgudInfo unavailable (${code}). Needs a working SEOUL_OPEN_DATA_KEY; sample key does not serve this dataset.`,
      };
    }
    const json = JSON.parse(text) as {
      SemaPsgudInfo?: { row?: Array<Record<string, unknown>> };
    };
    const rows = (json.SemaPsgudInfo?.row ?? []).map(stringifyRecord);
    return {
      ok: rows.length > 0,
      rows,
      detail: `Fetched ${rows.length} SemaPsgudInfo rows.`,
    };
  } catch (error) {
    return {
      ok: false,
      rows: [],
      detail: error instanceof Error ? error.message : "SemaPsgudInfo fetch failed",
    };
  }
}

function matchSemaPsgudRow(
  exhibition: ExhibitionRow,
  rows: SeoulEventRow[],
): { image: string; title: string } | null {
  const title = normalizeMatchText(exhibition.title);
  let best: { image: string; title: string; score: number } | null = null;
  for (const row of rows) {
    const rowTitle = String(row.TITLE ?? row.title ?? "");
    const image = normalizeImageUrl(
      String(row.MAIN_IMG ?? row.main_img ?? row.IMG_URL ?? row.img_url ?? ""),
    );
    if (!image) {
      continue;
    }
    const score = titleOverlapScore(title, normalizeMatchText(rowTitle));
    if (score < 8) {
      continue;
    }
    if (!best || score > best.score) {
      best = { image, title: rowTitle, score };
    }
  }
  return best;
}

async function findCulturalEventPoster(
  exhibition: ExhibitionRow,
  key: string,
): Promise<{
  url: string;
  apiTitle: string;
  reusable: boolean;
  validation: ValidatedImage | null;
  reason?: string;
} | null> {
  const queries = searchTokens(exhibition.title);
  const seen = new Set<string>();
  let best: { row: SeoulEventRow; score: number } | null = null;

  for (const query of queries) {
    const rows = await fetchCulturalEventInfo(key, query);
    await sleep(250);
    for (const row of rows) {
      const title = String(row.TITLE ?? "");
      const dedupe = `${title}|${row.MAIN_IMG ?? ""}`;
      if (seen.has(dedupe)) {
        continue;
      }
      seen.add(dedupe);
      const score = scoreCulturalEvent(exhibition, row);
      if (score < 70) {
        continue;
      }
      if (!best || score > best.score) {
        best = { row, score };
      }
    }
  }

  if (!best) {
    return null;
  }

  const raw = normalizeImageUrl(String(best.row.MAIN_IMG ?? ""));
  if (!raw) {
    return {
      url: "",
      apiTitle: String(best.row.TITLE ?? ""),
      reusable: false,
      validation: null,
      reason: "Matched culturalEventInfo row had no MAIN_IMG.",
    };
  }

  const validated = await validateImageUrl(raw);
  if (!validated.ok) {
    return {
      url: raw,
      apiTitle: String(best.row.TITLE ?? ""),
      reusable: false,
      validation: null,
      reason: validated.reason,
    };
  }

  return {
    url: validated.image.url,
    apiTitle: String(best.row.TITLE ?? ""),
    reusable: true,
    validation: validated.image,
  };
}

async function fetchCulturalEventInfo(
  key: string,
  titleQuery: string,
): Promise<SeoulEventRow[]> {
  const safeQuery = titleQuery.replace(/\//g, " ").trim();
  if (!safeQuery) {
    return [];
  }
  const end = key === "sample" ? 5 : 10;
  const url =
    `http://openapi.seoul.go.kr:8088/${encodeURIComponent(key)}` +
    `/json/culturalEventInfo/1/${end}/ /${encodeURIComponent(safeQuery)}/`;
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(15000),
    });
    const text = await response.text();
    if (text.trimStart().startsWith("<") || /ERROR-/i.test(text.slice(0, 80))) {
      return [];
    }
    const json = JSON.parse(text) as {
      culturalEventInfo?: { row?: Array<Record<string, unknown>> };
    };
    return (json.culturalEventInfo?.row ?? []).map(stringifyRecord);
  } catch {
    return [];
  }
}

function scoreCulturalEvent(
  exhibition: ExhibitionRow,
  row: SeoulEventRow,
): number {
  const title = String(row.TITLE ?? "");
  const place = `${row.PLACE ?? ""} ${row.ORG_NAME ?? ""} ${title}`;
  const code = String(row.CODENAME ?? "");
  if (!/서울시립/.test(place)) {
    return 0;
  }
  if (!hasDistinctiveTitleOverlap(exhibition.title, title)) {
    return 0;
  }

  let score = 0;
  if (RELATED_PROGRAM_PATTERN.test(title) && !/기획전|개인전/.test(title)) {
    score -= 80;
  }
  if (/전시|미술/.test(code) || /전시|기획전|개인전/.test(title)) {
    score += 20;
  }
  score += 30;
  const venueTokens = exhibition.venue.replace(/서울시립\s*/g, "").split(/\s+/);
  for (const token of venueTokens) {
    if (token.length >= 2 && place.includes(token)) {
      score += 12;
    }
  }
  score += titleOverlapScore(
    normalizeMatchText(exhibition.title),
    normalizeMatchText(title),
  );
  if (datesOverlap(exhibition, row)) {
    score += 15;
  }
  return score;
}

function datesOverlap(exhibition: ExhibitionRow, row: SeoulEventRow): boolean {
  const start = parseSeoulDate(row.STRTDATE ?? row.DATE ?? "");
  const end = parseSeoulDate(row.END_DATE ?? row.ENDDATE ?? "");
  if (!start || !end) {
    return false;
  }
  return exhibition.start_date <= end && start <= exhibition.end_date;
}

function parseSeoulDate(value: string): string | null {
  const digits = value.replace(/\D/g, "");
  if (digits.length < 8) {
    return null;
  }
  return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}`;
}

async function findCulturePortalKoglImage(
  exhibition: ExhibitionRow,
  serviceKey: string,
): Promise<{
  url: string;
  source: string;
  license: string;
  kogl: string;
  reusable: boolean;
  validation: ValidatedImage | null;
  reason?: string;
} | null> {
  if (!exhibition.external_id) {
    return null;
  }
  const params = new URLSearchParams({
    serviceKey,
    seq: exhibition.external_id,
  });
  const url =
    `https://apis.data.go.kr/B553457/nopenapi/rest/publicperformancedisplays/detail?${params.toString()}`;
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(15000),
    });
    const xml = await response.text();
    const fields = xmlItemFields(xml);
    const image =
      normalizeImageUrl(fields.imgUrl ?? fields.thumbnail ?? fields.imageUrl ?? "");
    const kogl = (fields.koglType ?? fields.kogltype ?? "").replace(/\D/g, "");
    const source =
      "https://www.data.go.kr/data/15000341/openapi.do";
    if (!image) {
      return null;
    }
    if (kogl !== "0" && kogl !== "1") {
      return {
        url: image,
        source,
        license: fields.koglTypeNm ?? "unknown",
        kogl,
        reusable: false,
        validation: null,
        reason: `Culture portal image license is not KOGL 0/1 (koglType=${kogl || "missing"}).`,
      };
    }
    const validated = await validateImageUrl(image);
    if (!validated.ok) {
      return {
        url: image,
        source,
        license: kogl === "0" ? "공공누리 제0유형" : KOGL_TYPE1_LABEL,
        kogl,
        reusable: false,
        validation: null,
        reason: validated.reason,
      };
    }
    return {
      url: validated.image.url,
      source,
      license: kogl === "0" ? "공공누리 제0유형" : KOGL_TYPE1_LABEL,
      kogl,
      reusable: true,
      validation: validated.image,
    };
  } catch {
    return null;
  }
}

function xmlItemFields(xml: string): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const match of xml.matchAll(/<([A-Za-z0-9_]+)>([\s\S]*?)<\/\1>/g)) {
    const key = match[1];
    const value = decodeXml(match[2]).trim();
    if (key && value && !(key in fields)) {
      fields[key] = value;
    }
  }
  return fields;
}

function decodeXml(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

async function discoverMmcaOfficialImages(): Promise<Map<string, string>> {
  const found = new Map<string, string>();
  for (const flag of ["1", "2"] as const) {
    for (let page = 1; page <= 4; page += 1) {
      const url =
        `https://www.mmca.go.kr/exhibitions/AjaxExhibitionList.do` +
        `?exhFlag=${flag}&searchExhPlaCd=&searchExhCd=&sort=1&pageIndex=${page}`;
      try {
        const response = await fetch(url, {
          method: "POST",
          headers: { "User-Agent": USER_AGENT },
          signal: AbortSignal.timeout(15000),
        });
        const json = (await response.json()) as {
          exhibitionsList?: Array<Record<string, unknown>>;
          paginationInfo?: { totalPageCount?: number };
        };
        const list = json.exhibitionsList ?? [];
        for (const item of list) {
          const id = String(item.exhId ?? "");
          const relative =
            nullableText(item.exhDidImg) ??
            nullableText(item.exhThumbImg) ??
            firstImageField(item);
          const image = mmcaAbsoluteImageUrl(relative);
          if (id && image) {
            found.set(id, image);
          }
        }
        const total = json.paginationInfo?.totalPageCount ?? page;
        if (page >= total || list.length === 0) {
          break;
        }
      } catch {
        break;
      }
    }
  }
  return found;
}

async function discoverLeeumOfficialImages(): Promise<Map<string, string>> {
  const found = new Map<string, string>();
  for (const tab of [
    { tab: "present", state: 1 },
    { tab: "expect", state: 2 },
  ] as const) {
    try {
      const response = await fetch(
        "https://www.leeumhoam.org/leeum/exhibition/list",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "User-Agent": USER_AGENT,
          },
          body: JSON.stringify({
            page: 1,
            limit: 20,
            state: tab.state,
            tab: tab.tab,
            found: "LM",
            view: "list",
            mainFlag: false,
          }),
          signal: AbortSignal.timeout(15000),
        },
      );
      const json = (await response.json()) as {
        list?: Array<Record<string, unknown>>;
      };
      for (const item of json.list ?? []) {
        const id = String(item.exhibitionSeq ?? item.seq ?? "");
        const image = firstImageField(item);
        if (id && image) {
          found.set(id, image);
        }
      }
    } catch {
      // Discovery is optional.
    }
  }
  return found;
}

function mmcaAbsoluteImageUrl(value: string | null): string | null {
  if (!value) {
    return null;
  }
  if (/^https?:\/\//i.test(value)) {
    return value;
  }
  if (value.startsWith("//")) {
    return `https:${value}`;
  }
  if (value.startsWith("/")) {
    return `https://www.mmca.go.kr${value}`;
  }
  return `https://www.mmca.go.kr/${value}`;
}

function firstImageField(record: Record<string, unknown>): string | null {
  for (const [key, value] of Object.entries(record)) {
    if (!IMAGE_FIELD_PATTERN.test(key)) {
      continue;
    }
    const text = nullableText(value);
    if (text && /^https?:\/\//i.test(text)) {
      return text;
    }
  }
  return null;
}

function findLooseImage(map: Map<string, string>, title: string): string | null {
  const needle = normalizeMatchText(title);
  for (const [key, url] of map.entries()) {
    if (needle.includes(normalizeMatchText(key))) {
      return url;
    }
  }
  return null;
}

async function validateImageUrl(
  rawUrl: string,
): Promise<
  | { ok: true; image: ValidatedImage; discovered?: undefined; reason?: undefined }
  | { ok: false; discovered: string; reason: string }
> {
  const url = normalizeImageUrl(rawUrl);
  if (!url) {
    return { ok: false, discovered: rawUrl, reason: "Image URL was empty." };
  }

  try {
    const response = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "image/*,*/*" },
      signal: AbortSignal.timeout(20000),
      redirect: "follow",
    });
    if (!response.ok) {
      return {
        ok: false,
        discovered: url,
        reason: `Image URL returned HTTP ${response.status}.`,
      };
    }
    const contentType = (response.headers.get("content-type") ?? "").toLowerCase();
    const buffer = Buffer.from(await response.arrayBuffer());
    if (contentType.includes("text/html") || looksLikeHtml(buffer)) {
      return {
        ok: false,
        discovered: url,
        reason: "URL returned HTML, not an image.",
      };
    }
    if (buffer.length < MIN_IMAGE_BYTES) {
      return {
        ok: false,
        discovered: url,
        reason: `Image too small (${buffer.length} bytes); likely a pixel or logo.`,
      };
    }
    if (buffer.length > MAX_IMAGE_BYTES) {
      return {
        ok: false,
        discovered: url,
        reason: `Image too large (${buffer.length} bytes).`,
      };
    }
    const kind = sniffImage(buffer);
    if (!kind) {
      return {
        ok: false,
        discovered: url,
        reason: "Bytes were not JPEG/PNG/WebP/GIF.",
      };
    }
    const size = readImageSize(buffer, kind);
    if (size) {
      const shortSide = Math.min(size.width, size.height);
      const longSide = Math.max(size.width, size.height);
      if (shortSide < MIN_SHORT_SIDE) {
        return {
          ok: false,
          discovered: url,
          reason: `Image ${size.width}x${size.height} is too small for card/detail use.`,
        };
      }
      if (longSide / shortSide > MAX_ASPECT) {
        return {
          ok: false,
          discovered: url,
          reason: `Image ${size.width}x${size.height} looks like a banner/logo, not a poster.`,
        };
      }
    }
    return {
      ok: true,
      image: {
        url,
        contentType: contentType || `image/${kind}`,
        bytes: buffer.length,
        width: size?.width ?? null,
        height: size?.height ?? null,
      },
    };
  } catch (error) {
    return {
      ok: false,
      discovered: url,
      reason: error instanceof Error ? error.message : "Image fetch failed.",
    };
  }
}

function sniffImage(buffer: Buffer): "jpeg" | "png" | "webp" | "gif" | null {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "jpeg";
  }
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return "png";
  }
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "webp";
  }
  if (buffer.length >= 6 && buffer.toString("ascii", 0, 3) === "GIF") {
    return "gif";
  }
  return null;
}

function readImageSize(
  buffer: Buffer,
  kind: "jpeg" | "png" | "webp" | "gif",
): { width: number; height: number } | null {
  if (kind === "png" && buffer.length >= 24) {
    return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
  }
  if (kind === "gif" && buffer.length >= 10) {
    return { width: buffer.readUInt16LE(6), height: buffer.readUInt16LE(8) };
  }
  if (kind === "jpeg") {
    let offset = 2;
    while (offset + 8 < buffer.length) {
      if (buffer[offset] !== 0xff) {
        return null;
      }
      const marker = buffer[offset + 1];
      if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
        return {
          height: buffer.readUInt16BE(offset + 5),
          width: buffer.readUInt16BE(offset + 7),
        };
      }
      const length = buffer.readUInt16BE(offset + 2);
      offset += 2 + length;
    }
  }
  if (kind === "webp" && buffer.length >= 30 && buffer.toString("ascii", 12, 16) === "VP8X") {
    const width = 1 + buffer.readUIntLE(24, 3);
    const height = 1 + buffer.readUIntLE(27, 3);
    return { width, height };
  }
  return null;
}

function looksLikeHtml(buffer: Buffer): boolean {
  const head = buffer.slice(0, 200).toString("utf8").trim().toLowerCase();
  return head.startsWith("<!doctype html") || head.startsWith("<html");
}

function normalizeImageUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed || !/^https?:\/\//i.test(trimmed)) {
    return null;
  }
  try {
    const url = new URL(trimmed);
    if (url.protocol === "http:" && /culture\.seoul\.go\.kr$/i.test(url.hostname)) {
      url.protocol = "https:";
    }
    if (url.searchParams.get("thumb") === "Y") {
      url.searchParams.delete("thumb");
    }
    return url.toString();
  } catch {
    return null;
  }
}

function searchTokens(title: string): string[] {
  const cleaned = title
    .replace(/[《》〈〉「」『』[\]()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const tokens: string[] = [];
  const hangulRuns = cleaned.match(/[가-힣]{2,6}/g) ?? [];
  for (const run of hangulRuns) {
    if (!SEARCH_STOPWORDS.has(run)) {
      tokens.push(run);
    }
  }
  const latin = cleaned.match(/[A-Za-z][A-Za-z .'-]{2,40}/);
  if (latin) {
    tokens.push(latin[0].trim());
  }
  const beforeColon = cleaned.split(/[:：]/)[0]?.replace(/^[\d\s년]+/, "").trim();
  if (
    beforeColon &&
    beforeColon.length >= 2 &&
    beforeColon.length <= 24 &&
    !SEARCH_STOPWORDS.has(beforeColon)
  ) {
    tokens.push(beforeColon);
  }
  return [...new Set(tokens.filter((token) => token.length >= 2))].slice(0, 4);
}

function normalizeMatchText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[《》〈〉「」『』[\]().,·:：\-–—]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function titleOverlapScore(left: string, right: string): number {
  if (!left || !right) {
    return 0;
  }
  if (right.includes(left) || left.includes(right)) {
    return 40;
  }
  const leftParts = left.split(" ").filter((part) => part.length >= 3);
  let hits = 0;
  for (const part of leftParts) {
    if (containsHangulToken(right, part)) {
      hits += 1;
    }
  }
  return hits * 10;
}

function hasDistinctiveTitleOverlap(exhibitionTitle: string, apiTitle: string): boolean {
  const tokens = searchTokens(exhibitionTitle);
  if (tokens.length === 0) {
    return false;
  }
  const haystack = normalizeMatchText(apiTitle);
  return tokens.some((token) => containsHangulToken(haystack, normalizeMatchText(token)));
}

function containsHangulToken(haystack: string, needle: string): boolean {
  if (!needle || needle.length < 2) {
    return false;
  }
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^가-힣a-z0-9])${escaped}([^가-힣a-z0-9]|$)`, "i").test(
    haystack,
  );
}

function stringifyRecord(record: Record<string, unknown>): SeoulEventRow {
  const row: SeoulEventRow = {};
  for (const [key, value] of Object.entries(record)) {
    if (value == null) {
      continue;
    }
    row[key] = String(value);
  }
  return row;
}

function isReusable(
  imageUrl: string | null | undefined,
  reuse: string | null | undefined,
): boolean {
  const url = nullableText(imageUrl);
  const status = nullableText(reuse);
  if (!url || !status) {
    return false;
  }
  return (
    /^https?:\/\//i.test(url) &&
    (status === "kogl_type0" ||
      status === "kogl_type1" ||
      status === "public_domain" ||
      status === "wikimedia_commons")
  );
}

function summarize(
  audits: AuditRecord[],
  exhibitions: ExhibitionRow[],
): Record<string, number> {
  const officialSourceAvailable = audits.filter((row) => row.official_source_available).length;
  const discovered = audits.filter((row) => Boolean(row.discovered_image_url)).length;
  const reusable = audits.filter((row) => row.audit_status === "reusable_confirmed").length;
  const unclearCount = audits.filter(
    (row) => row.audit_status === "official_image_found_reuse_unclear",
  ).length;
  const prohibitedCount = audits.filter(
    (row) => row.audit_status === "official_image_found_reuse_prohibited",
  ).length;
  const noneCount = audits.filter((row) => row.audit_status === "no_image_found").length;
  const bySource: Record<string, number> = {};
  for (const row of exhibitions) {
    const key = row.external_source ?? "unknown";
    bySource[key] = (bySource[key] ?? 0) + 1;
  }
  const missingBefore = exhibitions.filter(
    (row) => !isReusable(row.image_url, row.image_reuse_status),
  ).length;
  const newlyProposed = audits.filter((row) => row.proposed).length;
  return {
    total_exhibitions: audits.length,
    missing_poster_before: missingBefore,
    newly_proposed_reusable: newlyProposed,
    official_source_available: officialSourceAvailable,
    official_poster_image_discovered: discovered,
    category_A_reusable_confirmed: reusable,
    category_B_reuse_unclear: unclearCount,
    category_C_reuse_prohibited: prohibitedCount,
    category_D_no_poster_found: noneCount,
    // Back-compat keys for older report tooling
    reusable_image_confirmed: reusable,
    official_image_found_reuse_unclear: unclearCount,
    official_image_found_reuse_prohibited: prohibitedCount,
    no_image_found: noneCount,
    ...Object.fromEntries(
      Object.entries(bySource).map(([key, value]) => [`source_${key}`, value]),
    ),
  };
}

function renderMarkdown(payload: {
  generated_at: string;
  korea_today: string;
  coverage_before: { reusable: number; total: number };
  coverage_after_if_sql_applied: { reusable: number; total: number };
  summary: Record<string, number>;
  sources_inspected: Array<Record<string, unknown>>;
  reuse_rules: string[];
  exhibitions: AuditRecord[];
}): string {
  const reusable = payload.exhibitions.filter(
    (row) => row.audit_status === "reusable_confirmed",
  );
  const proposed = reusable.filter((row) => row.proposed);
  const unclearRows = payload.exhibitions.filter(
    (row) => row.audit_status === "official_image_found_reuse_unclear",
  );
  const prohibitedRows = payload.exhibitions.filter(
    (row) => row.audit_status === "official_image_found_reuse_prohibited",
  );
  const noneRows = payload.exhibitions.filter(
    (row) => row.audit_status === "no_image_found",
  );
  const lines = [
    "# Exhibition poster audit v2",
    "",
    `Generated at: ${payload.generated_at}`,
    `Korea calendar date: ${payload.korea_today}`,
    "",
    "NORMAL app catalog only. Frozen Wanted demo UI/code was not modified.",
    "SQL is proposed for manual review. This script does not write to Supabase.",
    "",
    "## Coverage",
    "",
    `- Before: **${payload.coverage_before.reusable}/${payload.coverage_before.total}** verified reusable posters`,
    `- After SQL applied: **${payload.coverage_after_if_sql_applied.reusable}/${payload.coverage_after_if_sql_applied.total}**`,
    `- Newly proposed (category A SQL rows): **${proposed.length}**`,
    "",
    "## Categories",
    "",
    `- **A** verified reusable: **${payload.summary.category_A_reusable_confirmed}**`,
    `- **B** official poster exists, reuse unclear: **${payload.summary.category_B_reuse_unclear}**`,
    `- **C** official poster exists, reuse prohibited: **${payload.summary.category_C_reuse_prohibited}**`,
    `- **D** no official poster found: **${payload.summary.category_D_no_poster_found}**`,
    "",
    "Answer: posters often exist at official venues, but copyright/reuse policy blocks storing most of them. Coverage is low because of policy, not because posters are absent.",
    "",
    "## Summary",
    "",
    `- Total exhibitions: **${payload.summary.total_exhibitions}**`,
    `- Missing reusable poster before: **${payload.summary.missing_poster_before}**`,
    `- Official source available: **${payload.summary.official_source_available}**`,
    `- Official poster/image discovered: **${payload.summary.official_poster_image_discovered}**`,
    "",
    "## Sources inspected",
    "",
    ...payload.sources_inspected.map((source) => {
      return `- ${source.id} (${source.service}): license=${source.license}; available=${source.available}; ${source.detail}`;
    }),
    "",
    "## Reuse rules",
    "",
    ...payload.reuse_rules.map((rule) => `- ${rule}`),
    "",
    "## A — Exhibitions enriched (SQL)",
    "",
    proposed.length === 0
      ? "- None newly proposed in this pass."
      : proposed
          .map((row) => {
            const size = row.validation
              ? `${row.validation.width ?? "?"}x${row.validation.height ?? "?"} ${row.validation.bytes}B`
              : "";
            return `- ${row.title} · ${row.venue} · ${row.discovered_license} · ${size}`;
          })
          .join("\n"),
    "",
    "## B — Official image found, reuse unclear",
    "",
    unclearRows.length === 0
      ? "- None."
      : unclearRows
          .map((row) => `- ${row.title} · ${row.venue} · ${row.skip_reason}`)
          .join("\n"),
    "",
    "## C — Official image found, reuse prohibited",
    "",
    prohibitedRows.length === 0
      ? "- None."
      : prohibitedRows
          .map((row) => `- ${row.title} · ${row.venue} · ${row.skip_reason}`)
          .join("\n"),
    "",
    "## D — No official poster found",
    "",
    noneRows.length === 0
      ? "- None."
      : noneRows
          .map((row) => `- ${row.title} · ${row.venue} · ${row.skip_reason}`)
          .join("\n"),
    "",
  ];
  return `${lines.join("\n")}\n`;
}

function renderSql(
  proposed: Array<{ exhibition: ExhibitionRow; poster: ProposedPoster }>,
  payload: {
    generated_at: string;
    korea_today: string;
    coverage_before: { reusable: number; total: number };
    coverage_after_if_sql_applied: { reusable: number; total: number };
  },
): string {
  const header = [
    "-- Exhibition poster/key-visual enrichment v2 for the NORMAL app catalog.",
    "-- Category A only: verified reusable posters (KOGL / public domain / Commons).",
    "-- Review, then paste into the Supabase SQL Editor. Do not apply from the app.",
    "-- Does not change /demo UI. Shared catalog rows may gain verified KOGL posters.",
    `-- Generated at: ${payload.generated_at}`,
    `-- Korea calendar date: ${payload.korea_today}`,
    `-- Coverage before: ${payload.coverage_before.reusable}/${payload.coverage_before.total}`,
    `-- Coverage after if applied: ${payload.coverage_after_if_sql_applied.reusable}/${payload.coverage_after_if_sql_applied.total}`,
    `-- Rows in this file: ${proposed.length}`,
    "",
    "BEGIN;",
    "",
  ];

  if (proposed.length === 0) {
    return [
      ...header,
      "-- No verified reusable exhibition posters were found in this run.",
      "COMMIT;",
      "",
    ].join("\n");
  }

  const statements = proposed.map(({ exhibition, poster }) => {
    return [
      `-- ${exhibition.title} · ${exhibition.venue}`,
      `-- ${poster.validation.width ?? "?"}x${poster.validation.height ?? "?"} ${poster.validation.contentType} ${poster.validation.bytes}B`,
      "UPDATE public.exhibitions",
      "SET",
      `  image_url = ${sqlLiteral(poster.image_url)},`,
      `  image_source_url = ${sqlLiteral(poster.image_source_url)},`,
      `  image_license = ${sqlLiteral(poster.image_license)},`,
      `  image_reuse_status = ${sqlLiteral(poster.image_reuse_status)},`,
      "  updated_at = now()",
      `WHERE id = ${sqlLiteral(exhibition.id)}`,
      "  AND (",
      "    image_url IS NULL",
      "    OR image_reuse_status IS NULL",
      "    OR image_reuse_status = 'none'",
      "  );",
      "",
    ].join("\n");
  });

  return `${header.join("\n")}${statements.join("\n")}COMMIT;\n`;
}

function nullableText(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
