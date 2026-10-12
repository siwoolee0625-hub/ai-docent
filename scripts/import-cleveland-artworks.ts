/**
 * Fetches Cleveland Museum of Art Open Access (CC0) records with usable images.
 * Does not write to Supabase and does not use a service-role key.
 *
 * Run: npm run import:cleveland
 */

import {
  countMissingArtist,
  countMissingImage,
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
} from "./lib/artwork-import.ts";
import { loadArtworkCatalogIndex } from "./lib/artwork-catalog-index.ts";
import {
  catalogDuplicateReason,
  contentKey,
  countryFromCulture,
  identityKey,
  skipReasonForRecord,
  titleArtistMuseumKey,
  type ExpansionCandidate,
} from "./lib/catalog-expansion.ts";
import { clevelandArtistFromRecord } from "./lib/cleveland-artist.ts";

const OUTPUT_SQL = "supabase/seed-cleveland-artworks.sql";
const CMA_API = "https://openaccess-api.clevelandart.org/api/artworks/";
const MUSEUM_NAME = "The Cleveland Museum of Art";
const EXTERNAL_SOURCE = "cleveland";
const IMAGE_LICENSE = "CC0 1.0 (Cleveland Museum of Art Open Access)";
const REQUEST_GAP_MS = 280;
const PAGE_LIMIT = 40;

type ClevelandArtwork = {
  id?: number;
  accession_number?: string | null;
  title?: unknown;
  creation_date?: unknown;
  artists?: Array<{ name?: string | null; role?: string | null }> | null;
  creators?: Array<{
    name?: string | null;
    description?: string | null;
    role?: string | null;
    qualifier?: string | null;
    extent?: string | null;
    use_in_caption?: boolean | null;
  }> | null;
  culture?: unknown;
  technique?: unknown;
  type?: unknown;
  department?: unknown;
  description?: unknown;
  wall_description?: unknown;
  digital_description?: unknown;
  did_you_know?: unknown;
  share_license_status?: unknown;
  url?: unknown;
  images?: {
    web?: { url?: string | null } | null;
    print?: { url?: string | null } | null;
    full?: { url?: string | null } | null;
  } | null;
};

type ClevelandListResponse = {
  info?: { total?: number };
  data?: ClevelandArtwork[];
};

type QuerySpec = {
  label: string;
  params: Record<string, string>;
  max: number;
};

