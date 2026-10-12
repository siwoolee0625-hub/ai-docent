import {
  ARTWORK_SELECT_COLUMN_CANDIDATES,
  parseArtworkRow,
  type Artwork,
} from "@/lib/artwork";
import {
  EXHIBITION_LIST_SELECT_COLUMNS,
  EXHIBITION_LIST_SELECT_COLUMNS_MIN,
  EXHIBITION_SELECT_COLUMNS,
  EXHIBITION_SELECT_COLUMNS_LOCALIZED,
  EXHIBITION_SELECT_COLUMNS_V2,
  isExhibitionUuid,
  exhibitionWorkHasImage,
  parseArtistProfileRow,
  parseExhibitionArtistRow,
  parseExhibitionRow,
  parseExhibitionTagRow,
  parseExhibitionWorkRow,
  type ArtistProfile,
  type Exhibition,
  type ExhibitionArtist,
  type ExhibitionTag,
  type ExhibitionWork,
} from "@/lib/exhibition";
import { artworkHasUsableImage } from "@/lib/artwork-discovery";
import { koreaTodayIso } from "@/lib/exhibitions";
import { timeServerLoad } from "@/lib/perf";
import { createClient } from "@supabase/supabase-js";
import { cacheLife } from "next/cache";

export const EXHIBITIONS_UNAVAILABLE_MESSAGE =
  "전시 자료를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.";

export class ExhibitionStoreError extends Error {
  code: string | null;

  constructor(message = EXHIBITIONS_UNAVAILABLE_MESSAGE, code: string | null = null) {
    super(message);
    this.name = "ExhibitionStoreError";
    this.code = code;
  }
}

const LIST_LIMIT = 120;
const HOME_LIST_LIMIT = 24;

type ExhibitionRelationDepth = "scoring" | "complete";

type ExhibitionRelationOptions = {
  includeProfiles: boolean;
  includeMajorWorks: boolean;
  includeWorks: boolean;
  depth: ExhibitionRelationDepth;
};

const ARTIST_PROFILE_SCORING_COLUMNS =
  "id, canonical_name, name_ko, name_en, nationality, movement";

const ARTWORK_SCORING_COLUMNS =
  "id, title, artist, artist_ko, movement, period, country";

const EXHIBITION_WORK_SCORING_COLUMNS =
  "id, exhibition_id, artwork_id, title, artist_name, source_url, display_order, verification_status";

const EXHIBITION_WORK_COMPLETE_COLUMNS =
  "id, exhibition_id, artwork_id, title, artist_name, year_text, image_url, source_url, display_order, verification_status";

type ExhibitionsClient = ReturnType<typeof createExhibitionsClient>;

export async function listPublicExhibitions(): Promise<Exhibition[]> {
  "use cache";
  cacheLife("hours");
  return timeServerLoad("exhibition list", () =>
    listExhibitionsWithRelations({
      gteEndDate: koreaTodayIso(),
      limit: LIST_LIMIT,
      includeProfiles: true,
      includeMajorWorks: false,
      includeWorks: true,
      depth: "scoring",
    }),
  );
}

/** Public rows by id, including ended exhibitions. No session/cookies. */
export async function listPublicExhibitionsByIds(
  ids: string[],
): Promise<Exhibition[]> {
  const unique = uniqueExhibitionIds(ids);
  if (unique.length === 0) {
    return [];
  }

  try {
    return await timeServerLoad("exhibition list by ids", () =>
      listExhibitionsWithRelations({
        ids: unique,
        includeProfiles: false,
        includeMajorWorks: false,
        includeWorks: false,
        depth: "scoring",
      }),
    );
  } catch (error) {
    console.error("Saved exhibition metadata failed:", error);
    return [];
  }
}

export async function listHomeExhibitions(): Promise<Exhibition[]> {
  "use cache";
  cacheLife("hours");
  return timeServerLoad("home exhibitions", () =>
    listExhibitionsWithRelations({
      gteEndDate: koreaTodayIso(),
      limit: HOME_LIST_LIMIT,
      includeProfiles: false,
      includeMajorWorks: false,
      includeWorks: false,
      depth: "scoring",
    }),
  );
}

export async function listPersonalizedHomeExhibitions(): Promise<Exhibition[]> {
  "use cache";
  cacheLife("hours");
  return timeServerLoad("personalized home exhibitions", () =>
    listExhibitionsWithRelations({
      gteEndDate: koreaTodayIso(),
      limit: HOME_LIST_LIMIT,
      includeProfiles: true,
      includeMajorWorks: false,
      includeWorks: false,
      depth: "scoring",
    }),
  );
}

