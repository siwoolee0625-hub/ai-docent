/**
 * Korean modern/contemporary knowledge-catalog enrichment (NORMAL app).
 *
 * Reads verified MMCA collection metadata from tmp-mmca/verified_final.json
 * (scraped from official mmca.go.kr detail pages) plus live catalog rows,
 * then writes review-only:
 *   data/korean-modern-contemporary-audit.json
 *   data/korean-modern-contemporary-report.md
 *   supabase/korean-modern-contemporary-catalog-enrichment.sql
 *
 * image_url is NEVER set from MMCA pages (copyrightAllowYn=N / 무단 이용 금지).
 * Metadata-only rows are intentional knowledge catalog entries.
 *
 * Run:
 *   node --env-file=.env.local --use-system-ca --experimental-strip-types
 *     --import ./scripts/register-alias.mjs
 *     scripts/enrich-korean-modern-contemporary-catalog.ts
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import {
  artworkDisplayArtist,
  artworkDisplayTitle,
  parseArtworkRow,
  type Artwork,
} from "@/lib/artwork";
import { artworkKoreanPeriodFilterBucket } from "@/lib/korean-explore-period";
import { isExploreGridArtwork } from "@/lib/korean-discovery-images";
import { sqlLiteral } from "./lib/artwork-import.ts";
import { loadLocalEnvFiles } from "./lib/local-env.ts";

const AUDIT_JSON = path.join("data", "korean-modern-contemporary-audit.json");
const AUDIT_MD = path.join("data", "korean-modern-contemporary-report.md");
const SQL_PATH = path.join(
  "supabase",
  "korean-modern-contemporary-catalog-enrichment.sql",
);
const VERIFIED_PATH = path.join("tmp-mmca", "verified_final.json");
const DETAIL_DIR = path.join("tmp-mmca");

const MMCA_IMAGE_LICENSE =
  "국립현대미술관 소장품 이미지는 저작권법에 따라 복제·전송·배포 등 무단 이용할 수 없습니다. Metadata only; image_url not stored.";

const PERIOD_RULE =
  "Existing Korean Explore taxonomy (lib/korean-explore-period.ts): explicit era labels first; otherwise Korean country year boundaries — 1910 일제강점기, 1945 근현대. Decade-only labels like '1950년대' use the decade start year.";

type VerifiedMmcaWork = {
  title_ko: string;
  artist_ko: string;
  year: string;
  medium: string;
  wrkinfoSeqno: string;
  official_url: string;
  accession?: string;
  classification?: string;
  description_snippet?: string | null;
  image_reuse: string;
};

type ProposedWork = {
  action: "insert" | "update";
  external_source: "mmca";
  external_id: string;
  title: string;
  title_ko: string;
  artist: string;
  artist_ko: string;
  year_text: string;
  period: string;
  medium: string | null;
  museum: string;
  country: string;
  source_url: string;
  short_description_ko: string | null;
  historical_context_ko: string | null;
  image_url: null;
  image_license: string;
  is_public_domain: false;
  image_status: "A_reusable" | "B_reuse_unclear_or_prohibited" | "C_no_image";
  period_bucket: string | null;
  existing_id: string | null;
  metadata_source: string;
  dimensions: string | null;
  classification: string | null;
  accession: string | null;
  reject_reason?: string;
};

type Rejected = {
  title_ko: string;
  artist_ko: string;
  wrkinfoSeqno: string;
  reason: string;
};

async function main(): Promise<void> {
  await loadLocalEnvFiles();
  const verified = JSON.parse(
    (await readFile(VERIFIED_PATH, "utf8")).replace(/^\uFEFF/, ""),
  ) as VerifiedMmcaWork[];

  // Ensure existing 다다익선 is enriched even if absent from the scrape list.
  if (!verified.some((row) => row.wrkinfoSeqno === "3036")) {
    verified.push({
      title_ko: "다다익선",
      artist_ko: "백남준 PAIK Nam June",
      year: "1988",
      medium:
        "영상 설치; 4채널 영상, 컬러, 사운드; 모니터 1,003대, 철 구조물",
      wrkinfoSeqno: "3036",
      official_url:
        "https://www.mmca.go.kr/collections/collectionsDetailPage.do?wrkinfoSeqno=3036",
      accession: "03036",
      classification: "뉴미디어",
      description_snippet:
        "〈다다익선〉은 1988년 서울올림픽을 기념하여 국립현대미술관 과천에 설치한 대규모 영상 설치 작품이다. 작가는 10월 3일 개천절의 의미를 담아 1,003대의 모니터를 사용했다.",
      image_reuse: "metadata_only",
    });
  }

  const existing = await loadExistingCatalog();
  const byMmcaId = new Map<string, Artwork>();
  const byTitleArtist = new Map<string, Artwork>();
  for (const artwork of existing.all) {
    if (artwork.external_source === "mmca" && artwork.external_id) {
      byMmcaId.set(artwork.external_id.trim(), artwork);
    }
    byTitleArtist.set(
      normalizeKey(
        artworkDisplayTitle(artwork),
        artworkDisplayArtist(artwork),
      ),
      artwork,
    );
  }

  const proposals: ProposedWork[] = [];
  const rejected: Rejected[] = [];
  const seenIds = new Set<string>();

  for (const raw of verified) {
    const id = String(raw.wrkinfoSeqno).trim();
    if (!id || seenIds.has(id)) {
      rejected.push({
        title_ko: raw.title_ko,
        artist_ko: raw.artist_ko,
        wrkinfoSeqno: id,
        reason: !id ? "missing wrkinfoSeqno" : "duplicate wrkinfoSeqno in input",
      });
      continue;
    }
    seenIds.add(id);

    const detail = await readDetailExtras(id);
    const { artistKo, artistEn } = splitArtist(raw.artist_ko);
    const titleKo = cleanText(raw.title_ko);
    if (!titleKo || !artistKo) {
      rejected.push({
        title_ko: raw.title_ko,
        artist_ko: raw.artist_ko,
        wrkinfoSeqno: id,
        reason: "missing title or artist",
      });
      continue;
    }

    const year = cleanText(raw.year) ?? "";
    const mediumBase = cleanText(detail.medium) ?? cleanText(raw.medium);
    const dimensions = cleanText(detail.dimensions);
    const medium = [mediumBase, dimensions].filter(Boolean).join(" · ") || null;
    const description = toFormalKorean(
      preferWorkFocusedDescription(
        titleKo,
        cleanText(detail.description) ?? cleanText(raw.description_snippet),
      ),
    );
    const descriptionAligned = alignDescriptionTitle(titleKo, description);
    const titleEn = cleanText(detail.titleEn);

    const periodBucket = artworkKoreanPeriodFilterBucket({
      period: year,
      year_text: year,
      country: "대한민국",
    });

    const existingById = byMmcaId.get(id) ?? null;
    const existingByKey =
      existingById ??
      byTitleArtist.get(normalizeKey(titleKo, artistKo)) ??
      null;

    // Exact title+artist already in catalog under another source: enrich that
    // row (UPDATE), never INSERT a second object.
    if (
      existingByKey &&
      existingByKey.external_source !== "mmca" &&
      !existingById
    ) {
      proposals.push({
        action: "update",
        external_source: "mmca",
        external_id: id,
        title: titleEn && titleEn !== titleKo ? titleEn : titleKo,
        title_ko: titleKo,
        artist: artistEn ?? artistKo,
        artist_ko: artistKo,
        year_text: year,
        period: year,
        medium,
        museum: "국립현대미술관",
        country: "대한민국",
        source_url: raw.official_url,
        short_description_ko: descriptionAligned,
        historical_context_ko: null,
        image_url: null,
        image_license: MMCA_IMAGE_LICENSE,
        is_public_domain: false,
        image_status: "B_reuse_unclear_or_prohibited",
        period_bucket: periodBucket,
        existing_id: existingByKey.id,
        metadata_source: `mmca.go.kr collectionsDetailPage wrkinfoSeqno=${id} (enrich existing ${existingByKey.external_source} row)`,
        dimensions,
        classification: cleanText(raw.classification),
        accession: cleanText(raw.accession) ?? cleanText(detail.accession),
      });
      continue;
    }

    const action: "insert" | "update" = existingById ? "update" : "insert";
    proposals.push({
      action,
      external_source: "mmca",
      external_id: id,
      title: titleEn && titleEn !== titleKo ? titleEn : titleKo,
      title_ko: titleKo,
      artist: artistEn ?? artistKo,
      artist_ko: artistKo,
      year_text: year,
      period: year,
      medium,
      museum: "국립현대미술관",
      country: "대한민국",
      source_url: raw.official_url,
      short_description_ko: descriptionAligned,
      historical_context_ko: null,
      image_url: null,
      image_license: MMCA_IMAGE_LICENSE,
      is_public_domain: false,
      image_status: "B_reuse_unclear_or_prohibited",
      period_bucket: periodBucket,
      existing_id: existingById?.id ?? null,
      metadata_source: `mmca.go.kr collectionsDetailPage wrkinfoSeqno=${id}`,
      dimensions,
      classification: cleanText(raw.classification),
      accession: cleanText(raw.accession) ?? cleanText(detail.accession),
    });
  }

  const inserts = proposals.filter(
    (row) => row.action === "insert" && !row.reject_reason,
  );
  const updates = proposals.filter(
    (row) => row.action === "update" && !row.reject_reason,
  );

  const beforeModern = existing.modernish;
  const projectedModern =
    beforeModern.length +
    inserts.filter(
      (row) =>
        row.period_bucket === "근현대" ||
        row.period_bucket === "일제강점기" ||
        row.period_bucket === "개항기·대한제국",
    ).length;

  const payload = {
    generated_at: new Date().toISOString(),
    period_classification_rule: PERIOD_RULE,
    notes: [
      "NORMAL app catalog only. Demo UI/code not modified.",
      "SQL is review-only. Do not apply from the app.",
      "MMCA collection images are copyright-restricted (copyrightAllowYn=N). image_url is never populated from MMCA.",
      "Category B: metadata verified + official image exists but reuse prohibited.",
    ],
    before: summarizeWorks(beforeModern),
    proposed: {
      updates: updates.length,
      inserts: inserts.length,
      rejected_duplicates: rejected.length,
      projected_modernish_total: projectedModern,
      with_reusable_images: 0,
      metadata_only_image_restricted:
        inserts.length + updates.length,
    },
    by_artist: countBy(
      [...inserts, ...updates],
      (row) => row.artist_ko,
    ),
    by_decade: countBy(
      [...inserts, ...updates],
      (row) => decadeLabel(row.year_text),
    ),
    by_medium: countBy(
      [...inserts, ...updates],
      (row) => mediumFamily(row.medium),
    ),
    by_institution: countBy(
      [...inserts, ...updates],
      (row) => row.museum,
    ),
    by_period_bucket: countBy(
      [...inserts, ...updates],
      (row) => row.period_bucket ?? "unclassified",
    ),
    official_mmca_records_used: inserts.length + updates.length,
    major_remaining_gaps: [
      "유영국: MMCA public collection search is dominated by 1990s prints titled 작품/작품001; major geometric mountain paintings were not verified in this pass.",
      "나혜석: only one MMCA collection hit (화령전작약).",
      "론도 (김환기) already exists via CHA heritage record — not re-inserted; MMCA artist search did not return a separate 론도 object in this pass.",
      "신여성: MMCA collection search returned 0 hits.",
      "Major paintings by 유영국 / additional Dansaekhwa depth / broader regional museum holdings remain outside this MMCA-first sample.",
      "Reusable open-access images for these MMCA modern works remain unavailable (copyrightAllowYn / 무단 이용 금지).",
    ],
    period_uncertainty: [
      "Decade-only official dates (예: 1950년대, 1930년대, 1910년대) use the decade start year under the existing Explore rule — classification is stable at the era bucket level but not year-precise.",
      "백남준 자석 TV / TV를 위한 선: official date '1963(1995 재제작)' — classified 근현대 from 1963 start year.",
      "권진규 서 있는 말: '1970년경' — classified 근현대.",
      "박래현 시간의 회상: '1970년대 초반' — classified 근현대 from 1970.",
      "서도호 바닥: '1997 - 2000' — classified 근현대 from range start.",
    ],
    rejected_unverifiable: [
      "Candidates with empty/undated MMCA search hits or near-duplicate untitled prints were not forced into the curated set.",
      "신여성: 0 MMCA collection hits — coverage gap, not inventable.",
    ],
    rejected,
    works: [...inserts, ...updates].map((row) => ({
      action: row.action,
      title_ko: row.title_ko,
      artist_ko: row.artist_ko,
      year: row.year_text,
      period_bucket: row.period_bucket,
      museum: row.museum,
      image_status: row.image_status,
      official_source: row.source_url,
      external_id: row.external_id,
      medium: row.medium,
      existing_id: row.existing_id,
    })),
  };

  await mkdir(path.dirname(AUDIT_JSON), { recursive: true });
  await writeFile(AUDIT_JSON, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  await writeFile(AUDIT_MD, renderMarkdown(payload, inserts, updates), "utf8");
  await writeFile(
    SQL_PATH,
    renderSql(inserts, updates, payload),
    "utf8",
  );

  console.log(`Before modernish: ${beforeModern.length}`);
  console.log(`Updates: ${updates.length}`);
  console.log(`Inserts: ${inserts.length}`);
  console.log(`Rejected duplicates: ${rejected.length}`);
  console.log(`Wrote ${AUDIT_JSON}`);
  console.log(`Wrote ${AUDIT_MD}`);
  console.log(`Wrote ${SQL_PATH}`);
}

async function loadExistingCatalog(): Promise<{
  all: Artwork[];
  modernish: Artwork[];
}> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !key) {
    throw new Error("Supabase URL / publishable key missing.");
  }
  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const rows: unknown[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("artworks")
      .select(
        "id, title, title_ko, artist, artist_ko, year_text, period, country, museum, medium, image_url, source_url, external_source, external_id, short_description_ko, historical_context_ko",
      )
      .range(from, from + 999);
    if (error) {
      throw new Error(error.message);
    }
    if (!data?.length) {
      break;
    }
    rows.push(...data);
    if (data.length < 1000) {
      break;
    }
  }
  const all = rows
    .map((row) => parseArtworkRow(row))
    .filter((row): row is Artwork => Boolean(row));
  const modernish = all.filter((artwork) => {
    const bucket = artworkKoreanPeriodFilterBucket(artwork);
    return (
      bucket === "근현대" ||
      bucket === "일제강점기" ||
      bucket === "개항기·대한제국"
    );
  });
  return { all, modernish };
}

async function readDetailExtras(id: string): Promise<{
  medium: string | null;
  dimensions: string | null;
  description: string | null;
  titleEn: string | null;
  accession: string | null;
}> {
  try {
    const html = await readFile(
      path.join(DETAIL_DIR, `detail_${id}.html`),
      "utf8",
    );
    const medium = matchDtDd(html, "재료");
    const dimensions = matchDtDd(html, "규격");
    const accession = matchDtDd(html, "관리번호");
    const titleEn = matchMeta(html, "wrkNmEng") ?? null;
    const area = html.match(
      /id="workInfoTextArea"[^>]*>([\s\S]*?)<\/div>/i,
    );
    const description = area
      ? stripTags(area[1]).replace(/\s+/g, " ").trim()
      : null;
    return { medium, dimensions, description, titleEn, accession };
  } catch {
    return {
      medium: null,
      dimensions: null,
      description: null,
      titleEn: null,
      accession: null,
    };
  }
}

function matchDtDd(html: string, label: string): string | null {
  const re = new RegExp(
    `<dt>\\s*${label}\\s*<\\/dt>[\\s\\S]*?<dd[^>]*>([\\s\\S]*?)<\\/dd>`,
    "i",
  );
  const match = html.match(re);
  return match ? stripTags(match[1]).trim() || null : null;
}

function matchMeta(html: string, key: string): string | null {
  const re = new RegExp(`${key}\\s*[:=]\\s*["']([^"']+)["']`, "i");
  const match = html.match(re);
  return match?.[1]?.trim() || null;
}

function stripTags(value: string): string {
  return value
    .replace(/<br\s*\/?>/gi, "\n")
    // Preserve MMCA work-title markers like <농악> / <유동(遊童)> before HTML stripping.
    // Require Hangul so real tags like <p> are not converted.
    .replace(
      /<((?=[^>]*[가-힣])[가-힣A-Za-z0-9ⅣⅥⅧⅨⅩ().\s#\-·]{1,80})>/g,
      "〈$1〉",
    )
    .replace(/<\/?[a-zA-Z][^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function splitArtist(raw: string): { artistKo: string; artistEn: string | null } {
  const cleaned = cleanText(raw) ?? "";
  // "박래현, 안동오" keep Korean only for artist_ko primary
  const comma = cleaned.match(/^([가-힣]{2,10}(?:\s*,\s*[가-힣]{2,10})+)/);
  if (comma) {
    return { artistKo: comma[1].replace(/\s*,\s*/g, ", "), artistEn: null };
  }
  const match = cleaned.match(
    /^([가-힣]{2,12})(?:\s+[A-Za-z][A-Za-z .'-]+)?$/,
  );
  if (match) {
    const en = cleaned.slice(match[1].length).trim() || null;
    return { artistKo: match[1], artistEn: en };
  }
  const hangul = cleaned.match(/[가-힣]{2,12}/);
  return {
    artistKo: hangul?.[0] ?? cleaned,
    artistEn: /[A-Za-z]/.test(cleaned) ? cleaned : null,
  };
}

function preferWorkFocusedDescription(
  titleKo: string,
  text: string | null,
): string | null {
  if (!text) {
    return `국립현대미술관 소장 작품입니다.`;
  }
  const normalized = text
    .replace(/[〈<＜]/g, "〈")
    .replace(/[〉>＞]/g, "〉");
  const paragraphs = normalized
    .split(/\n+|(?<=다\.)\s+|(?<=습니다\.)\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  const titled = paragraphs.find(
    (part) =>
      part.includes(`〈${titleKo}〉`) ||
      part.includes(titleKo),
  );
  // Prefer a paragraph that mentions the work title and is not pure artist bio.
  const chosen =
    (titled && titled.length > 40 ? titled : null) ??
    paragraphs.find((part) => part.includes("〈") && part.length > 40) ??
    paragraphs[0] ??
    text;
  const clipped = chosen.length > 700 ? `${chosen.slice(0, 697)}…` : chosen;
  return clipped;
}

/** Prefer the official collection title when essay uses an alternate name. */
function alignDescriptionTitle(
  titleKo: string,
  text: string | null,
): string | null {
  if (!text || !titleKo) return text;
  if (text.includes(`〈${titleKo}〉`)) return text;
  return text.replace(/〈[^〉]{1,80}〉/, `〈${titleKo}〉`);
}

function toFormalKorean(text: string | null): string | null {
  if (!text) return null;
  let value = text.trim();
  // Light haera → hapnida conversion. Protect already-formal endings so
  // "입니다." is never mangled into "입니습니다.".
  value = value
    .replace(/하였다\./g, "했습니다.")
    .replace(/했다\./g, "했습니다.")
    .replace(/된다\./g, "됩니다.")
    .replace(/이다\./g, "입니다.")
    .replace(/(?<![니습합])다\./g, "습니다.");
  if (!/[.!?…]["']?$/.test(value)) {
    value = `${value}.`;
  }
  return value;
}

function normalizeKey(title: string, artist: string): string {
  return `${title.replace(/\s+/g, "").toLowerCase()}|${artist.replace(/\s+/g, "").toLowerCase()}`;
}

function cleanText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.replace(/\s+/g, " ").trim();
  return trimmed || null;
}

function decadeLabel(yearText: string): string {
  const match = yearText.match(/(19|20)\d{2}/);
  if (!match) return yearText || "unknown";
  const year = Number(match[0]);
  return `${Math.floor(year / 10) * 10}s`;
}

function mediumFamily(medium: string | null): string {
  const text = medium ?? "";
  if (/영상|비디오|뉴미디어|모니터/.test(text)) return "뉴미디어/영상";
  if (/조각|석고|대리석|건칠|흑단|FRP|설치/.test(text)) return "조각/설치";
  if (/판화|스크린|석판|에칭|인타글리오|리도/.test(text)) return "판화";
  if (/도자|백자|청화/.test(text)) return "도자";
  if (/먹|비단|종이/.test(text) && /색|수채|잉크/.test(text)) return "한국화/수묵채색";
  if (/연필|드로잉|크레용/.test(text)) return "드로잉";
  if (/유화|아크릴|캔버스|마에|마포/.test(text)) return "회화";
  return text ? "기타" : "미상";
}

function countBy<T>(
  rows: T[],
  keyFn: (row: T) => string,
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const row of rows) {
    const key = keyFn(row);
    out[key] = (out[key] ?? 0) + 1;
  }
  return Object.fromEntries(
    Object.entries(out).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "ko")),
  );
}

