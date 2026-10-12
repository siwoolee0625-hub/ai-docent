import { movementSearchTerms } from "@/data/movement-normalization";
import {
  artistSearchNeedles,
  famousWorkTitlesForArtist,
  titleSearchNeedles,
} from "@/lib/artwork-identify-title";
import {
  ARTWORK_CARD_SELECT_COLUMN_CANDIDATES,
  ARTWORK_SELECT_COLUMN_CANDIDATES,
  artworkDisplaySourceName,
  artworkDisplayTitle,
  isArtworkUuid,
  mergeArtworkSources,
  parseArtworkDocentExtras,
  parseArtworkRow,
  parseArtworkSourceRow,
  selectArtworksByIds,
  type Artwork,
  type ArtworkDocentFacts,
  type ArtworkSourceRef,
  type DocentRelatedWorkFacts,
} from "@/lib/artwork";
import {
  artworkHasUsableImage,
  catalogTitleAliasNeedles,
  famousArtworkSearchNeedles,
} from "@/lib/artwork-discovery";
import {
  artistDisplayBio,
  artistDisplayMovement,
  artistDisplayNationality,
  artistLifespan,
  parseArtistProfileRow,
  type ArtistProfile,
} from "@/lib/exhibition";
import {
  pickMatchingArtistProfile,
  uniqueArtistLookupNames,
} from "@/lib/artist-lookup";
import { curatedArtistBio } from "@/lib/curated-artist-info";
import { timeServerLoad } from "@/lib/perf";
import { createClient } from "@supabase/supabase-js";
import { cacheLife } from "next/cache";
import { cache } from "react";

export const ARTWORKS_UNAVAILABLE_MESSAGE =
  "작품 자료를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.";

export class ArtworkStoreError extends Error {
  code: string | null;
  causeMessage: string | null;
  step: string | null;

  constructor(
    message = ARTWORKS_UNAVAILABLE_MESSAGE,
    options?: {
      code?: string | null;
      causeMessage?: string | null;
      step?: string | null;
    },
  ) {
    super(message);
    this.name = "ArtworkStoreError";
    this.code = options?.code ?? null;
    this.causeMessage = options?.causeMessage ?? null;
    this.step = options?.step ?? null;
  }
}

type DocentSupabaseStep =
  | "artwork lookup"
  | "artwork_sources lookup"
  | "artist_profiles lookup";

const ARTIST_PROFILE_SELECT_COLUMNS =
  "id, canonical_name, name_ko, name_en, birth_year, death_year, nationality, movement, short_bio, short_bio_ko, image_url, source_url";
const ARTIST_PROFILE_SELECT_COLUMNS_FALLBACK =
  "id, canonical_name, name_ko, name_en, birth_year, death_year, nationality, movement, short_bio, image_url, source_url";
type ArtworksClient = ReturnType<typeof createArtworksClient>;

const DOCENT_QUERY_TIMEOUT_MS = 8_000;
const DOCENT_RETRY_MAX = 2;
const DOCENT_RETRY_BASE_MS = 250;

const LIST_LIMIT = 100;
const CATALOG_LIMIT = 800;
const EXPLORE_INDEX_PAGE_SIZE = 500;
const EXPLORE_INDEX_MAX_ROWS = 20_000;
const ARTIST_SEARCH_PAGE_SIZE = 500;
const ARTIST_SEARCH_MAX_ROWS = 5_000;
const ARTIST_SEARCH_SELECT_COLUMNS =
  "id, canonical_name, name_ko, name_en, birth_year, death_year, nationality";
const ARTIST_SEARCH_SELECT_COLUMN_CANDIDATES = [
  ARTIST_SEARCH_SELECT_COLUMNS,
  "id, canonical_name, name_ko, name_en, birth_year, death_year",
  "id, canonical_name, name_ko, name_en",
  "id, canonical_name",
] as const;
const IDENTIFY_LIMIT = 80;
const IDENTIFY_TITLE_LIMIT = 40;
const IDENTIFY_ARTIST_EXTRA_LIMIT = 24;
const IDENTIFY_FAMOUS_LIMIT = 24;
const HOME_CANDIDATE_LIMIT = 24;
const ARTWORK_IDS_LIMIT = 8;
const RELATED_ARTIST_LIMIT = 8;
const RELATED_FIELD_LIMIT = 12;

export async function listPublicArtworks(): Promise<Artwork[]> {
  return listArtworksWithLimit(LIST_LIMIT);
}

export const listCatalogArtworks = cache(async function listCatalogArtworks(): Promise<Artwork[]> {
  return listCatalogIndex();
});

export async function listCatalogIndex(): Promise<Artwork[]> {
  "use cache";
  cacheLife("hours");
  return timeServerLoad("catalog index", () =>
    // Card select must keep id/external_source/external_id/image_url for image fallbacks.
    // Demo/home keep the historical 800-row cap; normal Explore paginates the full catalog.
    listArtworksWithLimit(CATALOG_LIMIT, ARTWORK_CARD_SELECT_COLUMN_CANDIDATES),
  );
}

