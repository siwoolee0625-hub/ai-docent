import { movementSearchTerms } from "@/data/movement-normalization";
import {
  artworkDisplayArtist,
  artworkDisplayMedium,
  artworkDisplayTitle,
  artworkMuseumName,
  normalizeArtworkLookupText,
  type Artwork,
} from "@/lib/artwork";
import {
  artworkHasUsableImage,
  catalogTitleAliasNeedles,
} from "@/lib/artwork-discovery";
import {
  artistNameLookupCandidates,
  normalizeArtistLookupKey,
  uniqueArtistLookupNames,
  uniqueArtistProfileLookupNames,
  type ArtistProfileLookupFields,
} from "@/lib/artist-lookup";
import {
  artistDisplayNationality,
  artistLifespan,
  artistProfileDisplayName,
  artistProfileOriginalName,
  type ArtistProfile,
} from "@/lib/exhibition";
import { isPlaceholderArtistName } from "@/lib/localized-text";
import type { ExploreIndexedArtwork } from "@/lib/explore-index";

export const EXPLORE_ARTIST_SEARCH_LIMIT = 5;

export const ARTWORK_SEARCH_RANK = {
  exactTitle: 1,
  titlePrefix: 2,
  titleSubstring: 3,
  artist: 4,
  meta: 5,
} as const;

export const ARTIST_SEARCH_RANK = {
  exactName: 1,
  exactAlias: 2,
  prefix: 3,
  substring: 4,
} as const;

const UNKNOWN_ARTIST_KEYS = new Set(
  [
    "작가 미상",
    "작자 미상",
    "미상",
    "unknown",
    "unknown artist",
    "anonymous",
    "anonymous artist",
  ].map(normalizeArtistLookupKey),
);

export type ExploreArtworkSearchItem = {
  artwork: Artwork;
  catalogIndex: number;
  titleKeys: string[];
  artistKeys: string[];
  metaKeys: string[];
};

export type ExploreArtistSearchItem = {
  id: string;
  displayName: string;
  originalName: string | null;
  lifespan: string | null;
  nationality: string | null;
  officialKeys: string[];
  aliasKeys: string[];
};

export type ExploreArtworkSearchHit = {
  artwork: Artwork;
  rank: number;
  catalogIndex: number;
};

export type ExploreArtistSearchHit = ExploreArtistSearchItem & {
  rank: number;
};

export function buildExploreArtworkSearchIndex(
  items: readonly ExploreIndexedArtwork[],
): ExploreArtworkSearchItem[] {
  return items.map((item, catalogIndex) => ({
    artwork: item.artwork,
    catalogIndex,
    titleKeys: artworkTitleSearchKeys(item.artwork),
    artistKeys: artworkArtistSearchKeys(item.artwork),
    metaKeys: artworkMetaSearchKeys(item.artwork, item.movementLabel),
  }));
}

export function buildExploreArtistSearchIndex(
  profiles: readonly ArtistProfile[],
): ExploreArtistSearchItem[] {
  const items: ExploreArtistSearchItem[] = [];
  const seen = new Set<string>();

  for (const profile of profiles) {
    const item = toArtistSearchItem(profile);
    if (!item || seen.has(item.id)) {
      continue;
    }
    seen.add(item.id);
    items.push(item);
  }

  return items;
}

export function searchExploreArtworks(
  index: readonly ExploreArtworkSearchItem[],
  query: string,
): ExploreArtworkSearchHit[] {
  const titleNeedles = artworkTitleNeedles(query);
  const artistNeedles = artistSearchNeedles(query);
  const metaNeedles = uniqueKeys([
    normalizeArtworkLookupText(query),
    compactSearchKey(normalizeArtworkLookupText(query)),
  ]);

  if (titleNeedles.length === 0 && artistNeedles.length === 0) {
    return [];
  }

  const hits: ExploreArtworkSearchHit[] = [];
  const seen = new Set<string>();

  for (const item of index) {
    if (seen.has(item.artwork.id)) {
      continue;
    }

    const rank = artworkSearchRank(item, titleNeedles, artistNeedles, metaNeedles);
    if (rank === 0) {
      continue;
    }

    seen.add(item.artwork.id);
    hits.push({
      artwork: item.artwork,
      rank,
      catalogIndex: item.catalogIndex,
    });
  }

  return hits.sort(compareArtworkHits);
}

