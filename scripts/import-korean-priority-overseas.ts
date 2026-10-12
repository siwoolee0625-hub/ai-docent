/**
 * Fetches famous-work metadata from Louvre JSON, National Gallery Elasticsearch,
 * and the MoMA CC0 GitHub dataset. Writes supabase/seed-korean-priority-overseas.sql.
 * Does not write to Supabase, does not use OpenAI, and does not store restricted images.
 *
 * Run: npm run import:korean-priority-overseas
 */

import { KOREAN_MUST_HAVE_COVERAGE } from "../data/korean-must-have-coverage.ts";
import { OVERSEAS_IMAGE_BY_KEY } from "../data/korean-priority-overseas-images.ts";
import {
  USER_AGENT,
  fetchJson,
  nullableText,
  printImportSummary,
  renderArtworkSeedSql,
  RequestThrottle,
  stripHtml,
  writeSeedFile,
  type ArtworkSeedRow,
  type SkippedRecord,
} from "./lib/artwork-import.ts";

const OUTPUT_SQL = "supabase/seed-korean-priority-overseas.sql";
const LOUVRE_JSON = "https://collections.louvre.fr/ark:/53355";
const NG_SEARCH = "https://data.ng.ac.uk/es/public/_search";
const MOMA_CSV_URLS = [
  "https://media.githubusercontent.com/media/MuseumofModernArt/collection/main/Artworks.csv",
  "https://raw.githubusercontent.com/MuseumofModernArt/collection/main/Artworks.csv",
];
const LOUVRE_IMAGE_LICENSE =
  "Images not stored (Louvre/RMN terms). Metadata: Etalab Open Licence (Musée du Louvre).";
const NG_IMAGE_LICENSE =
  "Images not stored (CC BY-NC-ND 4.0). Structured data: CC0. Narrative: CC BY 4.0.";
const MOMA_IMAGE_LICENSE =
  "Images not stored. Metadata: CC0 (MuseumofModernArt/collection).";

const throttle = new RequestThrottle(450);

type EligibleWork = (typeof KOREAN_MUST_HAVE_COVERAGE)[number];

type NgSearchResponse = {
  hits?: {
    hits?: Array<{
      _id?: string;
      _source?: Record<string, unknown>;
    }>;
  };
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function firstString(value: unknown): string | null {
  if (typeof value === "string") {
    return nullableText(value);
  }
  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }
  const record = asRecord(value);
  if (record) {
    return (
      firstString(record.value) ??
      firstString(record.title) ??
      firstString(record.formatted) ??
      firstString(record.label) ??
      firstString(record.text)
    );
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = firstString(item);
      if (found) {
        return found;
      }
    }
  }
  return null;
}

function flattenStrings(value: unknown, into: string[] = [], depth = 0): string[] {
  if (depth > 6 || value == null) {
    return into;
  }
  if (typeof value === "string") {
    const text = nullableText(value);
    if (text) {
      into.push(text);
    }
    return into;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      flattenStrings(item, into, depth + 1);
    }
    return into;
  }
  const record = asRecord(value);
  if (record) {
    for (const nested of Object.values(record)) {
      flattenStrings(nested, into, depth + 1);
    }
  }
  return into;
}

function collectByKey(value: unknown, key: string, into: unknown[] = [], depth = 0): unknown[] {
  if (depth > 8 || value == null) {
    return into;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      collectByKey(item, key, into, depth + 1);
    }
    return into;
  }
  const record = asRecord(value);
  if (!record) {
    return into;
  }
  if (key in record) {
    const found = record[key];
    if (Array.isArray(found)) {
      into.push(...found);
    } else {
      into.push(found);
    }
  }
  for (const nested of Object.values(record)) {
    collectByKey(nested, key, into, depth + 1);
  }
  return into;
}