export async function listExploreCatalogIndex(): Promise<Artwork[]> {
  "use cache";
  cacheLife("hours");
  return timeServerLoad("explore catalog index", () => listAllArtworkCards());
}

export async function listHomeArtworkCandidates(): Promise<Artwork[]> {
  "use cache";
  cacheLife("hours");
  return timeServerLoad("home base data", async () => {
    const famous = await listFamousArtworkCandidates(HOME_CANDIDATE_LIMIT);
    if (famous.length >= 8) {
      return famous;
    }
    return mergeById(famous, await listArtworksWithImages(16));
  });
}

export async function listArtworksByIds(ids: string[]): Promise<Artwork[]> {
  "use cache";
  cacheLife("hours");
  const unique = [
    ...new Set(
      ids
        .map((id) => id.trim())
        .filter((id) => id.length > 0 && id.length <= 80),
    ),
  ].slice(0, ARTWORK_IDS_LIMIT);
  if (unique.length === 0) {
    return [];
  }

  return timeServerLoad("artworks by ids", async () => {
    const supabase = createArtworksClient();
    const data = await queryArtworks(
      (columns) => supabase.from("artworks").select(columns).in("id", unique),
      ARTWORK_CARD_SELECT_COLUMN_CANDIDATES,
    );
    return selectArtworksByIds(parseRows(data), unique);
  });
}

export async function listArtworksBySameArtist(
  artwork: Artwork,
  limit = RELATED_ARTIST_LIMIT,
): Promise<Artwork[]> {
  "use cache";
  cacheLife("hours");
  const names = uniqueArtistLookupNames(artwork);
  if (names.length === 0 || limit <= 0) {
    return [];
  }

  const filters = names.flatMap((name) => [
    `artist.eq.${quotePostgrestValue(name)}`,
    `artist_ko.eq.${quotePostgrestValue(name)}`,
  ]);
  const supabase = createArtworksClient();
  const data = await queryArtworks(
    (columns) =>
      supabase
        .from("artworks")
        .select(columns)
        .or(filters.join(","))
        .neq("id", artwork.id)
        .not("image_url", "is", null)
        .limit(limit),
    ARTWORK_CARD_SELECT_COLUMN_CANDIDATES,
  );
  return keepPublicCatalogArtworks(parseRows(data));
}

export async function listRelatedArtworkCandidates(
  artwork: Artwork,
  limit = 24,
): Promise<Artwork[]> {
  "use cache";
  cacheLife("hours");
  const movement = artwork.movement?.trim() || null;
  const period = artwork.period?.trim() || null;
  const [sameArtist, byMovement, byPeriod] = await Promise.all([
    listArtworksBySameArtist(artwork, RELATED_ARTIST_LIMIT),
    movement
      ? listArtworksByExactField("movement", movement, artwork.id, RELATED_FIELD_LIMIT)
      : Promise.resolve([]),
    period
      ? listArtworksByExactField("period", period, artwork.id, RELATED_FIELD_LIMIT)
      : Promise.resolve([]),
  ]);

  return mergeById(sameArtist, mergeById(byMovement, byPeriod)).slice(0, limit);
}

export async function listRecommendationCandidates(
  favorites: Artwork[],
  excludeIds: Iterable<string> = [],
  limit = 48,
): Promise<Artwork[]> {
  const excluded = new Set(excludeIds);
  for (const favorite of favorites) {
    excluded.add(favorite.id);
  }

  const filters = recommendationOrFilters(favorites);
  if (!filters) {
    return [];
  }

  const supabase = createArtworksClient();
  const data = await queryArtworks(
    (columns) =>
      supabase
        .from("artworks")
        .select(columns)
        .not("image_url", "is", null)
        .neq("image_url", "")
        .or(filters)
        .limit(limit + 12),
    ARTWORK_CARD_SELECT_COLUMN_CANDIDATES,
  );

  return keepPublicCatalogArtworks(parseRows(data))
    .filter((artwork) => !excluded.has(artwork.id))
    .slice(0, limit);
}

async function listArtworksWithLimit(
  limit: number,
  columnCandidates: readonly string[] = ARTWORK_SELECT_COLUMN_CANDIDATES,
): Promise<Artwork[]> {
  const supabase = createArtworksClient();
  const data = await queryArtworks(
    (columns) =>
      supabase
        .from("artworks")
        .select(columns)
        .not("image_url", "is", null)
        .order("title", { ascending: true })
        .limit(limit),
    columnCandidates,
  );

  return keepPublicCatalogArtworks(parseRows(data));
}

