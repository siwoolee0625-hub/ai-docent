import { artworkDisplayTitle, type Artwork } from "@/lib/artwork";
import {
  artworkHasUsableImage,
  hasUsableArtworkImage,
} from "@/lib/artwork-discovery";
import { hasRenderableCardImage } from "@/lib/artwork-image";
import { artworkKoreanPeriodFilterBucket } from "@/lib/korean-explore-period";
import { classifyArtworkMuseumRegion } from "@/lib/museum-region";
import { KOREAN_DISCOVERY_EXCLUDED_IDS } from "@/data/korean-discovery-excluded-ids";

/**
 * Shown above Korean 근현대 Explore results when knowledge (image-restricted)
 * works are listed. Image-card rails stay separate.
 */
export const KOREAN_MODERN_IMAGE_NOTICE =
  "일부 근현대 작품은 저작권 및 이미지 이용 조건에 따라 작품 이미지를 제공하지 않습니다. 작품 정보와 해설은 확인할 수 있습니다.";

/** Compact label on knowledge cards / list rows. */
export const ARTWORK_IMAGE_UNAVAILABLE_LABEL = "작품 이미지 미제공";

/** Longer notice for knowledge cards and detail heroes. */
export const ARTWORK_IMAGE_UNAVAILABLE_DETAIL =
  "저작권 및 이미지 이용 조건에 따라 작품 이미지는 제공하지 않습니다.";

/** Shown for other Korean image-restricted knowledge rows (search). */
export const KOREAN_IMAGE_RESTRICTED_NOTICE =
  "일부 작품은 저작권 및 이미지 이용 조건에 따라 작품 이미지를 제공하지 않습니다. 작품 정보와 해설은 확인할 수 있습니다.";

/**
 * Normal-app card eligibility.
 * Blank and unresolved image-less rows fail artworkHasUsableImage.
 * Nonblank Korean URLs that returned an HTTP error, HTML, or unclear license
 * are listed in KOREAN_DISCOVERY_EXCLUDED_IDS.
 */
export function isDiscoveryCardArtwork(artwork: Artwork): boolean {
  if (KOREAN_DISCOVERY_EXCLUDED_IDS.has(artwork.id)) {
    return false;
  }
  return artworkHasUsableImage(artwork);
}

/**
 * IMAGE-CARD eligibility (Explore visual grid, Today's Artwork, Taste Starter,
 * Home /taste visual recommendation rails).
 * Requires a nonblank stored image_url, discovery eligibility, and a
 * non-AIC HTTP candidate that can actually render.
 */
export function isExploreGridArtwork(artwork: Artwork): boolean {
  return (
    hasUsableArtworkImage(artwork) &&
    isDiscoveryCardArtwork(artwork) &&
    hasRenderableCardImage(artwork)
  );
}

/** Alias: visual recommendation / daily / starter surfaces. */
export function isVisualRecommendationEligible(artwork: Artwork): boolean {
  return isExploreGridArtwork(artwork);
}

/**
 * Knowledge row for Korean 근현대 Explore.
 * Metadata may exist without a reusable image.
 */
export function isImageRestrictedKoreanModernArtwork(artwork: Artwork): boolean {
  if (isExploreGridArtwork(artwork)) {
    return false;
  }
  if (artworkKoreanPeriodFilterBucket(artwork) !== "근현대") {
    return false;
  }
  return artworkDisplayTitle(artwork).trim().length > 0;
}

/**
 * Korean knowledge/search eligibility (any domestic period).
 * Does not require a reusable image. Detail pages stay open.
 */
export function isKoreanImageRestrictedKnowledgeArtwork(
  artwork: Artwork,
): boolean {
  if (isExploreGridArtwork(artwork)) {
    return false;
  }
  if (classifyArtworkMuseumRegion(artwork, new Map()) !== "korea") {
    return false;
  }
  return artworkDisplayTitle(artwork).trim().length > 0;
}

/**
 * Split artist catalog works into Explore-aligned surfaces.
 * Visual cards use isExploreGridArtwork only; remaining titled works stay
 * available as knowledge/text rows (catalog membership unchanged).
 */
export function partitionArtistCatalogWorks(artworks: readonly Artwork[]): {
  visualWorks: Artwork[];
  knowledgeWorks: Artwork[];
} {
  const visualWorks: Artwork[] = [];
  const knowledgeWorks: Artwork[] = [];

  for (const artwork of artworks) {
    if (isExploreGridArtwork(artwork)) {
      visualWorks.push(artwork);
      continue;
    }
    if (artworkDisplayTitle(artwork).trim().length > 0) {
      knowledgeWorks.push(artwork);
    }
  }

  return { visualWorks, knowledgeWorks };
}

/**
 * Visual recommendation pool (Home + /taste).
 * Eligibility runs before scoring/ranking/limits so blank, AIC-only, or
 * non-renderable URLs cannot take a slot from the next eligible work.
 */
export function assembleImageEligibleRecommendationPool(
  targeted: readonly Artwork[],
  broaderCatalog: readonly Artwork[] = [],
  minimumTargeted = 12,
): Artwork[] {
  const eligibleTargeted = targeted.filter(isVisualRecommendationEligible);
  if (eligibleTargeted.length >= minimumTargeted) {
    return eligibleTargeted;
  }

  const seen = new Set(eligibleTargeted.map((artwork) => artwork.id));
  const merged = [...eligibleTargeted];
  for (const artwork of broaderCatalog) {
    if (seen.has(artwork.id) || !isVisualRecommendationEligible(artwork)) {
      continue;
    }
    seen.add(artwork.id);
    merged.push(artwork);
  }
  return merged;
}
