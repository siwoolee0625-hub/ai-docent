/**
 * Audits Korean/국내 catalog images and writes a report plus enrichment SQL.
 * Does not update the database.
 *
 * Run: node --experimental-strip-types --import ./scripts/register-alias.mjs scripts/audit-korean-artwork-images.ts
 */

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import type { Artwork } from "@/lib/artwork";
import { isKoreanDomesticArtwork } from "@/lib/artwork-discovery";
import { artworkKoreanPeriodFilterBucket } from "@/lib/korean-explore-period";
import {
  fetchChaDetailRow,
} from "./lib/korean-domestic-import.ts";
import { loadLocalEnvFiles } from "./lib/local-env.ts";

const PAGE_SIZE = 500;
const PROBE_TIMEOUT_MS = 20_000;
const PROBE_CONCURRENCY = 4;
const BROWSER_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36";
const CHA_CONCURRENCY = 3;

type ImageClass = "A" | "B" | "C" | "D" | "E" | "I";

type Row = {
  id: string;
  title: string;
  title_ko: string | null;
  artist: string | null;
  artist_ko: string | null;
  period: string | null;
  year_text: string | null;
  museum: string | null;
  country: string | null;
  external_source: string | null;
  external_id: string | null;
  image_url: string | null;
  source_url: string | null;
  image_license: string | null;
  is_public_domain: boolean | null;
};

type Audited = Row & {
  imageClass: ImageClass;
  httpStatus: number | null;
  contentType: string | null;
  periodBucket: string | null;
};

const SELECT_COLUMNS = [
  "id, title, title_ko, artist, artist_ko, period, year_text, museum, country, external_source, external_id, image_url, source_url, image_license, is_public_domain",
  "id, title, title_ko, artist, artist_ko, period, year_text, museum, country, external_source, external_id, image_url, source_url, is_public_domain",
].join("\n");

type ArtworkQuery = {
  from(table: "artworks"): {
    select(columns: string): {
      order(
        column: "id",
        options: { ascending: boolean },
      ): {
        range(
          from: number,
          to: number,
        ): PromiseLike<{
          data: Row[] | null;
          error: { message: string } | null;
        }>;
      };
    };
  };
};

async function main(): Promise<void> {
  await loadLocalEnvFiles();
  const url = requiredEnv("NEXT_PUBLIC_SUPABASE_URL");
  const key = requiredEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  const supabase = createClient(url, key);

  const rows = await loadArtworks(supabase as ArtworkQuery);
  const korean = rows.filter((row) =>
    isKoreanDomesticArtwork({
      ...blankArtwork(row),
      external_source: row.external_source,
      museum: row.museum,
    }),
  );

  console.log(`korean artworks: ${korean.length} / catalog ${rows.length}`);
  const audited = await mapPool(korean, PROBE_CONCURRENCY, classifyRow);
  const enrichments = await enrichCha(audited.filter((row) => row.imageClass !== "A"));

  const confirmedUsable = audited.filter((row) => row.imageClass === "A").length;
  const inconclusive = audited.filter((row) => row.imageClass === "I").length;
  const usableBefore = confirmedUsable + inconclusive;
  const verified = enrichments.length;
  const counts = countClasses(audited);
  const periodReport = periodCoverage(audited);

  const missing = audited
    .filter((row) => row.imageClass !== "A")
    .map((row) => ({
      id: row.id,
      title: row.title,
      title_ko: row.title_ko,
      artist: row.artist,
      artist_ko: row.artist_ko,
      period: row.period,
      year_text: row.year_text,
      periodBucket: row.periodBucket,
      museum: row.museum,
      external_source: row.external_source,
      external_id: row.external_id,
      source_url: row.source_url,
      image_url: row.image_url,
      image_license: row.image_license,
      imageClass: row.imageClass,
      httpStatus: row.httpStatus,
      contentType: row.contentType,
    }));

  const excludedIds = audited
    .filter((row) => row.imageClass === "C" || row.imageClass === "D" || row.imageClass === "E")
    .map((row) => row.id)
    .sort();

  await mkdir(path.join(process.cwd(), "data"), { recursive: true });
  await mkdir(path.join(process.cwd(), "supabase"), { recursive: true });

  const auditJson = {
    generatedAt: new Date().toISOString(),
    totalKorean: korean.length,
    usableBefore,
    confirmedUsable,
    probeInconclusive: inconclusive,
    newlyVerified: verified,
    usableAfterEnrichment: usableBefore + verified,
    remainingUnusable: korean.length - usableBefore - verified,
    counts,
    periodReport,
    sources: enrichmentSourceSummary(enrichments),
    missing,
    enrichments,
    excludedDiscoveryIds: excludedIds,
  };

  await writeFile(
    path.join(process.cwd(), "data", "korean-artwork-image-audit.json"),
    `${JSON.stringify(auditJson, null, 2)}\n`,
    "utf8",
  );
  await writeFile(
    path.join(process.cwd(), "data", "korean-artwork-image-report.md"),
    renderReport(auditJson),
    "utf8",
  );
  await writeFile(
    path.join(process.cwd(), "supabase", "korean-artwork-images-enrichment.sql"),
    renderSql(enrichments),
    "utf8",
  );
  await writeFile(
    path.join(process.cwd(), "data", "korean-discovery-excluded-ids.ts"),
    renderExcludedIds(excludedIds),
    "utf8",
  );

  console.log(
    `usable ${usableBefore}/${korean.length}; verified ${verified}; excluded nonblank ${excludedIds.length}`,
  );
}