async function listAllArtworkCards(): Promise<Artwork[]> {
  const supabase = createArtworksClient();
  const all: Artwork[] = [];
  let from = 0;

  while (from < EXPLORE_INDEX_MAX_ROWS) {
    const to = from + EXPLORE_INDEX_PAGE_SIZE - 1;
    const data = await queryArtworks(
      (columns) =>
        supabase
          .from("artworks")
          .select(columns)
          .order("id", { ascending: true })
          .range(from, to),
      ARTWORK_CARD_SELECT_COLUMN_CANDIDATES,
    );
    const rawCount = Array.isArray(data) ? data.length : 0;
    all.push(...parseRows(data));
    if (rawCount < EXPLORE_INDEX_PAGE_SIZE) {
      break;
    }
    from += EXPLORE_INDEX_PAGE_SIZE;
  }

  return all;
}

async function listFamousArtworkCandidates(limit: number): Promise<Artwork[]> {
  const needles = famousArtworkSearchNeedles()
    .map((needle) => sanitizeIlike(needle))
    .filter((needle) => needle.length >= 3);
  if (needles.length === 0) {
    return listArtworksWithImages(limit);
  }

  const filters = needles.flatMap((needle) => [
    `title.ilike.%${needle}%`,
    `title_ko.ilike.%${needle}%`,
  ]);
  const supabase = createArtworksClient();
  const data = await queryArtworks(
    (columns) =>
      supabase
        .from("artworks")
        .select(columns)
        .not("image_url", "is", null)
        .or(filters.join(","))
        .limit(limit),
    ARTWORK_CARD_SELECT_COLUMN_CANDIDATES,
  );
  return keepPublicCatalogArtworks(parseRows(data));
}

async function listArtworksWithImages(limit: number): Promise<Artwork[]> {
  const supabase = createArtworksClient();
  const data = await queryArtworks(
    (columns) =>
      supabase
        .from("artworks")
        .select(columns)
        .not("image_url", "is", null)
        .order("title", { ascending: true })
        .limit(limit),
    ARTWORK_CARD_SELECT_COLUMN_CANDIDATES,
  );
  return keepPublicCatalogArtworks(parseRows(data));
}

async function listArtworksByExactField(
  field: "movement" | "period",
  value: string,
  excludeId: string,
  limit: number,
): Promise<Artwork[]> {
  const supabase = createArtworksClient();
  const data = await queryArtworks(
    (columns) =>
      supabase
        .from("artworks")
        .select(columns)
        .eq(field, value)
        .neq("id", excludeId)
        .not("image_url", "is", null)
        .limit(limit),
    ARTWORK_CARD_SELECT_COLUMN_CANDIDATES,
  );
  return keepPublicCatalogArtworks(parseRows(data));
}

function recommendationOrFilters(favorites: Artwork[]): string | null {
  const filters = new Set<string>();
  const artists = new Set<string>();
  const movements = new Set<string>();
  const periods = new Set<string>();
  const countries = new Set<string>();
  const museums = new Set<string>();

  for (const artwork of favorites) {
    for (const name of uniqueArtistLookupNames(artwork)) {
      if (artists.size < 8) {
        artists.add(name);
      }
    }
    const movement = artwork.movement?.trim();
    if (movement && movements.size < 6) {
      movements.add(movement);
    }
    const period = artwork.period?.trim();
    if (period && periods.size < 6) {
      periods.add(period);
    }
    const country = artwork.country?.trim();
    if (country && countries.size < 4) {
      countries.add(country);
    }
    const museum = artwork.museum?.trim();
    if (museum && museums.size < 4) {
      museums.add(museum);
    }
  }

  for (const name of artists) {
    filters.add(`artist.eq.${quotePostgrestValue(name)}`);
    filters.add(`artist_ko.eq.${quotePostgrestValue(name)}`);
  }
  for (const movement of movements) {
    filters.add(`movement.eq.${quotePostgrestValue(movement)}`);
  }
  for (const period of periods) {
    filters.add(`period.eq.${quotePostgrestValue(period)}`);
  }
  for (const country of countries) {
    filters.add(`country.eq.${quotePostgrestValue(country)}`);
  }
  for (const museum of museums) {
    filters.add(`museum.eq.${quotePostgrestValue(museum)}`);
  }

  return filters.size > 0 ? [...filters].join(",") : null;
}

export async function getPublicArtworkById(id: string): Promise<Artwork | null> {
  "use cache";
  cacheLife("hours");
  return timeServerLoad("artwork detail base", async () => {
    const supabase = createArtworksClient();
    const data = await queryArtworks((columns) =>
      supabase.from("artworks").select(columns).eq("id", id).maybeSingle(),
    );
    return parseArtworkRow(data);
  });
}

