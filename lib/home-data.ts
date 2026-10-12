import { cacheLife } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { cache } from "react";
import type { Artwork } from "@/lib/artwork";
import {
  HOME_RECOMMENDATION_LIMIT,
  RECOMMENDATION_MIN_FAVORITES,
} from "@/lib/artwork-recommendations";
import { selectDailyArtworkSequence } from "@/lib/daily-artwork";
import { isDemoModeServer } from "@/lib/demo-mode.server";
import { koreaTodayIso } from "@/lib/exhibitions";
import {
  pickHomeHighlight,
  pickHomeSpotlight,
  type HomeHighlightSection,
} from "@/lib/home-feed";
import { timeServerLoad } from "@/lib/perf";
import {
  ARTWORKS_UNAVAILABLE_MESSAGE,
  ArtworkStoreError,
  listExploreCatalogIndex,
  listHomeArtworkCandidates,
  listRecommendationCandidates,
} from "@/lib/supabase-artworks";
import { createClient } from "@/lib/supabase/server";
import { getFavorites, UserLibraryError } from "@/lib/user-library";

export const loadHomeFavorites = cache(async function loadHomeFavorites(): Promise<
  Artwork[]
> {
  try {
    if (await isDemoModeServer()) {
      return [];
    }
    const supabase = await createClient();
    return await getFavorites(supabase);
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof UserLibraryError && error.code === "unauthenticated") {
      return [];
    }
    return [];
  }
});

export const loadHomeSpotlightArtwork = cache(
  async function loadHomeSpotlightArtwork(): Promise<
    { ok: true; artwork: Artwork | null } | { ok: false; message: string }
  > {
    try {
      const candidates = await listHomeArtworkCandidates();
      return { ok: true, artwork: pickHomeSpotlight(candidates) };
    } catch (error) {
      unstable_rethrow(error);
      const message =
        error instanceof ArtworkStoreError
          ? error.message
          : ARTWORKS_UNAVAILABLE_MESSAGE;
      return { ok: false, message };
    }
  },
);

/**
 * Shared Today's Artwork sequence for one Korean date.
 * The eligible pool is still the Explore catalog filtered to confirmed
 * Korean titles, with the 30-day gap applied by selectDailyArtworkSequence.
 * The date is part of the cache key, and the result is the same for every
 * user, so this entry never stores a personalized recommendation.
 */
async function loadSharedDailyArtworkSequence(
  dateIso: string,
): Promise<Artwork[]> {
  "use cache";
  cacheLife("hours");
  const candidates = await listExploreCatalogIndex();
  return timeServerLoad("daily artwork sequence", async () =>
    selectDailyArtworkSequence(candidates, dateIso),
  );
}

/**
 * Normal-app Today's artwork. Repeat visits read the cached sequence for
 * the Korean date instead of scanning the catalog again.
 */
export const loadDailyHomeArtwork = cache(
  async function loadDailyHomeArtwork(): Promise<
    | { ok: true; artwork: Artwork | null; artworks: Artwork[] }
    | { ok: false; message: string }
  > {
    try {
      const artworks = await loadSharedDailyArtworkSequence(koreaTodayIso());
      return {
        ok: true,
        artwork: artworks[0] ?? null,
        artworks,
      };
    } catch (error) {
      unstable_rethrow(error);
      const message =
        error instanceof ArtworkStoreError
          ? error.message
          : ARTWORKS_UNAVAILABLE_MESSAGE;
      return { ok: false, message };
    }
  },
);

export const loadHomeHighlightSection = cache(
  async function loadHomeHighlightSection(): Promise<
    | { ok: true; highlight: HomeHighlightSection | null }
    | { ok: false; message: string }
  > {
    try {
      const highlight = await timeServerLoad("home recommendations", async () => {
        const favorites = await loadHomeFavorites();
        const publicCandidates = await listHomeArtworkCandidates();
        const spotlightResult = await loadHomeSpotlightArtwork();
        const spotlight =
          spotlightResult.ok ? spotlightResult.artwork : null;
        const usedIds = new Set(spotlight ? [spotlight.id] : []);
        let catalog = publicCandidates;
        if (favorites.length >= RECOMMENDATION_MIN_FAVORITES) {
          const targeted = await listRecommendationCandidates(
            favorites,
            usedIds,
            HOME_RECOMMENDATION_LIMIT * 8,
          );
          catalog = mergeById(publicCandidates, targeted);
        }
        return pickHomeHighlight(catalog, favorites, usedIds);
      });
      return { ok: true, highlight };
    } catch (error) {
      unstable_rethrow(error);
      const message =
        error instanceof ArtworkStoreError
          ? error.message
          : ARTWORKS_UNAVAILABLE_MESSAGE;
      return { ok: false, message };
    }
  },
);

function mergeById(primary: Artwork[], extra: Artwork[]): Artwork[] {
  const seen = new Set(primary.map((artwork) => artwork.id));
  const merged = [...primary];
  for (const artwork of extra) {
    if (seen.has(artwork.id)) {
      continue;
    }
    seen.add(artwork.id);
    merged.push(artwork);
  }
  return merged;
}
