/**
 * Fetches Rijksmuseum open-collection records with resolvable images.
 * Uses the official Collection API when RIJKSMUSEUM_API_KEY is set.
 * Otherwise uses Wikidata SPARQL for Rijksmuseum holdings plus Commons images
 * and official collection page URLs. Does not scrape HTML.
 *
 * Run: npm run import:rijksmuseum
 */

import {
  USER_AGENT,
  countMissingArtist,
  countMissingImage,
  fetchJson,
  isUsableImageUrl,
  nullableText,
  printImportSummary,
  renderArtworkSeedSql,
  RequestThrottle,
  writeSeedFile,
  type ArtworkSeedRow,
  type SkippedRecord,
} from "./lib/artwork-import.ts";
import { loadArtworkCatalogIndex } from "./lib/artwork-catalog-index.ts";
import { loadLocalEnvFiles } from "./lib/local-env.ts";
import {
  catalogDuplicateReason,
  contentKey,
  identityKey,
  skipReasonForRecord,
  titleArtistMuseumKey,
  type ExpansionCandidate,
} from "./lib/catalog-expansion.ts";

const OUTPUT_SQL = "supabase/seed-rijksmuseum-artworks.sql";
const MUSEUM_NAME = "Rijksmuseum";
const EXTERNAL_SOURCE = "rijksmuseum";
const IMAGE_LICENSE_API = "CC0 1.0 (Rijksmuseum Open Data)";
const IMAGE_LICENSE_COMMONS =
  "Public domain image via Wikimedia Commons; object record: Rijksmuseum";
const REQUEST_GAP_MS = 350;
const SPARQL_URL = "https://query.wikidata.org/sparql";
const RIJKSMUSEUM_API = "https://www.rijksmuseum.nl/api/en/collection";

type RijksArtObject = {
  objectNumber?: string | null;
  title?: string | null;
  longTitle?: string | null;
  principalOrFirstMaker?: string | null;
  webImage?: { url?: string | null } | null;
  productionPlaces?: string[] | null;
  links?: { web?: string | null } | null;
};

type RijksSearchResponse = {
  artObjects?: RijksArtObject[];
};

type RijksDetailResponse = {
  artObject?: {
    objectNumber?: string | null;
    title?: string | null;
    plaqueDescriptionEnglish?: string | null;
    physicalMedium?: string | null;
    dating?: { presentingDate?: string | null } | null;
    principalMakers?: Array<{ name?: string | null }> | null;
    webImage?: { url?: string | null } | null;
    copyrightHolder?: string | null;
    productionPlaces?: string[] | null;
    materials?: string[] | null;
    links?: { web?: string | null } | null;
  };
};

type SparqlBinding = {
  inventory?: { value?: string };
  itemLabel?: { value?: string };
  artistLabel?: { value?: string };
  image?: { value?: string };
  inception?: { value?: string };
  materialLabel?: { value?: string };
};

type SparqlResponse = {
  results?: { bindings?: SparqlBinding[] };
};

type MakerQuery = {
  label: string;
  maker: string;
  wikidataId: string;
  max: number;
  q?: string;
};

const MAKER_QUERIES: MakerQuery[] = [
  { label: "Rembrandt", maker: "Rembrandt+Harmensz.+van+Rijn", wikidataId: "Q5598", max: 16 },
  { label: "Vermeer", maker: "Johannes+Vermeer", wikidataId: "Q41264", max: 8 },
  { label: "van Gogh", maker: "Vincent+van+Gogh", wikidataId: "Q5582", max: 12 },
  { label: "Frans Hals", maker: "Frans+Hals", wikidataId: "Q167654", max: 10 },
  { label: "Jan Steen", maker: "Jan+Steen", wikidataId: "Q205863", max: 8 },
  { label: "Ruisdael", maker: "Jacob+Isaacksz+van+Ruisdael", wikidataId: "Q213612", max: 8 },
  { label: "Rubens", maker: "Peter+Paul+Rubens", wikidataId: "Q5599", max: 8 },
  { label: "van Dyck", maker: "Anthony+van+Dyck", wikidataId: "Q150679", max: 6 },
  { label: "Mondrian", maker: "Piet+Mondriaan", wikidataId: "Q151803", max: 8 },
  { label: "Goya", maker: "Francisco+de+Goya", wikidataId: "Q5432", max: 6 },
  { label: "Turner", maker: "Joseph+Mallord+William+Turner", wikidataId: "Q159758", max: 6 },
  { label: "Manet", maker: "Édouard+Manet", wikidataId: "Q233690", max: 6 },
  { label: "Monet", maker: "Claude+Monet", wikidataId: "Q296", max: 8 },
];

