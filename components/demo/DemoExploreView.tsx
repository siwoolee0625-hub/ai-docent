"use client";

// FROZEN WANTED DEMO — do not modify unless explicitly requested

import {
  ArtworkFillList,
  toArtworkFillItems,
} from "@/components/demo/ui/ArtworkFillList";
import { ArtworkGrid } from "@/components/demo/ui/ArtworkGrid";
import { ExploreFilters } from "@/components/ExploreFilters";
import { ArtworkCardSkeleton } from "@/components/HomeFeedSkeletons";
import { SearchBar } from "@/components/SearchBar";
import { PageHeader } from "@/components/PageHeader";
import type { Artwork } from "@/lib/artwork";
import { PERIOD_FILTER_ALL } from "@/lib/artwork-period-filter";
import {
  filterExploreIndexedArtworksByScope,
  type ExploreIndexedArtwork,
} from "@/lib/explore-index";
import {
  EXPLORE_PAGE_SIZE,
  isExploreBrowsing,
  type ExploreFilterMeta,
} from "@/lib/explore-query";
import { museumDisplayName } from "@/lib/museum-labels";
import type { MuseumScope } from "@/lib/museum-region";
import { useEffect, useMemo, useState } from "react";

const EXPLORE_CATALOG_ERROR =
  "작품을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.";
const SEARCH_DEBOUNCE_MS = 250;

type ExploreViewProps = {
  catalog?: ExploreIndexedArtwork[];
  initialArtworks: Artwork[];
  initialTotal: number;
  famousWorks: Artwork[];
  koreanWorks: Artwork[];
  filterMeta: ExploreFilterMeta;
  error?: string | null;
  loading?: boolean;
  initialMuseumScope?: MuseumScope;
};

export function ExploreView({
  catalog = [],
  initialArtworks,
  initialTotal,
  famousWorks,
  koreanWorks,
  filterMeta,
  error,
  loading = false,
  initialMuseumScope = "전체",
}: ExploreViewProps) {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [museumScope, setMuseumScope] = useState<MuseumScope>(initialMuseumScope);
  const [museum, setMuseum] = useState("전체");
  const [movement, setMovement] = useState("전체");
  const [period, setPeriod] = useState<string>(PERIOD_FILTER_ALL);

  const { koreaMuseums, overseasMuseums, movements } = filterMeta;

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedQuery(query);
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timeout);
  }, [query]);

  const filteredArtworks = useMemo(
    () =>
      catalog.length > 0
        ? filterExploreIndexedArtworksByScope(catalog, {
            query: debouncedQuery,
            museumScope,
            museum,
            movement,
            period,
          })
        : initialArtworks,
    [
      catalog,
      debouncedQuery,
      initialArtworks,
      museum,
      museumScope,
      movement,
      period,
    ],
  );

  const filterKey = `${museumScope}\0${museum}\0${movement}\0${period}\0${debouncedQuery}`;
  const [pagination, setPagination] = useState({
    key: filterKey,
    count: EXPLORE_PAGE_SIZE,
  });
  if (pagination.key !== filterKey) {
    setPagination({ key: filterKey, count: EXPLORE_PAGE_SIZE });
  }
  const pageSize =
    pagination.key === filterKey ? pagination.count : EXPLORE_PAGE_SIZE;
  const artworks = useMemo(
    () => filteredArtworks.slice(0, pageSize),
    [filteredArtworks, pageSize],
  );
  const total = catalog.length > 0 ? filteredArtworks.length : initialTotal;
  const loadingMore = false;
  const refreshing = false;

  const browsing = isExploreBrowsing({
    query: debouncedQuery,
    museumScope,
    museum,
    movement,
    period,
  });

  const activeFilterLabels = useMemo(() => {
    const labels: string[] = [];
    if (museumScope !== "전체") {
      labels.push(museumScope);
    }
    if (museum !== "전체") {
      labels.push(museumDisplayName(museum) ?? museum);
    }
    if (movement !== "전체") {
      labels.push(movement);
    }
    if (period !== PERIOD_FILTER_ALL) {
      labels.push(period);
    }
    return labels;
  }, [movement, museum, museumScope, period]);

  function handleMuseumScopeChange(scope: MuseumScope) {
    setMuseumScope(scope);
    if (scope !== museumScope) {
      setMuseum("전체");
    }
  }

  function resetFilters() {
    setMuseumScope("전체");
    setMuseum("전체");
    setMovement("전체");
    setPeriod(PERIOD_FILTER_ALL);
  }

  function loadMore() {
    if (artworks.length >= total) {
      return;
    }
    setPagination({
      key: filterKey,
      count: pageSize + EXPLORE_PAGE_SIZE,
    });
  }

  const showShellFilters = loading || Boolean(error);
  const showResultsLoading = loading || refreshing;
  const hasMore = artworks.length < total;

  return (
    <div className="page-screen">
      <PageHeader title="작품 탐색" />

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

      <ExploreFilters
        museumScope={museumScope}
        museum={museum}
        movement={movement}
        period={period}
        koreaMuseums={koreaMuseums}
        overseasMuseums={overseasMuseums}
        movements={movements}
        onMuseumScopeChange={handleMuseumScopeChange}
        onMuseumChange={setMuseum}
        onMovementChange={setMovement}
        onPeriodChange={setPeriod}
        alwaysShow={showShellFilters}
      />

      {loading && artworks.length === 0 ? (
        <ExploreResultsLoading />
      ) : error ? (
        <ExploreResultsError />
      ) : (
        <>
          <p className="mt-3.5 text-[13px] text-muted-foreground">
            작품 {total.toLocaleString("ko-KR")}점
          </p>

          {browsing && famousWorks.length > 0 ? (
            <ExploreArtworkSection
              id="famous"
              title="유명 작품"
              artworks={famousWorks}
            />
          ) : null}

          {browsing && koreanWorks.length > 0 ? (
            <ExploreArtworkSection
              id="korean"
              title="한국 작품"
              artworks={koreanWorks}
            />
          ) : null}

          <div className="mt-5">
            {browsing && artworks.length > 0 ? (
              <h2 className="mb-3 font-serif text-[1.1rem] leading-snug tracking-tight">
                모든 작품
              </h2>
            ) : null}
            {showResultsLoading && artworks.length === 0 ? (
              <ExploreResultsLoading />
            ) : (
              <ArtworkGrid artworks={artworks} />
            )}
          </div>

          {hasMore ? (
            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={() => void loadMore()}
                disabled={loadingMore}
                className="btn-secondary max-w-[12rem]"
              >
                {loadingMore ? "불러오는 중…" : "더 보기"}
              </button>
            </div>
          ) : null}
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

function ExploreArtworkSection({
  id,
  title,
  artworks,
}: {
  id?: string;
  title: string;
  artworks: Artwork[];
}) {
  return (
    <ArtworkFillList
      items={toArtworkFillItems(artworks)}
      limit={12}
      heading={
        <h2 id={id} className="scroll-mt-6 font-serif text-[1.1rem] leading-snug tracking-tight">
          {title}
        </h2>
      }
      sectionClassName="mt-5"
      listClassName="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-5"
      hideIfImageUnavailable={false}
      prefetch={false}
    />
  );
}