export async function getPublicExhibitionById(
  id: string,
): Promise<Exhibition | null> {
  "use cache";
  cacheLife("hours");
  return timeServerLoad("exhibition detail", async () => {
    const exhibition = await getPublicExhibitionBaseUncached(id);
    if (!exhibition) {
      return null;
    }
    return attachExhibitionRelations(exhibition, {
      includeProfiles: true,
      includeMajorWorks: true,
      includeWorks: true,
      depth: "complete",
    });
  });
}

export async function getPublicExhibitionBase(
  id: string,
): Promise<Exhibition | null> {
  "use cache";
  cacheLife("hours");
  return getPublicExhibitionBaseUncached(id);
}

export async function getPublicExhibitionRelations(
  id: string,
): Promise<Pick<Exhibition, "artists" | "tags" | "exhibitionWorks">> {
  "use cache";
  cacheLife("hours");
  const exhibition = await getPublicExhibitionBaseUncached(id);
  if (!exhibition) {
    return { artists: [], tags: [], exhibitionWorks: [] };
  }
  const complete = await attachExhibitionRelations(exhibition, {
    includeProfiles: true,
    includeMajorWorks: true,
    includeWorks: true,
    depth: "complete",
  });
  return {
    artists: complete.artists,
    tags: complete.tags,
    exhibitionWorks: complete.exhibitionWorks,
  };
}

async function getPublicExhibitionBaseUncached(
  id: string,
): Promise<Exhibition | null> {
  const supabase = createExhibitionsClient();
  const data = await selectExhibitionRows(supabase, { id, columns: "detail" });
  return parseExhibitionRow(Array.isArray(data) ? data[0] : data);
}

async function listExhibitionsWithRelations(options: {
  gteEndDate?: string;
  ids?: string[];
  limit?: number;
  includeProfiles: boolean;
  includeMajorWorks: boolean;
  includeWorks: boolean;
  depth: ExhibitionRelationDepth;
}): Promise<Exhibition[]> {
  const supabase = createExhibitionsClient();
  const data = await selectExhibitionRows(supabase, {
    gteEndDate: options.gteEndDate,
    ids: options.ids,
    limit: options.limit,
    columns: "list",
  });

  const exhibitions = parseExhibitionRows(data);
  if (exhibitions.length === 0) {
    return [];
  }

  return attachExhibitionListRelations(exhibitions, options);
}

async function attachExhibitionListRelations(
  exhibitions: Exhibition[],
  options: ExhibitionRelationOptions,
): Promise<Exhibition[]> {
  const supabase = createExhibitionsClient();
  const ids = exhibitions.map((exhibition) => exhibition.id);
  const [artistsById, tagsById, worksById] = await Promise.all([
    loadRelated(
      () =>
        fetchArtistsByExhibitionIds(supabase, ids, {
          includeProfiles: options.includeProfiles,
          includeMajorWorks: options.includeMajorWorks,
          depth: options.depth,
        }),
      new Map(),
      "artists",
    ),
    loadRelated(() => fetchTagsByExhibitionIds(supabase, ids), new Map(), "tags"),
    options.includeWorks
      ? loadRelated(
          () => fetchWorksByExhibitionIds(supabase, ids, options.depth),
          new Map(),
          "exhibition_works",
        )
      : Promise.resolve(new Map<string, ExhibitionWork[]>()),
  ]);

  return exhibitions.map((exhibition) => ({
    ...exhibition,
    artists: artistsById.get(exhibition.id) ?? [],
    tags: tagsById.get(exhibition.id) ?? [],
    exhibitionWorks: worksById.get(exhibition.id) ?? [],
  }));
}

async function attachExhibitionRelations(
  exhibition: Exhibition,
  options: ExhibitionRelationOptions,
): Promise<Exhibition> {
  const [complete] = await attachExhibitionListRelations([exhibition], options);
  return complete ?? exhibition;
}