const FAMOUS_ARTIST_QUERIES: QuerySpec[] = [
  { label: "van Gogh", params: { artists: "Vincent van Gogh", type: "Painting" }, max: 14 },
  { label: "Monet", params: { artists: "Claude Monet", type: "Painting" }, max: 14 },
  { label: "Renoir", params: { artists: "Renoir", type: "Painting" }, max: 12 },
  { label: "Degas", params: { artists: "Degas", type: "Painting" }, max: 12 },
  { label: "Cezanne", params: { artists: "Cezanne", type: "Painting" }, max: 12 },
  { label: "Gauguin", params: { artists: "Gauguin", type: "Painting" }, max: 10 },
  { label: "Seurat", params: { artists: "Seurat", type: "Painting" }, max: 6 },
  { label: "Rembrandt", params: { artists: "Rembrandt", type: "Painting" }, max: 14 },
  { label: "Vermeer", params: { artists: "Vermeer", type: "Painting" }, max: 6 },
  { label: "Goya", params: { artists: "Goya", type: "Painting" }, max: 10 },
  { label: "Turner", params: { artists: "Joseph Mallord William Turner", type: "Painting" }, max: 10 },
  { label: "Botticelli", params: { artists: "Botticelli", type: "Painting" }, max: 8 },
  { label: "Raphael", params: { artists: "Raphael", type: "Painting" }, max: 8 },
  { label: "Caravaggio", params: { artists: "Caravaggio", type: "Painting" }, max: 8 },
  { label: "Rubens", params: { artists: "Rubens", type: "Painting" }, max: 10 },
  { label: "Klimt", params: { artists: "Klimt", type: "Painting" }, max: 8 },
  { label: "Munch", params: { artists: "Munch", type: "Painting" }, max: 8 },
  { label: "Kandinsky", params: { artists: "Kandinsky", type: "Painting" }, max: 10 },
  { label: "Mondrian", params: { artists: "Mondrian", type: "Painting" }, max: 8 },
  { label: "Hokusai prints", params: { artists: "Hokusai", type: "Print" }, max: 14 },
  { label: "Hiroshige prints", params: { artists: "Hiroshige", type: "Print" }, max: 12 },
  { label: "Manet", params: { artists: "Manet", type: "Painting" }, max: 10 },
  { label: "Matisse", params: { artists: "Matisse", type: "Painting" }, max: 10 },
  { label: "Pissarro", params: { artists: "Pissarro", type: "Painting" }, max: 8 },
  { label: "Cassatt", params: { artists: "Cassatt", type: "Painting" }, max: 8 },
  { label: "Frans Hals", params: { artists: "Frans Hals", type: "Painting" }, max: 8 },
  { label: "El Greco", params: { artists: "El Greco", type: "Painting" }, max: 8 },
  { label: "Velazquez", params: { artists: "Velazquez", type: "Painting" }, max: 8 },
  { label: "Titian", params: { artists: "Titian", type: "Painting" }, max: 8 },
  { label: "Van Dyck", params: { artists: "van Dyck", type: "Painting" }, max: 8 },
  { label: "Ruisdael", params: { artists: "Ruisdael", type: "Painting" }, max: 6 },
  { label: "Morisot", params: { artists: "Morisot", type: "Painting" }, max: 6 },
  { label: "Sisley", params: { artists: "Sisley", type: "Painting" }, max: 6 },
  { label: "Toulouse-Lautrec", params: { artists: "Toulouse-Lautrec", type: "Painting" }, max: 6 },
  { label: "Whistler", params: { artists: "Whistler", type: "Painting" }, max: 6 },
  { label: "Sargent", params: { artists: "John Singer Sargent", type: "Painting" }, max: 8 },
  { label: "Homer", params: { artists: "Winslow Homer", type: "Painting" }, max: 8 },
  { label: "Courbet", params: { artists: "Courbet", type: "Painting" }, max: 6 },
  { label: "Delacroix", params: { artists: "Delacroix", type: "Painting" }, max: 6 },
  { label: "Millet", params: { artists: "Millet", type: "Painting" }, max: 6 },
  { label: "Friedrich", params: { artists: "Caspar David Friedrich", type: "Painting" }, max: 4 },
  { label: "Constable", params: { artists: "Constable", type: "Painting" }, max: 6 },
  { label: "Gainsborough", params: { artists: "Gainsborough", type: "Painting" }, max: 6 },
  { label: "Fragonard", params: { artists: "Fragonard", type: "Painting" }, max: 6 },
  { label: "Poussin", params: { artists: "Poussin", type: "Painting" }, max: 6 },
  { label: "Gentileschi", params: { artists: "Gentileschi", type: "Painting" }, max: 6 },
  { label: "Bellini", params: { artists: "Giovanni Bellini", type: "Painting" }, max: 6 },
  { label: "Tintoretto", params: { artists: "Tintoretto", type: "Painting" }, max: 6 },
  { label: "Veronese", params: { artists: "Veronese", type: "Painting" }, max: 6 },
  { label: "Canaletto", params: { artists: "Canaletto", type: "Painting" }, max: 6 },
  { label: "Chardin", params: { artists: "Chardin", type: "Painting" }, max: 6 },
  { label: "Ingres", params: { artists: "Ingres", type: "Painting" }, max: 6 },
  { label: "Corot", params: { artists: "Corot", type: "Painting" }, max: 6 },
  { label: "Klee", params: { artists: "Paul Klee", type: "Painting" }, max: 8 },
  { label: "Chagall", params: { artists: "Chagall", type: "Painting" }, max: 6 },
];

const OBJECT_QUERIES: QuerySpec[] = [
  { label: "porcelain", params: { type: "Ceramic", q: "porcelain" }, max: 40 },
  { label: "white porcelain", params: { type: "Ceramic", q: "white porcelain" }, max: 20 },
  { label: "celadon", params: { type: "Ceramic", q: "celadon" }, max: 30 },
  { label: "ceramic jar", params: { type: "Ceramic", q: "jar" }, max: 25 },
  { label: "ceramic bottle", params: { type: "Ceramic", q: "bottle" }, max: 20 },
  { label: "ceramic bowl", params: { type: "Ceramic", q: "bowl" }, max: 20 },
  { label: "ceramic vase", params: { type: "Ceramic", q: "vase" }, max: 20 },
  { label: "Korean ceramic", params: { type: "Ceramic", department: "Korean Art" }, max: 30 },
  { label: "Chinese ceramic", params: { type: "Ceramic", department: "Chinese Art" }, max: 30 },
  { label: "Japanese ceramic", params: { type: "Ceramic", department: "Japanese Art" }, max: 25 },
  { label: "Buddha sculpture", params: { type: "Sculpture", q: "Buddha" }, max: 25 },
  { label: "Bodhisattva", params: { type: "Sculpture", q: "Bodhisattva" }, max: 15 },
  { label: "bronze sculpture", params: { type: "Sculpture", q: "bronze" }, max: 25 },
  { label: "Korean sculpture", params: { type: "Sculpture", department: "Korean Art" }, max: 20 },
  { label: "Chinese sculpture", params: { type: "Sculpture", department: "Chinese Art" }, max: 20 },
  { label: "Japanese sculpture", params: { type: "Sculpture", department: "Japanese Art" }, max: 15 },
  { label: "bronze metalwork", params: { type: "Metalwork", q: "bronze" }, max: 15 },
  { label: "jade", params: { q: "jade", department: "Chinese Art" }, max: 12 },
  { label: "lacquer", params: { q: "lacquer", department: "Japanese Art" }, max: 12 },
];

