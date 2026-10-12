import {
  artworkDisplayCountry,
  artworkDisplayMedium,
  artworkDisplayMovement,
  artworkDisplayPeriod,
  artworkDisplayTitle,
  artworkMuseumName,
  type Artwork,
} from "@/lib/artwork";
import {
  artworkTasteMedium,
  artworkTasteMovement,
} from "@/lib/art-taste-profile";
import {
  dedupeExactDiscoveryArtworks,
  groupExactDiscoveryDuplicates,
} from "@/lib/artwork-discovery";
import { artworkPeriodFilterBucket } from "@/lib/artwork-period-filter";
import {
  normalizeArtistLookupKey,
  uniqueArtistLookupNames,
  uniqueArtistProfileLookupNames,
  type ArtistProfileLookupFields,
} from "@/lib/artist-lookup";

export const RELATED_ARTWORKS_LIMIT = 3;
export const SAME_ARTIST_WORKS_LIMIT = 3;
export const SAME_ARTIST_DETAIL_LIMIT = 4;
export const SIMILAR_ARTWORKS_LIMIT = 4;
export const ARTIST_CATALOG_WORKS_INITIAL = 12;
const RELATED_CANDIDATE_LIMIT = 8;
const YEAR_PROXIMITY = 30;

const PAINTING_MEDIUM_LABELS = new Set([
  "유화",
  "수채화",
  "템페라",
  "아크릴",
  "판화",
  "사진",
  "프레스코",
  "수묵",
]);
const OBJECT_MEDIUM_LABELS = new Set(["도자기", "조각"]);

const PAINTING_KIND_HINT =
  /oil|canvas|watercolor|watercolour|tempera|acrylic|print|etching|engraving|lithograph|fresco|회화|유화|수채|판화|캔버스|프레스코|수묵|비단|채색/i;
const OBJECT_KIND_HINT =
  /ceramic|porcelain|stoneware|celadon|earthenware|pottery|sculpture|bronze|marble|도자|백자|청자|토기|자기|석기|조각|항아리|청동|분청|매병/i;

const OBJECT_CATEGORY_PATTERNS: ReadonlyArray<{ key: string; pattern: RegExp }> = [
  { key: "moon-jar", pattern: /moon jar|달항아리/i },
  { key: "jar", pattern: /jar|항아리/i },
  { key: "bottle", pattern: /bottle|vase|병|화병|매병|정병|주자/i },
  { key: "bowl", pattern: /bowl|완|그릇/i },
  { key: "celadon", pattern: /celadon|청자/i },
  { key: "porcelain", pattern: /porcelain|백자|white porcelain/i },
  { key: "sculpture", pattern: /sculpture|bronze|marble|조각|청동|대리석|불상|보살/i },
];

export type RelatedArtworkKind = "painting" | "object" | "unknown";

export type RelatedArtworkSections = {
  sameArtistWorks: Artwork[];
  similarWorks: Artwork[];
};

const UNKNOWN_ARTIST_KEYS = new Set(
  ["작가 미상", "작자 미상", "미상", "unknown artist", "anonymous artist", "anonymous"].map(
    (name) => normalizeArtistLookupKey(name),
  ),
);

export function isKnownArtist(artwork: Artwork): boolean {
  return artistIdentityKeys(artwork).length > 0;
}

export function isSameArtist(left: Artwork, right: Artwork): boolean {
  return hasSharedArtistIdentity(left, right, false);
}

function isIdentifiableSameArtist(left: Artwork, right: Artwork): boolean {
  return hasSharedArtistIdentity(left, right, true);
}

function hasSharedArtistIdentity(
  left: Artwork,
  right: Artwork,
  identifiableOnly: boolean,
): boolean {
  const leftKeys = artistIdentityKeys(left, identifiableOnly);
  if (leftKeys.length === 0) {
    return false;
  }
  const rightKeys = new Set(artistIdentityKeys(right, identifiableOnly));
  return leftKeys.some((key) => rightKeys.has(key));
}