function blankArtwork(row: Row): Artwork {
  return {
    id: row.id,
    external_source: row.external_source,
    external_id: row.external_id,
    title: row.title,
    title_ko: row.title_ko,
    artist: row.artist,
    artist_ko: row.artist_ko,
    year_text: row.year_text,
    movement: null,
    period: row.period,
    medium: null,
    museum: row.museum,
    country: row.country,
    short_description: null,
    short_description_ko: null,
    historical_context: null,
    historical_context_ko: null,
    recommendation_text: null,
    recommendation_text_ko: null,
    image_url: row.image_url,
    source_url: row.source_url,
    is_public_domain: row.is_public_domain,
  };
}

async function loadArtworks(supabase: ArtworkQuery): Promise<Row[]> {
  const columns = SELECT_COLUMNS.split("\n");
  const all: Row[] = [];
  let from = 0;
  while (from < 20_000) {
    let page: Row[] | null = null;
    let lastError: string | null = null;
    for (const column of columns) {
      const { data, error } = await supabase
        .from("artworks")
        .select(column)
        .order("id", { ascending: true })
        .range(from, from + PAGE_SIZE - 1);
      if (!error && Array.isArray(data)) {
        page = data as unknown as Row[];
        break;
      }
      lastError = error?.message ?? "unknown";
    }
    if (!page) {
      throw new Error(lastError ?? "artwork query failed");
    }
    all.push(...page);
    if (page.length < PAGE_SIZE) break;
    from += PAGE_SIZE;
  }
  return all;
}

async function classifyRow(row: Row): Promise<Audited> {
  const periodBucket = artworkKoreanPeriodFilterBucket({
    period: row.period,
    year_text: row.year_text,
    country: row.country,
  });
  const imageUrl = row.image_url?.trim() ?? "";
  if (!imageUrl) {
    return { ...row, imageClass: "B", httpStatus: null, contentType: null, periodBucket };
  }
  if (licenseUnclear(row.image_license)) {
    return { ...row, imageClass: "E", httpStatus: null, contentType: null, periodBucket };
  }
  const probe = await probeImage(imageUrl);
  if (!probe.ok && probe.status === 0) {
    return { ...row, imageClass: "I", httpStatus: probe.status, contentType: probe.contentType, periodBucket };
  }
  if (!probe.ok) {
    const html = (probe.contentType ?? "").includes("text/html") || probe.status >= 400;
    return {
      ...row,
      imageClass: html && (probe.contentType ?? "").includes("text/html") ? "D" : "C",
      httpStatus: probe.status,
      contentType: probe.contentType,
      periodBucket,
    };
  }
  if ((probe.contentType ?? "").includes("text/html")) {
    return { ...row, imageClass: "D", httpStatus: probe.status, contentType: probe.contentType, periodBucket };
  }
  if (!(probe.contentType ?? "").toLowerCase().startsWith("image/")) {
    return { ...row, imageClass: "D", httpStatus: probe.status, contentType: probe.contentType, periodBucket };
  }
  return { ...row, imageClass: "A", httpStatus: probe.status, contentType: probe.contentType, periodBucket };
}

