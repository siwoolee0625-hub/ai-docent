import { PERIOD_FILTER_ALL } from "@/lib/artwork-period-filter";
import type { Artwork } from "@/lib/artwork";
import type { MuseumScope } from "@/lib/museum-region";

export const EXPLORE_PAGE_SIZE = 24;

export type ExploreFilterState = {
  query: string;
  museumScope: MuseumScope;
  museum: string;
  movement: string;
  period: string;
};

export type ExploreFilterMeta = {
  koreaMuseums: string[];
  overseasMuseums: string[];
  movements: string[];
  /** Period labels that have at least one image-backed work in that region. Includes 전체. Korean 근현대 may also appear when only image-restricted works exist. */
  koreaPeriods: string[];
  overseasPeriods: string[];
};

export type ExplorePageResult = {
  artworks: Artwork[];
  total: number;
  famous: Artwork[];
  korean: Artwork[];
  /** True when any search hit matches a title, not only the current page. */
  hasTitleMatch: boolean;
  /** Image-restricted Korean modern works. Not visual cards. */
  knowledgeArtworks: Artwork[];
  /** Set when those works are the only thing to show for this query. */
  knowledgeNotice: string | null;
};

export function isExploreBrowsing(filters: ExploreFilterState): boolean {
  return (
    filters.query.trim().length === 0 &&
    filters.museumScope === "전체" &&
    filters.museum === "전체" &&
    filters.movement === "전체" &&
    filters.period === PERIOD_FILTER_ALL
  );
}

export function defaultExploreFilters(
  museumScope: MuseumScope = "전체",
): ExploreFilterState {
  return {
    query: "",
    museumScope,
    museum: "전체",
    movement: "전체",
    period: PERIOD_FILTER_ALL,
  };
}