export function pickRelatedArtworkSections(
  artwork: Artwork,
  catalog: Artwork[],
  options?: {
    sameArtistLimit?: number;
    similarLimit?: number;
  },
): RelatedArtworkSections {
  const sameArtistWorks = pickSameArtistArtworks(
    artwork,
    catalog,
    options?.sameArtistLimit ?? SAME_ARTIST_DETAIL_LIMIT,
    { identifiableOnly: true },
  );
  const similarWorks = pickSimilarArtworks(artwork, catalog, {
    limit: options?.similarLimit ?? SIMILAR_ARTWORKS_LIMIT,
    excludeIds: sameArtistWorks.map((item) => item.id),
  });
  return { sameArtistWorks, similarWorks };
}

export function artistDetailHref(
  artwork: Artwork,
  profile: { id: string } | null,
): string | null {
  if (!profile?.id) {
    return null;
  }
  if (artistIdentityKeys(artwork, true).length === 0) {
    return null;
  }
  return `/artist/${profile.id}`;
}

export function pickCatalogArtworksForArtistProfile(
  profile: ArtistProfileLookupFields,
  catalog: Artwork[],
): Artwork[] {
  const profileKeys = artistProfileIdentityKeys(profile);
  if (profileKeys.length === 0) {
    return [];
  }
  const wanted = new Set(profileKeys);

  return rankRelatedArtworks(
    catalog.filter((candidate) =>
      artistIdentityKeys(candidate, true).some((key) => wanted.has(key)),
    ),
    catalog.length,
  );
}

export function pickSameArtistArtworks(
  artwork: Artwork,
  catalog: Artwork[],
  limit = SAME_ARTIST_WORKS_LIMIT,
  options?: {
    identifiableOnly?: boolean;
  },
): Artwork[] {
  const identifiableOnly = options?.identifiableOnly ?? false;
  if (artistIdentityKeys(artwork, identifiableOnly).length === 0 || limit <= 0) {
    return [];
  }

  const excluded = excludedRelatedArtworkIds(artwork, catalog);
  return rankRelatedArtworks(
    catalog.filter(
      (candidate) =>
        !excluded.has(candidate.id) &&
        hasSharedArtistIdentity(artwork, candidate, identifiableOnly),
    ),
    Math.max(limit, RELATED_CANDIDATE_LIMIT),
  );
}

export function pickSimilarArtworks(
  artwork: Artwork,
  catalog: Artwork[],
  options?: {
    limit?: number;
    excludeIds?: Iterable<string>;
  },
): Artwork[] {
  const limit = options?.limit ?? SIMILAR_ARTWORKS_LIMIT;
  if (limit <= 0) {
    return [];
  }

  const excluded = excludedRelatedArtworkIds(artwork, catalog, options?.excludeIds);
  const scored = catalog
    .map((candidate) => ({
      artwork: candidate,
      score: similarArtworkScore(artwork, candidate, excluded),
    }))
    .filter((candidate) => candidate.score > 0)
    .sort((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score;
      }
      return compareRelatedCandidates(left.artwork, right.artwork);
    });

  return dedupeExactDiscoveryArtworks(
    scored.map((candidate) => candidate.artwork),
  ).slice(0, Math.max(limit, RELATED_CANDIDATE_LIMIT));
}

export function pickRelatedArtworks(
  artwork: Artwork,
  catalog: Artwork[],
  limit = RELATED_ARTWORKS_LIMIT,
): Artwork[] {
  if (limit <= 0) {
    return [];
  }

  const scored = catalog
    .map((candidate) => ({
      artwork: candidate,
      score: relatedArtworkScore(artwork, candidate),
    }))
    .filter((candidate) => candidate.score > 0)
    .sort((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score;
      }
      return compareRelatedCandidates(left.artwork, right.artwork);
    });

  return dedupeExactDiscoveryArtworks(
    scored.map((candidate) => candidate.artwork),
  ).slice(0, Math.max(limit, RELATED_CANDIDATE_LIMIT));
}

function similarArtworkScore(
  origin: Artwork,
  candidate: Artwork,
  excluded: ReadonlySet<string>,
): number {
  if (excluded.has(candidate.id) || relatedArtworksConflict(origin, candidate)) {
    return 0;
  }

  let score = 0;
  if (sameTasteMovement(origin, candidate)) {
    score += 5;
  }
  if (samePeriodBucket(origin, candidate)) {
    score += 3;
  }
  const mediumMatch = sameMediumCategory(origin, candidate);
  if (mediumMatch) {
    score += 3;
  }
  if (sameCountry(origin, candidate)) {
    score += 2;
  }
  if (sameMuseum(origin, candidate)) {
    score += 1;
  }

  if (score <= 0) {
    return 0;
  }
  if (relatedArtworkKind(origin) === "object" && !mediumMatch) {
    return 0;
  }
  return score;
}

