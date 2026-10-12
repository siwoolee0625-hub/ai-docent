import { countryDisplayName } from "@/data/country-labels";
import { normalizeMovementLabel } from "@/data/movement-normalization";
import { normalizePeriodLabel } from "@/data/period-normalization";
import type { Artwork } from "@/lib/artwork";
import { museumDisplayName } from "@/lib/museum-labels";

export const TASTE_MIN_FAVORITES = 3;
export const TASTE_TOP_ITEMS = 5;

export type TasteCount = {
  key: string;
  label: string;
  count: number;
};

export type TasteSummaries = {
  artist: string | null;
  movement: string | null;
  period: string | null;
  museum: string | null;
  country: string | null;
};

export type TasteProfile = {
  favoriteCount: number;
  ready: boolean;
  artists: TasteCount[];
  movements: TasteCount[];
  periods: TasteCount[];
  museums: TasteCount[];
  countries: TasteCount[];
  summaries: TasteSummaries;
};

const EMPTY_SUMMARIES: TasteSummaries = {
  artist: null,
  movement: null,
  period: null,
  museum: null,
  country: null,
};

const EMPTY_PROFILE: TasteProfile = {
  favoriteCount: 0,
  ready: false,
  artists: [],
  movements: [],
  periods: [],
  museums: [],
  countries: [],
  summaries: EMPTY_SUMMARIES,
};

export function buildTasteProfile(artworks: Artwork[]): TasteProfile {
  const favoriteCount = artworks.length;
  if (favoriteCount < TASTE_MIN_FAVORITES) {
    return {
      ...EMPTY_PROFILE,
      favoriteCount,
    };
  }

  const artists = countValues(artworks, artistValue);
  const movements = countValues(artworks, fieldValue("movement"));
  const periods = countValues(artworks, fieldValue("period"));
  const museums = countValues(artworks, fieldValue("museum"));
  const countries = countValues(artworks, fieldValue("country"));

  return {
    favoriteCount,
    ready: true,
    artists,
    movements,
    periods,
    museums,
    countries,
    summaries: {
      artist: preferredSentence(
        artists,
        (label) => `${label}의 작품을 많이 저장했어요.`,
      ),
      movement: preferredSentence(
        movements,
        (label) => `${label} 작품을 자주 저장했어요.`,
      ),
      period: preferredSentence(
        periods,
        (label) => `${label} 작품을 자주 저장했어요.`,
      ),
      museum: preferredSentence(
        museums,
        (label) => `${label} 소장 작품을 자주 저장했어요.`,
      ),
      country: preferredSentence(
        countries,
        (label) => `${label} 작품을 자주 저장했어요.`,
      ),
    },
  };
}

function countValues(
  artworks: Artwork[],
  getValue: (artwork: Artwork) => { key: string; label: string } | null,
): TasteCount[] {
  const counts = new Map<string, { label: string; count: number }>();

  for (const artwork of artworks) {
    const value = getValue(artwork);
    if (!value) {
      continue;
    }

    const existing = counts.get(value.key);
    if (existing) {
      existing.count += 1;
      if (preferLabel(value.label, existing.label)) {
        existing.label = value.label;
      }
    } else {
      counts.set(value.key, { label: value.label, count: 1 });
    }
  }

  return Array.from(counts.entries())
    .map(([key, value]) => ({ key, label: value.label, count: value.count }))
    .sort((left, right) => {
      if (right.count !== left.count) {
        return right.count - left.count;
      }
      return left.label.localeCompare(right.label, "ko");
    })
    .slice(0, TASTE_TOP_ITEMS);
}

function fieldValue(key: "movement" | "period" | "museum" | "country") {
  return (artwork: Artwork): { key: string; label: string } | null => {
    const stored = artwork[key]?.trim() || null;
    if (!stored) {
      return null;
    }
    return {
      key: normalizeKey(stored),
      label: tasteDisplayLabel(key, artwork),
    };
  };
}

function tasteDisplayLabel(
  key: "movement" | "period" | "museum" | "country",
  artwork: Artwork,
): string {
  if (key === "movement") {
    return normalizeMovementLabel(artwork.movement) ?? artwork.movement ?? "";
  }
  if (key === "period") {
    return normalizePeriodLabel(artwork.period) ?? artwork.period ?? "";
  }
  if (key === "museum") {
    return museumDisplayName(artwork.museum) ?? artwork.museum ?? "";
  }
  return countryDisplayName(artwork.country) ?? artwork.country ?? "";
}

function artistValue(
  artwork: Artwork,
): { key: string; label: string } | null {
  const artist = artwork.artist?.trim() || null;
  const artistKo = artwork.artist_ko?.trim() || null;
  if (!artist && !artistKo) {
    return null;
  }

  return {
    key: normalizeKey(artist ?? artistKo ?? ""),
    label: artistKo ?? artist ?? "",
  };
}

function preferredSentence(
  items: TasteCount[],
  sentence: (label: string) => string,
): string | null {
  const top = items[0];
  if (!top || top.count < 2) {
    return null;
  }
  return sentence(top.label);
}

function normalizeKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function preferLabel(candidate: string, current: string): boolean {
  const candidateHangul = hasHangul(candidate);
  const currentHangul = hasHangul(current);
  if (candidateHangul && !currentHangul) {
    return true;
  }
  if (!candidateHangul && currentHangul) {
    return false;
  }
  return candidate.length > current.length;
}

function hasHangul(value: string): boolean {
  return /[\uAC00-\uD7A3]/.test(value);
}
