/**
 * Fetches public-domain Met Collection artworks and writes supabase/seed-met-artworks.sql.
 * Uses the paginated v1.1 search endpoint. Does not write to Supabase.
 *
 * Run: npm run import:met
 */

import {
  countMissingArtist,
  countMissingImage,
  fetchJson,
  isNamedArtist,
  isUsableImageUrl,
  nullableText,
  printImportSummary,
  renderArtworkSeedSql,
  RequestThrottle,
  writeSeedFile,
  type ArtworkSeedRow,
  type SkippedRecord,
} from "./lib/artwork-import.ts";

const TARGET_COUNT = 250;
const MET_SEARCH_URL =
  "https://collectionapi.metmuseum.org/public/collection/v1.1/search";
const MET_OBJECT_URL =
  "https://collectionapi.metmuseum.org/public/collection/v1/objects";
const MUSEUM_NAME = "The Metropolitan Museum of Art";
const EXTERNAL_SOURCE = "met";
const IMAGE_LICENSE = "Public Domain / The Met Open Access";
const REQUEST_GAP_MS = 800;
const BATCH_PAUSE_MS = 2500;
const SEARCH_PAGE_LIMIT = 50;
const MET_HEADERS = {
  Referer: "https://www.metmuseum.org/",
  Accept: "application/json",
};
const EUROPEAN_PAINTINGS_DEPARTMENT_ID = 11;

type RequestedArtwork = {
  title: string;
  artist: string;
};

type MetSearchResponse = {
  total?: number;
  objectIDs?: number[] | null;
};

type MetObject = {
  objectID?: number;
  isPublicDomain?: boolean;
  title?: string | null;
  artistDisplayName?: string | null;
  objectDate?: string | null;
  medium?: string | null;
  country?: string | null;
  culture?: string | null;
  period?: string | null;
  primaryImage?: string | null;
  primaryImageSmall?: string | null;
  objectURL?: string | null;
  isHighlight?: boolean;
};

const REQUESTED_ARTWORKS: RequestedArtwork[] = [
  { title: "Wheat Field with Cypresses", artist: "Vincent van Gogh" },
  { title: "Self-Portrait with a Straw Hat", artist: "Vincent van Gogh" },
  { title: "Bridge over a Pond of Water Lilies", artist: "Claude Monet" },
  { title: "Garden at Sainte-Adresse", artist: "Claude Monet" },
  { title: "The Dance Class", artist: "Edgar Degas" },
  { title: "Aristotle with a Bust of Homer", artist: "Rembrandt" },
  { title: "Washington Crossing the Delaware", artist: "Emanuel Leutze" },
  { title: "The Death of Socrates", artist: "Jacques Louis David" },
  { title: "Madame X", artist: "John Singer Sargent" },
  { title: "Young Woman with a Water Pitcher", artist: "Johannes Vermeer" },
  { title: "The Harvesters", artist: "Pieter Bruegel" },
  { title: "Juan de Pareja", artist: "Velázquez" },
  { title: "The Gulf Stream", artist: "Winslow Homer" },
  { title: "Boating", artist: "Édouard Manet" },
  { title: "The Card Players", artist: "Paul Cézanne" },
  { title: "La Berceuse", artist: "Vincent van Gogh" },
  { title: "Irises", artist: "Vincent van Gogh" },
  { title: "Roses", artist: "Vincent van Gogh" },
  { title: "The Little Fourteen-Year-Old Dancer", artist: "Edgar Degas" },
  { title: "The Third-Class Carriage", artist: "Honoré Daumier" },
  { title: "The Horse Fair", artist: "Rosa Bonheur" },
  { title: "Fur Traders Descending the Missouri", artist: "George Caleb Bingham" },
  { title: "The Champion Single Sculls", artist: "Thomas Eakins" },
  { title: "The Grand Canal, Venice", artist: "J. M. W. Turner" },
  { title: "View of Toledo", artist: "El Greco" },
  { title: "The Fortune-Teller", artist: "Georges de La Tour" },
  { title: "Venus and the Lute Player", artist: "Titian" },
  { title: "Madonna and Child", artist: "Duccio" },
  { title: "The Annunciation", artist: "Hans Memling" },
  { title: "Portrait of a Young Man", artist: "Bronzino" },
  { title: "Self-Portrait", artist: "Rembrandt" },
  { title: "Young Woman with a Pearl Necklace", artist: "Johannes Vermeer" },
  { title: "Study of a Young Woman", artist: "Johannes Vermeer" },
  { title: "The Toilette of Venus", artist: "François Boucher" },
  { title: "The Love Song", artist: "Jean-Honoré Fragonard" },
  { title: "The Interrupted Sleep", artist: "François Boucher" },
  { title: "Julie Le Brun Looking in a Mirror", artist: "Élisabeth Vigée Le Brun" },
  { title: "The Oxbow", artist: "Thomas Cole" },
  { title: "Heart of the Andes", artist: "Frederic Edwin Church" },
  { title: "The Rocky Mountains, Lander's Peak", artist: "Albert Bierstadt" },
  { title: "Autumn - On the Hudson River", artist: "Jasper Francis Cropsey" },
  { title: "Snap the Whip", artist: "Winslow Homer" },
  { title: "The Veteran in a New Field", artist: "Winslow Homer" },
  { title: "Lady at the Tea Table", artist: "Mary Cassatt" },
  { title: "The Cup of Tea", artist: "Mary Cassatt" },
  { title: "Dancers, Pink and Green", artist: "Edgar Degas" },
  { title: "The Rehearsal of the Ballet Onstage", artist: "Edgar Degas" },
  { title: "Women Ironing", artist: "Edgar Degas" },
  { title: "The Monet Family in Their Garden at Argenteuil", artist: "Édouard Manet" },
  { title: "Boating on the Seine", artist: "Pierre-Auguste Renoir" },
  { title: "Two Young Girls at the Piano", artist: "Pierre-Auguste Renoir" },
  { title: "Still Life with Apples and a Pot of Primroses", artist: "Paul Cézanne" },
  { title: "Mont Sainte-Victoire", artist: "Paul Cézanne" },
  { title: "The Siesta", artist: "Paul Gauguin" },
  { title: "Ia Orana Maria", artist: "Paul Gauguin" },
];

