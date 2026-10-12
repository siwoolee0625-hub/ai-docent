/**
 * Taste Starter pool selection.
 *
 * Chosen works are saved as normal favorites. Recommendations and exhibition
 * artwork-signals already read favorites, so this does not add a parallel
 * preference store or scoring branch.
 */
import { countryDisplayName } from "@/data/country-labels";
import {
  artworkDisplayTitle,
  type Artwork,
} from "@/lib/artwork";
import {
  artworkHasUsableImage,
  isKoreanDomesticArtwork,
  koreanFirstDisplayPriority,
  pickFamousExploreArtworks,
  pickKoreanExploreArtworks,
  prepareDiscoveryArtworks,
} from "@/lib/artwork-discovery";
import {
  artworkTasteArtist,
  artworkTasteMedium,
  artworkTasteMovement,
  artworkTastePeriod,
} from "@/lib/art-taste-profile";

export const TASTE_STARTER_PATH = "/taste/starter";
export const TASTE_STARTER_MIN_SELECTIONS = 5;
export const TASTE_STARTER_MAX_SELECTIONS = 10;
export const TASTE_STARTER_POOL_MIN = 18;
export const TASTE_STARTER_POOL_MAX = 24;
export const TASTE_STARTER_MAX_PER_ARTIST = 2;

export type TasteStarterStatus = "completed" | "skipped";
export type TasteStarterRegion = "korean" | "east_asian" | "western" | "other";
export type TasteStarterMedium = "painting" | "ceramic" | "object" | "other";

const EAST_ASIAN_COUNTRY =
  /japan|japanese|china|chinese|taiwan|hong kong|mongolia|vietnam|일본|중국|대만|홍콩|몽골|베트남/i;
const KOREAN_COUNTRY = /korea|korean|대한민국|한국|조선/i;
const WESTERN_COUNTRY =
  /france|italy|netherlands|holland|spain|germany|united kingdom|england|britain|united states|usa|belgium|austria|russia|switzerland|greece|portugal|poland|sweden|norway|denmark|hungary|ireland|scotland|czechia|czech|finland|canada|australia|mexico|brazil|argentina|chile|peru|프랑스|이탈리아|네덜란드|스페인|독일|영국|미국|벨기에|오스트리아|러시아|스위스|그리스|캐나다|오스트레일리아/i;
const EAST_ASIAN_MUSEUM =
  /tokyo|kyoto|osaka|nara|seoul|busan|shanghai|beijing|taipei|hong kong|국립중앙박물관|국립경주|리움|도쿄|교토|상하이|베이징/i;
const WESTERN_MUSEUM =
  /louvre|orsay|met |metropolitan|rijksmuseum|prado|uffizi|national gallery|art institute|moma|tate|vangogh|van gogh|d'orsay|musée|museum of/i;

const PAINTING_MEDIUMS = new Set([
  "유화",
  "수채화",
  "템페라",
  "아크릴",
  "프레스코",
  "수묵",
]);

const REGION_TARGETS: Record<TasteStarterRegion, number> = {
  korean: 6,
  east_asian: 5,
  western: 9,
  other: 4,
};

const MEDIUM_TARGETS: Record<TasteStarterMedium, number> = {
  painting: 14,
  ceramic: 4,
  object: 4,
  other: 4,
};

const MAX_PER_MOVEMENT = 3;
const MAX_PER_PERIOD = 5;

export function isTasteStarterStatus(
  value: unknown,
): value is TasteStarterStatus {
  return value === "completed" || value === "skipped";
}

export function isTasteStarterEligible(artwork: Artwork): boolean {
  if (!artworkHasUsableImage(artwork)) {
    return false;
  }
  return artworkDisplayTitle(artwork).trim().length > 0;
}

export function starterArtistKey(artwork: Artwork): string {
  return artworkTasteArtist(artwork)?.keys[0] ?? `id:${artwork.id}`;
}

export function starterRegion(artwork: Artwork): TasteStarterRegion {
  if (isKoreanDomesticArtwork(artwork) || isKoreanCountry(artwork.country)) {
    return "korean";
  }

  const country = artwork.country?.trim() ?? "";
  if (country && EAST_ASIAN_COUNTRY.test(country)) {
    return "east_asian";
  }
  if (country && WESTERN_COUNTRY.test(country)) {
    return "western";
  }

  const museum = artwork.museum?.trim() ?? "";
  if (museum && EAST_ASIAN_MUSEUM.test(museum)) {
    return "east_asian";
  }
  if (museum && WESTERN_MUSEUM.test(museum)) {
    return "western";
  }

  const displayed = country ? countryDisplayName(country) : "";
  if (displayed && KOREAN_COUNTRY.test(displayed)) {
    return "korean";
  }
  if (displayed && EAST_ASIAN_COUNTRY.test(displayed)) {
    return "east_asian";
  }
  if (displayed && WESTERN_COUNTRY.test(displayed)) {
    return "western";
  }

  return "other";
}

