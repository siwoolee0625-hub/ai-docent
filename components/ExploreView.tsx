"use client";

import { ArtworkGrid } from "@/components/ArtworkGrid";
import { ArtworkKnowledgeList } from "@/components/ArtworkKnowledgeList";
import { ExploreArtistSearchResults } from "@/components/ExploreArtistSearchResults";
import { ExploreBrowseFilters } from "@/components/ExploreBrowseFilters";
import { ArtworkCardSkeleton } from "@/components/HomeFeedSkeletons";
import { SearchBar } from "@/components/SearchBar";
import { PageHeader } from "@/components/PageHeader";
import { exploreMovementFilterLabels } from "@/data/movement-normalization";
import { type Artwork } from "@/lib/artwork";
import { PERIOD_FILTER_ALL } from "@/lib/artwork-period-filter";
import { loadExplorePage } from "@/app/explore/actions";
import { locationInstitutionOptions } from "@/lib/explore-index";
import {
  EXPLORE_PAGE_SIZE,
  type ExploreFilterMeta,
} from "@/lib/explore-query";
import {
  ARTWORK_SEARCH_RANK,
  searchExploreArtists,
  shouldLeadWithArtists,
  type ExploreArtistSearchItem,
  type ExploreArtworkSearchHit,
} from "@/lib/explore-search";
import { museumDisplayName } from "@/lib/museum-labels";
import {
  EXPLORE_LOCATION_DEFAULT,
  EXPLORE_MUSEUM_ALL,
  type ExploreLocationScope,
} from "@/lib/museum-region";
import { cn } from "@/lib/utils";
import { useEffect, useMemo, useRef, useState } from "react";

const EXPLORE_CATALOG_ERROR =
  "작품을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.";
const SEARCH_DEBOUNCE_MS = 250;

type ExploreViewProps = {
  initialArtworks?: Artwork[];
  initialTotal?: number;
  artistIndex?: ExploreArtistSearchItem[];
  filterMeta: ExploreFilterMeta;
  error?: string | null;
  loading?: boolean;
  initialLocation?: ExploreLocationScope;
};