async function selectExhibitionRows(
  supabase: ExhibitionsClient,
  options: {
    id?: string;
    ids?: string[];
    gteEndDate?: string;
    limit?: number;
    columns?: "list" | "detail";
  },
): Promise<unknown> {
  const run = async (columns: string) => {
    let query = supabase.from("exhibitions").select(columns);
    if (options.id) {
      return query.eq("id", options.id).maybeSingle();
    }
    if (options.ids) {
      if (options.ids.length === 0) {
        return { data: [], error: null };
      }
      query = query.in("id", options.ids);
    }
    if (options.gteEndDate) {
      query = query.gte("end_date", options.gteEndDate);
    }
    query = query.order("start_date", { ascending: true });
    if (options.limit) {
      query = query.limit(options.limit);
    }
    return query;
  };

  const candidates =
    options.columns === "list"
      ? [EXHIBITION_LIST_SELECT_COLUMNS, EXHIBITION_LIST_SELECT_COLUMNS_MIN]
      : [
          EXHIBITION_SELECT_COLUMNS_LOCALIZED,
          EXHIBITION_SELECT_COLUMNS_V2,
          EXHIBITION_SELECT_COLUMNS,
        ];

  let lastError: unknown = null;
  for (const columns of candidates) {
    const result = await run(columns);
    if (!result.error) {
      return result.data;
    }
    if (isMissingRelationError(result.error)) {
      return options.id ? null : [];
    }
    lastError = result.error;
    if (!isMissingColumnError(result.error)) {
      throwStoreError(result.error);
    }
  }

  throwStoreError(lastError);
}

async function fetchArtistsByExhibitionIds(
  supabase: ExhibitionsClient,
  ids: string[],
  options: {
    includeProfiles: boolean;
    includeMajorWorks: boolean;
    depth: ExhibitionRelationDepth;
  },
): Promise<Map<string, ExhibitionArtist[]>> {
  if (ids.length === 0) {
    return new Map();
  }

  const grouped = new Map<string, ExhibitionArtist[]>();
  const artistIds = new Set<string>();
  const v2 = await supabase
    .from("exhibition_artists")
    .select("exhibition_id, artist_id, artist_name, artist_name_ko, role, display_order")
    .in("exhibition_id", ids)
    .order("display_order", { ascending: true });

  let rows: unknown[] = [];
  if (v2.error) {
    if (isMissingRelationError(v2.error)) {
      return grouped;
    }
    if (!isMissingColumnError(v2.error)) {
      throwStoreError(v2.error);
    }
    const v1 = await supabase
      .from("exhibition_artists")
      .select("exhibition_id, artist_name, artist_name_ko")
      .in("exhibition_id", ids);
    if (v1.error) {
      if (isMissingRelationError(v1.error)) {
        return grouped;
      }
      throwStoreError(v1.error);
    }
    rows = Array.isArray(v1.data) ? v1.data : [];
  } else {
    rows = Array.isArray(v2.data) ? v2.data : [];
  }

  for (const row of rows) {
    const record = row as Record<string, unknown>;
    const exhibitionId =
      typeof record.exhibition_id === "string" ? record.exhibition_id : null;
    const artist = parseExhibitionArtistRow(row);
    if (!exhibitionId || !artist) {
      continue;
    }
    if (artist.artist_id) {
      artistIds.add(artist.artist_id);
    }
    const list = grouped.get(exhibitionId) ?? [];
    list.push(artist);
    grouped.set(exhibitionId, list);
  }

  if (artistIds.size === 0) {
    return grouped;
  }

  const artistIdList = [...artistIds];
  const [profiles, majorWorks] = await Promise.all([
    options.includeProfiles
      ? loadRelated(
          () => fetchArtistProfiles(supabase, artistIdList, options.depth),
          new Map(),
          "artist_profiles",
        )
      : Promise.resolve(new Map<string, ArtistProfile>()),
    options.includeMajorWorks
      ? loadRelated(
          () => fetchMajorWorks(supabase, artistIdList),
          new Map(),
          "artist_major_works",
        )
      : Promise.resolve(new Map<string, Artwork[]>()),
  ]);

  for (const artists of grouped.values()) {
    for (const artist of artists) {
      const artistId = artist.artist_id;
      if (!artistId) {
        continue;
      }
      artist.profile = profiles.get(artistId) ?? null;
      artist.majorWorks = majorWorks.get(artistId) ?? [];
    }
  }

  return grouped;
}

async function fetchArtistProfiles(
  supabase: ExhibitionsClient,
  ids: string[],
  depth: ExhibitionRelationDepth = "complete",
): Promise<Map<string, ArtistProfile>> {
  const columns =
    depth === "scoring"
      ? ARTIST_PROFILE_SCORING_COLUMNS
      : "id, canonical_name, name_ko, name_en, birth_year, death_year, nationality, movement, short_bio, short_bio_ko, image_url, source_url";
  const { data, error } = await supabase
    .from("artist_profiles")
    .select(columns)
    .in("id", ids);

  if (error) {
    if (isMissingRelationError(error)) {
      return new Map();
    }
    if (isMissingColumnError(error)) {
      return fetchArtistProfilesWithoutKorean(supabase, ids);
    }
    throwStoreError(error);
  }

  const map = new Map<string, ArtistProfile>();
  for (const row of Array.isArray(data) ? data : []) {
    const profile = parseArtistProfileRow(row);
    if (profile) {
      map.set(profile.id, profile);
    }
  }
  return map;
}

