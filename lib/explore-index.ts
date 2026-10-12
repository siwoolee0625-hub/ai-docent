import { uniqueArtworkMovementLabels, type Artwork } from "@/lib/artwork";
import { artworkMatchesExploreQuery } from "@/lib/artwork-discovery";
import {
  exploreMovementFilterLabel,
  normalizeMovementLabel,
} from "@/data/movement-normalization";
import {
  artworkPeriodFilterBucket,
  PERIOD_FILTER_ALL,
  PERIOD_FILTER_BUCKETS,
  type PeriodFilterBucket,
} from "@/lib/artwork-period-filter";
import {
  isExploreGridArtwork,
  isImageRestrictedKoreanModernArtwork,
} from "@/lib/korean-discovery-images";
import {
  artworkKoreanPeriodFilterBucket,
  KOREAN_PERIOD_FILTER_BUCKETS,
  type KoreanPeriodFilterBucket,
} from "@/lib/korean-explore-period";
import {
  buildMuseumRegionByName,
  classifyArtworkMuseumRegion,
  EXPLORE_MUSEUM_ALL,
  isDomesticMuseumScope,
  type ExploreLocationScope,
  type MuseumRegion,
  type MuseumScope,
} from "@/lib/museum-region";
import { museumDisplayName } from "@/lib/museum-labels";
import type { ExploreFilterMeta } from "@/lib/explore-query";

export type ExploreIndexedArtwork = {
  artwork: Artwork;
  museum: string;
  museumRegion: MuseumRegion | null;
  periodBucket: PeriodFilterBucket | null;
  koreanPeriodBucket: KoreanPeriodFilterBucket | null;
  movementLabel: string | null;
};

export type ExploreIndexedCatalog = {
  items: ExploreIndexedArtwork[];
  filterMeta: ExploreFilterMeta;
};

export type ExploreClientFilters = {
  query: string;
  location: ExploreLocationScope;
  museum: string;
  movement: string;
  period: string;
};

export type ExploreScopeFilters = {
  query: string;
  museumScope: MuseumScope;
  museum: string;
  movement: string;
  period: string;
};

export function buildExploreIndexedCatalog(
  artworks: Artwork[],
  options?: { keepImagelessKoreanModernPeriod?: boolean },
): ExploreIndexedCatalog {
  const regionByName = buildMuseumRegionByName(artworks);
  const items = artworks.map((artwork) => {
    const museum = artwork.museum?.trim() ?? "";
    return {
      artwork,
      museum,
      museumRegion: classifyArtworkMuseumRegion(artwork, regionByName),
      periodBucket: artworkPeriodFilterBucket(artwork),
      koreanPeriodBucket: artworkKoreanPeriodFilterBucket(artwork),
      movementLabel: normalizeMovementLabel(artwork.movement),
    };
  });

  return {
    items,
    filterMeta: {
      koreaMuseums: uniqueSortedMuseums(
        items.filter((item) => item.museumRegion === "korea"),
      ),
      overseasMuseums: uniqueSortedMuseums(
        items.filter((item) => item.museumRegion === "overseas"),
      ),
      movements: uniqueArtworkMovementLabels(artworks),
      koreaPeriods: imageBackedPeriodOptions(
        items,
        "korea",
        options?.keepImagelessKoreanModernPeriod === true,
      ),
      overseasPeriods: imageBackedPeriodOptions(items, "overseas"),
    },
  };
}

export function filterExploreIndexedArtworks(
  items: readonly ExploreIndexedArtwork[],
  filters: ExploreClientFilters,
): Artwork[] {
  const movement =
    exploreMovementFilterLabel(filters.movement) ?? EXPLORE_MUSEUM_ALL;

  return filterExploreIndexedArtworksByScope(
    items,
    {
      query: filters.query,
      museumScope: filters.location,
      museum: filters.museum,
      movement,
      period: filters.period,
    },
    {
      periodAxis: filters.location === "국내" ? "korean" : "western",
    },
  );
}

export function filterExploreIndexedArtworksByScope(
  items: readonly ExploreIndexedArtwork[],
  filters: ExploreScopeFilters,
  options?: { periodAxis?: "western" | "korean" },
): Artwork[] {
  // Demo calls this without an axis and must keep Western century buckets.
  const periodAxis = options?.periodAxis ?? "western";
  const museum = filters.museum.trim();
  const hasMuseum = museum !== "" && museum !== EXPLORE_MUSEUM_ALL;
  const hasPeriod = filters.period !== PERIOD_FILTER_ALL;
  const hasMovement = filters.movement !== EXPLORE_MUSEUM_ALL;
  const hasQuery = filters.query.trim().length > 0;
  const wantedRegion =
    filters.museumScope === "전체"
      ? null
      : isDomesticMuseumScope(filters.museumScope)
        ? "korea"
        : "overseas";

  const matched: Artwork[] = [];
  for (const item of items) {
    if (hasMuseum) {
      if (item.museum !== museum) {
        continue;
      }
    } else if (wantedRegion && item.museumRegion !== wantedRegion) {
      continue;
    }

    const periodBucket =
      periodAxis === "korean" ? item.koreanPeriodBucket : item.periodBucket;
    if (hasPeriod && periodBucket !== filters.period) {
      continue;
    }

    if (hasMovement && item.movementLabel !== filters.movement) {
      continue;
    }

    if (hasQuery && !artworkMatchesExploreQuery(item.artwork, filters.query)) {
      continue;
    }

    matched.push(item.artwork);
  }

  return matched;
}

export function locationInstitutionOptions(
  filterMeta: ExploreFilterMeta,
  location: ExploreLocationScope,
): string[] {
  return location === "해외"
    ? filterMeta.overseasMuseums
    : filterMeta.koreaMuseums;
}

function imageBackedPeriodOptions(
  items: readonly ExploreIndexedArtwork[],
  region: "korea" | "overseas",
  keepImagelessKoreanModern = false,
): string[] {
  const present = new Set<string>();
  for (const item of items) {
    if (item.museumRegion !== region || !isExploreGridArtwork(item.artwork)) {
      continue;
    }
    const bucket =
      region === "korea" ? item.koreanPeriodBucket : item.periodBucket;
    if (bucket) {
      present.add(bucket);
    }
  }
  if (region === "korea" && keepImagelessKoreanModern) {
    const hasKnowledge = items.some(
      (item) =>
        item.museumRegion === "korea" &&
        isImageRestrictedKoreanModernArtwork(item.artwork),
    );
    if (hasKnowledge) {
      present.add("근현대");
    }
  }
  const order =
    region === "korea" ? KOREAN_PERIOD_FILTER_BUCKETS : PERIOD_FILTER_BUCKETS;
  return [PERIOD_FILTER_ALL, ...order.filter((bucket) => present.has(bucket))];
}

function uniqueSortedMuseums(items: readonly ExploreIndexedArtwork[]): string[] {
  const names = new Set<string>();
  for (const item of items) {
    if (item.museum) {
      names.add(item.museum);
    }
  }
  return Array.from(names).sort((left, right) =>
    (museumDisplayName(left) ?? left).localeCompare(
      museumDisplayName(right) ?? right,
      "ko",
    ),
  );
}