export function starterMedium(artwork: Artwork): TasteStarterMedium {
  const label = artworkTasteMedium(artwork)?.label ?? "";
  if (PAINTING_MEDIUMS.has(label)) {
    return "painting";
  }
  if (label === "도자기") {
    return "ceramic";
  }
  if (label === "조각") {
    return "object";
  }
  return "other";
}

export function pickTasteStarterPool(artworks: Artwork[]): Artwork[] {
  const catalog = prepareDiscoveryArtworks(artworks).filter(isTasteStarterEligible);
  if (catalog.length === 0) {
    return [];
  }

  const remaining = [...catalog].sort(compareStarterCandidates);
  const picked: Artwork[] = [];
  const pickedIds = new Set<string>();
  const artistCounts = new Map<string, number>();
  const movementCounts = new Map<string, number>();
  const periodCounts = new Map<string, number>();
  const regionCounts = emptyRegionCounts();
  const mediumCounts = emptyMediumCounts();

  const famousIds = new Set(
    pickFamousExploreArtworks(catalog, 12).map((artwork) => artwork.id),
  );
  const koreanFamousIds = new Set(
    pickKoreanExploreArtworks(catalog, 8).map((artwork) => artwork.id),
  );

  const tryPick = (
    predicate: (artwork: Artwork) => boolean,
    limit: number,
    options?: { relaxDiversity?: boolean },
  ) => {
    const relax = options?.relaxDiversity === true;
    for (const artwork of remaining) {
      if (picked.length >= TASTE_STARTER_POOL_MAX) {
        return;
      }
      if (countPicked(picked, predicate) >= limit) {
        return;
      }
      if (!predicate(artwork) || pickedIds.has(artwork.id)) {
        continue;
      }
      if (!canPickArtwork(artwork, {
        artistCounts,
        movementCounts,
        periodCounts,
        regionCounts,
        mediumCounts,
        relaxDiversity: relax,
        fillingMinimum: picked.length < TASTE_STARTER_POOL_MIN,
      })) {
        continue;
      }
      picked.push(artwork);
      pickedIds.add(artwork.id);
      bumpCounts(artwork, {
        artistCounts,
        movementCounts,
        periodCounts,
        regionCounts,
        mediumCounts,
      });
    }
  };

  tryPick((artwork) => famousIds.has(artwork.id), 8);
  tryPick((artwork) => koreanFamousIds.has(artwork.id), 6);
  tryPick((artwork) => starterRegion(artwork) === "korean", REGION_TARGETS.korean);
  tryPick(
    (artwork) => starterRegion(artwork) === "east_asian",
    REGION_TARGETS.east_asian,
  );
  tryPick(
    (artwork) => starterRegion(artwork) === "western",
    REGION_TARGETS.western,
  );
  tryPick((artwork) => starterRegion(artwork) === "other", REGION_TARGETS.other);
  tryPick((artwork) => starterMedium(artwork) === "ceramic", MEDIUM_TARGETS.ceramic);
  tryPick((artwork) => starterMedium(artwork) === "object", MEDIUM_TARGETS.object);
  tryPick(
    (artwork) => starterMedium(artwork) === "painting",
    MEDIUM_TARGETS.painting,
  );
  tryPick(() => true, TASTE_STARTER_POOL_MAX);

  if (picked.length < TASTE_STARTER_POOL_MIN) {
    tryPick(() => true, TASTE_STARTER_POOL_MAX, { relaxDiversity: true });
  }

  return picked.slice(0, TASTE_STARTER_POOL_MAX);
}

export function normalizeTasteStarterSelectionIds(
  artworkIds: readonly string[],
  allowedIds?: ReadonlySet<string>,
): string[] {
  const unique: string[] = [];
  const seen = new Set<string>();
  for (const value of artworkIds) {
    const id = value.trim();
    if (!id || seen.has(id)) {
      continue;
    }
    if (allowedIds && !allowedIds.has(id)) {
      continue;
    }
    seen.add(id);
    unique.push(id);
    if (unique.length >= TASTE_STARTER_MAX_SELECTIONS) {
      break;
    }
  }
  return unique;
}

