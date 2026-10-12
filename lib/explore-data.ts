import { toExploreCardPayload } from "@/lib/artwork";
import {
  artworkHasUsableImage,
  dedupeExactDiscoveryArtworks,
  prepareExploreCatalog,
  rankArtworksKoreanFirst,
} from "@/lib/artwork-discovery";
import {
  type ExploreFilterMeta,
  type ExploreFilterState,
  type ExplorePageResult,
  EXPLORE_PAGE_SIZE,
} from "@/lib/explore-query";
import {
  isExploreGridArtwork,
  isImageRestrictedKoreanModernArtwork,
  isKoreanImageRestrictedKnowledgeArtwork,
  KOREAN_IMAGE_RESTRICTED_NOTICE,
  KOREAN_MODERN_IMAGE_NOTICE,
} from "@/lib/korean-discovery-images";
import { timeServerLoad } from "@/lib/perf";
import {
  listExploreCatalogIndex,
  listPublicArtistProfilesForSearch,
} from "@/lib/supabase-artworks";
import {
  buildExploreIndexedCatalog,
  filterExploreIndexedArtworks,
  type ExploreIndexedCatalog,
} from "@/lib/explore-index";
import {
  ARTWORK_SEARCH_RANK,
  buildExploreArtistSearchIndex,
  buildExploreArtworkSearchIndex,
  searchExploreArtworks,
  type ExploreArtistSearchItem,
} from "@/lib/explore-search";
import type { ExploreLocationScope } from "@/lib/museum-region";
import { cacheLife } from "next/cache";

export type { ExploreFilterMeta, ExploreFilterState, ExplorePageResult };
export { EXPLORE_PAGE_SIZE, defaultExploreFilters, isExploreBrowsing } from "@/lib/explore-query";

export async function getExploreFilterMeta(): Promise<ExploreFilterMeta> {
  "use cache";
  cacheLife("hours");
  const catalog = await getExploreBrowseCatalog();
  return catalog.filterMeta;
}

export async function getExploreIndexedCatalog(): Promise<ExploreIndexedCatalog> {
  "use cache";
  cacheLife("hours");
  return timeServerLoad("explore indexed catalog", async () => {
    const index = await listExploreCatalogIndex();
    const unique = rankArtworksKoreanFirst(
      dedupeExactDiscoveryArtworks(index.filter(artworkHasUsableImage)),
    );
    return buildExploreIndexedCatalog(unique);
  });
}

export async function getExploreBrowseCatalog(): Promise<ExploreIndexedCatalog> {
  "use cache";
  cacheLife("hours");
  return timeServerLoad("explore browse catalog", async () => {
    const index = await listExploreCatalogIndex();
    return buildExploreIndexedCatalog(prepareExploreCatalog(index), {
      keepImagelessKoreanModernPeriod: true,
    });
  });
}

export async function getExploreArtistSearchIndex(): Promise<
  ExploreArtistSearchItem[]
> {
  "use cache";
  cacheLife("hours");
  return timeServerLoad("explore artist search index", async () => {
    const profiles = await listPublicArtistProfilesForSearch();
    return buildExploreArtistSearchIndex(profiles);
  });
}

export async function queryExplorePage(
  filters: ExploreFilterState,
  offset = 0,
  limit = EXPLORE_PAGE_SIZE,
): Promise<ExplorePageResult> {
  "use cache";
  cacheLife("hours");
  const safeOffset = Number.isFinite(offset) && offset > 0 ? Math.floor(offset) : 0;
  const safeLimit =
    Number.isFinite(limit) && limit > 0
      ? Math.min(Math.floor(limit), EXPLORE_PAGE_SIZE)
      : EXPLORE_PAGE_SIZE;
  return timeServerLoad(
    safeOffset === 0 ? "explore initial query" : "explore page query",
    async () => {
      const catalog = await getExploreBrowseCatalog();
      const query = filters.query.trim();
      const searched = query
        ? searchExploreArtworks(
            buildExploreArtworkSearchIndex(catalog.items),
            query,
          )
        : null;
      const browsed = searched
        ? null
        : filterExploreIndexedArtworks(catalog.items, {
            query: "",
            location: exploreLocation(filters.museumScope),
            museum: filters.museum,
            movement: filters.movement,
            period: filters.period,
          });
      const visualSource = searched
        ? searched
            .filter((hit) => isExploreGridArtwork(hit.artwork))
            .map((hit) => hit.artwork)
        : (browsed ?? []).filter(isExploreGridArtwork);
      const browsingKoreanModern =
        !searched &&
        filters.period === "근현대" &&
        exploreLocation(filters.museumScope) === "국내";
      const knowledgeSource = searched
        ? searched
            .filter((hit) =>
              isKoreanImageRestrictedKnowledgeArtwork(hit.artwork),
            )
            .map((hit) => hit.artwork)
        : browsingKoreanModern
          ? (browsed ?? []).filter(isImageRestrictedKoreanModernArtwork)
          : [];
      // 근현대: always expose verified knowledge works, even when some
      // image-backed cards exist. Other periods keep visual-only browse.
      const showKnowledge =
        knowledgeSource.length > 0 &&
        (searched != null || browsingKoreanModern || visualSource.length === 0);
      const knowledge = showKnowledge ? knowledgeSource : [];
      const knowledgeHasModern = knowledge.some(
        isImageRestrictedKoreanModernArtwork,
      );
      return {
        artworks: visualSource
          .slice(safeOffset, safeOffset + safeLimit)
          .map(toExploreCardPayload),
        // Pagination is visual-only. Knowledge rows are attached on offset 0.
        total: visualSource.length,
        famous: [],
        korean: [],
        hasTitleMatch: searched
          ? searched.some(
              (hit) =>
                (isExploreGridArtwork(hit.artwork) ||
                  isKoreanImageRestrictedKnowledgeArtwork(hit.artwork)) &&
                hit.rank <= ARTWORK_SEARCH_RANK.titleSubstring,
            )
          : false,
        knowledgeArtworks:
          safeOffset === 0 ? knowledge.map(toExploreCardPayload) : [],
        knowledgeNotice:
          safeOffset === 0 && knowledge.length > 0
            ? browsingKoreanModern || knowledgeHasModern
              ? KOREAN_MODERN_IMAGE_NOTICE
              : KOREAN_IMAGE_RESTRICTED_NOTICE
            : null,
      };
    },
  );
}

function exploreLocation(
  scope: ExploreFilterState["museumScope"],
): ExploreLocationScope {
  return scope === "해외" ? "해외" : "국내";
}