export async function getPublicArtworkDocentFacts(
  id: string,
): Promise<ArtworkDocentFacts | null> {
  const supabase = createDocentArtworksClient();
  const row = await fetchArtworkRowForDocent(supabase, id);
  const artwork = parseArtworkRow(row);
  if (!artwork) {
    return null;
  }

  const extras = parseArtworkDocentExtras(row);
  const sources = await fetchArtworkSourcesForDocent(supabase, id);
  const sourceName = artworkDisplaySourceName(
    sources[0]?.name ?? extras.source_name,
    artwork,
  );
  const sourceUrl = artwork.source_url ?? sources[0]?.url ?? null;
  const localizedArtwork: Artwork = {
    ...artwork,
    source_url: sourceUrl,
    short_description_ko:
      artwork.short_description_ko ?? extras.short_description_ko,
    historical_context:
      artwork.historical_context ?? extras.historical_context,
    historical_context_ko:
      artwork.historical_context_ko ?? extras.historical_context_ko,
    recommendation_text:
      artwork.recommendation_text ?? extras.recommendation_text,
    recommendation_text_ko:
      artwork.recommendation_text_ko ?? extras.recommendation_text_ko,
  };

  const [artistProfile, sameArtistRows] = await Promise.all([
    getPublicArtistProfileForArtwork(localizedArtwork).catch(() => null),
    listArtworksBySameArtist(localizedArtwork, 5).catch(() => []),
  ]);

  return {
    artwork: localizedArtwork,
    period: extras.period ?? artwork.period,
    historical_context:
      extras.historical_context_ko ??
      extras.historical_context ??
      localizedArtwork.historical_context_ko ??
      localizedArtwork.historical_context,
    source_name: sourceName,
    sources: mergeArtworkSources(
      localizedArtwork,
      { source_name: sourceName },
      sources,
    ),
    artistProfile: artistProfile
      ? {
          name: artistProfile.canonical_name,
          name_ko: artistProfile.name_ko,
          lifespan: artistLifespan(artistProfile),
          nationality: artistDisplayNationality(artistProfile),
          movement: artistDisplayMovement(artistProfile),
          bio:
            curatedArtistBio(artistProfile) ||
            curatedArtistBio(localizedArtwork) ||
            artistDisplayBio(artistProfile),
        }
      : null,
    sameArtistWorks: sameArtistRows.map(toDocentRelatedWorkFacts),
  };
}

function toDocentRelatedWorkFacts(artwork: Artwork): DocentRelatedWorkFacts {
  return {
    title: artworkDisplayTitle(artwork),
    title_ko: artwork.title_ko,
    year_text: artwork.year_text,
    medium: artwork.medium,
    movement: artwork.movement,
  };
}

export async function getPublicArtworkSources(
  artworkId: string,
): Promise<ArtworkSourceRef[]> {
  "use cache";
  cacheLife("hours");
  try {
    const supabase = createArtworksClient();
    return await queryArtworkSources(supabase, artworkId);
  } catch (error) {
    logDocentSupabaseError("artwork_sources lookup", error);
    return [];
  }
}

export async function getPublicArtistProfileForArtwork(
  artwork: Artwork,
): Promise<ArtistProfile | null> {
  "use cache";
  cacheLife("hours");
  const names = uniqueArtistLookupNames(artwork);
  if (names.length === 0) {
    return null;
  }

  try {
    const supabase = createArtworksClient();
    const filters = names.flatMap((name) => [
      `canonical_name.eq.${quotePostgrestValue(name)}`,
      `name_ko.eq.${quotePostgrestValue(name)}`,
      `name_en.eq.${quotePostgrestValue(name)}`,
    ]);

    const rows = await selectArtistProfilesWithFallback(supabase, filters.join(","));
    const profiles = rows
      .map((row) => parseArtistProfileRow(row))
      .filter((profile): profile is ArtistProfile => profile !== null);

    return pickMatchingArtistProfile(profiles, names);
  } catch (error) {
    logDocentSupabaseError("artist_profiles lookup", error);
    return null;
  }
}

export async function listPublicArtistProfilesForSearch(): Promise<ArtistProfile[]> {
  "use cache";
  cacheLife("hours");
  return timeServerLoad("explore artist search profiles", async () => {
    try {
      const supabase = createArtworksClient();
      const all: ArtistProfile[] = [];
      let from = 0;
      let columns: string = ARTIST_SEARCH_SELECT_COLUMN_CANDIDATES[0];

      while (from < ARTIST_SEARCH_MAX_ROWS) {
        const to = from + ARTIST_SEARCH_PAGE_SIZE - 1;
        const {
          rows,
          columns: resolvedColumns,
          rawCount,
        } = await selectArtistProfilePage(supabase, columns, from, to);
        columns = resolvedColumns;
        all.push(...rows);
        if (rawCount < ARTIST_SEARCH_PAGE_SIZE) {
          break;
        }
        from += ARTIST_SEARCH_PAGE_SIZE;
      }

      return all;
    } catch (error) {
      if (isMissingRelationError(error)) {
        return [];
      }
      logDocentSupabaseError("artist_profiles lookup", error);
      return [];
    }
  });
}