function canPickArtwork(
  artwork: Artwork,
  state: {
    artistCounts: Map<string, number>;
    movementCounts: Map<string, number>;
    periodCounts: Map<string, number>;
    regionCounts: Record<TasteStarterRegion, number>;
    mediumCounts: Record<TasteStarterMedium, number>;
    relaxDiversity: boolean;
    fillingMinimum: boolean;
  },
): boolean {
  const artistKey = starterArtistKey(artwork);
  if ((state.artistCounts.get(artistKey) ?? 0) >= TASTE_STARTER_MAX_PER_ARTIST) {
    return false;
  }
  if (state.relaxDiversity) {
    return true;
  }

  const movementKey = starterMovementKey(artwork);
  if (
    movementKey &&
    (state.movementCounts.get(movementKey) ?? 0) >= MAX_PER_MOVEMENT
  ) {
    return false;
  }

  const periodKey = starterPeriodKey(artwork);
  if (periodKey && (state.periodCounts.get(periodKey) ?? 0) >= MAX_PER_PERIOD) {
    return false;
  }

  if (state.fillingMinimum) {
    return true;
  }

  const region = starterRegion(artwork);
  if (state.regionCounts[region] >= REGION_TARGETS[region]) {
    return false;
  }
  const medium = starterMedium(artwork);
  if (state.mediumCounts[medium] >= MEDIUM_TARGETS[medium]) {
    return false;
  }
  return true;
}

function bumpCounts(
  artwork: Artwork,
  state: {
    artistCounts: Map<string, number>;
    movementCounts: Map<string, number>;
    periodCounts: Map<string, number>;
    regionCounts: Record<TasteStarterRegion, number>;
    mediumCounts: Record<TasteStarterMedium, number>;
  },
) {
  const artistKey = starterArtistKey(artwork);
  state.artistCounts.set(artistKey, (state.artistCounts.get(artistKey) ?? 0) + 1);

  const movementKey = starterMovementKey(artwork);
  if (movementKey) {
    state.movementCounts.set(
      movementKey,
      (state.movementCounts.get(movementKey) ?? 0) + 1,
    );
  }

  const periodKey = starterPeriodKey(artwork);
  if (periodKey) {
    state.periodCounts.set(
      periodKey,
      (state.periodCounts.get(periodKey) ?? 0) + 1,
    );
  }

  state.regionCounts[starterRegion(artwork)] += 1;
  state.mediumCounts[starterMedium(artwork)] += 1;
}

function starterScore(artwork: Artwork): number {
  let score = koreanFirstDisplayPriority(artwork);
  if (artworkHasUsableImage(artwork)) {
    score += 20;
  }
  if (artwork.title_ko?.trim()) {
    score += 8;
  }
  if (artwork.artist_ko?.trim()) {
    score += 8;
  }
  if (artwork.movement?.trim()) {
    score += 6;
  }
  if (artwork.period?.trim() || artwork.year_text?.trim()) {
    score += 6;
  }
  if (artwork.medium?.trim()) {
    score += 6;
  }
  if (artwork.country?.trim()) {
    score += 4;
  }
  if (artwork.museum?.trim()) {
    score += 2;
  }
  if (
    artwork.short_description?.trim() ||
    artwork.short_description_ko?.trim()
  ) {
    score += 4;
  }
  return score;
}

function compareStarterCandidates(left: Artwork, right: Artwork): number {
  const scoreDiff = starterScore(right) - starterScore(left);
  if (scoreDiff !== 0) {
    return scoreDiff;
  }
  return left.id.localeCompare(right.id);
}

function starterMovementKey(artwork: Artwork): string | null {
  return artworkTasteMovement(artwork)?.keys[0] ?? null;
}

function starterPeriodKey(artwork: Artwork): string | null {
  return artworkTastePeriod(artwork)?.keys[0] ?? null;
}

function isKoreanCountry(country: string | null): boolean {
  const stored = country?.trim() ?? "";
  if (!stored) {
    return false;
  }
  if (KOREAN_COUNTRY.test(stored)) {
    return true;
  }
  const displayed = countryDisplayName(stored);
  return Boolean(displayed && KOREAN_COUNTRY.test(displayed));
}

function countPicked(
  picked: Artwork[],
  predicate: (artwork: Artwork) => boolean,
): number {
  let count = 0;
  for (const artwork of picked) {
    if (predicate(artwork)) {
      count += 1;
    }
  }
  return count;
}

function emptyRegionCounts(): Record<TasteStarterRegion, number> {
  return { korean: 0, east_asian: 0, western: 0, other: 0 };
}

function emptyMediumCounts(): Record<TasteStarterMedium, number> {
  return { painting: 0, ceramic: 0, object: 0, other: 0 };
}