export function ExploreView({
  initialArtworks = [],
  initialTotal = 0,
  artistIndex = [],
  filterMeta,
  error,
  loading = false,
  initialLocation = EXPLORE_LOCATION_DEFAULT,
}: ExploreViewProps) {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [location, setLocation] =
    useState<ExploreLocationScope>(initialLocation);
  const [museum, setMuseum] = useState(EXPLORE_MUSEUM_ALL);
  const [movement, setMovement] = useState(EXPLORE_MUSEUM_ALL);
  const [period, setPeriod] = useState<string>(PERIOD_FILTER_ALL);

  const {
    koreaMuseums,
    overseasMuseums,
    movements: catalogMovements,
    koreaPeriods,
    overseasPeriods,
  } = filterMeta;
  const [resultArtworks, setResultArtworks] = useState(initialArtworks);
  const [resultTotal, setResultTotal] = useState(initialTotal);
  const [knowledgeArtworks, setKnowledgeArtworks] = useState<Artwork[]>([]);
  const [knowledgeNotice, setKnowledgeNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const requestGen = useRef(0);
  const movements = useMemo(
    () => exploreMovementFilterLabels(catalogMovements),
    [catalogMovements],
  );
  const selectedMovement =
    movement !== EXPLORE_MUSEUM_ALL && !movements.includes(movement)
      ? EXPLORE_MUSEUM_ALL
      : movement;

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedQuery(query);
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timeout);
  }, [query]);

  const isSearchMode = query.trim().length > 0;
  const searchQuery = debouncedQuery.trim();

  const artistSearchHits = useMemo(
    () =>
      isSearchMode && searchQuery
        ? searchExploreArtists(artistIndex, searchQuery)
        : [],
    [artistIndex, isSearchMode, searchQuery],
  );

  const requestKey = searchQuery
    ? `search\0${searchQuery}`
    : `browse\0${location}\0${museum}\0${selectedMovement}\0${period}`;
  const skipInitialFetch = useRef(true);
  const [hasTitleMatch, setHasTitleMatch] = useState(false);

  useEffect(() => {
    if (loading) {
      return;
    }
    if (skipInitialFetch.current) {
      skipInitialFetch.current = false;
      return;
    }
    const generation = requestGen.current + 1;
    requestGen.current = generation;
    const searching = requestKey.startsWith("search\0");
    setPending(true);
    void loadExplorePage({
      query: searching ? searchQuery : "",
      museumScope: location,
      museum: searching ? EXPLORE_MUSEUM_ALL : museum,
      movement: searching ? EXPLORE_MUSEUM_ALL : selectedMovement,
      period: searching ? PERIOD_FILTER_ALL : period,
      offset: 0,
      limit: EXPLORE_PAGE_SIZE,
    })
      .then((page) => {
        if (requestGen.current !== generation) {
          return;
        }
        setResultArtworks(page.artworks);
        setResultTotal(page.total);
        setKnowledgeArtworks(page.knowledgeArtworks);
        setKnowledgeNotice(page.knowledgeNotice);
        setHasTitleMatch(page.hasTitleMatch);
        setFetchError(null);
        setPending(false);
      })
      .catch(() => {
        if (requestGen.current !== generation) {
          return;
        }
        setFetchError(EXPLORE_CATALOG_ERROR);
        setPending(false);
      });
  }, [
    loading,
    location,
    museum,
    period,
    requestKey,
    searchQuery,
    selectedMovement,
  ]);

  const visibleArtworks = resultArtworks;
  const hasMore = visibleArtworks.length < resultTotal;
  const resultsPending = loading || pending || query !== debouncedQuery;
  const searchEmpty =
    isSearchMode &&
    !resultsPending &&
    visibleArtworks.length === 0 &&
    knowledgeArtworks.length === 0 &&
    artistSearchHits.length === 0;
  const artworkSearchHits = useMemo<ExploreArtworkSearchHit[]>(() => {
    const first = visibleArtworks[0] ?? knowledgeArtworks[0];
    if (!isSearchMode || !first) {
      return [];
    }
    const rank = hasTitleMatch
      ? ARTWORK_SEARCH_RANK.titleSubstring
      : ARTWORK_SEARCH_RANK.meta;
    return [{ artwork: first, rank, catalogIndex: 0 }];
  }, [hasTitleMatch, isSearchMode, knowledgeArtworks, visibleArtworks]);
  const leadWithArtists = shouldLeadWithArtists(
    artistSearchHits,
    artworkSearchHits,
  );

  const activeFilterLabels = useMemo(() => {
    const labels: string[] = [];
    if (location !== EXPLORE_LOCATION_DEFAULT) {
      labels.push(location);
    }
    if (museum !== EXPLORE_MUSEUM_ALL) {
      labels.push(museumDisplayName(museum) ?? museum);
    }
    if (selectedMovement !== EXPLORE_MUSEUM_ALL) {
      labels.push(selectedMovement);
    }
    if (period !== PERIOD_FILTER_ALL) {
      labels.push(period);
    }
    return labels;
  }, [location, museum, period, selectedMovement]);

  function handleLocationChange(next: ExploreLocationScope) {
    if (next === location) {
      return;
    }
    setLocation(next);
    setPeriod(PERIOD_FILTER_ALL);
    const nextInstitutions = locationInstitutionOptions(filterMeta, next);
    if (museum !== EXPLORE_MUSEUM_ALL && !nextInstitutions.includes(museum)) {
      setMuseum(EXPLORE_MUSEUM_ALL);
    }
  }

  function resetFilters() {
    setLocation(EXPLORE_LOCATION_DEFAULT);
    setMuseum(EXPLORE_MUSEUM_ALL);
    setMovement(EXPLORE_MUSEUM_ALL);
    setPeriod(PERIOD_FILTER_ALL);
  }

  function loadMore() {
    if (pending || visibleArtworks.length >= resultTotal) {
      return;
    }
    const generation = requestGen.current + 1;
    requestGen.current = generation;
    const offset = visibleArtworks.length;
    setPending(true);
    void loadExplorePage({
      query: isSearchMode ? searchQuery : "",
      museumScope: location,
      museum: isSearchMode ? EXPLORE_MUSEUM_ALL : museum,
      movement: isSearchMode ? EXPLORE_MUSEUM_ALL : selectedMovement,
      period: isSearchMode ? PERIOD_FILTER_ALL : period,
      offset,
      limit: EXPLORE_PAGE_SIZE,
    })
      .then((page) => {
        if (requestGen.current !== generation) {
          return;
        }
        setResultArtworks((current) => [...current, ...page.artworks]);
        setResultTotal(page.total);
        setHasTitleMatch(page.hasTitleMatch);
        setFetchError(null);
        setPending(false);
      })
      .catch(() => {
        if (requestGen.current !== generation) {
          return;
        }
        setFetchError(EXPLORE_CATALOG_ERROR);
        setPending(false);
      });
  }

  const showShellFilters = loading || Boolean(error || fetchError);
  const visibleError = fetchError || error;

  return (
    <div className="page-screen">
      <PageHeader sans title="작품 탐색" />

      <div className="mt-4">
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="작품명, 작가"
        />
      </div>

      {activeFilterLabels.length > 0 ? (
        <div className="mt-3 flex items-start justify-between gap-4">
          <p className="min-w-0 text-sm leading-relaxed text-foreground/85">
            {activeFilterLabels.join(" · ")}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="min-h-9 shrink-0 text-[12px] tracking-wide text-muted-foreground hover:text-foreground"
          >
            초기화
          </button>
        </div>
      ) : null}

      <ExploreBrowseFilters
        location={location}
        museum={museum}
        movement={selectedMovement}
        period={period}
        koreaMuseums={koreaMuseums}
        overseasMuseums={overseasMuseums}
        movements={movements}
        koreaPeriods={koreaPeriods}
        overseasPeriods={overseasPeriods}
        onLocationChange={handleLocationChange}
        onMuseumChange={setMuseum}
        onMovementChange={setMovement}
        onPeriodChange={setPeriod}
        alwaysShow={showShellFilters}
      />

      {loading && visibleArtworks.length === 0 ? (
        <ExploreResultsLoading />
      ) : visibleError && visibleArtworks.length === 0 ? (
        <ExploreResultsError />
      ) : isSearchMode ? (
        <div
          className={cn(
            "mt-5 transition-opacity duration-150",
            resultsPending ? "opacity-60" : "opacity-100",
          )}
          aria-busy={resultsPending}
        >
          {searchEmpty ? (
            <p className="text-[13px] leading-relaxed text-muted-foreground">
              검색 결과가 없어요
            </p>
          ) : (
            <ExploreSearchResults
              artworks={visibleArtworks}
              knowledgeArtworks={knowledgeArtworks}
              knowledgeNotice={knowledgeNotice}
              artists={artistSearchHits}
              hasMoreArtworks={hasMore}
              leadWithArtists={leadWithArtists}
              onLoadMore={loadMore}
            />
          )}
        </div>
      ) : (
        <>
          <p
            className="mt-3.5 text-[13px] text-muted-foreground"
            aria-live="polite"
          >
            작품{" "}
            {(
              visibleArtworks.length === 0 && knowledgeArtworks.length > 0
                ? knowledgeArtworks.length
                : resultTotal +
                  (visibleArtworks.length > 0 ? knowledgeArtworks.length : 0)
            ).toLocaleString("ko-KR")}
            점
          </p>

          <div
            className={cn(
              "mt-5 min-w-0 transition-opacity duration-150",
              resultsPending ? "opacity-60" : "opacity-100",
            )}
            aria-busy={resultsPending}
          >
            {visibleArtworks.length > 0 ? (
              <div className="space-y-8">
                <ArtworkGrid artworks={visibleArtworks} priorityCount={2} />
                {knowledgeArtworks.length > 0 ? (
                  <ArtworkKnowledgeList
                    notice={knowledgeNotice}
                    artworks={knowledgeArtworks}
                  />
                ) : null}
              </div>
            ) : knowledgeArtworks.length > 0 ? (
              <ArtworkKnowledgeList
                notice={knowledgeNotice}
                artworks={knowledgeArtworks}
              />
            ) : (
              <ArtworkGrid artworks={visibleArtworks} priorityCount={2} />
            )}
          </div>

          {hasMore ? (
            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={loadMore}
                className="btn-secondary max-w-[12rem]"
                disabled={pending}
              >
                더 보기
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

function ExploreSearchResults({
  artworks,
  knowledgeArtworks,
  knowledgeNotice,
  artists,
  hasMoreArtworks,
  leadWithArtists,
  onLoadMore,
}: {
  artworks: Artwork[];
  knowledgeArtworks: Artwork[];
  knowledgeNotice: string | null;
  artists: ExploreArtistSearchItem[];
  hasMoreArtworks: boolean;
  leadWithArtists: boolean;
  onLoadMore: () => void;
}) {
  const knowledgeSection =
    knowledgeArtworks.length > 0 ? (
      <ArtworkKnowledgeList
        notice={knowledgeNotice}
        artworks={knowledgeArtworks}
      />
    ) : null;
  const artworkSection =
    artworks.length > 0 ? (
      <section aria-label="작품">
        <p className="text-[13px] text-muted-foreground">작품</p>
        <div className="mt-3">
          <ArtworkGrid artworks={artworks} priorityCount={2} />
        </div>
        {hasMoreArtworks ? (
          <div className="mt-5 flex justify-center">
            <button
              type="button"
              onClick={onLoadMore}
              className="btn-secondary max-w-[12rem]"
            >
              더 보기
            </button>
          </div>
        ) : null}
      </section>
    ) : null;

  const artistSection = <ExploreArtistSearchResults artists={artists} />;

  return (
    <div className="space-y-8">
      {leadWithArtists ? (
        <>
          {artistSection}
          {artworkSection}
          {knowledgeSection}
        </>
      ) : (
        <>
          {artworkSection}
          {knowledgeSection}
          {artistSection}
        </>
      )}
    </div>
  );
}

function ExploreResultsLoading() {
  return (
    <section className="mt-4" aria-busy="true" aria-label="작품 목록">
      <p className="text-[13px] text-muted-foreground">작품</p>
      <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-5">
        {Array.from({ length: 4 }, (_, index) => (
          <ArtworkCardSkeleton key={index} />
        ))}
      </div>
    </section>
  );
}

function ExploreResultsError() {
  return (
    <section className="mt-4" aria-label="작품 목록">
      <p className="text-[13px] text-muted-foreground">작품</p>
      <p className="mt-2.5 text-[13px] leading-relaxed text-muted-foreground" role="alert">
        {EXPLORE_CATALOG_ERROR}
      </p>
    </section>
  );
}