export async function getPublicArtistProfileById(
  id: string,
): Promise<ArtistProfile | null> {
  "use cache";
  cacheLife("hours");
  if (!isArtworkUuid(id)) {
    return null;
  }

  try {
    const supabase = createArtworksClient();
    const attempts = [
      ARTIST_PROFILE_SELECT_COLUMNS,
      ARTIST_PROFILE_SELECT_COLUMNS_FALLBACK,
    ];
    let lastError: unknown = null;

    for (const columns of attempts) {
      const result = await supabase
        .from("artist_profiles")
        .select(columns)
        .eq("id", id)
        .maybeSingle();

      if (!result.error) {
        return parseArtistProfileRow(result.data);
      }

      lastError = result.error;
      if (isMissingRelationError(result.error)) {
        return null;
      }
      if (!isMissingColumnError(result.error)) {
        throw result.error;
      }
    }

    if (lastError) {
      throw lastError;
    }
    return null;
  } catch (error) {
    logDocentSupabaseError("artist_profiles lookup", error);
    return null;
  }
}

async function fetchArtworkRowForDocent(
  supabase: ArtworksClient,
  id: string,
): Promise<unknown> {
  let lastError: unknown;

  for (const columns of ARTWORK_SELECT_COLUMN_CANDIDATES) {
    try {
      return await withTransientRetry("artwork lookup", () =>
        queryArtworkById(supabase, id, columns),
      );
    } catch (error) {
      lastError = error;
      if (!isMissingColumnError(error)) {
        throwStoreError(error, "artwork lookup");
      }
    }
  }

  throwStoreError(lastError, "artwork lookup");
}

async function fetchArtworkSourcesForDocent(
  supabase: ArtworksClient,
  artworkId: string,
): Promise<ArtworkSourceRef[]> {
  try {
    return await withTransientRetry("artwork_sources lookup", () =>
      queryArtworkSources(supabase, artworkId),
    );
  } catch {
    return [];
  }
}

async function queryArtworkById(
  supabase: ArtworksClient,
  id: string,
  columns: string,
): Promise<unknown> {
  const result = await supabase
    .from("artworks")
    .select(columns)
    .eq("id", id)
    .maybeSingle();

  if (result.error) {
    throw result.error;
  }

  return result.data;
}

async function queryArtworkSources(
  supabase: ArtworksClient,
  artworkId: string,
): Promise<ArtworkSourceRef[]> {
  const result = await supabase
    .from("artwork_sources")
    .select("source_name, source_url")
    .eq("artwork_id", artworkId);

  if (result.error) {
    throw result.error;
  }

  if (!Array.isArray(result.data)) {
    return [];
  }

  return result.data
    .map((row) => parseArtworkSourceRow(row))
    .filter((source): source is ArtworkSourceRef => source !== null);
}

export async function searchPublicArtworks(query: string): Promise<Artwork[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    return listPublicArtworks();
  }

  const sanitized = sanitizeIlike(trimmed);
  if (!sanitized) {
    return listPublicArtworks();
  }

  const supabase = createArtworksClient();
  const data = await queryArtworks((columns) =>
    supabase
      .from("artworks")
      .select(columns)
      .not("image_url", "is", null)
      .or(buildPublicSearchFilter(sanitized))
      .order("title", { ascending: true })
      .limit(LIST_LIMIT),
  );

  return keepPublicCatalogArtworks(parseRows(data));
}

export async function fetchArtworksForIdentify(hints: {
  possibleTitle: string | null;
  possibleArtist: string | null;
  possibleMovement: string | null;
}): Promise<Artwork[]> {
  const supabase = createArtworksClient();
  const filters = buildTitleIdentifyFilters(hints);
  if (!filters) {
    return [];
  }

  const targeted = await queryArtworks((columns) =>
    supabase
      .from("artworks")
      .select(columns)
      .or(filters)
      .limit(IDENTIFY_TITLE_LIMIT),
  );

  return parseRows(targeted);
}

export async function fetchArtworksForIdentifyArtistExtras(
  possibleArtist: string | null,
  limit = IDENTIFY_ARTIST_EXTRA_LIMIT,
): Promise<Artwork[]> {
  const filters = buildArtistIdentifyFilters(possibleArtist);
  if (!filters || limit <= 0) {
    return [];
  }

  const supabase = createArtworksClient();
  const data = await queryArtworks((columns) =>
    supabase.from("artworks").select(columns).or(filters).limit(limit),
  );

  return parseRows(data);
}