const EAST_ASIAN_QUERIES: QuerySpec[] = [
  { label: "Japanese prints", params: { department: "Japanese Art", type: "Print" }, max: 40 },
  { label: "Chinese painting", params: { department: "Chinese Art", type: "Painting" }, max: 30 },
  { label: "Korean painting", params: { department: "Korean Art", type: "Painting" }, max: 20 },
  { label: "Japanese painting", params: { department: "Japanese Art", type: "Painting" }, max: 15 },
  { label: "Chinese decorative", params: { department: "Chinese Art", type: "Decorative Arts" }, max: 15 },
  { label: "Japanese decorative", params: { department: "Japanese Art", type: "Decorative Arts" }, max: 15 },
];

const throttle = new RequestThrottle(REQUEST_GAP_MS);

function fieldText(value: unknown): string | null {
  if (typeof value === "string") {
    return nullableText(value);
  }
  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }
  if (Array.isArray(value)) {
    return nullableText(
      value
        .map((item) => fieldText(item))
        .filter((item): item is string => Boolean(item))
        .join(", "),
    );
  }
  return null;
}

function imageUrlFrom(artwork: ClevelandArtwork): string | null {
  return (
    nullableText(artwork.images?.web?.url) ??
    nullableText(artwork.images?.print?.url) ??
    nullableText(artwork.images?.full?.url)
  );
}

function artistFrom(artwork: ClevelandArtwork): string | null {
  const parsed = clevelandArtistFromRecord(artwork);
  // Multiple creators and partial extents stay unset until a person reviews them.
  if (parsed.needsReview) {
    return null;
  }
  return parsed.artist;
}

function periodFrom(culture: unknown): string | null {
  const text = nullableText(
    typeof culture === "string"
      ? culture
      : Array.isArray(culture)
        ? culture.filter((item): item is string => typeof item === "string").join(", ")
        : null,
  );
  if (!text) {
    return null;
  }
  if (/period|dynasty|century|joseon|edo|meiji|ming|qing|tang|song|yuan|goryeo|silla/i.test(text)) {
    return text;
  }
  return null;
}

function mediumFrom(artwork: ClevelandArtwork): string | null {
  return fieldText(artwork.technique) ?? fieldText(artwork.type);
}

function toSeedRow(artwork: ClevelandArtwork): ArtworkSeedRow | { error: string } {
  const license = fieldText(artwork.share_license_status);
  if (license && !/^cc0$/i.test(license)) {
    return { error: `license is ${license}, not CC0` };
  }

  const title = fieldText(artwork.title);
  if (!title) {
    return { error: "missing title" };
  }
  if (typeof artwork.id !== "number") {
    return { error: "id is missing" };
  }

  const imageUrl = imageUrlFrom(artwork);
  const artist = artistFrom(artwork) ?? "Unknown";
  const type = fieldText(artwork.type);
  const department = fieldText(artwork.department);
  const allowUnknownArtist = /ceramic|sculpture|metalwork|jade|lacquer|decorative/i.test(
    `${type ?? ""} ${department ?? ""}`,
  );
  const skip = skipReasonForRecord({
    title,
    artist,
    medium: mediumFrom(artwork),
    type,
    department,
    imageUrl,
    allowUnknownArtist,
  });
  if (skip) {
    return { error: skip };
  }
  if (!imageUrl || !isUsableImageUrl(imageUrl)) {
    return { error: "missing image" };
  }

  return {
    external_source: EXTERNAL_SOURCE,
    external_id: String(artwork.id),
    title,
    title_ko: null,
    artist,
    artist_ko: null,
    year_text: fieldText(artwork.creation_date),
    movement: null,
    period: periodFrom(artwork.culture),
    medium: mediumFrom(artwork),
    museum: MUSEUM_NAME,
    country: countryFromCulture(artwork.culture),
    short_description: stripHtml(fieldText(artwork.description)),
    historical_context:
      stripHtml(fieldText(artwork.wall_description)) ??
      stripHtml(fieldText(artwork.digital_description)) ??
      stripHtml(fieldText(artwork.did_you_know)),
    image_url: imageUrl,
    source_url: fieldText(artwork.url) ?? `https://www.clevelandart.org/art/${artwork.id}`,
    image_license: IMAGE_LICENSE,
    is_public_domain: true,
  };
}

function listUrl(params: Record<string, string>, skip: number): string {
  const search = new URLSearchParams({
    cc0: "1",
    has_image: "1",
    limit: String(PAGE_LIMIT),
    skip: String(skip),
    ...params,
  });
  return `${CMA_API}?${search.toString()}`;
}

