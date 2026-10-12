import {
  artworkDisplayArtist,
  artworkDisplayCountry,
  artworkDisplayMovement,
  artworkDisplayPeriod,
  artworkMuseumName,
  type Artwork,
} from "@/lib/artwork";
import {
  artworkTasteArtist,
  artworkTasteMovement,
  artworkTastePeriod,
  collectTastePreferenceBuckets,
} from "@/lib/art-taste-profile";
import {
  prepareDiscoveryArtworks,
} from "@/lib/artwork-discovery";
import { TASTE_MIN_FAVORITES } from "@/lib/taste-profile";

export const RECOMMENDATION_MIN_FAVORITES = TASTE_MIN_FAVORITES;
export const TASTE_RECOMMENDATION_LIMIT = 6;
export const HOME_RECOMMENDATION_LIMIT = 6;
export const MAX_RECOMMENDATIONS_PER_ARTIST = 2;

const WEIGHTS = {
  artist: 5,
  movement: 3,
  period: 2,
  country: 1,
  museum: 1,
} as const;

type PreferenceDimension = keyof typeof WEIGHTS;

type PreferenceBucket = {
  label: string;
  count: number;
};

type PreferenceMaps = Record<PreferenceDimension, Map<string, PreferenceBucket>>;

type ScoredCandidate = {
  artwork: Artwork;
  score: number;
  matches: Partial<Record<PreferenceDimension, PreferenceBucket>>;
};

export type ArtworkRecommendation = {
  artwork: Artwork;
  reason: string | null;
};

export type RecommendationReasonVariant = "default" | "home";
export type RecommendationPreferenceSource = "legacy" | "taste-profile";

export function recommendArtworks(
  favorites: Artwork[],
  rawCatalog: Artwork[],
  options?: {
    limit?: number;
    excludeIds?: Iterable<string>;
    reasonVariant?: RecommendationReasonVariant;
    preferenceSource?: RecommendationPreferenceSource;
  },
): ArtworkRecommendation[] {
  const limit = options?.limit ?? TASTE_RECOMMENDATION_LIMIT;
  if (favorites.length < RECOMMENDATION_MIN_FAVORITES || limit <= 0) {
    return [];
  }

  const favoriteIds = new Set(favorites.map((artwork) => artwork.id));
  for (const id of options?.excludeIds ?? []) {
    favoriteIds.add(id);
  }

  const preferenceSource = options?.preferenceSource ?? "legacy";
  const preferences =
    preferenceSource === "taste-profile"
      ? buildTasteProfilePreferenceMaps(favorites)
      : buildPreferenceMaps(favorites);
  const catalog = prepareDiscoveryArtworks(rawCatalog);
  const scored: ScoredCandidate[] = [];

  for (const artwork of catalog) {
    if (favoriteIds.has(artwork.id)) {
      continue;
    }

    const candidate = scoreArtwork(artwork, preferences, preferenceSource);
    if (candidate.score <= 0) {
      continue;
    }

    scored.push(candidate);
  }

  scored.sort((left, right) => {
    if (right.score !== left.score) {
      return right.score - left.score;
    }
    return artworkDisplayArtist(left.artwork).localeCompare(
      artworkDisplayArtist(right.artwork),
      "ko",
    );
  });

  const picked: ScoredCandidate[] = [];
  const artistCounts = new Map<string, number>();

  for (const candidate of scored) {
    if (picked.length >= limit) {
      break;
    }

    const artistKey =
      recommendationArtistCapKey(candidate.artwork, preferenceSource) ??
      `id:${candidate.artwork.id}`;
    const used = artistCounts.get(artistKey) ?? 0;
    if (used >= MAX_RECOMMENDATIONS_PER_ARTIST) {
      continue;
    }

    artistCounts.set(artistKey, used + 1);
    picked.push(candidate);
  }

  const reasonVariant = options?.reasonVariant ?? "default";
  return picked.map((candidate) => ({
    artwork: candidate.artwork,
    reason:
      reasonVariant === "home"
        ? homeRecommendationReason(candidate)
        : recommendationReason(candidate),
  }));
}

function buildPreferenceMaps(favorites: Artwork[]): PreferenceMaps {
  return {
    artist: countDimension(favorites, artistPreference),
    movement: countDimension(favorites, fieldPreference("movement")),
    period: countDimension(favorites, fieldPreference("period")),
    country: countDimension(favorites, fieldPreference("country")),
    museum: countDimension(favorites, fieldPreference("museum")),
  };
}

