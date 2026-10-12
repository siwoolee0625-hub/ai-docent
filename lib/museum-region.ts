import { uniqueArtworkValues, type Artwork } from "@/lib/artwork";
import {
  isKnownOverseasMuseumName,
  museumDisplayName,
} from "@/lib/museum-labels";

export type MuseumRegion = "korea" | "overseas";
export type MuseumScope = "전체" | "한국" | "국내" | "해외";
export type ExploreLocationScope = "국내" | "해외";

export const EXPLORE_LOCATION_SCOPES: readonly ExploreLocationScope[] = [
  "국내",
  "해외",
];
export const EXPLORE_LOCATION_DEFAULT: ExploreLocationScope = "국내";
export const EXPLORE_MUSEUM_ALL = "전체";

export function parseMuseumScope(
  value: string | string[] | undefined | null,
): MuseumScope | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw === "전체" || raw === "한국" || raw === "해외") {
    return raw;
  }
  return undefined;
}

export function parseExploreLocationScope(
  value: string | string[] | undefined | null,
): ExploreLocationScope | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw === "해외") {
    return "해외";
  }
  if (raw === "국내" || raw === "한국") {
    return "국내";
  }
  return undefined;
}

export function isDomesticMuseumScope(
  scope: MuseumScope | ExploreLocationScope,
): boolean {
  return scope === "한국" || scope === "국내";
}

const KOREAN_DOMESTIC_SOURCES = new Set([
  "mmca",
  "emuseum",
  "cha",
  "sema",
  "leeum",
]);

const OVERSEAS_SOURCES = new Set([
  "aic",
  "artic",
  "met",
  "metmuseum",
  "cleveland",
  "rijksmuseum",
  "louvre",
  "moma",
  "national_gallery",
  "nga",
]);

const KOREAN_SOURCE_HOST =
  /(?:^|\.)(mmca\.go\.kr|museum\.go\.kr|heritage\.go\.kr|cha\.go\.kr|sema\.seoul\.kr|leeum\.org|korea\.kr)$/i;
const OVERSEAS_SOURCE_HOST =
  /(?:^|\.)(metmuseum\.org|artic\.edu|clevelandart\.org|rijksmuseum\.nl|louvre\.fr|moma\.org|nga\.gov|nationalgallery\.org\.uk)$/i;

const KOREAN_INSTITUTION_NAME =
  /국립현대미술관|국립(중앙|경주|부여|공주|광주|진주|청주|전주|대구|김해|제주|춘천|나주|익산|고궁|한글|민속)박물관|간송|서울시립|리움|leeum|호암|이화여|e뮤지엄|이뮤지엄|e-?museum|national museum of korea|national museum of modern and contemporary art|\bmmca\b|seoul museum of art/i;

export function catalogMuseumsByRegion(artworks: Artwork[]): {
  korea: string[];
  overseas: string[];
} {
  const korea: string[] = [];
  const overseas: string[] = [];

  for (const [museum, region] of buildMuseumRegionByName(artworks)) {
    if (region === "korea") {
      korea.push(museum);
    } else {
      overseas.push(museum);
    }
  }

  return {
    korea: sortMuseumsByDisplayName(korea),
    overseas: sortMuseumsByDisplayName(overseas),
  };
}

export function buildMuseumRegionByName(
  artworks: Artwork[],
): Map<string, MuseumRegion> {
  const sourceCounts = new Map<
    string,
    { korean: number; overseas: number }
  >();

  for (const artwork of artworks) {
    const museum = artwork.museum?.trim();
    if (!museum) {
      continue;
    }

    let counts = sourceCounts.get(museum);
    if (!counts) {
      counts = { korean: 0, overseas: 0 };
      sourceCounts.set(museum, counts);
    }

    const sourceRegion = classifySourceMetadata(artwork);
    if (sourceRegion === "korea") {
      counts.korean += 1;
    } else if (sourceRegion === "overseas") {
      counts.overseas += 1;
    }
  }

  const regions = new Map<string, MuseumRegion>();
  for (const museum of uniqueArtworkValues(artworks, "museum")) {
    const counts = sourceCounts.get(museum) ?? { korean: 0, overseas: 0 };
    regions.set(museum, classifyMuseumFromEvidence(museum, counts));
  }
  return regions;
}