function summarizeWorks(works: Artwork[]) {
  return {
    total: works.length,
    image_backed: works.filter(isExploreGridArtwork).length,
    metadata_only: works.filter((row) => !isExploreGridArtwork(row)).length,
    by_period: countBy(
      works,
      (row) => artworkKoreanPeriodFilterBucket(row) ?? "unclassified",
    ),
    by_artist: countBy(works, (row) => artworkDisplayArtist(row)),
  };
}

function renderMarkdown(
  payload: {
    generated_at: string;
    period_classification_rule: string;
    before: ReturnType<typeof summarizeWorks>;
    proposed: Record<string, number>;
    by_artist: Record<string, number>;
    by_decade: Record<string, number>;
    by_medium: Record<string, number>;
    by_institution: Record<string, number>;
    by_period_bucket: Record<string, number>;
    major_remaining_gaps: string[];
    period_uncertainty?: string[];
    rejected_unverifiable?: string[];
    rejected: Rejected[];
    works: Array<Record<string, unknown>>;
  },
  inserts: ProposedWork[],
  updates: ProposedWork[],
): string {
  const lines = [
    "# Korean modern/contemporary catalog enrichment",
    "",
    `Generated at: ${payload.generated_at}`,
    "",
    "Review-only SQL. Do not apply from the app. MMCA images are never stored.",
    "",
    "## Period classification rule",
    "",
    payload.period_classification_rule,
    "",
    "## Before (live catalog: 개항기·대한제국 / 일제강점기 / 근현대)",
    "",
    `- Total: **${payload.before.total}**`,
    `- Image-backed: **${payload.before.image_backed}**`,
    `- Metadata-only: **${payload.before.metadata_only}**`,
    `- By period: ${JSON.stringify(payload.before.by_period)}`,
    "",
    "## Proposed",
    "",
    `- Existing rows enriched (UPDATE): **${payload.proposed.updates}**`,
    `- New works (INSERT): **${payload.proposed.inserts}**`,
    `- Projected modernish total: **${payload.proposed.projected_modernish_total}**`,
    `- Reusable images in this SQL: **${payload.proposed.with_reusable_images}**`,
    `- Metadata-only (image reuse restricted): **${payload.proposed.metadata_only_image_restricted}**`,
    `- Duplicate candidates rejected: **${payload.proposed.rejected_duplicates}**`,
    "",
    "## Coverage after this SQL",
    "",
    "### By artist",
    "",
    ...Object.entries(payload.by_artist).map(
      ([artist, count]) => `- ${artist}: ${count}`,
    ),
    "",
    "### By decade",
    "",
    ...Object.entries(payload.by_decade).map(
      ([decade, count]) => `- ${decade}: ${count}`,
    ),
    "",
    "### By medium family",
    "",
    ...Object.entries(payload.by_medium).map(
      ([medium, count]) => `- ${medium}: ${count}`,
    ),
    "",
    "### By institution",
    "",
    ...Object.entries(payload.by_institution).map(
      ([museum, count]) => `- ${museum}: ${count}`,
    ),
    "",
    "### By period bucket",
    "",
    ...Object.entries(payload.by_period_bucket).map(
      ([bucket, count]) => `- ${bucket}: ${count}`,
    ),
    "",
    "## Major remaining gaps",
    "",
    ...payload.major_remaining_gaps.map((gap) => `- ${gap}`),
    "",
    "## Period classification uncertainty",
    "",
    ...(payload.period_uncertainty ?? []).map((row) => `- ${row}`),
    "",
    "## Rejected unverifiable works",
    "",
    ...(payload.rejected_unverifiable ?? []).map((row) => `- ${row}`),
    "",
    "## Rejected duplicate candidates",
    "",
    payload.rejected.length === 0
      ? "- None."
      : payload.rejected
          .map(
            (row) =>
              `- ${row.title_ko} / ${row.artist_ko} / wrkinfoSeqno ${row.wrkinfoSeqno} — ${row.reason}`,
          )
          .join("\n"),
    "",
    "## Every proposed artwork",
    "",
    "| Action | Title | Artist | Year | Period | Museum | Image | Source |",
    "| --- | --- | --- | --- | --- | --- | --- | --- |",
    ...[...updates, ...inserts].map((row) => {
      return `| ${row.action} | ${row.title_ko} | ${row.artist_ko} | ${row.year_text} | ${row.period_bucket ?? "?"} | ${row.museum} | ${row.image_status} | [MMCA ${row.external_id}](${row.source_url}) |`;
    }),
    "",
  ];
  return `${lines.join("\n")}\n`;
}

