import {
  exploreMovementFilterLabel,
  isCenturyOnlyMovementLabel,
} from "@/data/movement-normalization";
import {
  artworkDisplayArtist,
  isInternalSourceCode,
  type Artwork,
} from "@/lib/artwork";
import { artworkHasUsableImage } from "@/lib/artwork-discovery";
import {
  artworkPeriodFilterBucket,
  classifyPeriodTexts,
} from "@/lib/artwork-period-filter";
import {
  normalizeArtistLookupKey,
  uniqueArtistLookupNames,
} from "@/lib/artist-lookup";
import { isPlaceholderArtistName } from "@/lib/localized-text";
import { TASTE_MIN_FAVORITES } from "@/lib/taste-profile";

export const TASTE_ARTIST_LIMIT = 3;
export const TASTE_MOVEMENT_LIMIT = 3;
export const TASTE_PERIOD_LIMIT = 3;
export const TASTE_MEDIUM_LIMIT = 3;
export const TASTE_KEYWORD_LIMIT = 5;

export type TasteKeywordKind = "artist" | "movement" | "period" | "medium";

export type TasteKeyword = {
  key: string;
  label: string;
  kind: TasteKeywordKind;
};

export type TastePreferenceValue = {
  keys: string[];
  label: string;
};

export type TastePreferenceBucket = {
  label: string;
  count: number;
};

export type TasteRankedItem = {
  key: string;
  label: string;
  count: number;
};

export type TasteShareItem = TasteRankedItem & {
  share: number | null;
};

export type TasteArtistItem = TasteRankedItem & {
  representative: Artwork | null;
};

export type ArtTasteSummaries = {
  artist: string | null;
  movement: string | null;
  period: string | null;
};

export type ArtTasteProfile = {
  favoriteCount: number;
  remainingToAnalyze: number;
  ready: boolean;
  headerSummary: string;
  keywords: TasteKeyword[];
  artists: TasteArtistItem[];
  artistMode: "ranked" | "recent";
  movements: TasteShareItem[];
  periods: TasteShareItem[];
  mediums: TasteShareItem[];
  summaries: ArtTasteSummaries;
};

const DIVERSE_SUMMARY = "여러 시대와 사조의 작품을 다양하게 감상하고 있어요.";

const PAINTING_MEDIUMS = new Set(["유화", "수채화", "템페라", "아크릴", "프레스코"]);

const MEDIUM_BUCKETS: ReadonlyArray<{ label: string; pattern: RegExp }> = [
  { label: "유화", pattern: /oil|huile|유채|유화/i },
  { label: "수채화", pattern: /water\s*colou?r|aquarelle|수채/i },
  { label: "템페라", pattern: /tempera|템페라/i },
  { label: "아크릴", pattern: /acrylic|아크릴/i },
  { label: "판화", pattern: /print|etching|engraving|lithograph|woodcut|woodblock|판화|에칭|석판|목판/i },
  { label: "조각", pattern: /sculpture|bronze|marble|조각|청동|대리석/i },
  { label: "도자기", pattern: /ceramic|porcelain|stoneware|celadon|도자기|청자|백자|자기|석기/i },
  { label: "사진", pattern: /photograph|gelatin silver|사진/i },
  { label: "프레스코", pattern: /fresco|프레스코/i },
  { label: "수묵", pattern: /ink on|수묵|수묵담채/i },
];

const NOISY_LABEL = /^(unknown|unidentified|n\/a|na|none|null|undefined|미상|작가 미상|-)$/i;

export function remainingSavesForTasteAnalysis(favoriteCount: number): number {
  return Math.max(0, TASTE_MIN_FAVORITES - favoriteCount);
}