function normalizeMatch(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function titleLooksRight(officialTitle: string, expected: string): boolean {
  const official = normalizeMatch(officialTitle);
  const expectedNorm = normalizeMatch(expected);
  if (!official || !expectedNorm) {
    return false;
  }
  if (official.includes(expectedNorm) || expectedNorm.includes(official)) {
    return true;
  }
  const expectedTokens = expectedNorm.split(" ").filter((token) => token.length > 3);
  if (expectedTokens.length === 0) {
    return official.includes(expectedNorm);
  }
  const hitCount = expectedTokens.filter((token) => official.includes(token)).length;
  return hitCount >= Math.min(2, expectedTokens.length);
}

function artistLooksRight(officialArtist: string, expected: string): boolean {
  const official = normalizeMatch(officialArtist);
  const expectedNorm = normalizeMatch(expected);
  if (!official || !expectedNorm) {
    return false;
  }
  if (expectedNorm.includes("unknown")) {
    return true;
  }
  const last = expectedNorm.split(" ").filter(Boolean).at(-1);
  return Boolean(last && official.includes(last));
}

function sourceProvidedText(value: string | null, maxLength = 2000): string | null {
  if (!value || value.length > maxLength) {
    return null;
  }
  return value;
}

function yearFromDateCreated(display: string | null, startYear?: unknown, endYear?: unknown): string | null {
  if (typeof startYear === "number" && typeof endYear === "number" && startYear !== endYear) {
    return `${startYear}–${endYear}`;
  }
  if (typeof startYear === "number") {
    return String(startYear);
  }
  if (!display) {
    return null;
  }
  const paren = display.match(/\(([^)]+)\)/);
  if (paren?.[1]) {
    return nullableText(paren[1]);
  }
  return nullableText(display.replace(/^Date de création\/fabrication\s*:\s*/i, ""));
}

function mapLouvre(
  data: Record<string, unknown>,
  requested: EligibleWork,
): ArtworkSeedRow | { error: string } {
  const arkId = nullableText(firstString(data.arkId)) ?? requested.preferredExternalId;
  if (!arkId) {
    return { error: "missing arkId" };
  }

  const title = firstString(data.title);
  if (!title) {
    return { error: "title is missing" };
  }

  const creators = asArray(data.creator);
  const artist =
    firstString(asRecord(creators[0])?.label) ??
    firstString(data.creator) ??
    (normalizeMatch(requested.artist).includes("unknown") ? "Unknown" : null);
  if (!artist) {
    return { error: "missing artist" };
  }
  if (!artistLooksRight(artist, requested.artist) && !titleLooksRight(title, requested.title)) {
    return { error: `record did not match ${requested.title}` };
  }

  const dateCreated = asRecord(asArray(data.dateCreated)[0]);
  const materials = data.materialsAndTechniques;
  const medium =
    typeof materials === "string"
      ? nullableText(materials)
      : firstString(materials) ?? firstString(data.objectType);

  const description = stripHtml(firstString(data.description));
  const history =
    stripHtml(firstString(data.objectHistory)) ??
    stripHtml(firstString(data.historicalContext)) ??
    stripHtml(firstString(data.provenance));

  const period = firstString(dateCreated?.text) ?? firstString(asRecord(data.index)?.period);

  return {
    external_source: "louvre",
    external_id: arkId,
    title,
    title_ko: null,
    artist,
    artist_ko: null,
    year_text: yearFromDateCreated(
      firstString(data.displayDateCreated),
      dateCreated?.startYear,
      dateCreated?.endYear,
    ),
    movement: null,
    period,
    medium,
    museum: "Musée du Louvre",
    country: "France",
    short_description: sourceProvidedText(description),
    historical_context: sourceProvidedText(
      history && history !== description ? history : null,
    ),
    image_url: null,
    source_url: `https://collections.louvre.fr/ark:/53355/${arkId}`,
    image_license: LOUVRE_IMAGE_LICENSE,
    is_public_domain: true,
  };
}

function ngTitle(source: Record<string, unknown>): string | null {
  const summary = asRecord(source.summary);
  return (
    firstString(summary?.title) ??
    firstString(source.title) ??
    firstString(collectByKey(source, "title")[0])
  );
}

function ngArtist(source: Record<string, unknown>): string | null {
  const makers = collectByKey(source, "maker");
  for (const maker of makers) {
    const record = asRecord(maker);
    const fromSummary = firstString(asRecord(record?.summary)?.title);
    if (fromSummary) {
      return fromSummary;
    }
    const label = firstString(record?.name) ?? firstString(record?.title);
    if (label && label.length < 160) {
      return label;
    }
  }
  const attribution = asRecord(collectByKey(source, "attribution")[0]);
  return firstString(attribution?.summary) ?? firstString(attribution);
}