async function fetchArtistProfilesWithoutKorean(
  supabase: ExhibitionsClient,
  ids: string[],
): Promise<Map<string, ArtistProfile>> {
  const { data, error } = await supabase
    .from("artist_profiles")
    .select(
      "id, canonical_name, name_ko, name_en, birth_year, death_year, nationality, movement, short_bio, image_url, source_url",
    )
    .in("id", ids);

  if (error) {
    if (isMissingRelationError(error) || isMissingColumnError(error)) {
      return new Map();
    }
    throwStoreError(error);
  }

  const map = new Map<string, ArtistProfile>();
  for (const row of Array.isArray(data) ? data : []) {
    const profile = parseArtistProfileRow(row);
    if (profile) {
      map.set(profile.id, profile);
    }
  }
  return map;
}

async function fetchMajorWorks(
  supabase: ExhibitionsClient,
  artistIds: string[],
): Promise<Map<string, Artwork[]>> {
  const { data, error } = await supabase
    .from("artist_major_works")
    .select("artist_id, artwork_id, importance_rank")
    .in("artist_id", artistIds)
    .order("importance_rank", { ascending: true });

  if (error) {
    if (isMissingRelationError(error) || isMissingColumnError(error)) {
      return new Map();
    }
    throwStoreError(error);
  }

  const links = Array.isArray(data) ? data : [];
  const artworkIds = [
    ...new Set(
      links
        .map((row) => {
          const record = row as Record<string, unknown>;
          return typeof record.artwork_id === "string" ? record.artwork_id : null;
        })
        .filter((id): id is string => Boolean(id)),
    ),
  ];
  const artworks = await loadRelated(
    () => fetchArtworksByIds(supabase, artworkIds),
    new Map(),
    "artist_major_works.artworks",
  );
  const grouped = new Map<string, Artwork[]>();
  for (const row of links) {
    const record = row as Record<string, unknown>;
    const artistId = typeof record.artist_id === "string" ? record.artist_id : null;
    const artworkId = typeof record.artwork_id === "string" ? record.artwork_id : null;
    const artwork = artworkId ? artworks.get(artworkId) : null;
    if (!artistId || !artwork) {
      continue;
    }
    const list = grouped.get(artistId) ?? [];
    if (!artworkHasUsableImage(artwork)) {
      continue;
    }
    list.push(artwork);
    grouped.set(artistId, list);
  }
  return grouped;
}

async function fetchWorksByExhibitionIds(
  supabase: ExhibitionsClient,
  ids: string[],
  depth: ExhibitionRelationDepth,
): Promise<Map<string, ExhibitionWork[]>> {
  const grouped = new Map<string, ExhibitionWork[]>();
  if (ids.length === 0) {
    return grouped;
  }

  const workColumnSets =
    depth === "scoring"
      ? [EXHIBITION_WORK_SCORING_COLUMNS, EXHIBITION_WORK_COMPLETE_COLUMNS]
      : [EXHIBITION_WORK_COMPLETE_COLUMNS];

  let rows: unknown[] = [];
  for (const columns of workColumnSets) {
    const { data, error } = await supabase
      .from("exhibition_works")
      .select(columns)
      .in("exhibition_id", ids)
      .eq("verification_status", "confirmed")
      .order("display_order", { ascending: true });

    if (!error) {
      rows = Array.isArray(data) ? data : [];
      break;
    }
    if (isMissingRelationError(error)) {
      return grouped;
    }
    if (!isMissingColumnError(error)) {
      throwStoreError(error);
    }
  }

  const artworkIds = [
    ...new Set(
      rows
        .map((row) => {
          const record = row as Record<string, unknown>;
          return typeof record.artwork_id === "string" ? record.artwork_id : null;
        })
        .filter((id): id is string => Boolean(id)),
    ),
  ];
  const artworks = await loadRelated(
    () => fetchArtworksByIds(supabase, artworkIds, depth),
    new Map(),
    "exhibition_works.artworks",
  );

  for (const row of rows) {
    const record = row as Record<string, unknown>;
    const exhibitionId =
      typeof record.exhibition_id === "string" ? record.exhibition_id : null;
    const work = parseExhibitionWorkRow(row);
    if (!exhibitionId || !work) {
      continue;
    }
    if (work.artwork_id) {
      work.artwork = artworks.get(work.artwork_id) ?? null;
    }
    if (!exhibitionWorkHasImage(work)) {
      continue;
    }
    const list = grouped.get(exhibitionId) ?? [];
    list.push(work);
    grouped.set(exhibitionId, list);
  }

  return grouped;
}