export function buildArtTasteProfile(artworks: Artwork[]): ArtTasteProfile {
  const favoriteCount = artworks.length;
  const remainingToAnalyze = remainingSavesForTasteAnalysis(favoriteCount);
  const ready = favoriteCount >= TASTE_MIN_FAVORITES;

  const artistBuckets = collectTastePreferenceBuckets(artworks, artworkTasteArtist);
  const movementBuckets = collectTastePreferenceBuckets(
    artworks,
    artworkTasteMovement,
  );
  const periodBuckets = collectTastePreferenceBuckets(artworks, artworkTastePeriod);
  const mediumBuckets = collectTastePreferenceBuckets(artworks, artworkTasteMedium);

  const rankedArtists = rankTasteBuckets(artistBuckets, TASTE_ARTIST_LIMIT);
  const artistMode: "ranked" | "recent" =
    rankedArtists.some((item) => item.count >= 2) ? "ranked" : "recent";
  const artists =
    artistMode === "ranked"
      ? attachArtistRepresentatives(rankedArtists, artworks)
      : recentArtists(artworks, TASTE_ARTIST_LIMIT);

  const movements = withShare(
    rankTasteBuckets(movementBuckets, TASTE_MOVEMENT_LIMIT),
    classifiedCount(movementBuckets),
  );
  const periods = withShare(
    rankTasteBuckets(periodBuckets, TASTE_PERIOD_LIMIT),
    classifiedCount(periodBuckets),
  );
  const mediums = usefulMediums(mediumBuckets, artworks);

  const topArtist = artists.find((item) => item.count >= 2) ?? null;
  const topMovement = movements.find((item) => item.count >= 2) ?? null;
  const topPeriod = periods.find((item) => item.count >= 2) ?? null;

  const summaries: ArtTasteSummaries = {
    artist: topArtist ? `${topArtist.label} 작품을 좋아해요` : null,
    movement: topMovement
      ? `${topMovement.label} 작품을 자주 저장했어요`
      : null,
    period: topPeriod ? `${topPeriod.label} 작품을 많이 감상했어요` : null,
  };

  return {
    favoriteCount,
    remainingToAnalyze,
    ready,
    headerSummary: buildHeaderSummary({
      artist: topArtist,
      movement: topMovement,
      period: topPeriod,
      paintingShare: paintingShare(mediumBuckets, favoriteCount),
    }),
    keywords: buildKeywords({
      artists,
      artistMode,
      movements,
      periods,
      mediums,
    }),
    artists,
    artistMode,
    movements,
    periods,
    mediums,
    summaries,
  };
}

export function artworkTasteArtist(
  artwork: Artwork,
): TastePreferenceValue | null {
  const names = uniqueArtistLookupNames(artwork);
  const keys = uniqueKeys(names.map(normalizeArtistLookupKey));
  if (keys.length === 0) {
    return null;
  }

  const label = artworkDisplayArtist(artwork);
  if (isNoisyTasteLabel(label)) {
    return null;
  }

  return { keys, label };
}

export function artworkTasteMovement(
  artwork: Artwork,
): TastePreferenceValue | null {
  const stored = artwork.movement?.trim() || null;
  if (!stored || isCenturyOnlyMovementLabel(stored)) {
    return null;
  }

  const label = exploreMovementFilterLabel(stored);
  if (!label || isNoisyTasteLabel(label) || isCenturyOnlyMovementLabel(label)) {
    return null;
  }

  return {
    keys: uniqueKeys([normalizeTasteKey(label), normalizeTasteKey(stored)]),
    label,
  };
}

export function artworkTastePeriod(
  artwork: Artwork,
): TastePreferenceValue | null {
  const bucket =
    artworkPeriodFilterBucket(artwork) ?? centuryMovementAsPeriod(artwork);
  if (!bucket) {
    return null;
  }
  return {
    keys: [normalizeTasteKey(bucket)],
    label: bucket,
  };
}

export function artworkTasteMedium(
  artwork: Artwork,
): TastePreferenceValue | null {
  const stored = artwork.medium?.trim() || null;
  if (!stored) {
    return null;
  }
  const label = bucketTasteMedium(stored);
  if (!label) {
    return null;
  }
  return {
    keys: [normalizeTasteKey(label)],
    label,
  };
}

export function collectTastePreferenceBuckets(
  artworks: Artwork[],
  getValue: (artwork: Artwork) => TastePreferenceValue | null,
): Map<string, TastePreferenceBucket> {
  const counts = new Map<string, TastePreferenceBucket>();

  for (const artwork of artworks) {
    const value = getValue(artwork);
    if (!value || value.keys.length === 0) {
      continue;
    }

    let bucket: TastePreferenceBucket | undefined;
    for (const key of value.keys) {
      bucket = counts.get(key);
      if (bucket) {
        break;
      }
    }

    if (bucket) {
      bucket.count += 1;
      if (preferTasteLabel(value.label, bucket.label)) {
        bucket.label = value.label;
      }
    } else {
      bucket = { label: value.label, count: 1 };
    }

    for (const key of value.keys) {
      counts.set(key, bucket);
    }
  }

  return counts;
}