function licenseUnclear(license: string | null): boolean {
  const text = license?.trim().toLowerCase() ?? "";
  if (!text) return false;
  return (
    text.includes("unclear") ||
    text.includes("not stored") ||
    text.includes("copyright") ||
    text.includes("제한") ||
    text.includes("토큰") ||
    text.includes("확인하지 못")
  );
}

async function probeImage(url: string): Promise<{
  ok: boolean;
  status: number;
  contentType: string | null;
}> {
  try {
    return await requestImage(url);
  } catch {
    try {
      return await requestImage(url);
    } catch {
      return { ok: false, status: 0, contentType: null };
    }
  }
}

async function requestImage(url: string): Promise<{
  ok: boolean;
  status: number;
  contentType: string | null;
}> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
        "User-Agent": BROWSER_USER_AGENT,
      },
    });
    const contentType = response.headers.get("content-type");
    const ok =
      response.ok && (contentType ?? "").toLowerCase().startsWith("image/");
    return { ok, status: response.status, contentType };
  } finally {
    clearTimeout(timeout);
  }
}

type Enrichment = {
  id: string;
  imageUrl: string;
  license: string;
  sourceUrl: string | null;
  titleKo: string;
  artistKo: string | null;
  museum: string | null;
};

async function enrichCha(rows: Audited[]): Promise<Enrichment[]> {
  const targets = rows.filter((row) => row.external_source?.trim().toLowerCase() === "cha");
  const found: Enrichment[] = [];
  await mapPool(targets, CHA_CONCURRENCY, async (row) => {
    const parts = row.external_id?.split(":") ?? [];
    if (parts.length !== 3) return;
    const [kdcd, asno, ctcd] = parts;
    if (!kdcd || !asno || !ctcd) return;
    const detail = await fetchChaDetailRow(kdcd, asno, ctcd);
    if ("error" in detail || !detail.image_url) return;
    const officialTitle = normalizeTitle(detail.title_ko);
    const localTitle = normalizeTitle(row.title_ko ?? row.title);
    if (!officialTitle || officialTitle !== localTitle) return;
    const probe = await probeImage(detail.image_url);
    if (!probe.ok) return;
    found.push({
      id: row.id,
      imageUrl: detail.image_url,
      license: detail.image_license ?? "공공누리; 국가유산청",
      sourceUrl: detail.source_url,
      titleKo: detail.title_ko ?? row.title_ko ?? row.title,
      artistKo: detail.artist_ko,
      museum: detail.museum,
    });
  });
  return found.sort((left, right) => left.id.localeCompare(right.id));
}

function normalizeTitle(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, "").trim();
}

function countClasses(rows: Audited[]): Record<ImageClass, number> {
  const counts: Record<ImageClass, number> = { A: 0, B: 0, C: 0, D: 0, E: 0, I: 0 };
  for (const row of rows) counts[row.imageClass] += 1;
  return counts;
}

function periodCoverage(rows: Audited[]): Array<{
  bucket: string;
  total: number;
  usable: number;
  unusable: number;
}> {
  const buckets = [
    "삼국시대",
    "통일신라",
    "고려",
    "조선",
    "개항기·대한제국",
    "일제강점기",
    "근현대",
    "선사·고대",
    "미분류",
  ];
  return buckets.map((bucket) => {
    const matched = rows.filter((row) => (row.periodBucket ?? "미분류") === bucket);
    const usable = matched.filter((row) => row.imageClass === "A" || row.imageClass === "I").length;
    return {
      bucket,
      total: matched.length,
      usable,
      unusable: matched.length - usable,
    };
  });
}