export async function fetchArtworksForIdentifyFamousAliases(hints: {
  possibleTitle: string | null;
  possibleArtist: string | null;
}): Promise<Artwork[]> {
  const filters = buildFamousAliasIdentifyFilters(hints);
  if (!filters) {
    return [];
  }

  const supabase = createArtworksClient();
  const data = await queryArtworks((columns) =>
    supabase
      .from("artworks")
      .select(columns)
      .or(filters)
      .limit(IDENTIFY_FAMOUS_LIMIT),
  );

  return parseRows(data);
}

export async function fetchArtworksForSimilar(hints: {
  possibleArtist: string | null;
  possibleMovement: string | null;
  subjectNeedles?: string[];
  objectNeedles?: string[];
}): Promise<Artwork[]> {
  const supabase = createArtworksClient();
  const filters = buildSimilarFilters(hints);
  if (!filters) {
    return [];
  }

  const targeted = await queryArtworks((columns) =>
    supabase.from("artworks").select(columns).or(filters).limit(IDENTIFY_LIMIT),
  );

  return parseRows(targeted);
}

async function queryArtworks(
  build: (
    columns: string,
  ) => PromiseLike<{
    data: unknown;
    error: { message?: string; code?: string } | null;
  }>,
  columnCandidates: readonly string[] = ARTWORK_SELECT_COLUMN_CANDIDATES,
): Promise<unknown> {
  try {
    return await selectArtworksWithFallback(build, columnCandidates);
  } catch (caught) {
    if (caught instanceof ArtworkStoreError) {
      throw caught;
    }
    throwStoreError(caught);
  }
}

function throwStoreError(
  error: unknown,
  step: DocentSupabaseStep | null = null,
): never {
  const details = describeSupabaseError(error);
  if (!step) {
    console.error(
      "Supabase artworks query error:",
      details.message ?? "unavailable",
    );
  }
  throw new ArtworkStoreError(ARTWORKS_UNAVAILABLE_MESSAGE, {
    code: details.code,
    causeMessage: details.message ?? "unavailable",
    step,
  });
}

async function withTransientRetry<T>(
  step: DocentSupabaseStep,
  operation: () => Promise<T>,
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= DOCENT_RETRY_MAX; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      const shouldRetry =
        isTransientSupabaseFailure(error) && attempt < DOCENT_RETRY_MAX;

      logDocentSupabaseError(step, error, {
        attempt: attempt + 1,
        retrying: shouldRetry,
      });

      if (!shouldRetry) {
        throw error;
      }

      await delay(DOCENT_RETRY_BASE_MS * 2 ** attempt);
    }
  }

  throw lastError;
}

function logDocentSupabaseError(
  step: DocentSupabaseStep,
  error: unknown,
  options?: { attempt?: number; retrying?: boolean },
): void {
  const details = describeSupabaseError(error);
  const parts = [
    "[docent/supabase]",
    `step=${step}`,
    `code=${details.code ?? "n/a"}`,
    `message=${details.message ?? "unavailable"}`,
  ];

  if (options?.attempt) {
    parts.push(`attempt=${options.attempt}`);
  }
  if (options?.retrying) {
    parts.push("retrying");
  }

  console.error(parts.join(" "));
}

function describeSupabaseError(error: unknown): {
  message: string | null;
  code: string | null;
} {
  if (!error || typeof error !== "object") {
    return { message: error == null ? null : String(error), code: null };
  }

  const record = error as Record<string, unknown>;
  const message =
    typeof record.message === "string" && record.message.trim()
      ? record.message
      : error instanceof Error
        ? error.message
        : null;
  const codeValue = record.code ?? record.status;
  const code =
    typeof codeValue === "string" || typeof codeValue === "number"
      ? String(codeValue)
      : error instanceof Error
        ? error.name
        : null;

  return { message, code };
}

function isTransientSupabaseFailure(error: unknown): boolean {
  if (isAbortError(error) || error instanceof TypeError) {
    return true;
  }

  const details = describeSupabaseError(error);
  const code = details.code?.toLowerCase() ?? "";
  const message = details.message?.toLowerCase() ?? "";

  if (isNonRetryableDatabaseError(code, message)) {
    return false;
  }

  if (["408", "425", "502", "503", "504"].includes(code)) {
    return true;
  }

  return /gateway timeout|timed out|timeout|temporarily unavailable|service unavailable|fetch failed|network|econnreset|econnrefused|etimedout|socket/.test(
    message,
  );
}

function isMissingColumnError(error: unknown): boolean {
  const details = describeSupabaseError(error);
  const code = (details.code ?? "").toUpperCase();
  const message = details.message ?? "";
  return (
    code === "42703" ||
    code === "PGRST204" ||
    /column .* does not exist|could not find the .* column/i.test(message)
  );
}

function isNonRetryableDatabaseError(code: string, message: string): boolean {
  if (/^pgrst/i.test(code) && code !== "pgrst002") {
    return !isMissingColumnError({ code, message });
  }

  if (/^(22|23|42)/.test(code)) {
    return true;
  }

  if (/invalid input|violates|permission denied|jwt|not found|bad request/.test(message)) {
    return true;
  }

  return false;
}