export function rankTasteBuckets(
  buckets: Map<string, TastePreferenceBucket>,
  limit: number,
): TasteRankedItem[] {
  const unique = new Set<TastePreferenceBucket>();
  for (const bucket of buckets.values()) {
    unique.add(bucket);
  }

  return [...unique]
    .sort((left, right) => {
      if (right.count !== left.count) {
        return right.count - left.count;
      }
      return left.label.localeCompare(right.label, "ko");
    })
    .slice(0, limit)
    .map((bucket) => ({
      key: normalizeTasteKey(bucket.label),
      label: bucket.label,
      count: bucket.count,
    }));
}

function recentArtists(
  artworks: Artwork[],
  limit: number,
): TasteArtistItem[] {
  const items: TasteArtistItem[] = [];
  const seen = new Set<string>();

  for (const artwork of artworks) {
    const value = artworkTasteArtist(artwork);
    if (!value) {
      continue;
    }
    const identity = value.keys[0];
    if (!identity || seen.has(identity)) {
      continue;
    }
    for (const key of value.keys) {
      seen.add(key);
    }
    items.push({
      key: identity,
      label: value.label,
      count: 1,
      representative: artwork,
    });
    if (items.length >= limit) {
      break;
    }
  }

  return items;
}

function attachArtistRepresentatives(
  artists: TasteRankedItem[],
  artworks: Artwork[],
): TasteArtistItem[] {
  return artists.map((artist) => {
    const matches = artworks.filter((artwork) => {
      const value = artworkTasteArtist(artwork);
      return value?.label === artist.label;
    });
    const withImage = matches.find((artwork) => artworkHasUsableImage(artwork));
    return {
      ...artist,
      representative: withImage ?? matches[0] ?? null,
    };
  });
}

function withShare(
  items: TasteRankedItem[],
  eligibleCount: number,
): TasteShareItem[] {
  return items.map((item) => ({
    ...item,
    share:
      eligibleCount > 0 ? Math.round((item.count / eligibleCount) * 100) : null,
  }));
}

function classifiedCount(buckets: Map<string, TastePreferenceBucket>): number {
  const unique = new Set<TastePreferenceBucket>();
  for (const bucket of buckets.values()) {
    unique.add(bucket);
  }
  let total = 0;
  for (const bucket of unique) {
    total += bucket.count;
  }
  return total;
}

function usefulMediums(
  buckets: Map<string, TastePreferenceBucket>,
  artworks: Artwork[],
): TasteShareItem[] {
  const eligible = classifiedCount(buckets);
  if (eligible < 2) {
    return [];
  }

  const ranked = rankTasteBuckets(buckets, TASTE_MEDIUM_LIMIT);
  const top = ranked[0];
  if (!top || top.count < 2) {
    return [];
  }

  const withMedium = artworks.filter((artwork) => artwork.medium?.trim()).length;
  if (withMedium >= 3 && eligible / withMedium < 0.4) {
    return [];
  }

  return withShare(ranked, eligible);
}

function paintingShare(
  buckets: Map<string, TastePreferenceBucket>,
  favoriteCount: number,
): number {
  if (favoriteCount <= 0) {
    return 0;
  }
  const unique = new Set<TastePreferenceBucket>();
  for (const bucket of buckets.values()) {
    unique.add(bucket);
  }
  let paintingCount = 0;
  for (const bucket of unique) {
    if (PAINTING_MEDIUMS.has(bucket.label)) {
      paintingCount += bucket.count;
    }
  }
  return paintingCount / favoriteCount;
}