const FILL_QUERIES = [
  "Vincent van Gogh",
  "Claude Monet",
  "Edgar Degas",
  "Rembrandt",
  "Johannes Vermeer",
  "Winslow Homer",
  "Mary Cassatt",
  "Paul Cézanne",
  "Édouard Manet",
  "Pierre-Auguste Renoir",
  "Paul Gauguin",
  "El Greco",
  "Titian",
  "John Singer Sargent",
  "Thomas Cole",
  "Frederic Edwin Church",
  "Albert Bierstadt",
  "J. M. W. Turner",
  "Francisco Goya",
  "Peter Paul Rubens",
  "Anthony van Dyck",
  "Frans Hals",
  "Canaletto",
  "Camille Pissarro",
  "Gustave Courbet",
  "Eugène Delacroix",
  "Jean-François Millet",
  "James McNeill Whistler",
  "Childe Hassam",
  "George Inness",
];

const AMERICAN_WING_DEPARTMENT_ID = 1;
const MAX_PER_FILL_QUERY = 12;

const throttle = new RequestThrottle(REQUEST_GAP_MS);

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function artistMatches(requestedArtist: string, artistName: string | null): boolean {
  const requested = normalize(requestedArtist);
  const haystack = normalize(artistName ?? "");
  if (!requested || !haystack) {
    return false;
  }

  const lastName = requested.split(" ").filter(Boolean).at(-1);
  return haystack.includes(requested) || Boolean(lastName && haystack.includes(lastName));
}

function titleMatches(requestedTitle: string, objectTitle: string | null): boolean {
  const requested = normalize(requestedTitle);
  const result = normalize(objectTitle ?? "");
  if (!requested || !result) {
    return false;
  }

  return result === requested || result.includes(requested) || requested.includes(result);
}

function searchUrl(params: Record<string, string>): string {
  const search = new URLSearchParams(params);
  return `${MET_SEARCH_URL}?${search.toString()}`;
}

function objectUrl(objectId: number): string {
  return `${MET_OBJECT_URL}/${objectId}`;
}

function countryFrom(object: MetObject): string | null {
  return nullableText(object.country) ?? nullableText(object.culture);
}

function toSeedRow(object: MetObject): ArtworkSeedRow | { error: string } {
  if (object.isPublicDomain !== true) {
    return { error: "isPublicDomain is not true" };
  }

  const title = nullableText(object.title);
  if (!title) {
    return { error: "title is missing" };
  }

  const artist = nullableText(object.artistDisplayName);
  if (!artist || !isNamedArtist(artist)) {
    return { error: "missing artist" };
  }

  const imageUrl =
    nullableText(object.primaryImageSmall) ?? nullableText(object.primaryImage);
  if (!imageUrl) {
    return { error: "missing image" };
  }

  if (!isUsableImageUrl(imageUrl)) {
    return { error: "invalid image URL" };
  }

  if (typeof object.objectID !== "number") {
    return { error: "objectID is missing" };
  }

  return {
    external_source: EXTERNAL_SOURCE,
    external_id: String(object.objectID),
    title,
    title_ko: null,
    artist,
    artist_ko: null,
    year_text: nullableText(object.objectDate),
    movement: null,
    period: nullableText(object.period),
    medium: nullableText(object.medium),
    museum: MUSEUM_NAME,
    country: countryFrom(object),
    short_description: null,
    historical_context: null,
    image_url: imageUrl,
    source_url: nullableText(object.objectURL),
    image_license: IMAGE_LICENSE,
    is_public_domain: true,
  };
}

