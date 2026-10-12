import {
  artworkDisplayArtist,
  artworkDisplayTitle,
  type Artwork,
} from "@/lib/artwork";
import {
  artworkHasUsableImage,
  hasUsableArtworkImage,
  pickFamousExploreArtworks,
} from "@/lib/artwork-discovery";
import type { ArtworkRecommendation } from "@/lib/artwork-recommendations";
import type { ArtTasteProfile } from "@/lib/art-taste-profile";

export const PERSONALIZED_HOME_RECOMMENDATION_LIMIT = 6;
export const PERSONALIZED_HOME_RECOMMENDATION_CANDIDATE_LIMIT = 8;
export const PERSONALIZED_HOME_DISCOVERY_LIMIT = 3;
export const PERSONALIZED_HOME_DISCOVERY_CANDIDATE_LIMIT = 6;
export const PERSONALIZED_HOME_RECENT_ID_LIMIT = 6;
export const PERSONALIZED_HOME_RECENT_DISPLAY_LIMIT = 4;

export const PERSONALIZED_HOME_FALLBACK_COPY =
  "작품을 저장하면 취향에 맞는 작품을 추천해드려요.";

export type PersonalizedHomeHero = {
  title: string;
  description: string;
};

export function buildPersonalizedHomeHero(
  profile: ArtTasteProfile,
): PersonalizedHomeHero {
  const title = "오늘은 어떤 작품을 만나볼까요?";
  if (!profile.ready) {
    return {
      title,
      description: PERSONALIZED_HOME_FALLBACK_COPY,
    };
  }

  const description =
    profile.summaries.artist ??
    profile.summaries.movement ??
    profile.summaries.period ??
    profile.headerSummary;

  return { title, description };
}

export function homeRecommendationCandidates(artworks: Artwork[]): Artwork[] {
  return artworks.filter(hasUsableArtworkImage);
}

export function pickTodayDiscovery(
  catalog: Artwork[],
  excludeIds: Iterable<string>,
  limit = PERSONALIZED_HOME_DISCOVERY_LIMIT,
): Artwork[] {
  if (limit <= 0) {
    return [];
  }

  const excluded = new Set(excludeIds);
  const famous = pickFamousExploreArtworks(catalog, Math.max(limit * 4, 12));
  const preferred = famous.filter((artwork) =>
    isDiscoveryCandidate(artwork, excluded),
  );
  const picked: Artwork[] = [];
  const seen = new Set<string>();

  for (const artwork of [
    ...sortDiscoveryCandidates(preferred),
    ...sortDiscoveryCandidates(
      catalog.filter((artwork) => isDiscoveryCandidate(artwork, excluded)),
    ),
  ]) {
    if (picked.length >= limit) {
      break;
    }
    if (seen.has(artwork.id)) {
      continue;
    }
    seen.add(artwork.id);
    picked.push(artwork);
  }

  return picked;
}

function isDiscoveryCandidate(
  artwork: Artwork,
  excluded: Set<string>,
): boolean {
  if (
    excluded.has(artwork.id) ||
    !hasUsableArtworkImage(artwork) ||
    !artworkHasUsableImage(artwork)
  ) {
    return false;
  }
  if (!artworkDisplayTitle(artwork).trim()) {
    return false;
  }
  return artworkDisplayArtist(artwork).trim().length > 0;
}

function sortDiscoveryCandidates(artworks: Artwork[]): Artwork[] {
  return [...artworks].sort((left, right) => {
    const scoreDiff = discoveryMetadataScore(right) - discoveryMetadataScore(left);
    if (scoreDiff !== 0) {
      return scoreDiff;
    }
    return artworkDisplayTitle(left).localeCompare(
      artworkDisplayTitle(right),
      "ko",
    );
  });
}

function discoveryMetadataScore(artwork: Artwork): number {
  let score = 0;
  if (artworkHasUsableImage(artwork)) {
    score += 5;
  }
  if (artwork.title_ko?.trim()) {
    score += 2;
  }
  if (artwork.artist_ko?.trim()) {
    score += 2;
  }
  if (artwork.movement?.trim()) {
    score += 1;
  }
  if (artwork.period?.trim()) {
    score += 1;
  }
  if (artwork.year_text?.trim()) {
    score += 1;
  }
  if (artwork.short_description_ko?.trim() || artwork.short_description?.trim()) {
    score += 1;
  }
  return score;
}

export function recommendationExcludeIds(
  recommendations: ArtworkRecommendation[],
): Set<string> {
  return new Set(recommendations.map((item) => item.artwork.id));
}