function buildHeaderSummary({
  artist,
  movement,
  period,
  paintingShare: paintingRatio,
}: {
  artist: TasteRankedItem | null;
  movement: TasteRankedItem | null;
  period: TasteRankedItem | null;
  paintingShare: number;
}): string {
  const workWord = paintingRatio >= 0.5 ? "회화" : "작품";
  const workPhrase = workWord === "회화" ? "회화를" : "작품을";

  if (artist && movement) {
    return `${artist.label}의 작품과 ${movement.label} 작품을 많이 저장했어요.`;
  }
  if (movement && period) {
    return `${withWaGwa(movement.label)} ${period.label} ${workPhrase} 자주 저장하고 있어요.`;
  }
  if (artist) {
    return `${artist.label}의 작품을 많이 저장했어요.`;
  }
  if (movement) {
    return `${movement.label} 작품을 자주 저장하고 있어요.`;
  }
  if (period) {
    return `${period.label} ${workPhrase} 자주 저장하고 있어요.`;
  }
  return DIVERSE_SUMMARY;
}

function buildKeywords({
  artists,
  artistMode,
  movements,
  periods,
  mediums,
}: {
  artists: TasteArtistItem[];
  artistMode: "ranked" | "recent";
  movements: TasteShareItem[];
  periods: TasteShareItem[];
  mediums: TasteShareItem[];
}): TasteKeyword[] {
  const keywords: TasteKeyword[] = [];
  const seen = new Set<string>();

  const add = (kind: TasteKeywordKind, item: TasteRankedItem | undefined) => {
    if (!item || keywords.length >= TASTE_KEYWORD_LIMIT) {
      return;
    }
    const key = `${kind}:${item.key}`;
    const labelKey = normalizeTasteKey(item.label);
    if (seen.has(key) || seen.has(labelKey) || isNoisyTasteLabel(item.label)) {
      return;
    }
    seen.add(key);
    seen.add(labelKey);
    keywords.push({ key, label: item.label, kind });
  };

  add("movement", movements[0]);
  add("period", periods[0]);
  if (artistMode === "ranked") {
    add("artist", artists[0]);
  }
  add("medium", mediums[0]);
  add("movement", movements[1]);
  add("period", periods[1]);
  add("medium", mediums[1]);
  if (artistMode === "ranked") {
    add("artist", artists[1]);
  }

  return keywords;
}

function centuryMovementAsPeriod(artwork: Artwork) {
  const movement = artwork.movement?.trim();
  if (!movement || !isCenturyOnlyMovementLabel(movement)) {
    return null;
  }
  return classifyPeriodTexts(artwork.year_text, movement);
}

function bucketTasteMedium(value: string): string | null {
  const trimmed = value.replace(/\u0000/g, "").trim();
  if (!trimmed || isNoisyTasteLabel(trimmed) || isInternalSourceCode(trimmed)) {
    return null;
  }

  for (const bucket of MEDIUM_BUCKETS) {
    if (bucket.pattern.test(trimmed)) {
      return bucket.label;
    }
  }
  return null;
}

function isNoisyTasteLabel(label: string): boolean {
  const trimmed = label.trim();
  if (!trimmed) {
    return true;
  }
  if (isPlaceholderArtistName(trimmed) || NOISY_LABEL.test(trimmed)) {
    return true;
  }
  if (isInternalSourceCode(trimmed)) {
    return true;
  }
  return trimmed.toLowerCase() === "unknown artist";
}

function uniqueKeys(values: string[]): string[] {
  const keys = new Set<string>();
  for (const value of values) {
    const trimmed = value.trim();
    if (trimmed) {
      keys.add(trimmed);
    }
  }
  return [...keys];
}

function normalizeTasteKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function preferTasteLabel(candidate: string, current: string): boolean {
  const candidateHangul = /[\uAC00-\uD7A3]/.test(candidate);
  const currentHangul = /[\uAC00-\uD7A3]/.test(current);
  if (candidateHangul && !currentHangul) {
    return true;
  }
  if (!candidateHangul && currentHangul) {
    return false;
  }
  return candidate.length > current.length;
}

function withWaGwa(label: string): string {
  const last = label.charCodeAt(label.length - 1);
  if (Number.isNaN(last) || last < 0xac00 || last > 0xd7a3) {
    return `${label}와`;
  }
  return (last - 0xac00) % 28 === 0 ? `${label}와` : `${label}과`;
}