async function fetchQuery(spec: QuerySpec): Promise<{
  rows: ExpansionCandidate[];
  skipped: SkippedRecord[];
  fetchedCount: number;
}> {
  const rows: ExpansionCandidate[] = [];
  const skipped: SkippedRecord[] = [];
  const seen = new Set<string>();
  let fetchedCount = 0;
  let skip = 0;
  let total = Number.POSITIVE_INFINITY;

  while (rows.length < spec.max && skip < total && skip < spec.max + PAGE_LIMIT) {
    const result = await fetchJson<ClevelandListResponse>(listUrl(spec.params, skip), {
      throttle,
    });
    if (!result.ok) {
      skipped.push({ identifier: `cleveland query ${spec.label}`, reason: result.error });
      break;
    }
    const batch = result.data.data ?? [];
    total = result.data.info?.total ?? batch.length;
    if (batch.length === 0) {
      break;
    }
    for (const artwork of batch) {
      fetchedCount += 1;
      let mapped: ReturnType<typeof toSeedRow>;
      try {
        mapped = toSeedRow(artwork);
      } catch (error) {
        skipped.push({
          identifier: `cleveland:${artwork.id ?? "?"}`,
          reason: error instanceof Error ? error.message : "mapping failed",
        });
        continue;
      }
      if ("error" in mapped) {
        skipped.push({
          identifier: `cleveland:${artwork.id ?? artwork.accession_number ?? "?"}`,
          reason: mapped.error,
        });
        continue;
      }
      const key = identityKey(mapped);
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      rows.push({ ...mapped, queryLabel: spec.label });
      if (rows.length >= spec.max) {
        break;
      }
    }
    skip += PAGE_LIMIT;
    if (batch.length < PAGE_LIMIT) {
      break;
    }
  }

  return { rows, skipped, fetchedCount };
}

export async function collectClevelandArtworks(): Promise<{
  rows: ExpansionCandidate[];
  skipped: SkippedRecord[];
  fetchedCount: number;
  duplicateCount: number;
}> {
  const catalog = await loadArtworkCatalogIndex();
  const catalogIdentity = new Set(catalog.map((row) => `${row.external_source}:${row.external_id}`));
  const catalogContent = new Set(
    catalog.map((row) =>
      contentKey({
        title: row.title,
        artist: row.artist,
        year_text: row.year_text,
        museum: row.museum ?? "",
      }),
    ),
  );
  const catalogTitleArtistMuseum = new Set(
    catalog.map((row) =>
      titleArtistMuseumKey({
        title: row.title,
        artist: row.artist,
        museum: row.museum ?? "",
      }),
    ),
  );

  const rows: ExpansionCandidate[] = [];
  const skipped: SkippedRecord[] = [];
  const seen = new Set<string>();
  let fetchedCount = 0;
  let duplicateCount = 0;

  for (const spec of [...FAMOUS_ARTIST_QUERIES, ...OBJECT_QUERIES, ...EAST_ASIAN_QUERIES]) {
    console.log(`Cleveland: ${spec.label}`);
    const collected = await fetchQuery(spec);
    fetchedCount += collected.fetchedCount;
    skipped.push(...collected.skipped);
    for (const row of collected.rows) {
      const key = identityKey(row);
      if (seen.has(key)) {
        duplicateCount += 1;
        continue;
      }
      const duplicate = catalogDuplicateReason(
        row,
        catalog,
        catalogIdentity,
        catalogContent,
        catalogTitleArtistMuseum,
      );
      if (duplicate) {
        duplicateCount += 1;
        skipped.push({ identifier: key, reason: duplicate });
        continue;
      }
      seen.add(key);
      rows.push(row);
    }
  }

  return { rows, skipped, fetchedCount, duplicateCount };
}

async function main(): Promise<void> {
  const collected = await collectClevelandArtworks();
  const sql = renderArtworkSeedSql({
    generator: "scripts/import-cleveland-artworks.ts",
    sourceLabel: "Cleveland Museum of Art Open Access API (CC0, has_image)",
    rows: collected.rows,
    skipped: collected.skipped,
  });
  const outputPath = await writeSeedFile(OUTPUT_SQL, sql);
  printImportSummary({
    fetchedCount: collected.fetchedCount,
    validCount: collected.rows.length,
    skippedCount: collected.skipped.length,
    duplicateCount: collected.duplicateCount,
    missingArtistCount: countMissingArtist(collected.skipped),
    missingImageCount: countMissingImage(collected.skipped),
    sqlRowCount: collected.rows.length,
    outputPath,
  });
}

if (process.argv[1]?.replaceAll("\\", "/").endsWith("import-cleveland-artworks.ts")) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
}