function ngYear(source: Record<string, unknown>): string | null {
  const creation = asRecord(asArray(source.creation)[0]);
  const creationDate = firstString(asRecord(asArray(creation?.date)[0])?.value);
  if (creationDate) {
    return creationDate;
  }
  const dates = collectByKey(source, "date");
  for (const date of dates) {
    const record = asRecord(date);
    if (record?.type && /pre-eminent/i.test(String(record.type))) {
      continue;
    }
    const value = firstString(record?.value) ?? firstString(date);
    if (value && /\d{3,4}/.test(value) && value.length < 80) {
      return value;
    }
  }
  return null;
}

function ngMedium(source: Record<string, unknown>): string | null {
  return (
    firstString(source.material) ??
    firstString(collectByKey(source, "medium")[0]) ??
    firstString(collectByKey(source, "technique")[0])
  );
}

function ngDescription(source: Record<string, unknown>): {
  short: string | null;
  long: string | null;
} {
  const descriptions = asArray(source.description).concat(asArray(source.note));
  let short: string | null = null;
  let long: string | null = null;
  for (const item of descriptions) {
    const record = asRecord(item);
    const text = stripHtml(
      firstString(record?.__short_text) ??
        firstString(record?.value) ??
        firstString(record?.formatted) ??
        firstString(item),
    );
    if (!text) {
      continue;
    }
    const type = `${firstString(record?.type) ?? ""} ${Object.keys(record ?? {}).join(" ")}`;
    if (!short && /short|summary/i.test(type)) {
      short = text;
    } else if (!long) {
      long = text;
    }
  }
  if (!short && long && long.length <= 600) {
    short = long;
    long = null;
  }
  return { short, long };
}

function ngSourceUrl(source: Record<string, unknown>, accession: string): string {
  const urls = flattenStrings(collectByKey(source, "URI"))
    .concat(flattenStrings(collectByKey(source, "url")))
    .concat(flattenStrings(collectByKey(source, "uri")));
  const page = urls.find((url) =>
    /^https?:\/\/(www\.)?nationalgallery\.org\.uk\/paintings\//i.test(url),
  );
  return page ?? `https://www.nationalgallery.org.uk/search?q=${encodeURIComponent(accession)}`;
}

function mapNationalGallery(
  source: Record<string, unknown>,
  requested: EligibleWork,
  accession: string,
): ArtworkSeedRow | { error: string } {
  const title = ngTitle(source);
  if (!title) {
    return { error: "title is missing" };
  }
  if (!titleLooksRight(title, requested.title)) {
    return { error: `title did not match (${title})` };
  }
  const artist = ngArtist(source);
  if (!artist) {
    return { error: "missing artist" };
  }
  if (!artistLooksRight(artist, requested.artist)) {
    return { error: `artist did not match (${artist})` };
  }
  const { short, long } = ngDescription(source);
  return {
    external_source: "national_gallery",
    external_id: accession,
    title,
    title_ko: null,
    artist,
    artist_ko: null,
    year_text: ngYear(source),
    movement: null,
    period: firstString(collectByKey(source, "period")[0]),
    medium: ngMedium(source),
    museum: "National Gallery London",
    country: "United Kingdom",
    short_description: sourceProvidedText(short),
    historical_context: sourceProvidedText(long && long !== short ? long : null),
    image_url: null,
    source_url: ngSourceUrl(source, accession),
    image_license: NG_IMAGE_LICENSE,
    is_public_domain: true,
  };
}

