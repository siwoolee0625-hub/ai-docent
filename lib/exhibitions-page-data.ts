import { cache } from "react";
import { parseArtworkRow, type Artwork } from "@/lib/artwork";
import { toExhibitionCardPayload, type Exhibition, type ExhibitionCardModel } from "@/lib/exhibition";
import {
  deriveSavedExhibitionAlerts,
  type ExhibitionAlert,
} from "@/lib/exhibition-alerts";
import {
  EXHIBITIONS_PAGE_REASON_LIMIT,
  recommendExhibitions,
  type ExhibitionRecommendation,
} from "@/lib/exhibition-recommendations";
import { exhibitionsInSavedOrder } from "@/lib/exhibition-saves";
import { loadSavedExhibitionIds } from "@/lib/exhibition-saves.server";
import { koreaTodayIso } from "@/lib/exhibitions";
import {
  exhibitionListNote,
  loadPublicExhibitionsCatalog,
  toExhibitionCardRecommendations,
  type ExhibitionCardRecommendation,
} from "@/lib/exhibitions-catalog";
import { timeServerLoad } from "@/lib/perf";
import { createClient, getRequestUser } from "@/lib/supabase/server";
import {
  listPublicExhibitions,
  listPublicExhibitionsByIds,
} from "@/lib/supabase-exhibitions";
import { getFavoriteIds, getFavorites, UserLibraryError } from "@/lib/user-library";

const TASTE_ARTWORK_COLUMNS =
  "id, title, artist, artist_ko, movement, period, country";

export type PersonalizedExhibitionsData = {
  recommended: ExhibitionCardRecommendation[];
  recommendedNote: string | null;
  savedExhibitionIds: string[];
};

export type SavedExhibitionExtrasData = {
  savedExhibitionIds: string[];
  extraSavedExhibitions: ExhibitionCardModel[];
  alerts: ExhibitionAlert[];
  today: string;
};

/**
 * Request-specific personalization. Cookie/session reads must finish before
 * `"use cache"` catalog work in this function.
 */
export const loadPersonalizedExhibitions = cache(
  async function loadPersonalizedExhibitions(): Promise<PersonalizedExhibitionsData> {
    return timeServerLoad("exhibitions personalized", async () => {
      const user = await getRequestUser();
      if (!user) {
        return publicRecommendedExhibitions([]);
      }

      const [favorites, savedExhibitionIds] = await Promise.all([
        timeServerLoad("exhibitions favorites", loadExhibitionTasteSignals),
        timeServerLoad("exhibitions saved ids", loadSavedExhibitionIds),
      ]);
      if (favorites.length === 0 && savedExhibitionIds.length === 0) {
        return publicRecommendedExhibitions(savedExhibitionIds);
      }

      const exhibitions = await listPublicExhibitions();
      const savedExhibitions = exhibitionsInSavedOrder(
        exhibitions,
        savedExhibitionIds,
      );

      let recommended: ExhibitionRecommendation[] = [];
      try {
        recommended = await timeServerLoad("exhibitions scoring", async () =>
          recommendExhibitions(favorites, exhibitions, {
            limit: EXHIBITIONS_PAGE_REASON_LIMIT,
            savedExhibitions,
          }),
        );
      } catch (error) {
        console.error("Exhibition page recommendation failed:", error);
        recommended = recommendExhibitions([], exhibitions, {
          limit: EXHIBITIONS_PAGE_REASON_LIMIT,
        });
      }

      return {
        recommended: toExhibitionCardRecommendations(recommended),
        recommendedNote: exhibitionListNote(recommended),
        savedExhibitionIds,
      };
    });
  },
);

/**
 * Saved-history extras + alerts. Cookie/session first, then catalog/extras.
 * Must not run on the first-card critical path.
 */
export const loadSavedExhibitionExtras = cache(
  async function loadSavedExhibitionExtras(): Promise<SavedExhibitionExtrasData> {
    return timeServerLoad("exhibitions saved extras", async () => {
      const user = await getRequestUser();
      if (!user) {
        return emptySavedExhibitionExtras();
      }

      const savedExhibitionIds = await loadSavedExhibitionIds();
      if (savedExhibitionIds.length === 0) {
        return emptySavedExhibitionExtras();
      }

      const catalog = await listPublicExhibitions();
      const extraSavedExhibitions = await loadMissingSavedExhibitions(
        catalog,
        savedExhibitionIds,
      );
      const today = koreaTodayIso();
      const alerts = deriveSavedExhibitionAlerts({
        savedExhibitionIds,
        exhibitions: [...catalog, ...extraSavedExhibitions],
        today,
      });
      return {
        savedExhibitionIds,
        extraSavedExhibitions: extraSavedExhibitions.map(toExhibitionCardPayload),
        alerts,
        today,
      };
    });
  },
);

async function publicRecommendedExhibitions(
  savedExhibitionIds: string[],
): Promise<PersonalizedExhibitionsData> {
  const catalog = await loadPublicExhibitionsCatalog();
  return {
    recommended: catalog.recommended,
    recommendedNote: catalog.recommendedNote,
    savedExhibitionIds,
  };
}

function emptySavedExhibitionExtras(): SavedExhibitionExtrasData {
  return {
    savedExhibitionIds: [],
    extraSavedExhibitions: [],
    alerts: [],
    today: koreaTodayIso(),
  };
}

async function loadMissingSavedExhibitions(
  catalog: Exhibition[],
  savedExhibitionIds: string[],
): Promise<Exhibition[]> {
  if (savedExhibitionIds.length === 0) {
    return [];
  }

  const catalogIds = new Set(catalog.map((exhibition) => exhibition.id));
  const missingIds = savedExhibitionIds.filter((id) => !catalogIds.has(id));
  if (missingIds.length === 0) {
    return [];
  }

  try {
    return await listPublicExhibitionsByIds(missingIds);
  } catch (error) {
    console.error("Saved exhibition extras failed:", error);
    return [];
  }
}

const loadExhibitionTasteSignals = cache(
  async function loadExhibitionTasteSignals(): Promise<Artwork[]> {
    try {
      const supabase = await createClient();
      const ids = await getFavoriteIds(supabase);
      if (ids.length === 0) {
        return [];
      }

      const { data, error } = await supabase
        .from("artworks")
        .select(TASTE_ARTWORK_COLUMNS)
        .in("id", ids);

      if (error) {
        console.error(
          "Exhibition taste signals slim select failed:",
          error.message,
        );
        return await getFavorites(supabase);
      }

      const byId = new Map<string, Artwork>();
      for (const row of Array.isArray(data) ? data : []) {
        const artwork = parseArtworkRow(row);
        if (artwork) {
          byId.set(artwork.id, artwork);
        }
      }

      return ids
        .map((id) => byId.get(id))
        .filter((artwork): artwork is Artwork => Boolean(artwork));
    } catch (error) {
      if (error instanceof UserLibraryError && error.code === "unauthenticated") {
        return [];
      }
      console.error("Exhibition taste signals failed:", error);
      return [];
    }
  },
);
