import type { Artwork } from "@/lib/artwork";
import {
  artworkHasUsableImage,
  pickFamousExploreArtworks,
  prepareDiscoveryArtworks,
} from "@/lib/artwork-discovery";
import {
  HOME_RECOMMENDATION_LIMIT,
  recommendArtworks,
} from "@/lib/artwork-recommendations";

export const HOME_HIGHLIGHT_LIMIT = HOME_RECOMMENDATION_LIMIT;
export const HOME_HIGHLIGHT_DISPLAY_LIMIT = 3;
export const HOME_HIGHLIGHT_CANDIDATE_LIMIT = HOME_HIGHLIGHT_LIMIT * 2;
export const HOME_EXHIBITION_DISPLAY_LIMIT = 2;

export type HomeHighlightKind = "personalized" | "famous" | "catalog";

export type HomeArtworkItem = {
  artwork: Artwork;
  reason?: string | null;
};

export type HomeHighlightSection = {
  kind: HomeHighlightKind;
  title: string;
  href: string;
  linkLabel: string;
  items: HomeArtworkItem[];
};

export type HomeFeedArtworks = {
  spotlight: Artwork | null;
  highlight: HomeHighlightSection | null;
};

export function buildHomeFeedArtworks(
  catalog: Artwork[],
  favorites: Artwork[],
): HomeFeedArtworks {
  const discovery = prepareDiscoveryArtworks(catalog);
  const spotlight = pickHomeSpotlight(discovery);
  const usedIds = new Set(spotlight ? [spotlight.id] : []);
  const highlight = pickHomeHighlight(discovery, favorites, usedIds);

  return { spotlight, highlight };
}

export function pickHomeSpotlight(catalog: Artwork[]): Artwork | null {
  const famous = pickFamousExploreArtworks(catalog, HOME_HIGHLIGHT_CANDIDATE_LIMIT);
  const famousWithImage = famous.find(artworkHasUsableImage);
  if (famousWithImage) {
    return famousWithImage;
  }
  if (famous[0]) {
    return famous[0];
  }

  const catalogWithImage = catalog.find(artworkHasUsableImage);
  return catalogWithImage ?? catalog[0] ?? null;
}

export function pickHomeHighlight(
  catalog: Artwork[],
  favorites: Artwork[],
  usedIds: Set<string>,
): HomeHighlightSection | null {
  const recommendations = recommendArtworks(favorites, catalog, {
    limit: HOME_HIGHLIGHT_CANDIDATE_LIMIT,
    excludeIds: usedIds,
  });

  if (recommendations.length > 0) {
    return {
      kind: "personalized",
      title: "취향에 맞는 작품",
      href: "/taste",
      linkLabel: "더보기",
      items: recommendations.map((item) => ({
        artwork: item.artwork,
        reason: item.reason,
      })),
    };
  }

  const famous = withoutIds(
    pickFamousExploreArtworks(catalog, HOME_HIGHLIGHT_CANDIDATE_LIMIT),
    usedIds,
  );
  if (famous.length > 0) {
    return {
      kind: "famous",
      title: "많이 알려진 작품",
      href: "/explore",
      linkLabel: "더보기",
      items: famous.map((artwork) => ({ artwork })),
    };
  }

  const fallback = withoutIds(catalog, usedIds).slice(
    0,
    HOME_HIGHLIGHT_CANDIDATE_LIMIT,
  );
  if (fallback.length === 0) {
    return null;
  }

  return {
    kind: "catalog",
    title: "많이 알려진 작품",
    href: "/explore",
    linkLabel: "더보기",
    items: fallback.map((artwork) => ({ artwork })),
  };
}

function withoutIds(artworks: Artwork[], ids: Set<string>): Artwork[] {
  return artworks.filter((artwork) => !ids.has(artwork.id));
}