function enrichmentSourceSummary(rows: Enrichment[]): string[] {
  if (rows.length === 0) {
    return [
      "No newly verified image. e뮤지엄 token URLs and unclear KOGL rows were not copied. CHA rows without 공공누리 type 0/1 or without an exact title match were skipped.",
    ];
  }
  return [
    "국가유산청 SearchImageOpenapi imageUrl with imageNuri A or E only (공공누리 제1유형 또는 제0유형), exact title match, HTTPS image response.",
  ];
}

function renderReport(audit: {
  totalKorean: number;
  usableBefore: number;
  confirmedUsable: number;
  probeInconclusive: number;
  newlyVerified: number;
  usableAfterEnrichment: number;
  remainingUnusable: number;
  counts: Record<ImageClass, number>;
  periodReport: Array<{ bucket: string; total: number; usable: number; unusable: number }>;
  sources: string[];
}): string {
  const coverage =
    audit.totalKorean === 0
      ? "0"
      : ((audit.usableBefore / audit.totalKorean) * 100).toFixed(1);
  const lines = [
    "# Korean artwork image audit",
    "",
    `- Korean artworks: ${audit.totalKorean}`,
    `- Usable images before: ${audit.usableBefore} (${coverage}%)`,
    `- Confirmed image responses: ${audit.confirmedUsable}`,
    `- Probe inconclusive (official URL kept): ${audit.probeInconclusive}`,
    `- Blank image_url: ${audit.counts.B}`,
    `- HTTP failure: ${audit.counts.C}`,
    `- HTML or non-image response: ${audit.counts.D}`,
    `- Licensing/reuse unclear: ${audit.counts.E}`,
    `- Newly verified images: ${audit.newlyVerified}`,
    `- Usable images after enrichment SQL (not applied): ${audit.usableAfterEnrichment}`,
    `- Remaining image-less or broken: ${audit.remainingUnusable}`,
    "",
    "## Period coverage (image-backed before enrichment)",
    "",
    "| Period | Total | Usable | Unusable |",
    "| --- | ---: | ---: | ---: |",
    ...audit.periodReport.map(
      (row) => `| ${row.bucket} | ${row.total} | ${row.usable} | ${row.unusable} |`,
    ),
    "",
    "## Sources",
    "",
    ...audit.sources.map((source) => `- ${source}`),
    "",
    "Discovery card grids exclude classes B–E before pagination. Search and detail still resolve the database row.",
    "",
  ];
  return lines.join("\n");
}

function renderSql(rows: Enrichment[]): string {
  const header = [
    "-- Verified Korean artwork image enrichments.",
    "-- Not applied by this audit. Review before running.",
    "-- Sources: 국가유산청 open data, 공공누리 type 0/1 only, exact title match.",
    "",
  ];
  if (rows.length === 0) {
    return `${header.join("\n")}-- No verified image updates.\n`;
  }
  const updates = rows.map((row) => {
    const license = sqlString(row.license);
    const image = sqlString(row.imageUrl);
    const source = row.sourceUrl ? sqlString(row.sourceUrl) : "source_url";
    return [
      `update public.artworks`,
      `set image_url = ${image},`,
      `    image_license = ${license},`,
      `    source_url = ${source}`,
      `where id = ${sqlString(row.id)}`,
      `  and (image_url is null or btrim(image_url) = '');`,
    ].join("\n");
  });
  return `${header.join("\n")}${updates.join("\n\n")}\n`;
}

function sqlString(value: string): string {
  return `'${value.replaceAll("'", "''")}'`;
}

function renderExcludedIds(ids: string[]): string {
  const body = ids.map((id) => `  "${id}",`).join("\n");
  return `/**
 * Korean catalog rows whose image_url is nonblank but not usable:
 * HTTP failure, HTML/error body, or unclear reuse.
 * Blank rows are already excluded by artworkHasUsableImage.
 * Normal discovery cards use this set. Do not delete the artworks.
 */
export const KOREAN_DISCOVERY_EXCLUDED_IDS: ReadonlySet<string> = new Set([
${body}
]);
`;
}

async function mapPool<T, R>(
  items: T[],
  concurrency: number,
  worker: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let index = 0;
  async function run(): Promise<void> {
    while (index < items.length) {
      const current = index;
      index += 1;
      results[current] = await worker(items[current]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => run()));
  return results;
}

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

await main();
