/**
 * Offline AIC image-fallback audit.
 * 1) Wikidata P4610 / P973
 * 2) High-confidence Commons/Wikidata matches (title + artist, not title-only)
 * 3) Official AIC LQIP card previews when no Commons file exists
 * Does not write to Supabase, scrape random sites, or use OpenAI.
 *
 * Run: npm run images:aic-fallbacks
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  fetchJson,
  nullableText,
  RequestThrottle,
  sleep,
  writeSeedFile,
} from "./lib/artwork-import.ts";
import { loadLocalEnvFiles } from "./lib/local-env.ts";

const PAGE_SIZE = 200;
const SPARQL_ID_BATCH = 80;
const SPARQL_ARTIST_BATCH = 20;
const COMMONS_FILE_BATCH = 40;
const AIC_ID_BATCH = 80;
const WIKIDATA_REQUEST_GAP_MS = 1100;
const COMMONS_REQUEST_GAP_MS = 900;
const REQUEST_TIMEOUT_MS = 20_000;
const AIC_REQUEST_GAP_MS = 350;
const AIC_WIKIDATA_PROPERTY = "P4610";
const AIC_COLLECTION_QID = "Q239303";
const WIKIDATA_SPARQL = "https://query.wikidata.org/sparql";
const COMMONS_API = "https://commons.wikimedia.org/w/api.php";
const AIC_API = "https://api.artic.edu/api/v1/artworks";
const OUTPUT_TS = "data/artwork-image-fallbacks.ts";
const MAX_LQIP_CHARS = 8000;
const GENERIC_TITLES = new Set([
  "landscape",
  "portrait",
  "self portrait",
  "self-portrait",
  "still life",
  "untitled",
  "study",
  "sketch",
  "head",
  "figure",
  "composition",
  "seascape",
  "interior",
  "nude",
]);
const EXAMPLE_MATCHERS: Array<{
  label: string;
  match: (title: string) => boolean;
}> = [
  {
    label: "The Bedroom",
    match: (title) => title.trim().toLowerCase() === "the bedroom",
  },
  {
    label: "The Great Wave off Kanagawa",
    match: (title) => /kanagawa/i.test(title) && /great wave/i.test(title),
  },
];

type CatalogRow = {
  id: string;
  external_source: string | null;
  external_id: string | null;
  title: string;
  artist: string | null;
  year_text: string | null;
  image_url: string | null;
};

type AicApiMeta = {
  accession: string | null;
  lqip: string | null;
};

type SparqlBinding = Record<string, { type: string; value: string } | undefined>;

type SparqlResponse = {
  results?: {
    bindings?: SparqlBinding[];
  };
};

type WikidataImageHit = {
  wikidataId: string;
  match: "wikidata_p4610" | "wikidata_p973" | "wikidata_collection";
  files: string[];
};

type CommonsImageInfo = {
  url?: string;
  thumburl?: string;
  descriptionurl?: string;
  mime?: string;
  extmetadata?: Record<string, { value?: string }>;
};

type VerifiedCommonsFile = {
  commonsFile: string;
  imageUrl: string;
  filePage: string;
  license: string;
  metadataBlob: string;
};

type FallbackMatch =
  | "wikidata_p4610"
  | "wikidata_p973"
  | "wikidata_collection"
  | "commons_search"
  | "aic_lqip";

type FallbackRecord = {
  external_source: "aic";
  external_id: string;
  artwork_id: string;
  title: string;
  image_url: string | null;
  commons_file: string | null;
  commons_file_page: string | null;
  wikidata_id: string | null;
  license: string | null;
  match: FallbackMatch;
  lqip_data_uri: string | null;
};

type UnmatchedRow = {
  external_id: string;
  artwork_id: string;
  title: string;
  reason: string;
};

type WikidataCollectionItem = {
  wikidataId: string;
  label: string;
  creator: string | null;
  image: string | null;
  inception: string | null;
  articId: string | null;
  inventory: string | null;
};

const wikidataThrottle = new RequestThrottle(WIKIDATA_REQUEST_GAP_MS);
const commonsThrottle = new RequestThrottle(COMMONS_REQUEST_GAP_MS);
const aicThrottle = new RequestThrottle(AIC_REQUEST_GAP_MS);

async function main(): Promise<void> {
  await loadLocalEnvFiles();

  const supabaseUrl = requiredEnv("NEXT_PUBLIC_SUPABASE_URL");
  const publishableKey = requiredEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  const supabase = createClient(supabaseUrl, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const rows = (await loadCatalogRows(supabase)).filter(isAicRow);
  console.log(`AIC artworks checked: ${rows.length}`);

  const aicMeta = await loadAicApiMeta(rows);
  console.log(`AIC API records with LQIP: ${countLqip(aicMeta)}`);

  const idHits = await loadWikidataHits(rows);
  const filesToVerify = uniqueFiles(idHits);
  console.log(`Wikidata AIC ID matches: ${idHits.size}`);
  console.log(`Commons files to verify from Wikidata IDs: ${filesToVerify.length}`);

  const verifiedFiles = await verifyCommonsFiles(filesToVerify);
  console.log(`Reusable Commons files from Wikidata IDs: ${verifiedFiles.size}`);

  const records: FallbackRecord[] = [];
  const unmatched: UnmatchedRow[] = [];
  const seenExternal = new Set<string>();
  const usedCommonsFiles = new Set<string>();
  const groupSize = impressionGroupSizes(rows);

  for (const row of rows) {
    const externalId = row.external_id?.trim() ?? "";
    if (!externalId || seenExternal.has(externalId)) {
      if (!externalId) {
        unmatched.push({
          external_id: "",
          artwork_id: row.id,
          title: row.title,
          reason: "missing AIC external_id",
        });
      }
      continue;
    }
    seenExternal.add(externalId);

    const hit = idHits.get(externalId);
    const assigned = hit
      ? assignVerifiedHit(row, hit, verifiedFiles, usedCommonsFiles)
      : null;
    if (assigned) {
      records.push(assigned);
      continue;
    }

    unmatched.push({
      external_id: externalId,
      artwork_id: row.id,
      title: row.title,
      reason: hit
        ? hit.files.length === 0
          ? `Wikidata ${hit.wikidataId} has no P18 image`
          : "Commons file missing or not reusable"
        : "no unique Wikidata P4610/P973 match",
    });
  }

  const pending = unmatchedRows(rows, records);
  console.log(`Pending after Wikidata IDs: ${pending.length}`);

  const collectionHits = await loadWikidataCollectionHits(pending);
  const collectionFiles = uniqueCollectionFiles(collectionHits);
  const verifiedCollection = await verifyCommonsFiles(collectionFiles);
  mergeVerified(verifiedFiles, verifiedCollection);
  console.log(`Wikidata AIC collection candidates: ${collectionHits.length}`);

  const stillPending: CatalogRow[] = [];
  for (const row of pending) {
    const assigned = assignCollectionHit(
      row,
      collectionHits,
      verifiedFiles,
      usedCommonsFiles,
      groupSize.get(impressionKey(row)) ?? 1,
      aicMeta.get(row.external_id?.trim() ?? "")?.accession ?? null,
    );
    if (assigned) {
      records.push(assigned);
    } else {
      stillPending.push(row);
    }
  }
  console.log(`Pending after Wikidata collection: ${stillPending.length}`);

  let commonsSearchMatched = 0;
  for (const [index, row] of stillPending.entries()) {
    if ((index + 1) % 10 === 1) {
      console.log(
        `Commons search ${index + 1}/${stillPending.length}: ${row.title}`,
      );
    }
    const assigned = await searchCommonsForRow(
      row,
      aicMeta.get(row.external_id?.trim() ?? "") ?? { accession: null, lqip: null },
      verifiedFiles,
      usedCommonsFiles,
      groupSize.get(impressionKey(row)) ?? 1,
    );
    if (assigned) {
      records.push(assigned);
      commonsSearchMatched += 1;
    }
  }
  console.log(`Commons search matches: ${commonsSearchMatched}`);

  const remaining = unmatchedRows(rows, records);
  let lqipOnly = 0;
  const finalUnmatched: UnmatchedRow[] = [];
  for (const row of remaining) {
    const lqip = aicMeta.get(row.external_id?.trim() ?? "")?.lqip ?? null;
    if (lqip) {
      records.push({
        external_source: "aic",
        external_id: row.external_id?.trim() ?? "",
        artwork_id: row.id,
        title: row.title,
        image_url: null,
        commons_file: null,
        commons_file_page: null,
        wikidata_id: null,
        license: "AIC official LQIP preview (card only)",
        match: "aic_lqip",
        lqip_data_uri: lqip,
      });
      lqipOnly += 1;
      continue;
    }
    finalUnmatched.push({
      external_id: row.external_id?.trim() ?? "",
      artwork_id: row.id,
      title: row.title,
      reason: "no high-confidence Commons match and no AIC LQIP",
    });
  }
  console.log(`AIC LQIP-only records: ${lqipOnly}`);

  records.sort((left, right) =>
    compareExternalId(left.external_id, right.external_id),
  );

  const outputPath = await writeSeedFile(OUTPUT_TS, renderMappingFile(records));
  printReport(rows, records, finalUnmatched, outputPath);
}

function assignVerifiedHit(
  row: CatalogRow,
  hit: WikidataImageHit,
  verifiedFiles: Map<string, VerifiedCommonsFile>,
  usedCommonsFiles: Set<string>,
): FallbackRecord | null {
  const verified = hit.files
    .map((file) => verifiedFiles.get(normalizeCommonsFileKey(file)))
    .find((entry) => entry !== undefined);
  if (!verified) {
    return null;
  }
  usedCommonsFiles.add(normalizeCommonsFileKey(verified.commonsFile));
  return commonsRecord(row, verified, hit.wikidataId, hit.match);
}

function assignCollectionHit(
  row: CatalogRow,
  items: WikidataCollectionItem[],
  verifiedFiles: Map<string, VerifiedCommonsFile>,
  usedCommonsFiles: Set<string>,
  impressionCount: number,
  accession: string | null,
): FallbackRecord | null {
  const matches = items.filter((item) =>
    collectionItemMatchesRow(row, item, impressionCount, accession),
  );
  if (matches.length !== 1) {
    return null;
  }
  const [item] = matches;
  const file = commonsFileFromP18(item.image);
  if (!file) {
    return null;
  }
  const key = normalizeCommonsFileKey(file);
  if (usedCommonsFiles.has(key)) {
    return null;
  }
  const verified = verifiedFiles.get(key);
  if (!verified) {
    return null;
  }
  usedCommonsFiles.add(key);
  return commonsRecord(row, verified, item.wikidataId, "wikidata_collection");
}

async function searchCommonsForRow(
  row: CatalogRow,
  meta: AicApiMeta,
  verifiedFiles: Map<string, VerifiedCommonsFile>,
  usedCommonsFiles: Set<string>,
  impressionCount: number,
): Promise<FallbackRecord | null> {
  if (isGenericTitle(row.title) && !meta.accession) {
    return null;
  }
  const queries = commonsSearchQueries(row, meta.accession);
  const seen = new Set<string>();
  const accepted: VerifiedCommonsFile[] = [];

  for (const query of queries) {
    const files = await commonsSearchFiles(query);
    const unverified = files.filter((file) => {
      const key = normalizeCommonsFileKey(file);
      return !seen.has(key) && !usedCommonsFiles.has(key);
    });
    for (const file of unverified) {
      seen.add(normalizeCommonsFileKey(file));
    }
    const verified = await verifyCommonsFiles(unverified);
    mergeVerified(verifiedFiles, verified);

    for (const file of files) {
      const hit = verifiedFiles.get(normalizeCommonsFileKey(file));
      if (!hit || usedCommonsFiles.has(normalizeCommonsFileKey(hit.commonsFile))) {
        continue;
      }
      if (
        isHighConfidenceCommonsMatch(
          row,
          hit,
          impressionCount,
          meta.accession,
        )
      ) {
        accepted.push(hit);
      }
    }
    if (accepted.length > 0) {
      break;
    }
  }

  const chosen = chooseUniqueCommonsFile(accepted);
  if (!chosen) {
    return null;
  }
  usedCommonsFiles.add(normalizeCommonsFileKey(chosen.commonsFile));
  return commonsRecord(row, chosen, null, "commons_search");
}

function commonsRecord(
  row: CatalogRow,
  verified: VerifiedCommonsFile,
  wikidataId: string | null,
  match: Exclude<FallbackMatch, "aic_lqip">,
): FallbackRecord {
  return {
    external_source: "aic",
    external_id: row.external_id?.trim() ?? "",
    artwork_id: row.id,
    title: row.title,
    image_url: verified.imageUrl,
    commons_file: verified.commonsFile,
    commons_file_page: verified.filePage,
    wikidata_id: wikidataId,
    license: verified.license,
    match,
    lqip_data_uri: null,
  };
}

function isAicRow(row: CatalogRow): boolean {
  return (
    row.external_source?.trim().toLowerCase() === "aic" &&
    Boolean(row.external_id?.trim())
  );
}

async function loadCatalogRows(supabase: SupabaseClient): Promise<CatalogRow[]> {
  const rows: CatalogRow[] = [];
  let from = 0;

  while (true) {
    const { data, error } = await supabase
      .from("artworks")
      .select("id, external_source, external_id, title, artist, year_text, image_url")
      .eq("external_source", "aic")
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);

    if (error) {
      throw new Error(`Could not load AIC artworks: ${error.message}`);
    }

    const page = (data ?? []) as CatalogRow[];
    rows.push(...page);
    if (page.length < PAGE_SIZE) {
      break;
    }
    from += PAGE_SIZE;
  }

  return rows;
}

async function loadAicApiMeta(
  rows: CatalogRow[],
): Promise<Map<string, AicApiMeta>> {
  const meta = new Map<string, AicApiMeta>();
  const ids = unique(rows.map((row) => row.external_id?.trim() ?? "").filter(Boolean));

  for (const batch of chunk(ids, AIC_ID_BATCH)) {
    const url = new URL(AIC_API);
    url.searchParams.set("ids", batch.join(","));
    url.searchParams.set("fields", "id,thumbnail,main_reference_number");
    url.searchParams.set("limit", String(batch.length));

    const result = await fetchJson<{
      data?: Array<{
        id?: number;
        thumbnail?: { lqip?: string | null } | null;
        main_reference_number?: string | null;
      }>;
    }>(url.toString(), { throttle: aicThrottle, attempts: 4 });

    if (!result.ok) {
      console.warn(`AIC API batch failed: ${result.error}`);
      continue;
    }

    for (const item of result.data.data ?? []) {
      const id = item.id == null ? "" : String(item.id);
      if (!id) {
        continue;
      }
      meta.set(id, {
        accession: nullableText(item.main_reference_number),
        lqip: usableLqip(item.thumbnail?.lqip),
      });
    }
  }

  return meta;
}

async function loadWikidataHits(
  rows: CatalogRow[],
): Promise<Map<string, WikidataImageHit>> {
  const ids = unique(rows.map((row) => row.external_id?.trim() ?? "").filter(Boolean));
  const hits = new Map<string, WikidataImageHit>();

  for (const batch of chunk(ids, SPARQL_ID_BATCH)) {
    await absorbSparqlHits(hits, batch, "wikidata_p4610", `
SELECT ?externalId ?item ?image WHERE {
  VALUES ?externalId { ${batch.map(sparqlString).join(" ")} }
  ?item wdt:${AIC_WIKIDATA_PROPERTY} ?externalId.
  OPTIONAL { ?item wdt:P18 ?image. }
}`);
  }

  const missing = ids.filter((id) => !hits.has(id));
  for (const batch of chunk(missing, SPARQL_ID_BATCH)) {
    await absorbSparqlHits(hits, batch, "wikidata_p973", `
SELECT ?externalId ?item ?image WHERE {
  VALUES ?externalId { ${batch.map(sparqlString).join(" ")} }
  VALUES ?prefix {
    "https://www.artic.edu/artworks/"
    "http://www.artic.edu/artworks/"
    "https://artic.edu/artworks/"
    "http://artic.edu/artworks/"
  }
  BIND(IRI(CONCAT(?prefix, ?externalId)) AS ?statedUrl)
  ?item wdt:P973 ?statedUrl.
  OPTIONAL { ?item wdt:P18 ?image. }
}`);
  }

  const stillMissing = ids.filter((id) => !hits.has(id));
  for (const batch of chunk(stillMissing, SPARQL_ID_BATCH)) {
    await absorbSparqlHits(hits, batch, "wikidata_p973", `
SELECT ?externalId ?item ?image WHERE {
  VALUES ?externalId { ${batch.map(sparqlString).join(" ")} }
  ?item wdt:P973 ?statedUrl.
  FILTER(REGEX(STR(?statedUrl), CONCAT("artic\\\\.edu/artworks/", ?externalId, "(/|$|\\\\?|#)")))
  OPTIONAL { ?item wdt:P18 ?image. }
}`);
  }

  return hits;
}

async function absorbSparqlHits(
  hits: Map<string, WikidataImageHit>,
  batch: string[],
  match: WikidataImageHit["match"],
  query: string,
): Promise<void> {
  const bindings = await sparql(query);
  const grouped = new Map<string, { items: Set<string>; files: Set<string> }>();

  for (const binding of bindings) {
    const externalId = bindingValue(binding, "externalId");
    const itemId = qidFromUri(bindingValue(binding, "item"));
    if (!externalId || !itemId || !batch.includes(externalId) || hits.has(externalId)) {
      continue;
    }
    const entry = grouped.get(externalId) ?? {
      items: new Set<string>(),
      files: new Set<string>(),
    };
    entry.items.add(itemId);
    const file = commonsFileFromP18(bindingValue(binding, "image"));
    if (file) {
      entry.files.add(file);
    }
    grouped.set(externalId, entry);
  }

  for (const [externalId, entry] of grouped) {
    if (entry.items.size !== 1) {
      continue;
    }
    const [wikidataId] = entry.items;
    hits.set(externalId, {
      wikidataId,
      match,
      files: [...entry.files],
    });
  }
}

async function loadWikidataCollectionHits(
  rows: CatalogRow[],
): Promise<WikidataCollectionItem[]> {
  const artists = unique(
    rows
      .map((row) => nullableText(row.artist))
      .filter((name): name is string => Boolean(name)),
  );
  const items: WikidataCollectionItem[] = [];

  for (const batch of chunk(artists, SPARQL_ARTIST_BATCH)) {
    const query = `
SELECT ?creatorName ?item ?itemLabel ?image ?inception ?articId ?inventory WHERE {
  VALUES ?creatorName { ${batch.map(sparqlString).join(" ")} }
  ?creator rdfs:label ?creatorName.
  FILTER(LANG(?creatorName) = "en")
  ?item wdt:P170 ?creator.
  ?item wdt:P195 wd:${AIC_COLLECTION_QID}.
  OPTIONAL { ?item wdt:P18 ?image. }
  OPTIONAL { ?item wdt:P571 ?inception. }
  OPTIONAL { ?item wdt:${AIC_WIKIDATA_PROPERTY} ?articId. }
  OPTIONAL { ?item wdt:P217 ?inventory. }
  ?item rdfs:label ?itemLabel.
  FILTER(LANG(?itemLabel) = "en")
}`;
    const bindings = await sparql(query);
    for (const binding of bindings) {
      const wikidataId = qidFromUri(bindingValue(binding, "item"));
      const label = bindingValue(binding, "itemLabel");
      if (!wikidataId || !label) {
        continue;
      }
      items.push({
        wikidataId,
        label,
        creator: bindingValue(binding, "creatorName"),
        image: bindingValue(binding, "image"),
        inception: bindingValue(binding, "inception"),
        articId: bindingValue(binding, "articId"),
        inventory: bindingValue(binding, "inventory"),
      });
    }
  }

  return items;
}

function collectionItemMatchesRow(
  row: CatalogRow,
  item: WikidataCollectionItem,
  impressionCount: number,
  accession: string | null,
): boolean {
  const last = artistLastName(row.artist);
  if (!last || !normalizeText(item.creator ?? "").includes(last)) {
    return false;
  }

  const articId = item.articId?.trim() ?? "";
  const inventory = item.inventory?.trim() ?? "";
  const sameObject =
    articId === (row.external_id?.trim() ?? "") ||
    (accession !== null && normalizeText(inventory) === normalizeText(accession));

  if (impressionCount > 1) {
    return sameObject && Boolean(item.image);
  }

  if (sameObject) {
    return Boolean(item.image);
  }

  if (isGenericTitle(row.title)) {
    return false;
  }

  if (!titlesAlign(coreTitle(row.title), coreTitle(item.label))) {
    return false;
  }

  const yearOk = yearsOverlap(
    yearsFromText(row.year_text),
    yearsFromText(item.inception ?? ""),
  );
  return yearOk !== false;
}

async function sparql(query: string): Promise<SparqlBinding[]> {
  const result = await fetchJson<SparqlResponse>(WIKIDATA_SPARQL, {
    throttle: wikidataThrottle,
    attempts: 5,
    init: {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
        Accept: "application/sparql-results+json",
      },
      body: new URLSearchParams({ query }).toString(),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    },
  });

  if (!result.ok) {
    console.warn(`Wikidata SPARQL failed: ${result.error}`);
    await sleep(2500);
    return [];
  }

  return result.data.results?.bindings ?? [];
}

async function verifyCommonsFiles(
  files: string[],
): Promise<Map<string, VerifiedCommonsFile>> {
  const verified = new Map<string, VerifiedCommonsFile>();
  const pending = unique(files.filter(Boolean));
  if (pending.length === 0) {
    return verified;
  }

  for (const batch of chunk(pending, COMMONS_FILE_BATCH)) {
    const pages = await commonsImageInfo(batch);
    for (const file of batch) {
      const page = pages.get(normalizeCommonsFileKey(file));
      const parsed = parseVerifiedCommons(file, page);
      if (parsed) {
        verified.set(normalizeCommonsFileKey(parsed.commonsFile), parsed);
      }
    }
  }

  return verified;
}

function parseVerifiedCommons(
  file: string,
  page: { missing?: boolean; title?: string; imageinfo?: CommonsImageInfo[] } | undefined,
): VerifiedCommonsFile | null {
  const info = page?.imageinfo?.[0];
  const imageUrl = cleanUrl(info?.url ?? "");
  const mime = info?.mime?.trim().toLowerCase() ?? "";
  const licenseShort = stripTags(info?.extmetadata?.LicenseShortName?.value ?? "");
  const usageTerms = stripTags(info?.extmetadata?.UsageTerms?.value ?? "");
  const licenseCheck = licenseOk(licenseShort, usageTerms);
  if (!imageUrl || page?.missing || !info) {
    return null;
  }
  if (mime && !/^image\/(jpeg|jpg|png|webp|gif|svg\+xml)$/.test(mime)) {
    return null;
  }
  if (!licenseCheck.ok || !licenseCheck.label) {
    return null;
  }
  const commonsFile = (page.title?.replace(/^File:/i, "") ?? file).trim();
  return {
    commonsFile,
    imageUrl,
    filePage:
      cleanUrl(info.descriptionurl ?? "") ||
      `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(commonsFile.replace(/ /g, "_"))}`,
    license: licenseCheck.label,
    metadataBlob: commonsMetadataBlob(commonsFile, info),
  };
}

async function commonsImageInfo(
  files: string[],
): Promise<
  Map<string, { missing?: boolean; title?: string; imageinfo?: CommonsImageInfo[] }>
> {
  const pages = new Map<
    string,
    { missing?: boolean; title?: string; imageinfo?: CommonsImageInfo[] }
  >();
  if (files.length === 0) {
    return pages;
  }
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    prop: "imageinfo",
    iiprop: "url|size|extmetadata|mime",
    iiurlwidth: "1280",
    titles: files.map((file) => `File:${file}`).join("|"),
  });

  for (let attempt = 1; attempt <= 5; attempt += 1) {
    const result = await fetchJson<{
      query?: {
        pages?: Record<
          string,
          {
            title?: string;
            missing?: boolean;
            imageinfo?: CommonsImageInfo[];
          }
        >;
      };
    }>(COMMONS_API, {
      throttle: commonsThrottle,
      attempts: 1,
      init: {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
          Accept: "application/json",
        },
        body: params.toString(),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      },
    });

    if (!result.ok) {
      if (result.status === 429 || /429/.test(result.error)) {
        await sleep(2500 * attempt);
        continue;
      }
      console.warn(`Commons API failed: ${result.error}`);
      return pages;
    }

    for (const page of Object.values(result.data.query?.pages ?? {})) {
      const title = page.title?.replace(/^File:/i, "") ?? "";
      if (!title) {
        continue;
      }
      pages.set(normalizeCommonsFileKey(title), page);
    }
    return pages;
  }

  return pages;
}

async function commonsSearchFiles(query: string): Promise<string[]> {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    list: "search",
    srnamespace: "6",
    srlimit: "8",
    srsearch: query,
  });

  for (let attempt = 1; attempt <= 5; attempt += 1) {
    const result = await fetchJson<{
      query?: { search?: Array<{ title?: string }> };
    }>(COMMONS_API, {
      throttle: commonsThrottle,
      attempts: 1,
      init: {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
          Accept: "application/json",
        },
        body: params.toString(),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      },
    });

    if (!result.ok) {
      if (result.status === 429 || /429/.test(result.error)) {
        await sleep(2500 * attempt);
        continue;
      }
      console.warn(`Commons search failed: ${result.error}`);
      return [];
    }

    return (result.data.query?.search ?? [])
      .map((hit) => hit.title?.replace(/^File:/i, "").trim() ?? "")
      .filter(Boolean);
  }

  return [];
}

function commonsSearchQueries(row: CatalogRow, accession: string | null): string[] {
  const title = quotePhrase(coreTitleDisplay(row.title));
  const artist = quotePhrase(artistSearchName(row.artist));
  const museum = '"Art Institute of Chicago"';
  const queries: string[] = [];

  if (accession && artist) {
    queries.push(`${quotePhrase(accession)} ${artist} ${museum}`);
  }
  if (title && artist) {
    queries.push(`${title} ${artist} ${museum}`);
  }
  return unique(queries.filter((query) => query.includes(" ")));
}

function isHighConfidenceCommonsMatch(
  row: CatalogRow,
  file: VerifiedCommonsFile,
  impressionCount: number,
  accession: string | null,
): boolean {
  const blob = file.metadataBlob;
  const last = artistLastName(row.artist);
  if (!last || last.length < 3 || !blob.includes(last)) {
    return false;
  }

  const externalId = row.external_id?.trim() ?? "";
  const accessionHit = Boolean(
    accession && normalizeText(blob).includes(normalizeText(accession)),
  );
  const objectIdHit =
    Boolean(externalId) && blob.includes(`artworks/${externalId}`);
  const museumHit =
    blob.includes("art institute of chicago") || blob.includes("artic.edu");
  const titleOk = titlesAlign(coreTitle(row.title), blob) ||
    titlesAlign(coreTitle(row.title), normalizeText(file.commonsFile));
  const yearOk = yearsOverlap(yearsFromText(row.year_text), yearsFromText(blob));

  if (impressionCount > 1) {
    return accessionHit || objectIdHit;
  }
  if (accessionHit || objectIdHit) {
    return true;
  }
  if (!titleOk) {
    return false;
  }
  if (isGenericTitle(row.title)) {
    return museumHit && yearOk === true;
  }
  if (museumHit) {
    return yearOk !== false;
  }
  return (
    yearOk === true &&
    titlesAlign(coreTitle(row.title), normalizeText(file.commonsFile))
  );
}

function chooseUniqueCommonsFile(
  files: VerifiedCommonsFile[],
): VerifiedCommonsFile | null {
  const uniqueFiles = [
    ...new Map(
      files.map((file) => [normalizeCommonsFileKey(file.commonsFile), file]),
    ).values(),
  ];
  if (uniqueFiles.length === 1) {
    return uniqueFiles[0];
  }
  return null;
}

function licenseOk(
  licenseShort: string | null,
  usageTerms: string | null,
): { ok: boolean; label: string | null } {
  const blob = `${licenseShort ?? ""} ${usageTerms ?? ""}`.toLowerCase();
  if (
    /\bfair use\b|\bnon-free\b|\bcc-by-nc\b|\bnoncommercial\b|\bno derivatives\b|\bcc-by-nd\b/.test(
      blob,
    )
  ) {
    return { ok: false, label: licenseShort };
  }
  if (/\bcc0\b/.test(blob)) {
    return { ok: true, label: "CC0 1.0 (Wikimedia Commons)" };
  }
  if (/\bpublic domain\b/.test(blob)) {
    return { ok: true, label: "Public Domain (Wikimedia Commons)" };
  }
  if (/\bcc-by-sa\b|\bcc by-sa/.test(blob)) {
    return {
      ok: true,
      label: `${licenseShort ?? "CC BY-SA"} (Wikimedia Commons)`,
    };
  }
  if (/\bcc-by\b|\bcc by /.test(blob) && !/by-nc|by-nd/.test(blob)) {
    return {
      ok: true,
      label: `${licenseShort ?? "CC BY"} (Wikimedia Commons)`,
    };
  }
  return { ok: false, label: licenseShort };
}

function renderMappingFile(records: FallbackRecord[]): string {
  const generatedAt = new Date().toISOString();
  return `/**
 * Verified reusable secondary images for AIC artworks.
 * Generated by scripts/audit-aic-image-fallbacks.ts at ${generatedAt}.
 * Sources: Wikidata P4610 / P973 / AIC collection, Wikimedia Commons search,
 * and official AIC LQIP previews for cards only.
 * Do not invent URLs. Re-run the audit script to refresh.
 *
 * Catalog provenance remains AIC even when a Wikimedia image is displayed.
 */

