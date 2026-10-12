import { unstable_rethrow } from "next/navigation";
import { cache } from "react";
import type { Artwork } from "@/lib/artwork";
import {
  HOME_RECOMMENDATION_LIMIT,
  RECOMMENDATION_MIN_FAVORITES,
  recommendArtworks,
  type ArtworkRecommendation,
} from "@/lib/artwork-recommendations";
import type { ExhibitionRecommendation } from "@/lib/exhibition-recommendations";
import {
  PERSONALIZED_HOME_EXHIBITION_LIMIT,
  pickPersonalizedHomeExhibitions,
} from "@/lib/exhibition-recommendations";
import { loadHomeFavorites } from "@/lib/home-data";
import {
  assembleImageEligibleRecommendationPool,
} from "@/lib/korean-discovery-images";
import { timeServerLoad } from "@/lib/perf";
import { exhibitionsInSavedOrder } from "@/lib/exhibition-saves";
import { loadSavedExhibitionIds } from "@/lib/exhibition-saves.server";
import {
  homeRecommendationCandidates,
  pickTodayDiscovery,
  PERSONALIZED_HOME_DISCOVERY_CANDIDATE_LIMIT,
  PERSONALIZED_HOME_RECOMMENDATION_CANDIDATE_LIMIT,
  recommendationExcludeIds,
} from "@/lib/personalized-home";
import {
  ARTWORKS_UNAVAILABLE_MESSAGE,
  ArtworkStoreError,
  listHomeArtworkCandidates,
  listRecommendationCandidates,
} from "@/lib/supabase-artworks";
import {
  EXHIBITIONS_UNAVAILABLE_MESSAGE,
  ExhibitionStoreError,
  listPersonalizedHomeExhibitions,
} from "@/lib/supabase-exhibitions";
import { buildArtTasteProfile, type ArtTasteProfile } from "@/lib/art-taste-profile";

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

export type PersonalizedHomeArtworksResult =
  | {
      ok: true;
      profile: ArtTasteProfile;
      recommendations: ArtworkRecommendation[];
      discovery: Artwork[];
    }
  | { ok: false; message: string };

export type PersonalizedHomeExhibitionsResult =
  | { ok: true; items: ExhibitionRecommendation[] }
  | { ok: false; message: string };

export const loadPersonalizedHomeArtworks = cache(
  async function loadPersonalizedHomeArtworks(): Promise<PersonalizedHomeArtworksResult> {
    try {
      return await timeServerLoad("personalized home artworks", async () => {
        // Session reads (cookies) must finish before `"use cache"` catalog
        // work. Running them in Promise.all can make Next.js treat cookies()
        // as inside the cache fill and fail the whole /home page.
        const favorites = await loadHomeFavorites();
        // Same image-card gate as /taste (isExploreGridArtwork via pool helper).
        const publicCandidates = assembleImageEligibleRecommendationPool(
          homeRecommendationCandidates(await listHomeArtworkCandidates()),
        );

        let catalog = publicCandidates;
        if (favorites.length >= RECOMMENDATION_MIN_FAVORITES) {
          try {
            const targeted = assembleImageEligibleRecommendationPool(
              homeRecommendationCandidates(
                await listRecommendationCandidates(
                  favorites,
                  [],
                  HOME_RECOMMENDATION_LIMIT * 8,
                ),
              ),
            );
            // Preserve Home union order: public pool first, then targeted fills.
            catalog = mergeById(publicCandidates, targeted);
          } catch {
            catalog = publicCandidates;
          }
        }

        const recommendations = recommendArtworks(favorites, catalog, {
          limit: PERSONALIZED_HOME_RECOMMENDATION_CANDIDATE_LIMIT,
          reasonVariant: "home",
          preferenceSource: "taste-profile",
        });
        const excludeFromDiscovery = recommendationExcludeIds(recommendations);
        for (const favorite of favorites) {
          excludeFromDiscovery.add(favorite.id);
        }
        const discovery = pickTodayDiscovery(
          publicCandidates,
          excludeFromDiscovery,
          PERSONALIZED_HOME_DISCOVERY_CANDIDATE_LIMIT,
        );

        return {
          ok: true as const,
          profile: buildArtTasteProfile(favorites),
          recommendations,
          discovery,
        };
      });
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

export const loadPersonalizedHomeExhibitions = cache(
  async function loadPersonalizedHomeExhibitionsResult(): Promise<PersonalizedHomeExhibitionsResult> {
    try {
      const [favorites, savedExhibitionIds] = await Promise.all([
        loadHomeFavorites(),
        loadSavedExhibitionIds(),
      ]);
      const exhibitions = await listPersonalizedHomeExhibitions();
      return {
        ok: true,
        items: pickPersonalizedHomeExhibitions(favorites, exhibitions, {
          limit: PERSONALIZED_HOME_EXHIBITION_LIMIT,
          savedExhibitions: exhibitionsInSavedOrder(
            exhibitions,
            savedExhibitionIds,
          ),
        }),
      };
    } catch (error) {
      const message =
        error instanceof ExhibitionStoreError
          ? error.message
          : EXHIBITIONS_UNAVAILABLE_MESSAGE;
      return { ok: false, message };
    }
  },
);