export function searchExploreArtists(
  index: readonly ExploreArtistSearchItem[],
  query: string,
  limit = EXPLORE_ARTIST_SEARCH_LIMIT,
): ExploreArtistSearchHit[] {
  const needles = artistSearchNeedles(query);
  if (needles.length === 0) {
    return [];
  }

  const hits: ExploreArtistSearchHit[] = [];

  for (const item of index) {
    const rank = artistSearchRank(item, needles);
    if (rank === 0) {
      continue;
    }
    hits.push({ ...item, rank });
  }

  return hits.sort(compareArtistHits).slice(0, limit);
}

export function shouldLeadWithArtists(
  artists: readonly ExploreArtistSearchHit[],
  artworks: readonly ExploreArtworkSearchHit[],
): boolean {
  if (artists.length === 0) {
    return false;
  }

  const bestArtist = artists[0]?.rank ?? 99;
  const hasTitleArtwork = artworks.some(
    (hit) => hit.rank <= ARTWORK_SEARCH_RANK.titleSubstring,
  );

  if (bestArtist <= ARTIST_SEARCH_RANK.prefix) {
    return true;
  }

  return !hasTitleArtwork;
}

function artworkSearchRank(
  item: ExploreArtworkSearchItem,
  titleNeedles: readonly string[],
  artistNeedles: readonly string[],
  metaNeedles: readonly string[],
): number {
  const titleRank = bestKeyRank(item.titleKeys, titleNeedles);
  if (titleRank === "exact") {
    return ARTWORK_SEARCH_RANK.exactTitle;
  }
  if (titleRank === "prefix") {
    return ARTWORK_SEARCH_RANK.titlePrefix;
  }
  if (titleRank === "substring") {
    return ARTWORK_SEARCH_RANK.titleSubstring;
  }

  if (bestKeyRank(item.artistKeys, artistNeedles) !== "none") {
    return ARTWORK_SEARCH_RANK.artist;
  }

  if (bestKeyRank(item.metaKeys, metaNeedles) !== "none") {
    return ARTWORK_SEARCH_RANK.meta;
  }

  return 0;
}

function artistSearchRank(
  item: ExploreArtistSearchItem,
  needles: readonly string[],
): number {
  if (bestKeyRank(item.officialKeys, needles) === "exact") {
    return ARTIST_SEARCH_RANK.exactName;
  }
  if (bestKeyRank(item.aliasKeys, needles) === "exact") {
    return ARTIST_SEARCH_RANK.exactAlias;
  }

  const allKeys = [...item.officialKeys, ...item.aliasKeys];
  const rank = bestKeyRank(allKeys, needles);
  if (rank === "prefix") {
    return ARTIST_SEARCH_RANK.prefix;
  }
  if (rank === "substring") {
    return ARTIST_SEARCH_RANK.substring;
  }
  return 0;
}

function bestKeyRank(
  keys: readonly string[],
  needles: readonly string[],
): "exact" | "prefix" | "substring" | "none" {
  let best: "exact" | "prefix" | "substring" | "none" = "none";

  for (const needle of needles) {
    if (!needle) {
      continue;
    }
    const compactNeedle = compactSearchKey(needle);
    const allowPartial = compactNeedle.length >= 2;

    for (const key of keys) {
      if (!key) {
        continue;
      }
      if (key === needle) {
        return "exact";
      }
      const compactKey = compactSearchKey(key);
      if (compactNeedle && compactKey === compactNeedle) {
        return "exact";
      }
      if (!allowPartial) {
        continue;
      }
      if (key.startsWith(needle) || compactKey.startsWith(compactNeedle)) {
        best = "prefix";
        continue;
      }
      if (
        best !== "prefix" &&
        (key.includes(needle) || compactKey.includes(compactNeedle))
      ) {
        best = "substring";
      }
    }
  }

  return best;
}

function artworkTitleSearchKeys(artwork: Artwork): string[] {
  const raw = [
    artwork.title,
    artwork.title_ko,
    artworkDisplayTitle(artwork),
  ];
  const aliases = raw.flatMap((value) => catalogTitleAliasNeedles(value ?? ""));
  return uniqueKeys(
    [...raw, ...aliases].map((value) => normalizeArtworkLookupText(value ?? "")),
  );
}