function buildTasteProfilePreferenceMaps(favorites: Artwork[]): PreferenceMaps {
  return {
    artist: collectTastePreferenceBuckets(favorites, artworkTasteArtist),
    movement: collectTastePreferenceBuckets(favorites, artworkTasteMovement),
    period: collectTastePreferenceBuckets(favorites, artworkTastePeriod),
    country: new Map(),
    museum: new Map(),
  };
}

function scoreArtwork(
  artwork: Artwork,
  preferences: PreferenceMaps,
  preferenceSource: RecommendationPreferenceSource,
): ScoredCandidate {
  if (preferenceSource === "taste-profile") {
    return scoreTasteProfileArtwork(artwork, preferences);
  }

  const matches: ScoredCandidate["matches"] = {};
  let score = 0;

  const artist = artistPreference(artwork);
  if (artist) {
    const bucket = preferences.artist.get(artist.key);
    if (bucket) {
      matches.artist = bucket;
      score += WEIGHTS.artist * bucket.count;
    }
  }

  for (const dimension of ["movement", "period", "country", "museum"] as const) {
    const value = fieldPreference(dimension)(artwork);
    if (!value) {
      continue;
    }
    const bucket = preferences[dimension].get(value.key);
    if (!bucket) {
      continue;
    }
    matches[dimension] = bucket;
    score += WEIGHTS[dimension] * bucket.count;
  }

  return { artwork, score, matches };
}

function scoreTasteProfileArtwork(
  artwork: Artwork,
  preferences: PreferenceMaps,
): ScoredCandidate {
  const matches: ScoredCandidate["matches"] = {};
  let score = 0;

  const artist = artworkTasteArtist(artwork);
  const artistBucket = firstMatchingBucket(artist?.keys, preferences.artist);
  if (artistBucket) {
    matches.artist = artistBucket;
    score += WEIGHTS.artist * artistBucket.count;
  }

  const movement = artworkTasteMovement(artwork);
  const movementBucket = firstMatchingBucket(movement?.keys, preferences.movement);
  if (movementBucket) {
    matches.movement = movementBucket;
    score += WEIGHTS.movement * movementBucket.count;
  }

  const period = artworkTastePeriod(artwork);
  const periodBucket = firstMatchingBucket(period?.keys, preferences.period);
  if (periodBucket) {
    matches.period = periodBucket;
    score += WEIGHTS.period * periodBucket.count;
  }

  return { artwork, score, matches };
}

function firstMatchingBucket(
  keys: string[] | undefined,
  preferences: Map<string, PreferenceBucket>,
): PreferenceBucket | null {
  if (!keys) {
    return null;
  }
  for (const key of keys) {
    const bucket = preferences.get(key);
    if (bucket) {
      return bucket;
    }
  }
  return null;
}

function recommendationArtistCapKey(
  artwork: Artwork,
  preferenceSource: RecommendationPreferenceSource,
): string | null {
  if (preferenceSource === "taste-profile") {
    return artworkTasteArtist(artwork)?.keys[0] ?? null;
  }
  return artistPreferenceKey(artwork);
}

function homeRecommendationReason(candidate: ScoredCandidate): string | null {
  let best: {
    dimension: PreferenceDimension;
    bucket: PreferenceBucket;
    contribution: number;
  } | null = null;

  for (const dimension of ["artist", "movement", "period", "country"] as const) {
    const bucket = candidate.matches[dimension];
    if (!bucket) {
      continue;
    }
    const reason = homeReasonForDimension(dimension, bucket);
    if (!reason) {
      continue;
    }
    const contribution = WEIGHTS[dimension] * bucket.count;
    if (
      !best ||
      contribution > best.contribution ||
      (contribution === best.contribution &&
        dimensionPriority(dimension) < dimensionPriority(best.dimension))
    ) {
      best = { dimension, bucket, contribution };
    }
  }

  if (!best) {
    return null;
  }
  return homeReasonForDimension(best.dimension, best.bucket);
}

function homeReasonForDimension(
  dimension: PreferenceDimension,
  bucket: PreferenceBucket,
): string | null {
  const label = bucket.label.trim();
  if (!label) {
    return null;
  }

  switch (dimension) {
    case "artist":
      return `${label} 작품을 좋아해요`;
    case "movement":
      return bucket.count >= 2 ? `${label} 작품을 자주 저장했어요` : null;
    case "period":
      return bucket.count >= 2 ? `${label} 작품을 많이 감상했어요` : null;
    case "country":
      return bucket.count >= 2 ? `${label} 작품을 자주 저장했어요` : null;
    case "museum":
      return null;
  }
}