async function fetchArtworksByIds(
  supabase: ExhibitionsClient,
  ids: string[],
  depth: ExhibitionRelationDepth = "complete",
): Promise<Map<string, Artwork>> {
  const map = new Map<string, Artwork>();
  if (ids.length === 0) {
    return map;
  }

  const columnSets =
    depth === "scoring"
      ? [ARTWORK_SCORING_COLUMNS]
      : ARTWORK_SELECT_COLUMN_CANDIDATES;

  for (const columns of columnSets) {
    const { data, error } = await supabase
      .from("artworks")
      .select(columns)
      .in("id", ids);

    if (!error) {
      for (const row of Array.isArray(data) ? data : []) {
        const artwork = parseArtworkRow(row);
        if (artwork) {
          map.set(artwork.id, artwork);
        }
      }
      return map;
    }
    if (isMissingRelationError(error)) {
      return map;
    }
    if (!isMissingColumnError(error)) {
      throwStoreError(error);
    }
  }

  return map;
}

async function fetchTagsByExhibitionIds(
  supabase: ExhibitionsClient,
  ids: string[],
): Promise<Map<string, ExhibitionTag[]>> {
  if (ids.length === 0) {
    return new Map();
  }

  const { data, error } = await supabase
    .from("exhibition_tags")
    .select("exhibition_id, movement, period, country")
    .in("exhibition_id", ids);

  if (error) {
    if (isMissingRelationError(error)) {
      return new Map();
    }
    throwStoreError(error);
  }

  const grouped = new Map<string, ExhibitionTag[]>();
  for (const row of Array.isArray(data) ? data : []) {
    const record = row as Record<string, unknown>;
    const exhibitionId =
      typeof record.exhibition_id === "string" ? record.exhibition_id : null;
    const tag = parseExhibitionTagRow(row);
    if (!exhibitionId || !tag) {
      continue;
    }
    const list = grouped.get(exhibitionId) ?? [];
    list.push(tag);
    grouped.set(exhibitionId, list);
  }

  return grouped;
}

function parseExhibitionRows(data: unknown): Exhibition[] {
  if (!Array.isArray(data)) {
    const single = parseExhibitionRow(data);
    return single ? [single] : [];
  }

  return data
    .map((row) => parseExhibitionRow(row))
    .filter((exhibition): exhibition is Exhibition => exhibition !== null);
}

function createExhibitionsClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key || url.includes("your-project-url")) {
    throw new ExhibitionStoreError(EXHIBITIONS_UNAVAILABLE_MESSAGE, "config");
  }

  return createClient(url, key);
}

function throwStoreError(error: unknown): never {
  const message =
    error && typeof error === "object" && "message" in error
      ? String((error as { message?: unknown }).message ?? "")
      : "";
  console.error("Supabase exhibitions query error:", message || error);
  throw new ExhibitionStoreError();
}

function isMissingRelationError(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }

  const record = error as Record<string, unknown>;
  const code = typeof record.code === "string" ? record.code.toUpperCase() : "";
  const message = typeof record.message === "string" ? record.message : "";
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    /could not find the table|relation .* does not exist/i.test(message)
  );
}

async function loadRelated<T>(
  loader: () => Promise<T>,
  fallback: T,
  label: string,
): Promise<T> {
  try {
    return await loader();
  } catch (error) {
    console.error(`Exhibition related data failed (${label}):`, error);
    return fallback;
  }
}

function uniqueExhibitionIds(ids: string[]): string[] {
  const unique: string[] = [];
  const seen = new Set<string>();
  for (const id of ids) {
    const trimmed = id.trim();
    if (!trimmed || seen.has(trimmed) || !isExhibitionUuid(trimmed)) {
      continue;
    }
    seen.add(trimmed);
    unique.push(trimmed);
  }
  return unique;
}

function isMissingColumnError(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }

  const record = error as Record<string, unknown>;
  const code = typeof record.code === "string" ? record.code.toUpperCase() : "";
  const message = typeof record.message === "string" ? record.message : "";
  return (
    code === "PGRST204" ||
    code === "42703" ||
    /could not find the .* column|column .* does not exist/i.test(message)
  );
}