export function classifyMuseumRegion(
  museum: string,
  artworks: Artwork[],
): MuseumRegion {
  const trimmed = museum.trim();
  return buildMuseumRegionByName(artworks).get(trimmed) ?? classifyMuseumName(trimmed);
}

export function classifyArtworkMuseumRegion(
  artwork: Artwork,
  regionByName: ReadonlyMap<string, MuseumRegion>,
): MuseumRegion | null {
  const name = artwork.museum?.trim() ?? "";
  if (name) {
    return regionByName.get(name) ?? classifyMuseumName(name);
  }

  return classifySourceMetadata(artwork);
}

export function artworkMatchesMuseumFilter(
  artwork: Artwork,
  scope: MuseumScope,
  museum: string,
  regionMuseums: ReadonlySet<string>,
): boolean {
  if (museum !== EXPLORE_MUSEUM_ALL) {
    return artwork.museum?.trim() === museum;
  }
  if (scope === "전체") {
    return true;
  }

  const name = artwork.museum?.trim();
  return Boolean(name && regionMuseums.has(name));
}

function classifyMuseumFromEvidence(
  museum: string,
  counts: { korean: number; overseas: number },
): MuseumRegion {
  if (counts.korean > 0 && counts.overseas === 0) {
    return "korea";
  }
  if (counts.overseas > 0 && counts.korean === 0) {
    return "overseas";
  }
  return classifyMuseumName(museum);
}

function classifyMuseumName(museum: string): MuseumRegion {
  if (isKoreanInstitutionName(museum)) {
    return "korea";
  }
  if (isKnownOverseasMuseumName(museum) || isOverseasInstitutionName(museum)) {
    return "overseas";
  }
  if (/\p{Script=Hangul}/u.test(museum)) {
    return "korea";
  }
  return "overseas";
}

function isKoreanInstitutionName(museum: string): boolean {
  return KOREAN_INSTITUTION_NAME.test(museum);
}

function isOverseasInstitutionName(museum: string): boolean {
  return /louvre|metropolitan|moma|museum of modern art|national gallery|art institute of chicago|cleveland|orsay|uffizi|prado|rijksmuseum|vatican|mauritshuis|belvedere|rodin|marmottan|reina sof[ií]a/i.test(
    museum,
  );
}

function classifySourceMetadata(artwork: Artwork): MuseumRegion | null {
  const source = artwork.external_source?.trim().toLowerCase() ?? "";
  if (KOREAN_DOMESTIC_SOURCES.has(source)) {
    return "korea";
  }
  if (OVERSEAS_SOURCES.has(source)) {
    return "overseas";
  }

  const sourceUrl = artwork.source_url?.trim() ?? "";
  if (sourceUrl) {
    try {
      const host = new URL(sourceUrl).hostname.replace(/^www\./, "").toLowerCase();
      if (KOREAN_SOURCE_HOST.test(host)) {
        return "korea";
      }
      if (OVERSEAS_SOURCE_HOST.test(host)) {
        return "overseas";
      }
    } catch {
      // Invalid source URLs are not evidence.
    }
  }

  const country = artwork.country?.trim() ?? "";
  if (!country) {
    return null;
  }
  if (/대한민국|한국|^korea$|^south korea$/i.test(country)) {
    return "korea";
  }
  return "overseas";
}

function sortMuseumsByDisplayName(museums: string[]): string[] {
  return [...museums].sort((left, right) =>
    (museumDisplayName(left) ?? left).localeCompare(
      museumDisplayName(right) ?? right,
      "ko",
    ),
  );
}