function recommendationReason(candidate: ScoredCandidate): string | null {
  let best: { dimension: PreferenceDimension; bucket: PreferenceBucket; contribution: number } | null =
    null;

  for (const dimension of ["artist", "movement", "period", "museum", "country"] as const) {
    const bucket = candidate.matches[dimension];
    if (!bucket) {
      continue;
    }
    const contribution = WEIGHTS[dimension] * bucket.count;
    if (
      !best ||
      contribution > best.contribution ||
      (contribution === best.contribution &&
        dimensionPriority(dimension) < dimensionPriority(best.dimension))
    ) {
      best = { dimension, bucket, contribution };
    }
  }

  if (!best) {
    return null;
  }

  const label = best.bucket.label;
  switch (best.dimension) {
    case "artist":
      return `${label} 작품과 같은 작가예요.`;
    case "movement":
      return best.bucket.count >= 2
        ? `${label} 작품을 자주 저장해서 추천했어요.`
        : `${label} 작품과 같은 사조예요.`;
    case "period":
      return "비슷한 시대의 작품이에요.";
    case "museum":
      return `${label} 소장 작품과 연결해서 추천했어요.`;
    case "country":
      return `${label} 작품을 저장한 취향과 연결했어요.`;
  }
}

function dimensionPriority(dimension: PreferenceDimension): number {
  switch (dimension) {
    case "artist":
      return 0;
    case "movement":
      return 1;
    case "period":
      return 2;
    case "museum":
      return 3;
    case "country":
      return 4;
  }
}

function countDimension(
  artworks: Artwork[],
  getValue: (artwork: Artwork) => { key: string; label: string } | null,
): Map<string, PreferenceBucket> {
  const counts = new Map<string, PreferenceBucket>();

  for (const artwork of artworks) {
    const value = getValue(artwork);
    if (!value) {
      continue;
    }

    const existing = counts.get(value.key);
    if (existing) {
      existing.count += 1;
      if (preferLabel(value.label, existing.label)) {
        existing.label = value.label;
      }
    } else {
      counts.set(value.key, { label: value.label, count: 1 });
    }
  }

  return counts;
}

function fieldPreference(key: "movement" | "period" | "museum" | "country") {
  return (artwork: Artwork): { key: string; label: string } | null => {
    const stored = artwork[key]?.trim() || null;
    if (!stored) {
      return null;
    }
    return { key: normalizeKey(stored), label: preferenceDisplayLabel(key, artwork) };
  };
}

function preferenceDisplayLabel(
  key: "movement" | "period" | "museum" | "country",
  artwork: Artwork,
): string {
  if (key === "movement") {
    return artworkDisplayMovement(artwork) ?? artwork.movement ?? "";
  }
  if (key === "period") {
    return artworkDisplayPeriod(artwork) ?? artwork.period ?? "";
  }
  if (key === "museum") {
    return artworkMuseumName(artwork) ?? artwork.museum ?? "";
  }
  return artworkDisplayCountry(artwork) ?? artwork.country ?? "";
}

function artistPreference(
  artwork: Artwork,
): { key: string; label: string } | null {
  const key = artistPreferenceKey(artwork);
  if (!key) {
    return null;
  }

  const artistKo = artwork.artist_ko?.trim() || null;
  const artist = artwork.artist?.trim() || null;
  return {
    key,
    label: artistKo ?? artist ?? "",
  };
}

function artistPreferenceKey(artwork: Artwork): string | null {
  const artist = artwork.artist?.trim() || null;
  const artistKo = artwork.artist_ko?.trim() || null;
  if (!artist && !artistKo) {
    return null;
  }
  return normalizeKey(artist ?? artistKo ?? "");
}

function normalizeKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function preferLabel(candidate: string, current: string): boolean {
  const candidateHangul = hasHangul(candidate);
  const currentHangul = hasHangul(current);
  if (candidateHangul && !currentHangul) {
    return true;
  }
  if (!candidateHangul && currentHangul) {
    return false;
  }
  return candidate.length > current.length;
}

function hasHangul(value: string): boolean {
  return /[\uAC00-\uD7A3]/.test(value);
}
