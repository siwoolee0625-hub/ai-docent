import type { Artwork } from "@/lib/artwork";
import { isExploreGridArtwork } from "@/lib/korean-discovery-images";

export const ARTWORK_VIEWS_MAX = 20;
export const ARTWORK_VIEWS_HOME_LIMIT = 6;

export function orderArtworksByIds(
  artworks: readonly Artwork[],
  ids: readonly string[],
): Artwork[] {
  const byId = new Map(artworks.map((artwork) => [artwork.id, artwork]));
  const seen = new Set<string>();
  const ordered: Artwork[] = [];

  for (const id of ids) {
    if (!id || seen.has(id)) {
      continue;
    }
    const artwork = byId.get(id);
    if (!artwork) {
      continue;
    }
    seen.add(id);
    ordered.push(artwork);
  }

  return ordered;
}

/**
 * Home `최근 본 작품` visual rail.
 * Applies isExploreGridArtwork before the display limit so image-less
 * history entries do not consume a card slot.
 */
export function selectHomeRecentlyViewedVisualArtworks(
  artworks: readonly Artwork[],
  limit = ARTWORK_VIEWS_HOME_LIMIT,
): Artwork[] {
  const safeLimit = Math.max(0, limit);
  if (safeLimit === 0) {
    return [];
  }
  return artworks.filter(isExploreGridArtwork).slice(0, safeLimit);
}