function parseCsvRecords(
  text: string,
  keepObjectIds?: Set<string>,
): Record<string, string>[] {
  const rows: string[][] = [];
  let current: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (char === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        field += char;
      }
      continue;
    }
    if (char === '"') {
      inQuotes = true;
      continue;
    }
    if (char === ",") {
      current.push(field);
      field = "";
      continue;
    }
    if (char === "\n") {
      current.push(field);
      rows.push(current);
      current = [];
      field = "";
      continue;
    }
    if (char !== "\r") {
      field += char;
    }
  }
  if (field.length > 0 || current.length > 0) {
    current.push(field);
    rows.push(current);
  }

  const header = rows[0]?.map((item) => item.trim()) ?? [];
  const objectIdIndex = header.indexOf("ObjectID");
  return rows.slice(1).flatMap((cells) => {
    if (
      keepObjectIds &&
      objectIdIndex >= 0 &&
      !keepObjectIds.has(cells[objectIdIndex] ?? "")
    ) {
      return [];
    }
    const record: Record<string, string> = {};
    header.forEach((key, index) => {
      record[key] = cells[index] ?? "";
    });
    return [record];
  });
}

function momaIsPublicDomain(dateText: string | null): boolean {
  if (!dateText) {
    return false;
  }
  const years = [...dateText.matchAll(/\d{4}/g)].map((match) => Number(match[0]));
  if (years.length === 0) {
    return false;
  }
  return Math.max(...years) <= 1928;
}

function mapMoma(
  record: Record<string, string>,
  requested: EligibleWork,
): ArtworkSeedRow | { error: string } {
  const objectId = nullableText(record.ObjectID);
  const title = nullableText(record.Title);
  const artist = nullableText(record.Artist);
  if (!objectId) {
    return { error: "missing ObjectID" };
  }
  if (!title) {
    return { error: "title is missing" };
  }
  if (!artist) {
    return { error: "missing artist" };
  }
  if (!titleLooksRight(title, requested.title)) {
    return { error: `title did not match (${title})` };
  }
  if (!artistLooksRight(artist, requested.artist)) {
    return { error: `artist did not match (${artist})` };
  }
  const dateText = nullableText(record.Date);
  const objectUrl =
    nullableText(record.URL) ?? `https://www.moma.org/collection/works/${objectId}`;
  return {
    external_source: "moma",
    external_id: objectId,
    title,
    title_ko: null,
    artist,
    artist_ko: null,
    year_text: dateText,
    movement: null,
    period: null,
    medium: nullableText(record.Medium),
    museum: "Museum of Modern Art",
    country: "United States",
    short_description: null,
    historical_context: null,
    image_url: null,
    source_url: objectUrl,
    image_license: MOMA_IMAGE_LICENSE,
    is_public_domain: momaIsPublicDomain(dateText),
  };
}

async function importLouvre(requested: EligibleWork): Promise<ArtworkSeedRow | SkippedRecord> {
  const arkId = requested.preferredExternalId;
  if (!arkId) {
    return { identifier: requested.title, reason: "missing Louvre ARK" };
  }
  const result = await fetchJson<Record<string, unknown>>(`${LOUVRE_JSON}/${arkId}.json`, {
    throttle,
  });
  if (!result.ok) {
    return { identifier: `louvre:${arkId}`, reason: result.error };
  }
  const mapped = mapLouvre(result.data, requested);
  if ("error" in mapped) {
    return { identifier: `louvre:${arkId}`, reason: mapped.error };
  }
  return mapped;
}

async function importNationalGallery(
  requested: EligibleWork,
): Promise<ArtworkSeedRow | SkippedRecord> {
  const accession = requested.preferredExternalId;
  if (!accession) {
    return { identifier: requested.title, reason: "missing NG accession" };
  }
  const query = {
    size: 1,
    query: {
      bool: {
        must: [
          { match: { "identifier.value": accession } },
          { match: { "@datatype.base": "object" } },
        ],
      },
    },
  };
  let result = await fetchJson<NgSearchResponse>(NG_SEARCH, {
    throttle,
    init: {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(query),
    },
  });
  if (!result.ok) {
    const fallbackUrl = `${NG_SEARCH}?q=${encodeURIComponent(`identifier.value:"${accession}"`)}&size=1`;
    result = await fetchJson<NgSearchResponse>(fallbackUrl, { throttle });
  }
  if (!result.ok) {
    return { identifier: `national_gallery:${accession}`, reason: result.error };
  }
  const hit = result.data.hits?.hits?.[0];
  const source = hit?._source;
  if (!source) {
    return { identifier: `national_gallery:${accession}`, reason: "no Elasticsearch hit" };
  }
  const mapped = mapNationalGallery(source, requested, accession);
  if ("error" in mapped) {
    return { identifier: `national_gallery:${accession}`, reason: mapped.error };
  }
  return mapped;
}