function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException && error.name === "AbortError") ||
    (error instanceof Error && error.name === "AbortError")
  );
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function selectArtworksWithFallback(
  build: (
    columns: string,
  ) => PromiseLike<{ data: unknown; error: { message?: string; code?: string } | null }>,
  columnCandidates: readonly string[] = ARTWORK_SELECT_COLUMN_CANDIDATES,
): Promise<unknown> {
  let lastError: { message?: string; code?: string } | null = null;

  for (const columns of columnCandidates) {
    const { data, error } = await build(columns);
    if (!error) {
      return data;
    }
    lastError = error;
    if (!isMissingColumnError(error)) {
      throw error;
    }
  }

  if (lastError) {
    throw lastError;
  }
  return null;
}

function createDocentArtworksClient() {
  return createArtworksClient({ timeoutMs: DOCENT_QUERY_TIMEOUT_MS });
}

function createTimeoutFetch(timeoutMs: number): typeof fetch {
  return async (input, init) => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    const upstream = init?.signal;
    const onAbort = () => controller.abort();

    if (upstream) {
      if (upstream.aborted) {
        controller.abort();
      } else {
        upstream.addEventListener("abort", onAbort, { once: true });
      }
    }

    try {
      return await fetch(input, { ...init, signal: controller.signal });
    } finally {
      clearTimeout(timeout);
      upstream?.removeEventListener("abort", onAbort);
    }
  };
}

function createArtworksClient(options?: { timeoutMs?: number }) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key || url.includes("your-project-url")) {
    throw new ArtworkStoreError(ARTWORKS_UNAVAILABLE_MESSAGE, {
      code: "config",
      causeMessage: "Supabase URL or publishable key is not configured",
    });
  }

  if (options?.timeoutMs) {
    return createClient(url, key, {
      global: {
        fetch: createTimeoutFetch(options.timeoutMs),
      },
    });
  }

  return createClient(url, key);
}

function parseRows(data: unknown): Artwork[] {
  if (!Array.isArray(data)) {
    return [];
  }

  return data
    .map((row) => parseArtworkRow(row))
    .filter((artwork): artwork is Artwork => artwork !== null);
}

function keepPublicCatalogArtworks(artworks: Artwork[]): Artwork[] {
  return artworks.filter(artworkHasUsableImage);
}

function mergeById(primary: Artwork[], extra: Artwork[]): Artwork[] {
  const seen = new Set(primary.map((artwork) => artwork.id));
  const merged = [...primary];

  for (const artwork of extra) {
    if (!seen.has(artwork.id)) {
      seen.add(artwork.id);
      merged.push(artwork);
    }
  }

  return merged;
}

function buildTitleIdentifyFilters(hints: {
  possibleTitle: string | null;
  possibleArtist: string | null;
}): string | null {
  return buildTitleNeedleFilters(
    titleSearchNeedles(hints.possibleTitle, hints.possibleArtist),
  );
}

function buildFamousAliasIdentifyFilters(hints: {
  possibleTitle: string | null;
  possibleArtist: string | null;
}): string | null {
  const titles = [
    ...titleSearchNeedles(hints.possibleTitle, hints.possibleArtist),
    ...famousWorkTitlesForArtist(hints.possibleArtist),
  ];
  return buildTitleNeedleFilters(titles, 30);
}

function buildArtistIdentifyFilters(possibleArtist: string | null): string | null {
  const filters: string[] = [];
  for (const needle of artistSearchNeedles(possibleArtist)) {
    const artist = sanitizeIlike(needle);
    if (artist.length < 2) {
      continue;
    }
    for (const clause of [
      `artist.ilike.%${artist}%`,
      `artist_ko.ilike.%${artist}%`,
    ]) {
      if (!filters.includes(clause)) {
        filters.push(clause);
      }
    }
  }
  return filters.length > 0 ? filters.join(",") : null;
}

function buildTitleNeedleFilters(
  needles: string[],
  maxClauses = 24,
): string | null {
  const filters: string[] = [];

  for (const needle of needles) {
    const title = sanitizeIlike(needle);
    // Hangul curated titles (e.g. 황소) may be shorter than Latin needles.
    if (!isUsableTitleSearchNeedle(title)) {
      continue;
    }
    for (const clause of [`title.ilike.%${title}%`, `title_ko.ilike.%${title}%`]) {
      if (!filters.includes(clause)) {
        filters.push(clause);
      }
      if (filters.length >= maxClauses) {
        return filters.join(",");
      }
    }
  }

  return filters.length > 0 ? filters.join(",") : null;
}