export type ArtworkImageFallbackMatch =
  | "wikidata_p4610"
  | "wikidata_p973"
  | "wikidata_collection"
  | "commons_search"
  | "aic_lqip";

export type ArtworkImageFallbackRecord = {
  external_source: "aic";
  external_id: string;
  artwork_id: string;
  title: string;
  image_url: string | null;
  commons_file: string | null;
  commons_file_page: string | null;
  wikidata_id: string | null;
  license: string | null;
  match: ArtworkImageFallbackMatch;
  lqip_data_uri: string | null;
};

export const ARTWORK_IMAGE_FALLBACKS: ArtworkImageFallbackRecord[] = ${JSON.stringify(records, null, 2)};

const COMMONS_BY_ARTWORK_ID = new Map(
  ARTWORK_IMAGE_FALLBACKS.flatMap((record) =>
    record.image_url ? [[record.artwork_id, record.image_url] as const] : [],
  ),
);
const COMMONS_BY_EXTERNAL_ID = new Map(
  ARTWORK_IMAGE_FALLBACKS.flatMap((record) =>
    record.image_url
      ? ([[\`\${record.external_source}:\${record.external_id}\`, record.image_url]] as const)
      : [],
  ),
);
const LQIP_BY_ARTWORK_ID = new Map(
  ARTWORK_IMAGE_FALLBACKS.flatMap((record) =>
    record.lqip_data_uri
      ? [[record.artwork_id, record.lqip_data_uri] as const]
      : [],
  ),
);
const LQIP_BY_EXTERNAL_ID = new Map(
  ARTWORK_IMAGE_FALLBACKS.flatMap((record) =>
    record.lqip_data_uri
      ? ([[\`\${record.external_source}:\${record.external_id}\`, record.lqip_data_uri]] as const)
      : [],
  ),
);

export function verifiedArtworkImageFallback(artwork: {
  id?: string | number | null;
  external_source?: string | null;
  external_id?: string | number | null;
}): string | null {
  return lookupFallback(COMMONS_BY_ARTWORK_ID, COMMONS_BY_EXTERNAL_ID, artwork);
}

export function aicLqipCardFallback(artwork: {
  id?: string | number | null;
  external_source?: string | null;
  external_id?: string | number | null;
}): string | null {
  return lookupFallback(LQIP_BY_ARTWORK_ID, LQIP_BY_EXTERNAL_ID, artwork);
}

function lookupFallback(
  byId: Map<string, string>,
  byExternal: Map<string, string>,
  artwork: {
    id?: string | number | null;
    external_source?: string | null;
    external_id?: string | number | null;
  },
): string | null {
  const artworkId = lookupText(artwork.id);
  if (artworkId) {
    const byArtworkId = byId.get(artworkId);
    if (byArtworkId) {
      return byArtworkId;
    }
  }

  const externalId = lookupText(artwork.external_id);
  if (!externalId) {
    return null;
  }

  const source = lookupText(artwork.external_source).toLowerCase();
  if (source) {
    const bySource = byExternal.get(\`\${source}:\${externalId}\`);
    if (bySource) {
      return bySource;
    }
  }

  return byExternal.get(\`aic:\${externalId}\`) ?? null;
}

function lookupText(value: unknown): string {
  if (value == null) {
    return "";
  }
  if (typeof value === "number") {
    return Number.isFinite(value) ? String(value) : "";
  }
  if (typeof value === "bigint") {
    return String(value);
  }
  if (typeof value === "string") {
    return value.trim();
  }
  return "";
}
`;
}

function printReport(
  rows: CatalogRow[],
  records: FallbackRecord[],
  unmatched: UnmatchedRow[],
  outputPath: string,
): void {
  const existingCommons = records.filter(
    (record) =>
      Boolean(record.image_url) &&
      (record.match === "wikidata_p4610" || record.match === "wikidata_p973"),
  ).length;
  const newlyMatchedCommons = records.filter(
    (record) =>
      Boolean(record.image_url) &&
      (record.match === "wikidata_collection" || record.match === "commons_search"),
  ).length;
  const lqipOnly = records.filter((record) => record.match === "aic_lqip").length;
  const typographyOnly = unmatched.length;
  const withVisual = rows.length - typographyOnly;
  const percent = rows.length === 0 ? 0 : Math.round((withVisual / rows.length) * 1000) / 10;

  console.log("");
  console.log("AIC image fallback audit");
  console.log(`AIC total: ${rows.length}`);
  console.log(`existing Commons fallback count: ${existingCommons}`);
  console.log(`newly matched Commons count: ${newlyMatchedCommons}`);
  console.log(`AIC LQIP-only count: ${lqipOnly}`);
  console.log(`still typography-only count: ${typographyOnly}`);
  console.log(`AIC works with some visual image: ${withVisual}/${rows.length} (${percent}%)`);
  console.log(`mapping file: ${outputPath}`);
  console.log("");
  console.log("Examples");
  for (const example of EXAMPLE_MATCHERS) {
    const matches = rows.filter((row) => example.match(row.title));
    if (matches.length === 0) {
      console.log(`- ${example.label}: not in AIC catalog`);
      continue;
    }
    for (const row of matches) {
      const record = records.find(
        (item) => item.external_id === row.external_id?.trim(),
      );
      if (!record) {
        console.log(
          `- ${example.label} / ${row.title} (aic:${row.external_id}): typography-only`,
        );
        continue;
      }
      const visual =
        record.match === "aic_lqip"
          ? "AIC LQIP (card only)"
          : `${record.commons_file} · ${record.license}`;
      console.log(
        `- ${example.label} / ${row.title} (aic:${record.external_id}, ${record.match}): ${visual}`,
      );
    }
  }
}

function unmatchedRows(
  rows: CatalogRow[],
  records: FallbackRecord[],
): CatalogRow[] {
  const matched = new Set(records.map((record) => record.external_id));
  return rows.filter((row) => {
    const externalId = row.external_id?.trim() ?? "";
    return externalId && !matched.has(externalId);
  });
}

function impressionGroupSizes(rows: CatalogRow[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const key = impressionKey(row);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

function impressionKey(row: CatalogRow): string {
  return `${artistLastName(row.artist) ?? ""}::${coreTitle(row.title)}`;
}

function coreTitleDisplay(title: string): string {
  return title
    .split(/[（(]/)[0]
    .split(/,\s*also known as/i)[0]
    .replace(/\s+/g, " ")
    .trim();
}

function coreTitle(title: string): string {
  return normalizeText(coreTitleDisplay(title));
}

function titlesAlign(expected: string, candidate: string): boolean {
  if (!expected || !candidate) {
    return false;
  }
  if (candidate.includes(expected) || expected.includes(candidate) && expected.length >= 12) {
    return true;
  }
  const expectedTokens = significantTokens(expected);
  if (expectedTokens.length === 0) {
    return false;
  }
  return expectedTokens.every((token) => candidate.includes(token));
}

function significantTokens(value: string): string[] {
  return value
    .split(" ")
    .filter((token) => token.length >= 4)
    .filter(
      (token) =>
        !["from", "with", "that", "this", "series", "known", "also"].includes(token),
    );
}

function isGenericTitle(title: string): boolean {
  return GENERIC_TITLES.has(coreTitle(title));
}

function artistSearchName(artist: string | null): string {
  const text = nullableText(artist) ?? "";
  return text.replace(/\s+/g, " ").trim();
}

function artistLastName(artist: string | null | undefined): string | null {
  const normalized = normalizeText(artist ?? "");
  if (!normalized) {
    return null;
  }
  const parts = normalized.split(" ").filter(Boolean);
  const particles = new Set(["van", "von", "de", "del", "da", "di", "le", "la", "du", "st", "saint"]);
  if (parts.length === 0) {
    return null;
  }
  const last = parts[parts.length - 1] ?? "";
  const previous = parts[parts.length - 2] ?? "";
  if (previous && particles.has(previous)) {
    return `${previous} ${last}`;
  }
  return last || null;
}

function yearsFromText(value: string | null | undefined): number[] {
  if (!value) {
    return [];
  }
  const matches = value.match(/\b(?:1[5-9]\d{2}|20\d{2})\b/g) ?? [];
  return unique(matches.map((match) => Number(match)).filter((year) => year >= 1500 && year <= 2026));
}

function yearsOverlap(left: number[], right: number[]): boolean | null {
  if (left.length === 0 || right.length === 0) {
    return null;
  }
  return left.some((leftYear) =>
    right.some((rightYear) => Math.abs(leftYear - rightYear) <= 1),
  );
}

function normalizeText(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function quotePhrase(value: string): string {
  const trimmed = value.replace(/"/g, "").trim();
  return trimmed ? `"${trimmed}"` : "";
}

function usableLqip(value: string | null | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  if (!/^data:image\/(gif|jpeg|jpg|png|webp);base64,/i.test(trimmed)) {
    return null;
  }
  if (trimmed.length > MAX_LQIP_CHARS) {
    return null;
  }
  return trimmed;
}

function commonsMetadataBlob(fileTitle: string, info: CommonsImageInfo): string {
  const meta = info.extmetadata ?? {};
  return normalizeText(
    [
      fileTitle,
      info.descriptionurl ?? "",
      meta.Artist?.value ?? "",
      meta.Credit?.value ?? "",
      meta.ImageDescription?.value ?? "",
      meta.ObjectName?.value ?? "",
      meta.DateTime?.value ?? "",
      meta.DateTimeOriginal?.value ?? "",
      meta.Categories?.value ?? "",
      meta.LicenseShortName?.value ?? "",
    ]
      .map((value) => stripTags(value))
      .join(" "),
  );
}

function commonsFileFromP18(value: string | null): string | null {
  if (!value) {
    return null;
  }
  try {
    const decoded = decodeURIComponent(value.replace(/_/g, " "));
    const pathMatch = decoded.match(/Special:FilePath\/(.+)$/i);
    if (pathMatch?.[1]) {
      return pathMatch[1].trim();
    }
    const fileMatch = decoded.match(/\/File:(.+)$/i);
    if (fileMatch?.[1]) {
      return fileMatch[1].trim();
    }
  } catch {
    return null;
  }
  return null;
}

function normalizeCommonsFileKey(value: string): string {
  return decodeURIComponent(value)
    .replace(/^File:/i, "")
    .replace(/_/g, " ")
    .trim()
    .toLowerCase();
}

function uniqueFiles(hits: Map<string, WikidataImageHit>): string[] {
  const files = new Map<string, string>();
  for (const hit of hits.values()) {
    for (const file of hit.files) {
      files.set(normalizeCommonsFileKey(file), file);
    }
  }
  return [...files.values()];
}

function uniqueCollectionFiles(items: WikidataCollectionItem[]): string[] {
  const files = new Map<string, string>();
  for (const item of items) {
    const file = commonsFileFromP18(item.image);
    if (file) {
      files.set(normalizeCommonsFileKey(file), file);
    }
  }
  return [...files.values()];
}

function mergeVerified(
  target: Map<string, VerifiedCommonsFile>,
  extra: Map<string, VerifiedCommonsFile>,
): void {
  for (const [key, value] of extra) {
    if (!target.has(key)) {
      target.set(key, value);
    }
  }
}

function countLqip(meta: Map<string, AicApiMeta>): number {
  let count = 0;
  for (const item of meta.values()) {
    if (item.lqip) {
      count += 1;
    }
  }
  return count;
}

function unique<T>(values: T[]): T[] {
  return [...new Set(values)];
}

function chunk<T>(items: T[], size: number): T[][] {
  const batches: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    batches.push(items.slice(index, index + size));
  }
  return batches;
}

function compareExternalId(left: string, right: string): number {
  const leftNumber = Number(left);
  const rightNumber = Number(right);
  if (Number.isFinite(leftNumber) && Number.isFinite(rightNumber)) {
    return leftNumber - rightNumber;
  }
  return left.localeCompare(right);
}

function bindingValue(binding: SparqlBinding, key: string): string | null {
  return nullableText(binding[key]?.value);
}

function qidFromUri(value: string | null): string | null {
  if (!value) {
    return null;
  }
  const match = value.match(/\/(Q\d+)$/);
  return match?.[1] ?? null;
}

function sparqlString(value: string): string {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

function stripTags(value: string): string {
  return value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function cleanUrl(url: string): string {
  if (!url) {
    return "";
  }
  try {
    const parsed = new URL(url);
    parsed.search = "";
    parsed.protocol = "https:";
    return parsed.toString();
  } catch {
    return url.split("?")[0] ?? "";
  }
}

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim() ?? "";
  if (!value) {
    throw new Error(`Missing ${name}`);
  }
  return value;
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