function artworkArtistSearchKeys(artwork: Artwork): string[] {
  const names = [
    ...uniqueArtistLookupNames(artwork),
    artwork.artist,
    artwork.artist_ko,
    artworkDisplayArtist(artwork),
  ];
  return uniqueKeys(names.map((name) => normalizeArtistLookupKey(name ?? ""))).filter(
    (key) => !isUnknownArtistKey(key),
  );
}

function artworkMetaSearchKeys(
  artwork: Artwork,
  movementLabel: string | null,
): string[] {
  const values = [
    artwork.museum,
    artworkMuseumName(artwork),
    artwork.medium,
    artworkDisplayMedium(artwork),
    artwork.movement,
    movementLabel,
    ...movementSearchTerms(artwork.movement),
    ...movementSearchTerms(movementLabel),
  ];
  return uniqueKeys(values.map((value) => normalizeArtworkLookupText(value ?? "")));
}

function artworkTitleNeedles(query: string): string[] {
  const normalized = normalizeArtworkLookupText(query);
  if (!normalized) {
    return [];
  }
  return uniqueKeys([
    normalized,
    compactSearchKey(normalized),
    ...catalogTitleAliasNeedles(query).map(normalizeArtworkLookupText),
  ]);
}

function artistSearchNeedles(query: string): string[] {
  const candidates = artistNameLookupCandidates(query);
  const values = candidates.length > 0 ? candidates : [query];
  return uniqueKeys(values.map((value) => normalizeArtistLookupKey(value))).filter(
    (key) => !isUnknownArtistKey(key),
  );
}

function toArtistSearchItem(profile: ArtistProfile): ExploreArtistSearchItem | null {
  if (isUnknownArtistProfile(profile)) {
    return null;
  }

  const officialKeys = uniqueKeys(
    [profile.canonical_name, profile.name_ko, profile.name_en].map((name) =>
      normalizeArtistLookupKey(name ?? ""),
    ),
  ).filter((key) => !isUnknownArtistKey(key));

  if (officialKeys.length === 0) {
    return null;
  }

  const aliasKeys = uniqueKeys(
    uniqueArtistProfileLookupNames(profile).map((name) =>
      normalizeArtistLookupKey(name),
    ),
  ).filter((key) => !officialKeys.includes(key) && !isUnknownArtistKey(key));

  return {
    id: profile.id,
    displayName: artistProfileDisplayName(profile),
    originalName: artistProfileOriginalName(profile),
    lifespan: artistLifespan(profile),
    nationality: artistDisplayNationality(profile),
    officialKeys,
    aliasKeys,
  };
}

function isUnknownArtistProfile(profile: ArtistProfileLookupFields): boolean {
  if (
    isPlaceholderArtistName(profile.canonical_name) ||
    isPlaceholderArtistName(profile.name_ko) ||
    isPlaceholderArtistName(profile.name_en)
  ) {
    return true;
  }

  const keys = uniqueArtistProfileLookupNames(profile).map(normalizeArtistLookupKey);
  if (keys.length === 0) {
    return true;
  }
  return keys.every((key) => isUnknownArtistKey(key));
}

function isUnknownArtistKey(key: string): boolean {
  return !key || UNKNOWN_ARTIST_KEYS.has(key);
}

function compactSearchKey(value: string): string {
  return value.replace(/\s+/g, "");
}

function uniqueKeys(values: readonly string[]): string[] {
  const keys: string[] = [];
  const seen = new Set<string>();
  for (const value of values) {
    if (!value || seen.has(value)) {
      continue;
    }
    seen.add(value);
    keys.push(value);
  }
  return keys;
}

function compareArtworkHits(
  left: ExploreArtworkSearchHit,
  right: ExploreArtworkSearchHit,
): number {
  if (left.rank !== right.rank) {
    return left.rank - right.rank;
  }
  const imageGap =
    Number(artworkHasUsableImage(right.artwork)) -
    Number(artworkHasUsableImage(left.artwork));
  if (imageGap !== 0) {
    return imageGap;
  }
  return left.catalogIndex - right.catalogIndex;
}

function compareArtistHits(
  left: ExploreArtistSearchHit,
  right: ExploreArtistSearchHit,
): number {
  if (left.rank !== right.rank) {
    return left.rank - right.rank;
  }
  return left.displayName.localeCompare(right.displayName, "ko");
}