function renderSql(
  inserts: ProposedWork[],
  updates: ProposedWork[],
  payload: {
    generated_at: string;
    proposed: Record<string, number>;
  },
): string {
  const header = [
    "-- Korean modern/contemporary knowledge catalog enrichment (NORMAL app).",
    "-- Review-only. Do NOT apply from the app. Do NOT deploy automatically.",
    "-- MMCA collection images are copyright-restricted: image_url stays NULL.",
    `-- Generated at: ${payload.generated_at}`,
    `-- Updates: ${updates.length}; Inserts: ${inserts.length}`,
    "",
    "BEGIN;",
    "",
    "-- ============================================================",
    "-- A. UPDATE existing rows (fill missing verified metadata only)",
    "-- ============================================================",
    "",
  ];

  const updateSql = updates.map((row) => {
    return [
      `-- ${row.title_ko} · ${row.artist_ko} · existing ${row.existing_id}`,
      "UPDATE public.artworks",
      "SET",
      `  title_ko = COALESCE(title_ko, ${sqlLiteral(row.title_ko)}),`,
      `  artist_ko = COALESCE(artist_ko, ${sqlLiteral(row.artist_ko)}),`,
      `  year_text = COALESCE(NULLIF(BTRIM(year_text), ''), ${sqlLiteral(row.year_text)}),`,
      `  period = COALESCE(NULLIF(BTRIM(period), ''), ${sqlLiteral(row.period)}),`,
      `  medium = COALESCE(NULLIF(BTRIM(medium), ''), ${sqlLiteral(row.medium)}),`,
      `  museum = COALESCE(NULLIF(BTRIM(museum), ''), ${sqlLiteral(row.museum)}),`,
      `  country = COALESCE(NULLIF(BTRIM(country), ''), ${sqlLiteral(row.country)}),`,
      `  source_url = COALESCE(NULLIF(BTRIM(source_url), ''), ${sqlLiteral(row.source_url)}),`,
      `  short_description_ko = COALESCE(NULLIF(BTRIM(short_description_ko), ''), ${sqlLiteral(row.short_description_ko)}),`,
      `  image_license = COALESCE(NULLIF(BTRIM(image_license), ''), ${sqlLiteral(row.image_license)}),`,
      "  -- Never clear or overwrite a reusable image_url.",
      // public.artworks has no updated_at column — do not set it.
      "  image_url = image_url",
      `WHERE id = ${sqlLiteral(row.existing_id)};`,
      "",
    ].join("\n");
  });

  const insertHeader = [
    "-- ============================================================",
    "-- B. INSERT new verified MMCA metadata-only works",
    "-- ============================================================",
    "",
  ];

  const insertSql = inserts.map((row) => {
    return [
      `-- ${row.title_ko} · ${row.artist_ko} · ${row.year_text} · ${row.period_bucket}`,
      "INSERT INTO public.artworks (",
      "  external_source, external_id, title, title_ko, artist, artist_ko,",
      "  year_text, movement, period, medium, museum, country,",
      "  short_description, short_description_ko, historical_context, historical_context_ko,",
      "  image_url, source_url, image_license, is_public_domain",
      ")",
      "VALUES (",
      `  ${sqlLiteral(row.external_source)},`,
      `  ${sqlLiteral(row.external_id)},`,
      `  ${sqlLiteral(row.title)},`,
      `  ${sqlLiteral(row.title_ko)},`,
      `  ${sqlLiteral(row.artist)},`,
      `  ${sqlLiteral(row.artist_ko)},`,
      `  ${sqlLiteral(row.year_text)},`,
      "  NULL,",
      `  ${sqlLiteral(row.period)},`,
      `  ${sqlLiteral(row.medium)},`,
      `  ${sqlLiteral(row.museum)},`,
      `  ${sqlLiteral(row.country)},`,
      "  NULL,",
      `  ${sqlLiteral(row.short_description_ko)},`,
      "  NULL,",
      "  NULL,",
      "  NULL,",
      `  ${sqlLiteral(row.source_url)},`,
      `  ${sqlLiteral(row.image_license)},`,
      "  FALSE",
      ")",
      "ON CONFLICT (external_source, external_id)",
      "DO UPDATE SET",
      "  title = EXCLUDED.title,",
      "  title_ko = COALESCE(EXCLUDED.title_ko, public.artworks.title_ko),",
      "  artist = EXCLUDED.artist,",
      "  artist_ko = COALESCE(EXCLUDED.artist_ko, public.artworks.artist_ko),",
      "  year_text = COALESCE(EXCLUDED.year_text, public.artworks.year_text),",
      "  period = COALESCE(EXCLUDED.period, public.artworks.period),",
      "  medium = COALESCE(EXCLUDED.medium, public.artworks.medium),",
      "  museum = COALESCE(EXCLUDED.museum, public.artworks.museum),",
      "  country = COALESCE(EXCLUDED.country, public.artworks.country),",
      "  short_description_ko = COALESCE(EXCLUDED.short_description_ko, public.artworks.short_description_ko),",
      "  source_url = COALESCE(EXCLUDED.source_url, public.artworks.source_url),",
      "  image_license = COALESCE(EXCLUDED.image_license, public.artworks.image_license),",
      "  -- Never overwrite a verified reusable image_url with NULL.",
      // public.artworks has no updated_at column — do not set it.
      "  image_url = public.artworks.image_url;",
      "",
    ].join("\n");
  });

  return [
    ...header,
    ...(updateSql.length ? updateSql : ["-- No updates.\n"]),
    ...insertHeader,
    ...(insertSql.length ? insertSql : ["-- No inserts.\n"]),
    "COMMIT;",
    "",
  ].join("\n");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