function relatedArtworkScore(origin: Artwork, candidate: Artwork): number {
  if (candidate.id === origin.id) {
    return 0;
  }

  let score = 0;
  if (isSameArtist(origin, candidate)) {
    score += 5;
  }
  if (sameDisplayedMovement(origin, candidate)) {
    score += 3;
  }
  if (similarPeriod(origin, candidate)) {
    score += 2;
  }
  return score;
}

function relatedArtworksConflict(origin: Artwork, candidate: Artwork): boolean {
  if (isIdentifiableSameArtist(origin, candidate)) {
    return true;
  }

  const originKind = relatedArtworkKind(origin);
  const candidateKind = relatedArtworkKind(candidate);
  return (
    (originKind === "painting" && candidateKind === "object") ||
    (originKind === "object" && candidateKind === "painting")
  );
}

export function relatedArtworkKind(artwork: Artwork): RelatedArtworkKind {
  const mediumLabel = relatedMediumLabel(artwork);
  if (mediumLabel && OBJECT_MEDIUM_LABELS.has(mediumLabel)) {
    return "object";
  }
  if (mediumLabel && PAINTING_MEDIUM_LABELS.has(mediumLabel)) {
    return "painting";
  }

  const medium = artwork.medium ?? "";
  const blob = `${medium} ${artwork.title} ${artwork.title_ko ?? ""}`;
  if (OBJECT_KIND_HINT.test(blob) && !PAINTING_KIND_HINT.test(medium)) {
    return "object";
  }
  if (PAINTING_KIND_HINT.test(blob)) {
    return "painting";
  }
  return "unknown";
}

function sameTasteMovement(left: Artwork, right: Artwork): boolean {
  const leftMovement = artworkTasteMovement(left);
  const rightMovement = artworkTasteMovement(right);
  if (!leftMovement || !rightMovement) {
    return false;
  }
  const rightKeys = new Set(rightMovement.keys);
  return leftMovement.keys.some((key) => rightKeys.has(key));
}

function sameDisplayedMovement(left: Artwork, right: Artwork): boolean {
  const leftMovement = artworkDisplayMovement(left);
  const rightMovement = artworkDisplayMovement(right);
  return Boolean(leftMovement && rightMovement && leftMovement === rightMovement);
}

function samePeriodBucket(left: Artwork, right: Artwork): boolean {
  const leftBucket = artworkPeriodFilterBucket(left);
  const rightBucket = artworkPeriodFilterBucket(right);
  return Boolean(leftBucket && rightBucket && leftBucket === rightBucket);
}

function similarPeriod(left: Artwork, right: Artwork): boolean {
  const leftPeriod = artworkDisplayPeriod(left);
  const rightPeriod = artworkDisplayPeriod(right);
  if (leftPeriod && rightPeriod && leftPeriod === rightPeriod) {
    return true;
  }

  const leftYear = parseArtworkYear(left);
  const rightYear = parseArtworkYear(right);
  if (leftYear == null || rightYear == null) {
    return false;
  }
  return Math.abs(leftYear - rightYear) <= YEAR_PROXIMITY;
}

function sameMediumCategory(left: Artwork, right: Artwork): boolean {
  const leftKeys = relatedCategoryKeys(left);
  if (leftKeys.size === 0) {
    return false;
  }
  for (const key of relatedCategoryKeys(right)) {
    if (leftKeys.has(key)) {
      return true;
    }
  }
  return false;
}

function relatedCategoryKeys(artwork: Artwork): Set<string> {
  const keys = new Set<string>();
  const mediumLabel = relatedMediumLabel(artwork);
  if (mediumLabel) {
    keys.add(`medium:${mediumLabel}`);
  }

  const displayMedium = artworkDisplayMedium(artwork);
  if (displayMedium) {
    keys.add(`display:${normalizeRelatedKey(displayMedium)}`);
  }

  if (relatedArtworkKind(artwork) === "object") {
    const haystack = `${artwork.medium ?? ""} ${artwork.title} ${artwork.title_ko ?? ""}`;
    for (const category of OBJECT_CATEGORY_PATTERNS) {
      if (category.pattern.test(haystack)) {
        keys.add(`form:${category.key}`);
      }
    }
  }
  return keys;
}