async function loadMomaRecords(
  objectIds: Set<string>,
): Promise<Record<string, string>[] | { error: string }> {
  for (const url of MOMA_CSV_URLS) {
    try {
      await throttle.wait();
      const response = await fetch(url, {
        headers: {
          Accept: "text/csv,text/plain;q=0.9,*/*;q=0.8",
          "User-Agent": USER_AGENT,
        },
      });
      if (!response.ok) {
        continue;
      }
      const text = await response.text();
      if (text.startsWith("version https://git-lfs.github.com/spec/v1")) {
        continue;
      }
      if (!text.includes("ObjectID")) {
        continue;
      }
      return parseCsvRecords(text, objectIds);
    } catch {
      continue;
    }
  }
  return { error: "MoMA Artworks.csv could not be downloaded" };
}

async function main(): Promise<void> {
  const eligible = KOREAN_MUST_HAVE_COVERAGE.filter((item) => item.initialImportEligible);
  const rows: ArtworkSeedRow[] = [];
  const skipped: SkippedRecord[] = [];
  const seen = new Set<string>();

  const momaIds = new Set(
    eligible
      .filter((item) => item.preferredSource === "moma" && item.preferredExternalId)
      .map((item) => item.preferredExternalId as string),
  );
  const momaRecords = momaIds.size > 0 ? await loadMomaRecords(momaIds) : [];

  for (const requested of eligible) {
    let mapped: ArtworkSeedRow | SkippedRecord;
    if (requested.preferredSource === "louvre") {
      mapped = await importLouvre(requested);
    } else if (requested.preferredSource === "national_gallery") {
      mapped = await importNationalGallery(requested);
    } else if (requested.preferredSource === "moma") {
      if (!Array.isArray(momaRecords)) {
        mapped = {
          identifier: requested.title,
          reason: momaRecords.error,
        };
      } else {
        const match = momaRecords.find(
          (record) => record.ObjectID === requested.preferredExternalId,
        );
        if (!match) {
          mapped = {
            identifier: `moma:${requested.preferredExternalId}`,
            reason: "ObjectID not found in MoMA CSV",
          };
        } else {
          const momaMapped = mapMoma(match, requested);
          mapped =
            "error" in momaMapped
              ? {
                  identifier: `moma:${requested.preferredExternalId}`,
                  reason: momaMapped.error,
                }
              : momaMapped;
        }
      }
    } else {
      mapped = { identifier: requested.title, reason: "unsupported source" };
    }

    if ("reason" in mapped) {
      skipped.push(mapped);
      continue;
    }
    const key = `${mapped.external_source}:${mapped.external_id}`;
    if (seen.has(key)) {
      skipped.push({ identifier: key, reason: "duplicate" });
      continue;
    }
    const plannedImage = OVERSEAS_IMAGE_BY_KEY.get(key);
    if (plannedImage?.status === "image_found_reusable") {
      mapped.image_url = plannedImage.imageUrl;
      mapped.image_license = `${plannedImage.imageLicense}; file: ${plannedImage.commonsFilePage}`;
    }
    seen.add(key);
    rows.push(mapped);
  }

  const sql = renderArtworkSeedSql({
    generator: "scripts/import-korean-priority-overseas.ts",
    sourceLabel:
      "Louvre Collections JSON, National Gallery Elasticsearch API, MoMA CC0 GitHub dataset; famous works only; images omitted where reuse is restricted",
    rows,
    skipped,
  });
  const outputPath = await writeSeedFile(OUTPUT_SQL, sql);
  printImportSummary({
    fetchedCount: eligible.length,
    validCount: rows.length,
    skippedCount: skipped.length,
    duplicateCount: skipped.filter((item) => item.reason === "duplicate").length,
    missingArtistCount: skipped.filter((item) => /missing artist/i.test(item.reason)).length,
    missingImageCount: 0,
    sqlRowCount: rows.length,
    outputPath,
  });
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "unknown error";
  console.error(message);
  process.exitCode = 1;
});