function isUsableTitleSearchNeedle(value: string): boolean {
  if (!value) {
    return false;
  }
  if (/[\uAC00-\uD7A3]/.test(value)) {
    return value.length >= 2;
  }
  return value.length >= 4;
}

function buildSimilarFilters(hints: {
  possibleArtist: string | null;
  possibleMovement: string | null;
  subjectNeedles?: string[];
  objectNeedles?: string[];
}): string | null {
  const filters: string[] = [];
  const artist = sanitizeIlike(hints.possibleArtist ?? "");
  if (artist) {
    filters.push(`artist.ilike.%${artist}%`, `artist_ko.ilike.%${artist}%`);
  }

  for (const term of movementSearchTerms(hints.possibleMovement)) {
    const movement = sanitizeIlike(term);
    if (!movement) {
      continue;
    }
    const clause = `movement.ilike.%${movement}%`;
    if (!filters.includes(clause)) {
      filters.push(clause);
    }
  }

  for (const needle of hints.subjectNeedles ?? []) {
    const subject = sanitizeIlike(needle);
    if (subject.length < 2) {
      continue;
    }
    filters.push(
      `title.ilike.%${subject}%`,
      `title_ko.ilike.%${subject}%`,
      `short_description.ilike.%${subject}%`,
    );
  }

  for (const needle of hints.objectNeedles ?? []) {
    const objectTerm = sanitizeIlike(needle);
    if (objectTerm.length < 2) {
      continue;
    }
    filters.push(
      `title.ilike.%${objectTerm}%`,
      `title_ko.ilike.%${objectTerm}%`,
      `medium.ilike.%${objectTerm}%`,
      `short_description.ilike.%${objectTerm}%`,
      `short_description_ko.ilike.%${objectTerm}%`,
    );
  }

  return filters.length > 0 ? filters.join(",") : null;
}

function sanitizeIlike(value: string): string {
  return value
    .replace(/[%_,.()\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}

function buildPublicSearchFilter(query: string): string {
  const needles = [query, ...catalogTitleAliasNeedles(query)]
    .map((needle) => sanitizeIlike(needle))
    .filter((needle, index, all) => needle.length >= 2 && all.indexOf(needle) === index);

  const clauses: string[] = [];
  for (const needle of needles) {
    const pattern = quotePostgrestValue(`%${needle}%`);
    for (const column of ["title", "title_ko", "artist", "artist_ko"] as const) {
      const clause = `${column}.ilike.${pattern}`;
      if (!clauses.includes(clause)) {
        clauses.push(clause);
      }
    }
  }

  return clauses.join(",");
}

async function selectArtistProfilePage(
  supabase: ArtworksClient,
  preferredColumns: string,
  from: number,
  to: number,
): Promise<{ rows: ArtistProfile[]; columns: string; rawCount: number }> {
  const attempts = [
    preferredColumns,
    ...ARTIST_SEARCH_SELECT_COLUMN_CANDIDATES.filter(
      (columns) => columns !== preferredColumns,
    ),
  ];
  let lastError: unknown = null;

  for (const columns of attempts) {
    const result = await supabase
      .from("artist_profiles")
      .select(columns)
      .order("id", { ascending: true })
      .range(from, to);

    if (!result.error) {
      const data = Array.isArray(result.data) ? result.data : [];
      const rows = data
        .map((row) => parseArtistProfileRow(row))
        .filter((profile): profile is ArtistProfile => profile !== null);
      return { rows, columns, rawCount: data.length };
    }

    lastError = result.error;
    if (isMissingRelationError(result.error)) {
      return { rows: [], columns, rawCount: 0 };
    }
    if (!isMissingColumnError(result.error)) {
      throw result.error;
    }
  }

  if (lastError) {
    throw lastError;
  }
  return { rows: [], columns: preferredColumns, rawCount: 0 };
}

async function selectArtistProfilesWithFallback(
  supabase: ArtworksClient,
  filters: string,
): Promise<unknown[]> {
  const attempts = [
    ARTIST_PROFILE_SELECT_COLUMNS,
    ARTIST_PROFILE_SELECT_COLUMNS_FALLBACK,
  ];
  let lastError: unknown = null;

  for (const columns of attempts) {
    const result = await supabase
      .from("artist_profiles")
      .select(columns)
      .or(filters)
      .limit(24);

    if (!result.error) {
      return Array.isArray(result.data) ? result.data : [];
    }

    lastError = result.error;
    if (isMissingRelationError(result.error)) {
      return [];
    }
    if (!isMissingColumnError(result.error)) {
      throw result.error;
    }
  }

  if (lastError) {
    throw lastError;
  }
  return [];
}

function quotePostgrestValue(value: string): string {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

function isMissingRelationError(error: unknown): boolean {
  const details = describeSupabaseError(error);
  const code = (details.code ?? "").toUpperCase();
  const message = details.message ?? "";
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    /could not find the table|relation .* does not exist/i.test(message)
  );
}