function relatedMediumLabel(artwork: Artwork): string | null {
  const fromMedium = artworkTasteMedium(artwork)?.label ?? null;
  if (fromMedium) {
    return fromMedium;
  }

  const haystack = `${artwork.medium ?? ""} ${artwork.title} ${artwork.title_ko ?? ""}`.trim();
  if (!haystack) {
    return null;
  }
  return (
    artworkTasteMedium({
      ...artwork,
      medium: haystack,
    })?.label ?? null
  );
}

function sameCountry(left: Artwork, right: Artwork): boolean {
  const leftCountry = artworkDisplayCountry(left);
  const rightCountry = artworkDisplayCountry(right);
  return Boolean(leftCountry && rightCountry && leftCountry === rightCountry);
}

function sameMuseum(left: Artwork, right: Artwork): boolean {
  const leftMuseum = artworkMuseumName(left) ?? left.museum?.trim() ?? null;
  const rightMuseum = artworkMuseumName(right) ?? right.museum?.trim() ?? null;
  if (!leftMuseum || !rightMuseum) {
    return false;
  }
  return normalizeRelatedKey(leftMuseum) === normalizeRelatedKey(rightMuseum);
}

function parseArtworkYear(artwork: Artwork): number | null {
  const text = artwork.year_text?.trim();
  if (!text) {
    return null;
  }

  const years = [...text.matchAll(/\b(\d{3,4})\b/g)]
    .map((match) => Number(match[1]))
    .filter((year) => year >= 100 && year <= 2100);
  if (years.length === 0) {
    return null;
  }

  return Math.round(years.reduce((sum, year) => sum + year, 0) / years.length);
}

function artistIdentityKeys(
  artwork: Artwork,
  identifiableOnly = false,
): string[] {
  return uniqueArtistLookupNames(artwork)
    .map(normalizeArtistLookupKey)
    .filter((key) => key && (!identifiableOnly || !UNKNOWN_ARTIST_KEYS.has(key)));
}

function artistProfileIdentityKeys(profile: ArtistProfileLookupFields): string[] {
  return uniqueArtistProfileLookupNames(profile)
    .map(normalizeArtistLookupKey)
    .filter((key) => key && !UNKNOWN_ARTIST_KEYS.has(key));
}

function excludedRelatedArtworkIds(
  origin: Artwork,
  catalog: Artwork[],
  extraIds?: Iterable<string>,
): Set<string> {
  const groups = groupExactDiscoveryDuplicates([origin, ...catalog]);
  const originGroup = groups.find((group) =>
    group.some((item) => item.id === origin.id),
  );
  const ids = new Set((originGroup ?? [origin]).map((item) => item.id));
  for (const id of extraIds ?? []) {
    ids.add(id);
  }
  return ids;
}

function rankRelatedArtworks(artworks: Artwork[], limit: number): Artwork[] {
  return dedupeExactDiscoveryArtworks(artworks)
    .sort(compareRelatedCandidates)
    .slice(0, limit);
}

function compareRelatedCandidates(left: Artwork, right: Artwork): number {
  const imageGap =
    Number(Boolean(right.image_url?.trim())) - Number(Boolean(left.image_url?.trim()));
  if (imageGap !== 0) {
    return imageGap;
  }

  const richnessGap = relatedMetadataRichness(right) - relatedMetadataRichness(left);
  if (richnessGap !== 0) {
    return richnessGap;
  }

  return artworkDisplayTitle(left).localeCompare(artworkDisplayTitle(right), "ko");
}

function relatedMetadataRichness(artwork: Artwork): number {
  return [
    artwork.title_ko,
    artwork.artist_ko,
    artwork.year_text,
    artwork.movement,
    artwork.period,
    artwork.medium,
    artwork.museum,
    artwork.country,
  ].reduce((sum, field) => sum + (field?.trim() ? 1 : 0), 0);
}

function normalizeRelatedKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}