async function fetchObject(
  objectId: number,
): Promise<MetObject | { error: string }> {
  const result = await fetchJson<MetObject>(objectUrl(objectId), {
    throttle,
    attempts: 6,
    init: { headers: MET_HEADERS },
  });
  if (!result.ok) {
    return { error: result.error };
  }
  return result.data;
}

async function searchObjectIds(
  params: Record<string, string>,
): Promise<number[] | { error: string }> {
  const result = await fetchJson<MetSearchResponse>(searchUrl(params), {
    throttle,
    attempts: 6,
    init: { headers: MET_HEADERS },
  });
  if (!result.ok) {
    return { error: result.error };
  }
  return result.data.objectIDs ?? [];
}

async function resolveRequested(
  requested: RequestedArtwork,
): Promise<ArtworkSeedRow | SkippedRecord> {
  const searches: Record<string, string>[] = [
    {
      q: requested.title,
      isPublicDomain: "true",
      hasImages: "true",
      title: "true",
      limit: "20",
      offset: "0",
    },
    {
      q: `${requested.title} ${requested.artist}`,
      isPublicDomain: "true",
      hasImages: "true",
      limit: "20",
      offset: "0",
    },
  ];

  let lastReason = "search returned no object IDs";

  for (const params of searches) {
    const ids = await searchObjectIds(params);

    if ("error" in ids) {
      lastReason = ids.error;
      continue;
    }

    if (ids.length === 0) {
      lastReason = "search returned no object IDs";
      continue;
    }

    for (const objectId of ids.slice(0, 10)) {
      const object = await fetchObject(objectId);
      if ("error" in object) {
        lastReason = object.error;
        continue;
      }

      if (!titleMatches(requested.title, object.title ?? null)) {
        lastReason = `title did not match (${object.title ?? "untitled"})`;
        continue;
      }

      if (!artistMatches(requested.artist, object.artistDisplayName ?? null)) {
        lastReason = `artist did not match (${object.artistDisplayName ?? "unknown"})`;
        continue;
      }

      const seed = toSeedRow(object);
      if ("error" in seed) {
        lastReason = seed.error;
        continue;
      }

      return seed;
    }
  }

  return {
    identifier: `${requested.title} — ${requested.artist}`,
    reason: lastReason,
  };
}

async function collectFromSearch(
  params: Record<string, string>,
  label: string,
  existingIds: Set<string>,
  needed: number,
  skipped: SkippedRecord[],
  maxAccepted?: number,
): Promise<{ rows: ArtworkSeedRow[]; fetched: number; duplicates: number }> {
  const rows: ArtworkSeedRow[] = [];
  let fetched = 0;
  let duplicates = 0;
  let offset = 0;
  const limit = maxAccepted ?? needed;

  while (rows.length < needed && rows.length < limit) {
    const ids = await searchObjectIds({
      ...params,
      offset: String(offset),
      limit: String(SEARCH_PAGE_LIMIT),
    });

    if ("error" in ids) {
      skipped.push({ identifier: label, reason: ids.error });
      break;
    }

    if (ids.length === 0) {
      break;
    }

    let newOnPage = 0;
    let duplicatesOnPage = 0;

    for (const objectId of ids) {
      if (rows.length >= needed || rows.length >= limit) {
        break;
      }

      fetched += 1;
      const externalId = String(objectId);
      if (existingIds.has(externalId)) {
        duplicates += 1;
        duplicatesOnPage += 1;
        continue;
      }

      const object = await fetchObject(objectId);
      if ("error" in object) {
        skipped.push({ identifier: `met:${externalId}`, reason: object.error });
        continue;
      }

      const seed = toSeedRow(object);
      if ("error" in seed) {
        skipped.push({ identifier: `met:${externalId}`, reason: seed.error });
        continue;
      }

      existingIds.add(externalId);
      rows.push(seed);
      newOnPage += 1;
      console.log(
        `OK  ${seed.title} — ${seed.artist} (id ${seed.external_id})`,
      );
    }

    if (newOnPage === 0 && duplicatesOnPage === ids.length) {
      break;
    }

    offset += SEARCH_PAGE_LIMIT;
    if (offset >= 10_000) {
      break;
    }

    await new Promise((resolve) => setTimeout(resolve, BATCH_PAUSE_MS));
  }

  return { rows, fetched, duplicates };
}

