import { ExploreView } from "@/components/ExploreView";
import { DemoExploreView } from "@/components/demo/frozen-screens";
import { isDemoModeServer } from "@/lib/demo-mode.server";
import {
  getExploreArtistSearchIndex,
  getExploreFilterMeta,
  getExploreIndexedCatalog,
  queryExplorePage,
  type ExploreFilterMeta,
} from "@/lib/explore-data";
import type { ExploreArtistSearchItem } from "@/lib/explore-search";
import {
  pickFamousExploreArtworks,
  pickKoreanExploreArtworks,
} from "@/lib/artwork-discovery";
import { PERIOD_FILTER_ALL } from "@/lib/artwork-period-filter";
import {
  EXPLORE_LOCATION_DEFAULT,
  EXPLORE_MUSEUM_ALL,
  parseExploreLocationScope,
  parseMuseumScope,
} from "@/lib/museum-region";
import {
  ARTWORKS_UNAVAILABLE_MESSAGE,
  ArtworkStoreError,
} from "@/lib/supabase-artworks";
import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";

export const metadata: Metadata = {
  title: "작품 탐색",
};

type ExplorePageProps = {
  searchParams: Promise<{ scope?: string | string[] }>;
};

const EMPTY_FILTER_META: ExploreFilterMeta = {
  koreaMuseums: [],
  overseasMuseums: [],
  movements: [],
  koreaPeriods: [],
  overseasPeriods: [],
};

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const isDemo = await isDemoModeServer();
  return (
    <Suspense fallback={<ExploreFallback isDemo={isDemo} />}>
      <ExploreFromSupabase searchParams={searchParams} isDemo={isDemo} />
    </Suspense>
  );
}

function ExploreFallback({ isDemo }: { isDemo: boolean }) {
  if (isDemo) {
    return (
      <DemoExploreView
        catalog={[]}
        initialArtworks={[]}
        initialTotal={0}
        famousWorks={[]}
        koreanWorks={[]}
        filterMeta={EMPTY_FILTER_META}
        loading
      />
    );
  }

  return (
    <ExploreView
      artistIndex={[]}
      filterMeta={EMPTY_FILTER_META}
      loading
    />
  );
}

async function ExploreFromSupabase({
  searchParams,
  isDemo,
}: ExplorePageProps & { isDemo: boolean }) {
  const params = await searchParams;
  await io();

  if (isDemo) {
    return <DemoExploreFromSupabase scopeParam={params.scope} />;
  }

  const location =
    parseExploreLocationScope(params.scope) ?? EXPLORE_LOCATION_DEFAULT;

  try {
    const [filterMeta, artistIndex] = await Promise.all([
      getExploreFilterMeta(),
      loadArtistSearchIndex(),
    ]);
    const page = await queryExplorePage({
      query: "",
      museumScope: location,
      museum: EXPLORE_MUSEUM_ALL,
      movement: EXPLORE_MUSEUM_ALL,
      period: PERIOD_FILTER_ALL,
    });
    return (
      <ExploreView
        initialArtworks={page.artworks}
        initialTotal={page.total}
        artistIndex={artistIndex}
        filterMeta={filterMeta}
        initialLocation={location}
      />
    );
  } catch (error) {
    const message =
      error instanceof ArtworkStoreError
        ? error.message
        : ARTWORKS_UNAVAILABLE_MESSAGE;
    return (
      <ExploreView
        artistIndex={[]}
        filterMeta={EMPTY_FILTER_META}
        error={message}
        initialLocation={location}
      />
    );
  }
}

async function loadArtistSearchIndex(): Promise<ExploreArtistSearchItem[]> {
  try {
    return await getExploreArtistSearchIndex();
  } catch {
    return [];
  }
}

async function DemoExploreFromSupabase({
  scopeParam,
}: {
  scopeParam: string | string[] | undefined;
}) {
  const scope = parseMuseumScope(scopeParam) ?? "전체";

  try {
    const catalog = await getExploreIndexedCatalog();
    const uniqueArtworks = catalog.items.map((item) => item.artwork);
    return (
      <DemoExploreView
        catalog={catalog.items}
        initialArtworks={[]}
        initialTotal={uniqueArtworks.length}
        famousWorks={pickFamousExploreArtworks(uniqueArtworks)}
        koreanWorks={pickKoreanExploreArtworks(uniqueArtworks)}
        filterMeta={catalog.filterMeta}
        initialMuseumScope={scope}
      />
    );
  } catch (error) {
    const message =
      error instanceof ArtworkStoreError
        ? error.message
        : ARTWORKS_UNAVAILABLE_MESSAGE;
    return (
      <DemoExploreView
        catalog={[]}
        initialArtworks={[]}
        initialTotal={0}
        famousWorks={[]}
        koreanWorks={[]}
        filterMeta={EMPTY_FILTER_META}
        error={message}
        initialMuseumScope={scope}
      />
    );
  }
}