const OBJECT_QUERIES: Array<{ label: string; q: string; wikidataMaterial?: string; max: number }> = [
  { label: "porcelain", q: "porselein", wikidataMaterial: "Q130693", max: 30 },
  { label: "celadon", q: "celadon", wikidataMaterial: "Q1657282", max: 12 },
  { label: "jar", q: "jar", max: 15 },
  { label: "vase", q: "vaas", max: 15 },
  { label: "bowl", q: "kom", max: 12 },
  { label: "bottle", q: "fles", max: 10 },
  { label: "bronze", q: "brons", wikidataMaterial: "Q34095", max: 15 },
  { label: "sculpture", q: "sculptuur", max: 15 },
  { label: "stoneware", q: "steengoed", wikidataMaterial: "Q83089", max: 12 },
  { label: "Japanese print", q: "houtsnede japan", max: 20 },
  { label: "Chinese porcelain", q: "chinees porselein", max: 20 },
];

const throttle = new RequestThrottle(REQUEST_GAP_MS);

function apiKey(): string | null {
  return nullableText(process.env.RIJKSMUSEUM_API_KEY);
}

function commonsImageUrl(iri: string): string | null {
  try {
    const url = new URL(iri);
    if (!/wikimedia|wikipedia/i.test(url.hostname)) {
      return iri.replace(/^http:/, "https:");
    }
    const file = decodeURIComponent(url.pathname.split("/").pop() ?? "").replace(/^File:/, "");
    if (!file) {
      return null;
    }
    return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=1280`;
  } catch {
    return null;
  }
}

function yearFromInception(value: string | null): string | null {
  if (!value) {
    return null;
  }
  const match = value.match(/\d{4}/);
  return match?.[0] ?? nullableText(value);
}

function isHistoricalPublicDomain(yearText: string | null): boolean {
  const year = yearText ? Number(yearText.match(/\d{4}/)?.[0]) : NaN;
  if (Number.isFinite(year)) {
    return year <= 1924;
  }
  return true;
}

function collectionUrl(inventory: string): string {
  return `https://www.rijksmuseum.nl/en/collection/${encodeURIComponent(inventory)}`;
}

function toSeedFromApi(detail: NonNullable<RijksDetailResponse["artObject"]>): ArtworkSeedRow | { error: string } {
  const title = nullableText(detail.title);
  const objectNumber = nullableText(detail.objectNumber);
  const imageUrl = nullableText(detail.webImage?.url);
  if (!title || !objectNumber) {
    return { error: "missing title or object number" };
  }
  if (nullableText(detail.copyrightHolder)) {
    return { error: "copyright holder present" };
  }
  const artist =
    nullableText(detail.principalMakers?.[0]?.name) ?? "Unknown";
  const medium =
    nullableText(detail.physicalMedium) ??
    nullableText(detail.materials?.filter(Boolean).join(", "));
  const skip = skipReasonForRecord({
    title,
    artist,
    medium,
    imageUrl,
    allowUnknownArtist: /porcelain|ceramic|bronze|sculpture|earthenware|stoneware|faience/i.test(
      `${medium ?? ""} ${title}`,
    ),
  });
  if (skip) {
    return { error: skip };
  }
  if (!imageUrl || !isUsableImageUrl(imageUrl)) {
    return { error: "missing image" };
  }
  const yearText = nullableText(detail.dating?.presentingDate);
  return {
    external_source: EXTERNAL_SOURCE,
    external_id: objectNumber,
    title,
    title_ko: null,
    artist,
    artist_ko: null,
    year_text: yearText,
    movement: null,
    period: null,
    medium,
    museum: MUSEUM_NAME,
    country: nullableText(detail.productionPlaces?.[0]) ?? "Netherlands",
    short_description: nullableText(detail.plaqueDescriptionEnglish),
    historical_context: null,
    image_url: imageUrl,
    source_url: nullableText(detail.links?.web) ?? collectionUrl(objectNumber),
    image_license: IMAGE_LICENSE_API,
    is_public_domain: isHistoricalPublicDomain(yearText),
  };
}

function toSeedFromSparql(binding: SparqlBinding): ArtworkSeedRow | { error: string } {
  const inventory = nullableText(binding.inventory?.value);
  const title = nullableText(binding.itemLabel?.value);
  const image = commonsImageUrl(binding.image?.value ?? "");
  if (!inventory || !title) {
    return { error: "missing inventory or title" };
  }
  if (!title || /^Q\d+$/i.test(title)) {
    return { error: "unlabeled wikidata title" };
  }
  const artist = nullableText(binding.artistLabel?.value) ?? "Unknown";
  const medium = nullableText(binding.materialLabel?.value);
  const skip = skipReasonForRecord({
    title,
    artist,
    medium,
    imageUrl: image,
    allowUnknownArtist: /porcelain|ceramic|bronze|sculpture|earthenware|stoneware|faience/i.test(
      `${medium ?? ""} ${title}`,
    ),
  });
  if (skip) {
    return { error: skip };
  }
  if (!image || !isUsableImageUrl(image)) {
    return { error: "missing image" };
  }
  const yearText = yearFromInception(binding.inception?.value ?? null);
  return {
    external_source: EXTERNAL_SOURCE,
    external_id: inventory,
    title,
    title_ko: null,
    artist,
    artist_ko: null,
    year_text: yearText,
    movement: null,
    period: null,
    medium,
    museum: MUSEUM_NAME,
    country: "Netherlands",
    short_description: null,
    historical_context: null,
    image_url: image,
    source_url: collectionUrl(inventory),
    image_license: IMAGE_LICENSE_COMMONS,
    is_public_domain: isHistoricalPublicDomain(yearText),
  };
}

async function fetchSparql(query: string): Promise<SparqlResponse | { error: string }> {
  await throttle.wait();
  try {
    const response = await fetch(SPARQL_URL, {
      method: "POST",
      headers: {
        Accept: "application/sparql-results+json",
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": USER_AGENT,
      },
      body: new URLSearchParams({ query, format: "json" }).toString(),
    });
    if (!response.ok) {
      return { error: `SPARQL HTTP ${response.status}` };
    }
    return (await response.json()) as SparqlResponse;
  } catch (error) {
    return { error: error instanceof Error ? error.message : "SPARQL request failed" };
  }
}

function artistSparql(wikidataId: string, limit: number): string {
  return `
SELECT DISTINCT ?item ?inventory ?itemLabel ?artistLabel ?image ?inception ?materialLabel WHERE {
  ?item wdt:P195 wd:Q190804;
        wdt:P170 wd:${wikidataId};
        wdt:P217 ?inventory;
        wdt:P18 ?image.
  OPTIONAL { ?item wdt:P170 ?artist. }
  OPTIONAL { ?item wdt:P571 ?inception. }
  OPTIONAL { ?item wdt:P186 ?material. }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en,nl". }
}
LIMIT ${limit}
`.trim();
}

function materialSparql(materialId: string, limit: number): string {
  return `
SELECT DISTINCT ?item ?inventory ?itemLabel ?artistLabel ?image ?inception ?materialLabel WHERE {
  ?item wdt:P195 wd:Q190804;
        wdt:P186 wd:${materialId};
        wdt:P217 ?inventory;
        wdt:P18 ?image.
  OPTIONAL { ?item wdt:P170 ?artist. }
  OPTIONAL { ?item wdt:P571 ?inception. }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en,nl". }
}
LIMIT ${limit}
`.trim();
}

function keywordSparql(keyword: string, limit: number): string {
  return `
SELECT DISTINCT ?item ?inventory ?itemLabel ?artistLabel ?image ?inception ?materialLabel WHERE {
  ?item wdt:P195 wd:Q190804;
        wdt:P217 ?inventory;
        wdt:P18 ?image.
  ?item rdfs:label ?itemLabel.
  FILTER(LANG(?itemLabel) = "en")
  FILTER(CONTAINS(LCASE(?itemLabel), "${keyword.toLowerCase().replace(/"/g, "")}"))
  OPTIONAL { ?item wdt:P170 ?artist. }
  OPTIONAL { ?item wdt:P571 ?inception. }
  OPTIONAL { ?item wdt:P186 ?material. }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en,nl". }
}
LIMIT ${limit}
`.trim();
}

async function collectFromApi(key: string): Promise<{
  rows: ExpansionCandidate[];
  skipped: SkippedRecord[];
  fetchedCount: number;
}> {
  const rows: ExpansionCandidate[] = [];
  const skipped: SkippedRecord[] = [];
  const seen = new Set<string>();
  let fetchedCount = 0;

  const searchAndMap = async (label: string, params: Record<string, string>, max: number) => {
    const search = new URLSearchParams({
      key,
      imgonly: "true",
      ps: String(Math.min(20, max)),
      ...params,
    });
    const list = await fetchJson<RijksSearchResponse>(`${RIJKSMUSEUM_API}?${search.toString()}`, {
      throttle,
    });
    if (!list.ok) {
      skipped.push({ identifier: `rijks search ${label}`, reason: list.error });
      return;
    }
    let accepted = 0;
    for (const item of list.data.artObjects ?? []) {
      if (accepted >= max) break;
      const number = nullableText(item.objectNumber);
      if (!number) continue;
      fetchedCount += 1;
      const detail = await fetchJson<RijksDetailResponse>(
        `${RIJKSMUSEUM_API}/${encodeURIComponent(number)}?key=${encodeURIComponent(key)}`,
        { throttle },
      );
      if (!detail.ok || !detail.data.artObject) {
        skipped.push({
          identifier: `rijksmuseum:${number}`,
          reason: detail.ok ? "missing artObject" : detail.error,
        });
        continue;
      }
      const mapped = toSeedFromApi(detail.data.artObject);
      if ("error" in mapped) {
        skipped.push({ identifier: `rijksmuseum:${number}`, reason: mapped.error });
        continue;
      }
      const id = identityKey(mapped);
      if (seen.has(id)) continue;
      seen.add(id);
      rows.push({ ...mapped, queryLabel: label });
      accepted += 1;
    }
  };

  for (const spec of MAKER_QUERIES) {
    console.log(`Rijksmuseum API: ${spec.label}`);
    await searchAndMap(spec.label, { involvedMaker: spec.maker.replace(/\+/g, " ") }, spec.max);
  }
  for (const spec of OBJECT_QUERIES) {
    console.log(`Rijksmuseum API object: ${spec.label}`);
    await searchAndMap(spec.label, { q: spec.q }, spec.max);
  }

  return { rows, skipped, fetchedCount };
}

async function collectFromSparql(): Promise<{
  rows: ExpansionCandidate[];
  skipped: SkippedRecord[];
  fetchedCount: number;
}> {
  const rows: ExpansionCandidate[] = [];
  const skipped: SkippedRecord[] = [];
  const seen = new Set<string>();
  let fetchedCount = 0;

  const ingest = (label: string, bindings: SparqlBinding[], max: number) => {
    let accepted = 0;
    for (const binding of bindings) {
      if (accepted >= max) break;
      fetchedCount += 1;
      const mapped = toSeedFromSparql(binding);
      if ("error" in mapped) {
        skipped.push({
          identifier: `rijksmuseum:${binding.inventory?.value ?? "?"}`,
          reason: mapped.error,
        });
        continue;
      }
      const id = identityKey(mapped);
      if (seen.has(id)) continue;
      seen.add(id);
      rows.push({ ...mapped, queryLabel: label });
      accepted += 1;
    }
  };

  for (const spec of MAKER_QUERIES) {
    console.log(`Rijksmuseum SPARQL: ${spec.label}`);
    const result = await fetchSparql(artistSparql(spec.wikidataId, spec.max + 8));
    if ("error" in result) {
      skipped.push({ identifier: `rijks sparql ${spec.label}`, reason: result.error });
      continue;
    }
    ingest(spec.label, result.results?.bindings ?? [], spec.max);
  }

  for (const spec of OBJECT_QUERIES) {
    console.log(`Rijksmuseum SPARQL object: ${spec.label}`);
    const query = spec.wikidataMaterial
      ? materialSparql(spec.wikidataMaterial, spec.max + 8)
      : keywordSparql(spec.q, spec.max + 8);
    const result = await fetchSparql(query);
    if ("error" in result) {
      skipped.push({ identifier: `rijks sparql ${spec.label}`, reason: result.error });
      continue;
    }
    ingest(spec.label, result.results?.bindings ?? [], spec.max);
  }

  return { rows, skipped, fetchedCount };
}

export async function collectRijksmuseumArtworks(): Promise<{
  rows: ExpansionCandidate[];
  skipped: SkippedRecord[];
  fetchedCount: number;
  duplicateCount: number;
}> {
  await loadLocalEnvFiles();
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

  const key = apiKey();
  const collected = key ? await collectFromApi(key) : await collectFromSparql();
  const rows: ExpansionCandidate[] = [];
  let duplicateCount = 0;
  const skipped = [...collected.skipped];

  for (const row of collected.rows) {
    const duplicate = catalogDuplicateReason(
      row,
      catalog,
      catalogIdentity,
      catalogContent,
      catalogTitleArtistMuseum,
    );
    if (duplicate) {
      duplicateCount += 1;
      skipped.push({ identifier: identityKey(row), reason: duplicate });
      continue;
    }
    rows.push(row);
  }

  return {
    rows,
    skipped,
    fetchedCount: collected.fetchedCount,
    duplicateCount,
  };
}

async function main(): Promise<void> {
  const collected = await collectRijksmuseumArtworks();
  const sql = renderArtworkSeedSql({
    generator: "scripts/import-rijksmuseum-artworks.ts",
    sourceLabel: apiKey()
      ? "Rijksmuseum Collection API (imgonly, open images)"
      : "Wikidata SPARQL for Rijksmuseum holdings + Wikimedia Commons images",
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

if (process.argv[1]?.replaceAll("\\", "/").endsWith("import-rijksmuseum-artworks.ts")) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
}