async function main(): Promise<void> {
  const rows: ArtworkSeedRow[] = [];
  const skipped: SkippedRecord[] = [];
  const seenIds = new Set<string>();
  let fetchedCount = 0;
  let duplicateCount = 0;

  for (const [index, requested] of REQUESTED_ARTWORKS.entries()) {
    if (rows.length >= TARGET_COUNT) {
      break;
    }

    fetchedCount += 1;
    const result = await resolveRequested(requested);

    if (!("external_id" in result)) {
      skipped.push(result);
      console.warn(`SKIP ${result.identifier}: ${result.reason}`);
    } else if (seenIds.has(result.external_id)) {
      duplicateCount += 1;
      skipped.push({
        identifier: `${result.title} — ${result.artist}`,
        reason: `duplicate external_id ${result.external_id}`,
      });
      console.warn(`DUP  ${result.title} (id ${result.external_id})`);
    } else {
      seenIds.add(result.external_id);
      rows.push(result);
      console.log(
        `OK  ${result.title} — ${result.artist} (id ${result.external_id})`,
      );
    }

    if ((index + 1) % 8 === 0) {
      await new Promise((resolve) => setTimeout(resolve, BATCH_PAUSE_MS));
    }
  }

  if (rows.length < TARGET_COUNT) {
    const highlights = await collectFromSearch(
      {
        isHighlight: "true",
        isPublicDomain: "true",
        hasImages: "true",
        departmentId: String(EUROPEAN_PAINTINGS_DEPARTMENT_ID),
      },
      "highlights fill search",
      seenIds,
      TARGET_COUNT - rows.length,
      skipped,
    );
    fetchedCount += highlights.fetched;
    duplicateCount += highlights.duplicates;
    rows.push(...highlights.rows);
  }

  if (rows.length < TARGET_COUNT) {
    const broader = await collectFromSearch(
      {
        isHighlight: "true",
        isPublicDomain: "true",
        hasImages: "true",
      },
      "broader highlights search",
      seenIds,
      TARGET_COUNT - rows.length,
      skipped,
    );
    fetchedCount += broader.fetched;
    duplicateCount += broader.duplicates;
    rows.push(...broader.rows);
  }

  if (rows.length < TARGET_COUNT) {
    const european = await collectFromSearch(
      {
        isPublicDomain: "true",
        hasImages: "true",
        departmentId: String(EUROPEAN_PAINTINGS_DEPARTMENT_ID),
      },
      "european paintings fill search",
      seenIds,
      TARGET_COUNT - rows.length,
      skipped,
    );
    fetchedCount += european.fetched;
    duplicateCount += european.duplicates;
    rows.push(...european.rows);
  }

  if (rows.length < TARGET_COUNT) {
    const american = await collectFromSearch(
      {
        isPublicDomain: "true",
        hasImages: "true",
        departmentId: String(AMERICAN_WING_DEPARTMENT_ID),
      },
      "american wing fill search",
      seenIds,
      TARGET_COUNT - rows.length,
      skipped,
    );
    fetchedCount += american.fetched;
    duplicateCount += american.duplicates;
    rows.push(...american.rows);
  }

  for (const query of FILL_QUERIES) {
    if (rows.length >= TARGET_COUNT) {
      break;
    }

    const artistFill = await collectFromSearch(
      {
        q: query,
        isPublicDomain: "true",
        hasImages: "true",
      },
      `artist fill search ${query}`,
      seenIds,
      TARGET_COUNT - rows.length,
      skipped,
      MAX_PER_FILL_QUERY,
    );
    fetchedCount += artistFill.fetched;
    duplicateCount += artistFill.duplicates;
    rows.push(...artistFill.rows);
  }

  if (rows.length < TARGET_COUNT) {
    console.warn(
      `Reached only ${rows.length} valid Met artworks (target ${TARGET_COUNT}).`,
    );
  }

  const sql = renderArtworkSeedSql({
    generator: "scripts/import-met-artworks.ts",
    sourceLabel:
      "The Met Collection API v1.1 search + v1 objects (https://collectionapi.metmuseum.org)",
    rows,
    skipped,
  });
  const outputPath = await writeSeedFile("supabase/seed-met-artworks.sql", sql);

  printImportSummary({
    fetchedCount,
    validCount: rows.length,
    skippedCount: skipped.length,
    duplicateCount,
    missingArtistCount: countMissingArtist(skipped),
    missingImageCount: countMissingImage(skipped),
    sqlRowCount: (sql.match(/^INSERT INTO public\.artworks /gm) ?? []).length,
    outputPath,
  });
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
