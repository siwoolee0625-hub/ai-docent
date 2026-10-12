import {
  toExhibitionCardPayload,
  type ExhibitionCardModel,
} from "@/lib/exhibition";
import {
  EXHIBITIONS_PAGE_REASON_LIMIT,
  exhibitionRecommendationSubtitle,
  recommendExhibitions,
  recommendationSignalsUsed,
  type ExhibitionRecommendation,
} from "@/lib/exhibition-recommendations";
import { koreaTodayIso, partitionExhibitions } from "@/lib/exhibitions";
import { timeServerLoad } from "@/lib/perf";
import { listPublicExhibitions } from "@/lib/supabase-exhibitions";
import { cacheLife } from "next/cache";

export type ExhibitionCardRecommendation = {
  exhibition: ExhibitionCardModel;
  reason: string | null;
  personalized: boolean;
};

export type PublicExhibitionsCatalog = {
  recommended: ExhibitionCardRecommendation[];
  recommendedNote: string | null;
  current: ExhibitionCardModel[];
  upcoming: ExhibitionCardModel[];
  today: string;
};

export function toExhibitionCardRecommendations(
  items: ExhibitionRecommendation[],
): ExhibitionCardRecommendation[] {
  return items.map((item) => ({
    exhibition: toExhibitionCardPayload(item.exhibition),
    reason: item.personalized ? item.reason : null,
    personalized: item.personalized,
  }));
}

export function exhibitionListNote(
  items: ExhibitionRecommendation[],
): string | null {
  if (items.length === 0) {
    return null;
  }
  return exhibitionRecommendationSubtitle(recommendationSignalsUsed(items));
}

/** Public/cacheable catalog cards. No cookies/session. */
export async function loadPublicExhibitionsCatalog(): Promise<PublicExhibitionsCatalog> {
  "use cache";
  cacheLife("hours");
  return timeServerLoad("exhibitions public catalog", async () => {
    const exhibitions = await listPublicExhibitions();
    const today = koreaTodayIso();
    const { current, upcoming } = partitionExhibitions(exhibitions, today);
    const recommended = recommendExhibitions([], exhibitions, {
      limit: EXHIBITIONS_PAGE_REASON_LIMIT,
    });
    return {
      recommended: toExhibitionCardRecommendations(recommended),
      recommendedNote: exhibitionListNote(recommended),
      current: current.map(toExhibitionCardPayload),
      upcoming: upcoming.map(toExhibitionCardPayload),
      today,
    };
  });
}
