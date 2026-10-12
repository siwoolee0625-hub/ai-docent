import "server-only";

import {
  ARTWORK_CARD_SELECT_COLUMN_CANDIDATES,
  parseArtworkRow,
  type Artwork,
} from "@/lib/artwork";
import {
  buildArtTasteProfile,
  type ArtTasteProfile,
} from "@/lib/art-taste-profile";
import {
  recommendArtworks,
  RECOMMENDATION_MIN_FAVORITES,
  TASTE_RECOMMENDATION_LIMIT,
  type ArtworkRecommendation,
} from "@/lib/artwork-recommendations";
import {
  recommendExhibitions,
  type ExhibitionRecommendation,
} from "@/lib/exhibition-recommendations";
import { exhibitionsInSavedOrder } from "@/lib/exhibition-saves";
import { loadSavedExhibitionIds } from "@/lib/exhibition-saves.server";
import { assembleImageEligibleRecommendationPool } from "@/lib/korean-discovery-images";
import { timeServerLoad } from "@/lib/perf";
import { createClient, getRequestUser } from "@/lib/supabase/server";
import { listPublicExhibitions } from "@/lib/supabase-exhibitions";
import {
  listCatalogIndex,
  listRecommendationCandidates,
} from "@/lib/supabase-artworks";
import { loadTasteStarterStatus } from "@/lib/taste-starter.server";
import type { TasteStarterStatus } from "@/lib/taste-starter";
import { cache } from "react";

const TASTE_EXHIBITION_PROFILE_LIMIT = 3;

export type TasteFavoritesResult =
  | { favorites: Artwork[]; error: null }
  | { favorites: []; error: string };

/**
 * Request-scoped. Card columns are enough for taste scoring and the
 * artist row image. Docent prose stays off this path. Not `"use cache"`:
 * favorites belong to the signed-in user.
 */
export const loadTasteFavorites = cache(async function loadTasteFavorites(): Promise<TasteFavoritesResult> {
  return timeServerLoad("taste favorites", async () => {
    const supabase = await createClient();
    const user = await getRequestUser();
    if (!user) {
      return { favorites: [], error: "로그인이 필요해요." };
    }

    const { data, error } = await supabase
      .from("favorites")
      .select("artwork_id, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    if (error) {
      return {
        favorites: [],
        error: "저장한 작품을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.",
      };
    }

    const ids = uniqueIds(
      (data ?? [])
        .map((row) => asId(row.artwork_id))
        .filter((id): id is string => Boolean(id)),
    );
    const artworks = await timeServerLoad("taste favorite artworks", () =>
      loadFavoriteCards(supabase, ids),
    );
    if (!artworks) {
      return {
        favorites: [],
        error: "저장한 작품을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.",
      };
    }
    return { favorites: artworks, error: null };
  });
});

export const loadTasteProfile = cache(async function loadTasteProfile(): Promise<{
  profile: ArtTasteProfile | null;
  loadError: string | null;
  starterStatus: TasteStarterStatus | null;
}> {
  const [favoritesResult, starterStatus] = await Promise.all([
    loadTasteFavorites(),
    loadTasteStarterStatus(),
  ]);
  if (favoritesResult.error) {
    return { profile: null, loadError: favoritesResult.error, starterStatus };
  }
  const profile = buildArtTasteProfile(favoritesResult.favorites);
  return { profile, loadError: null, starterStatus };
});

export const loadTasteArtworkRecommendations = cache(
  async function loadTasteArtworkRecommendations(): Promise<ArtworkRecommendation[]> {
    const favoritesResult = await loadTasteFavorites();
    if (
      favoritesResult.error ||
      favoritesResult.favorites.length < RECOMMENDATION_MIN_FAVORITES
    ) {
      return [];
    }

    const favorites = favoritesResult.favorites;
    const catalog = await timeServerLoad("taste recommendation catalog", () =>
      loadRecommendationCatalog(favorites),
    );
    return recommendArtworks(favorites, catalog, {
      limit: TASTE_RECOMMENDATION_LIMIT * 3,
      reasonVariant: "home",
      preferenceSource: "taste-profile",
    });
  },
);

export const loadTasteExhibitionRecommendations = cache(
  async function loadTasteExhibitionRecommendations(): Promise<{
    items: ExhibitionRecommendation[];
    hasExhibitions: boolean;
  }> {
    const favoritesResult = await loadTasteFavorites();
    if (favoritesResult.error) {
      return { items: [], hasExhibitions: false };
    }

    const [savedExhibitionIds, exhibitions] = await Promise.all([
      loadSavedExhibitionIds(),
      timeServerLoad("taste exhibitions", () => loadExhibitions()),
    ]);
    const items = recommendExhibitions(favoritesResult.favorites, exhibitions, {
      limit: TASTE_EXHIBITION_PROFILE_LIMIT,
      savedExhibitions: exhibitionsInSavedOrder(exhibitions, savedExhibitionIds),
    });
    return { items, hasExhibitions: exhibitions.length > 0 };
  },
);

async function loadRecommendationCatalog(favorites: Artwork[]): Promise<Artwork[]> {
  const targeted = await listRecommendationCandidates(favorites, [], 80);
  const eligibleTargeted = assembleImageEligibleRecommendationPool(targeted);
  if (eligibleTargeted.length >= 12) {
    return eligibleTargeted;
  }
  const index = await listCatalogIndex();
  return assembleImageEligibleRecommendationPool(targeted, index);
}

async function loadExhibitions() {
  try {
    return await listPublicExhibitions();
  } catch {
    return [];
  }
}

async function loadFavoriteCards(
  supabase: Awaited<ReturnType<typeof createClient>>,
  ids: string[],
): Promise<Artwork[] | null> {
  if (ids.length === 0) {
    return [];
  }

  let data: unknown = null;
  for (const columns of ARTWORK_CARD_SELECT_COLUMN_CANDIDATES) {
    const result = await supabase.from("artworks").select(columns).in("id", ids);
    if (!result.error) {
      data = result.data;
      break;
    }
    if (!isMissingColumn(result.error)) {
      return null;
    }
  }

  if (!Array.isArray(data)) {
    return null;
  }

  const byId = new Map<string, Artwork>();
  for (const row of data) {
    const artwork = parseArtworkRow(row);
    if (artwork) {
      byId.set(artwork.id, artwork);
    }
  }

  return ids
    .map((id) => byId.get(id))
    .filter((artwork): artwork is Artwork => Boolean(artwork));
}

function uniqueIds(ids: string[]) {
  return [...new Set(ids)];
}

function asId(value: unknown) {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function isMissingColumn(error: { message?: string; code?: string }) {
  const message = error.message?.toLowerCase() ?? "";
  return error.code === "42703" || message.includes("column");
}
