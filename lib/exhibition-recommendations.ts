import { countryDisplayName } from "@/data/country-labels";
import { normalizePeriodLabel } from "@/data/period-normalization";
import {
  artworkDisplayCountry,
  artworkDisplayMovement,
  artworkDisplayPeriod,
  type Artwork,
} from "@/lib/artwork";
import {
  artistDisplayMovement,
  artistDisplayNationality,
  exhibitionArtistDisplayName,
  type Exhibition,
  type ExhibitionArtist,
  type ExhibitionWork,
} from "@/lib/exhibition";
import {
  daysUntilStart,
  exhibitionStatus,
  koreaTodayIso,
  partitionExhibitions,
} from "@/lib/exhibitions";
import { TASTE_MIN_FAVORITES } from "@/lib/taste-profile";

export const EXHIBITION_RECOMMENDATION_MIN_FAVORITES = TASTE_MIN_FAVORITES;
export const TASTE_EXHIBITION_LIMIT = 5;
export const HOME_EXHIBITION_LIMIT = 2;
export const PERSONALIZED_HOME_EXHIBITION_LIMIT = 3;
export const EXHIBITIONS_PAGE_REASON_LIMIT = 12;
export const MAX_RECOMMENDATIONS_PER_VENUE = 2;

export const PERSONALIZED_EXHIBITION_SUBTITLE =
  "저장한 작품을 바탕으로 추천했어요";
export const ARTWORK_AND_SAVED_EXHIBITION_SUBTITLE =
  "저장한 작품과 전시를 바탕으로 추천했어요";
export const SAVED_EXHIBITION_SUBTITLE =
  "저장한 전시를 바탕으로 추천했어요";
export const CATALOG_EXHIBITION_SUBTITLE =
  "지금 볼 수 있는 전시를 골라봤어요";

export type ExhibitionRecommendationSignals = {
  usedArtwork: boolean;
  usedSavedExhibition: boolean;
};

export function exhibitionRecommendationSubtitle(
  input: boolean | ExhibitionRecommendationSignals,
): string {
  if (typeof input === "boolean") {
    return input
      ? PERSONALIZED_EXHIBITION_SUBTITLE
      : CATALOG_EXHIBITION_SUBTITLE;
  }
  if (input.usedArtwork && input.usedSavedExhibition) {
    return ARTWORK_AND_SAVED_EXHIBITION_SUBTITLE;
  }
  if (input.usedArtwork) {
    return PERSONALIZED_EXHIBITION_SUBTITLE;
  }
  if (input.usedSavedExhibition) {
    return SAVED_EXHIBITION_SUBTITLE;
  }
  return CATALOG_EXHIBITION_SUBTITLE;
}

export function recommendationSignalsUsed(
  items: readonly ExhibitionRecommendation[],
): ExhibitionRecommendationSignals {
  return {
    usedArtwork: items.some((item) => item.signals.usedArtwork),
    usedSavedExhibition: items.some((item) => item.signals.usedSavedExhibition),
  };
}

const WEIGHTS = {
  artist: 6,
  workArtist: 5,
  workMovement: 4,
  artistMovement: 4,
  period: 2,
  country: 1,
} as const;

const SAVED_WEIGHTS = {
  artist: 2.5,
  workArtist: 2,
  movement: 1.5,
  venue: 0.4,
  period: 0.3,
  country: 0.3,
} as const;

const MAX_WEAK_SAVED_RECOMMENDATIONS = 2;
const MAX_WEAK_SAVED_PER_VENUE = 1;

const CURRENT_RANK_BONUS = 1;
const NEAR_UPCOMING_DAYS = 30;
const NEAR_UPCOMING_BONUS = 0.5;
const FAR_UPCOMING_DAYS = 120;

type PreferenceBucket = {
  label: string;
  count: number;
};

type PreferenceMaps = {
  artist: Map<string, PreferenceBucket>;
  movement: Map<string, PreferenceBucket>;
  period: Map<string, PreferenceBucket>;
  country: Map<string, PreferenceBucket>;
};

type MatchKind =
  | "artist"
  | "workArtist"
  | "workMovement"
  | "artistMovement"
  | "period"
  | "country"
  | "savedArtist"
  | "savedWorkArtist"
  | "savedMovement"
  | "savedVenue"
  | "savedPeriod"
  | "savedCountry";

type ScoredMatch = {
  kind: MatchKind;
  label: string;
  contribution: number;
};

type ScoredCandidate = {
  exhibition: Exhibition;
  score: number;
  tasteScore: number;
  artworkTasteScore: number;
  savedTasteScore: number;
  matches: ScoredMatch[];
};

export type ExhibitionRecommendation = {
  exhibition: Exhibition;
  reason: string | null;
  personalized: boolean;
  signals: ExhibitionRecommendationSignals;
};

export type RecommendExhibitionsOptions = {
  limit?: number;
  today?: string;
  savedExhibitions?: Exhibition[];
  excludeSaved?: boolean;
};

const EMPTY_SIGNALS: ExhibitionRecommendationSignals = {
  usedArtwork: false,
  usedSavedExhibition: false,
};

export function recommendExhibitions(
  favorites: Artwork[],
  exhibitions: Exhibition[],
  options?: RecommendExhibitionsOptions,
): ExhibitionRecommendation[] {
  try {
    return recommendExhibitionsUnsafe(favorites, exhibitions, options);
  } catch (error) {
    console.error("Exhibition recommendation scoring failed:", error);
    const today = options?.today ?? koreaTodayIso();
    const limit = options?.limit ?? TASTE_EXHIBITION_LIMIT;
    return catalogFallback(
      exhibitions.filter((exhibition) => exhibition.end_date >= today),
      today,
      limit,
    );
  }
}

function recommendExhibitionsUnsafe(
  favorites: Artwork[],
  exhibitions: Exhibition[],
  options?: RecommendExhibitionsOptions,
): ExhibitionRecommendation[] {
  const limit = options?.limit ?? TASTE_EXHIBITION_LIMIT;
  const today = options?.today ?? koreaTodayIso();
  const active = exhibitions.filter((exhibition) => exhibition.end_date >= today);
  const savedShows = options?.savedExhibitions ?? [];
  const savedIds = new Set(savedShows.map((exhibition) => exhibition.id));
  const excludeSaved = options?.excludeSaved ?? savedShows.length > 0;
  const unseen = excludeSaved
    ? active.filter((exhibition) => !savedIds.has(exhibition.id))
    : active;
  const rankingPool = unseen.length > 0 ? unseen : active;

  if (limit <= 0 || active.length === 0) {
    return [];
  }

  if (rankingPool.length === 0) {
    return catalogFallback(active, today, limit);
  }

  const hasArtworkTaste =
    favorites.length >= EXHIBITION_RECOMMENDATION_MIN_FAVORITES;
  const preferences = hasArtworkTaste
    ? buildPreferenceMaps(favorites)
    : emptyPreferenceMaps();
  const savedPreferences =
    savedShows.length > 0 ? buildSavedPreferenceMaps(savedShows) : null;

  if (!hasArtworkTaste && !savedPreferences) {
    return catalogFallback(rankingPool, today, limit);
  }

  const scored = rankingPool.map((exhibition) =>
    scoreExhibition(
      exhibition,
      preferences,
      savedPreferences,
      today,
      savedIds.has(exhibition.id),
    ),
  );
  const personalized = scored
    .filter((candidate) => candidate.tasteScore > 0)
    .sort(compareScored);

  if (personalized.length === 0) {
    return catalogFallback(rankingPool, today, limit);
  }

  const strong = personalized.filter(hasStrongTaste);
  const weak = personalized.filter((candidate) => !hasStrongTaste(candidate));
  const picked = pickWithVenueCap(strong, limit);
  if (picked.length < limit) {
    picked.push(
      ...pickWeakSavedMatches(weak, limit - picked.length, picked),
    );
  }

  const recommendations = picked.map(toRecommendation);
  if (recommendations.length >= limit) {
    return recommendations;
  }

  const pickedIds = new Set(picked.map((candidate) => candidate.exhibition.id));
  const remaining = rankingPool.filter(
    (exhibition) => !pickedIds.has(exhibition.id),
  );
  return [
    ...recommendations,
    ...catalogFallback(
      remaining,
      today,
      limit - recommendations.length,
      venueCountsFrom(picked),
      false,
    ),
  ];
}

export function pickPersonalizedHomeExhibitions(
  favorites: Artwork[],
  exhibitions: Exhibition[],
  options?: RecommendExhibitionsOptions,
): ExhibitionRecommendation[] {
  const limit = options?.limit ?? PERSONALIZED_HOME_EXHIBITION_LIMIT;
  const today = options?.today ?? koreaTodayIso();
  const active = exhibitions.filter((exhibition) => exhibition.end_date >= today);
  const { current, upcoming } = partitionExhibitions(active, today);
  const catalogOrder = [...current, ...upcoming];

  if (limit <= 0 || catalogOrder.length === 0) {
    return [];
  }

  const recommended = recommendExhibitions(favorites, active, {
    limit: Math.max(limit, TASTE_EXHIBITION_LIMIT),
    today,
    savedExhibitions: options?.savedExhibitions,
    excludeSaved: options?.excludeSaved,
  });
  const personalized = recommended.filter((item) => item.personalized);
  const artistConnected = personalized.filter(isArtistConnectedExhibition);
  const rankedPersonalized = [
    ...artistConnected.filter(
      (item) => exhibitionStatus(item.exhibition, today) === "current",
    ),
    ...artistConnected.filter(
      (item) => exhibitionStatus(item.exhibition, today) === "upcoming",
    ),
  ];

  const picked: ExhibitionRecommendation[] = [];
  const seen = new Set<string>();

  for (const item of rankedPersonalized) {
    if (picked.length >= limit) {
      break;
    }
    picked.push(item);
    seen.add(item.exhibition.id);
  }

  for (const exhibition of catalogOrder) {
    if (picked.length >= limit) {
      break;
    }
    if (seen.has(exhibition.id)) {
      continue;
    }
    picked.push(catalogRecommendation(exhibition));
    seen.add(exhibition.id);
  }

  return picked;
}

function isArtistConnectedExhibition(item: ExhibitionRecommendation): boolean {
  return Boolean(
    item.personalized && item.reason?.includes("작품과 연결된 전시"),
  );
}

export function pickHomeExhibitions(
  favorites: Artwork[],
  exhibitions: Exhibition[],
  options?: RecommendExhibitionsOptions,
): ExhibitionRecommendation[] {
  const limit = options?.limit ?? HOME_EXHIBITION_LIMIT;
  const today = options?.today ?? koreaTodayIso();
  const { current } = partitionExhibitions(exhibitions, today);

  if (limit <= 0) {
    return [];
  }

  try {
    const recommended = recommendExhibitions(favorites, exhibitions, {
      limit: Math.max(limit, TASTE_EXHIBITION_LIMIT),
      today,
      savedExhibitions: options?.savedExhibitions,
      excludeSaved: options?.excludeSaved,
    });
    const personalized = recommended.filter((item) => item.personalized);

    if (personalized.length === 0) {
      return current.slice(0, limit).map(catalogRecommendation);
    }

    const picked: ExhibitionRecommendation[] = [];
    const seen = new Set<string>();

    for (const item of personalized) {
      if (picked.length >= limit) {
        break;
      }
      picked.push(item);
      seen.add(item.exhibition.id);
    }

    for (const exhibition of current) {
      if (picked.length >= limit) {
        break;
      }
      if (seen.has(exhibition.id)) {
        continue;
      }
      picked.push(catalogRecommendation(exhibition));
      seen.add(exhibition.id);
    }

    return picked;
  } catch (error) {
    console.error("Home exhibition recommendation failed:", error);
    return current.slice(0, limit).map(catalogRecommendation);
  }
}

function catalogFallback(
  exhibitions: Exhibition[],
  today: string,
  limit: number,
  startingVenueCounts?: Map<string, number>,
  allowVenueOverflow = true,
): ExhibitionRecommendation[] {
  const { current, upcoming } = partitionExhibitions(exhibitions, today);
  const ordered: ScoredCandidate[] = [...current, ...upcoming].map(unscoredCandidate);

  return pickWithVenueCap(
    ordered,
    limit,
    MAX_RECOMMENDATIONS_PER_VENUE,
    startingVenueCounts,
    allowVenueOverflow,
  ).map(catalogRecommendationFromCandidate);
}

function scoreExhibition(
  exhibition: Exhibition,
  preferences: PreferenceMaps,
  savedPreferences: SavedPreferenceMaps | null,
  today: string,
  skipSavedSignals: boolean,
): ScoredCandidate {
  const matches: ScoredMatch[] = [];
  let artworkTasteScore = 0;
  const seenArtists = new Set<string>();

  for (const artist of exhibition.artists) {
    const bucket = matchingArtistBucket(artist, preferences.artist);
    if (!bucket) {
      continue;
    }
    const identity = artistIdentityKey(artist);
    if (seenArtists.has(identity)) {
      continue;
    }
    seenArtists.add(identity);
    const contribution = WEIGHTS.artist * Math.max(1, bucket.count);
    artworkTasteScore += contribution;
    matches.push({
      kind: "artist",
      label: bucket.label,
      contribution,
    });
  }

  const seenWorkArtists = new Set<string>();
  for (const work of exhibition.exhibitionWorks) {
    const bucket = matchingWorkArtistBucket(work, preferences.artist);
    if (!bucket) {
      continue;
    }
    const identity = workArtistIdentityKey(work);
    if (seenWorkArtists.has(identity)) {
      continue;
    }
    seenWorkArtists.add(identity);
    artworkTasteScore += WEIGHTS.workArtist;
    matches.push({
      kind: "workArtist",
      label: bucket.label,
      contribution: WEIGHTS.workArtist,
    });
  }

  const workMovement = firstMatchingMovementFromWorks(
    exhibition.exhibitionWorks,
    preferences.movement,
  );
  if (workMovement) {
    artworkTasteScore += WEIGHTS.workMovement;
    matches.push({
      kind: "workMovement",
      label: workMovement.label,
      contribution: WEIGHTS.workMovement,
    });
  }

  const artistMovement = firstMatchingArtistMovement(
    exhibition.artists,
    preferences.movement,
  );
  if (artistMovement) {
    artworkTasteScore += WEIGHTS.artistMovement;
    matches.push({
      kind: "artistMovement",
      label: artistMovement.label,
      contribution: WEIGHTS.artistMovement,
    });
  }

  const period = firstMatchingPeriod(exhibition, preferences.period);
  if (period) {
    artworkTasteScore += WEIGHTS.period;
    matches.push({
      kind: "period",
      label: period.label,
      contribution: WEIGHTS.period,
    });
  }

  const country = firstMatchingCountry(exhibition, preferences.country);
  if (country) {
    artworkTasteScore += WEIGHTS.country;
    matches.push({
      kind: "country",
      label: country.label,
      contribution: WEIGHTS.country,
    });
  }

  const savedTasteScore =
    savedPreferences && !skipSavedSignals
      ? addSavedExhibitionMatches(exhibition, savedPreferences, matches)
      : 0;
  const tasteScore = artworkTasteScore + savedTasteScore;

  return {
    exhibition,
    artworkTasteScore,
    savedTasteScore,
    tasteScore,
    score: tasteScore + recencyBonus(exhibition, today),
    matches,
  };
}

function recencyBonus(
  exhibition: Pick<Exhibition, "start_date" | "end_date">,
  today: string,
): number {
  const status = exhibitionStatus(exhibition, today);
  if (status === "current") {
    return CURRENT_RANK_BONUS;
  }
  if (status !== "upcoming") {
    return 0;
  }

  const days = daysUntilStart(exhibition, today);
  if (days <= NEAR_UPCOMING_DAYS) {
    return NEAR_UPCOMING_BONUS;
  }
  if (days >= FAR_UPCOMING_DAYS) {
    return -0.5;
  }
  return 0;
}

function recommendationReason(candidate: ScoredCandidate): string | null {
  if (candidate.tasteScore <= 0 || candidate.matches.length === 0) {
    return null;
  }

  const artistMatch = bestMatch(
    candidate.matches,
    (match) => match.kind === "artist" || match.kind === "workArtist",
  );
  if (artistMatch) {
    return `좋아한 ${artistMatch.label} 작품과 연결된 전시예요.`;
  }

  const movementMatch = bestMatch(
    candidate.matches,
    (match) => match.kind === "workMovement" || match.kind === "artistMovement",
  );
  if (movementMatch) {
    return `선호하는 ${movementMatch.label} 작품과 관련된 전시예요.`;
  }

  const periodMatch = candidate.matches.find((match) => match.kind === "period");
  const countryMatch = candidate.matches.find((match) => match.kind === "country");
  if (periodMatch && countryMatch) {
    return `관심을 보인 ${countryTraditionLabel(countryMatch.label, periodMatch.label)}과 연결돼 있어요.`;
  }
  if (periodMatch) {
    return `관심을 보인 ${periodMatch.label}과 연결돼 있어요.`;
  }
  if (countryMatch) {
    return `관심을 보인 ${countryMatch.label}과 연결돼 있어요.`;
  }

  const savedArtistMatch = bestMatch(
    candidate.matches,
    (match) => match.kind === "savedArtist" || match.kind === "savedWorkArtist",
  );
  if (savedArtistMatch) {
    return "저장한 전시에서 관심을 보인 작가와 연결돼요";
  }

  const savedVenueMatch = candidate.matches.find(
    (match) => match.kind === "savedVenue",
  );
  if (savedVenueMatch) {
    return "저장한 전시와 같은 미술관에서 열려요";
  }

  return null;
}

function countryTraditionLabel(country: string, period: string): string {
  const koreanCountry = /한국|대한민국/.test(country);
  const modernPeriod = /근현대|현대/.test(period);
  if (koreanCountry && modernPeriod) {
    return "한국 근현대미술";
  }
  return `${country} ${period}`;
}

function bestMatch(
  matches: ScoredMatch[],
  predicate: (match: ScoredMatch) => boolean,
): ScoredMatch | null {
  let best: ScoredMatch | null = null;
  for (const match of matches) {
    if (!predicate(match)) {
      continue;
    }
    if (!best || match.contribution > best.contribution) {
      best = match;
    }
  }
  return best;
}

function pickWithVenueCap(
  candidates: ScoredCandidate[],
  limit: number,
  maxPerVenue = MAX_RECOMMENDATIONS_PER_VENUE,
  startingVenueCounts?: Map<string, number>,
  allowOverflow = true,
): ScoredCandidate[] {
  const venueCounts = new Map<string, number>(startingVenueCounts);
  const picked: ScoredCandidate[] = [];
  const overflow: ScoredCandidate[] = [];

  for (const candidate of candidates) {
    const venueKey = normalizeKey(candidate.exhibition.venue);
    const count = venueCounts.get(venueKey) ?? 0;
    if (count >= maxPerVenue) {
      overflow.push(candidate);
      continue;
    }
    picked.push(candidate);
    venueCounts.set(venueKey, count + 1);
    if (picked.length >= limit) {
      return picked;
    }
  }

  if (!allowOverflow) {
    return picked;
  }

  for (const candidate of overflow) {
    if (picked.length >= limit) {
      break;
    }
    picked.push(candidate);
  }

  return picked;
}

function compareScored(left: ScoredCandidate, right: ScoredCandidate): number {
  if (right.score !== left.score) {
    return right.score - left.score;
  }
  if (left.exhibition.start_date !== right.exhibition.start_date) {
    return left.exhibition.start_date.localeCompare(right.exhibition.start_date);
  }
  return left.exhibition.title.localeCompare(right.exhibition.title, "ko");
}

function buildPreferenceMaps(favorites: Artwork[]): PreferenceMaps {
  return {
    artist: countArtistPreferences(favorites),
    movement: countDimension(favorites, fieldPreference("movement")),
    period: countDimension(favorites, fieldPreference("period")),
    country: countDimension(favorites, fieldPreference("country")),
  };
}

type SavedPreferenceMaps = {
  artist: Map<string, PreferenceBucket>;
  movement: Map<string, PreferenceBucket>;
  period: Map<string, PreferenceBucket>;
  country: Map<string, PreferenceBucket>;
  venue: Map<string, PreferenceBucket>;
};

function emptyPreferenceMaps(): PreferenceMaps {
  return {
    artist: new Map(),
    movement: new Map(),
    period: new Map(),
    country: new Map(),
  };
}

function emptySavedPreferenceMaps(): SavedPreferenceMaps {
  return {
    artist: new Map(),
    movement: new Map(),
    period: new Map(),
    country: new Map(),
    venue: new Map(),
  };
}

function catalogRecommendation(exhibition: Exhibition): ExhibitionRecommendation {
  return {
    exhibition,
    reason: null,
    personalized: false,
    signals: EMPTY_SIGNALS,
  };
}

function unscoredCandidate(exhibition: Exhibition): ScoredCandidate {
  return {
    exhibition,
    score: 0,
    tasteScore: 0,
    artworkTasteScore: 0,
    savedTasteScore: 0,
    matches: [],
  };
}

function catalogRecommendationFromCandidate(
  candidate: ScoredCandidate,
): ExhibitionRecommendation {
  return catalogRecommendation(candidate.exhibition);
}

function toRecommendation(candidate: ScoredCandidate): ExhibitionRecommendation {
  return {
    exhibition: candidate.exhibition,
    reason: recommendationReason(candidate),
    personalized: candidate.tasteScore > 0,
    signals: {
      usedArtwork: candidate.artworkTasteScore > 0,
      usedSavedExhibition: candidate.savedTasteScore > 0,
    },
  };
}

function hasStrongTaste(candidate: ScoredCandidate): boolean {
  if (candidate.artworkTasteScore > 0) {
    return true;
  }
  return candidate.matches.some(
    (match) =>
      match.kind === "savedArtist" ||
      match.kind === "savedWorkArtist" ||
      match.kind === "savedMovement",
  );
}

function venueCountsFrom(candidates: ScoredCandidate[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const candidate of candidates) {
    const key = normalizeKey(candidate.exhibition.venue);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

function pickWeakSavedMatches(
  candidates: ScoredCandidate[],
  limit: number,
  alreadyPicked: ScoredCandidate[],
): ScoredCandidate[] {
  if (limit <= 0) {
    return [];
  }

  const venueCounts = venueCountsFrom(alreadyPicked);
  const seen = new Set(
    alreadyPicked.map((candidate) => candidate.exhibition.id),
  );
  const picked: ScoredCandidate[] = [];

  for (const candidate of candidates) {
    if (
      picked.length >= limit ||
      picked.length >= MAX_WEAK_SAVED_RECOMMENDATIONS
    ) {
      break;
    }
    if (seen.has(candidate.exhibition.id)) {
      continue;
    }
    const venueKey = normalizeKey(candidate.exhibition.venue);
    if ((venueCounts.get(venueKey) ?? 0) >= MAX_WEAK_SAVED_PER_VENUE) {
      continue;
    }
    picked.push(candidate);
    seen.add(candidate.exhibition.id);
    venueCounts.set(venueKey, (venueCounts.get(venueKey) ?? 0) + 1);
  }

  return picked;
}

function addSavedExhibitionMatches(
  exhibition: Exhibition,
  savedPreferences: SavedPreferenceMaps,
  matches: ScoredMatch[],
): number {
  let savedTasteScore = 0;
  const seenArtists = new Set<string>();

  for (const artist of exhibition.artists) {
    const bucket = matchingArtistBucket(artist, savedPreferences.artist);
    if (!bucket) {
      continue;
    }
    const identity = artistIdentityKey(artist);
    if (seenArtists.has(identity)) {
      continue;
    }
    seenArtists.add(identity);
    savedTasteScore += SAVED_WEIGHTS.artist;
    matches.push({
      kind: "savedArtist",
      label: bucket.label,
      contribution: SAVED_WEIGHTS.artist,
    });
  }

  const seenWorkArtists = new Set<string>();
  for (const work of exhibition.exhibitionWorks) {
    const bucket = matchingWorkArtistBucket(work, savedPreferences.artist);
    if (!bucket) {
      continue;
    }
    const identity = workArtistIdentityKey(work);
    if (seenArtists.has(identity) || seenWorkArtists.has(identity)) {
      continue;
    }
    seenWorkArtists.add(identity);
    savedTasteScore += SAVED_WEIGHTS.workArtist;
    matches.push({
      kind: "savedWorkArtist",
      label: bucket.label,
      contribution: SAVED_WEIGHTS.workArtist,
    });
  }

  const savedMovement =
    firstMatchingMovementFromWorks(
      exhibition.exhibitionWorks,
      savedPreferences.movement,
    ) ??
    firstMatchingArtistMovement(exhibition.artists, savedPreferences.movement) ??
    firstMatchingExhibitionTagMovement(exhibition, savedPreferences.movement);
  if (savedMovement) {
    savedTasteScore += SAVED_WEIGHTS.movement;
    matches.push({
      kind: "savedMovement",
      label: savedMovement.label,
      contribution: SAVED_WEIGHTS.movement,
    });
  }

  const savedVenue = firstBucket(
    [normalizeKey(exhibition.venue)],
    savedPreferences.venue,
  );
  if (savedVenue) {
    savedTasteScore += SAVED_WEIGHTS.venue;
    matches.push({
      kind: "savedVenue",
      label: savedVenue.label,
      contribution: SAVED_WEIGHTS.venue,
    });
  }

  const savedPeriod = firstMatchingPeriod(exhibition, savedPreferences.period);
  if (savedPeriod) {
    savedTasteScore += SAVED_WEIGHTS.period;
    matches.push({
      kind: "savedPeriod",
      label: savedPeriod.label,
      contribution: SAVED_WEIGHTS.period,
    });
  }

  const savedCountry = firstMatchingCountry(exhibition, savedPreferences.country);
  if (savedCountry) {
    savedTasteScore += SAVED_WEIGHTS.country;
    matches.push({
      kind: "savedCountry",
      label: savedCountry.label,
      contribution: SAVED_WEIGHTS.country,
    });
  }

  return savedTasteScore;
}

function buildSavedPreferenceMaps(
  savedExhibitions: Exhibition[],
): SavedPreferenceMaps {
  const maps = emptySavedPreferenceMaps();

  for (const exhibition of savedExhibitions) {
    for (const artist of exhibition.artists) {
      addNamedPreference(
        maps.artist,
        nameKeys(
          artist.artist_name,
          artist.artist_name_ko,
          artist.profile?.canonical_name,
          artist.profile?.name_ko,
          artist.profile?.name_en,
        ),
        exhibitionArtistDisplayName(artist),
      );

      const storedMovement = artist.profile?.movement?.trim();
      if (storedMovement) {
        const label = artistDisplayMovement(artist.profile) ?? storedMovement;
        addNamedPreference(
          maps.movement,
          dimensionKeys("movement", storedMovement, label),
          label,
        );
      }

      const storedCountry = artist.profile?.nationality?.trim();
      if (storedCountry) {
        const label = artistDisplayNationality(artist.profile) ?? storedCountry;
        addNamedPreference(
          maps.country,
          dimensionKeys("country", storedCountry, label),
          label,
        );
      }
    }

    for (const work of exhibition.exhibitionWorks) {
      addNamedPreference(
        maps.artist,
        nameKeys(work.artist_name, work.artwork?.artist, work.artwork?.artist_ko),
        work.artwork?.artist_ko?.trim() ||
          work.artwork?.artist?.trim() ||
          work.artist_name?.trim() ||
          "",
      );

      const storedMovement = work.artwork?.movement?.trim();
      if (work.artwork && storedMovement) {
        const label = artworkDisplayMovement(work.artwork) ?? storedMovement;
        addNamedPreference(
          maps.movement,
          dimensionKeys("movement", storedMovement, label),
          label,
        );
      }

      const storedPeriod = work.artwork?.period?.trim();
      if (work.artwork && storedPeriod) {
        const label = artworkDisplayPeriod(work.artwork) ?? storedPeriod;
        addNamedPreference(
          maps.period,
          dimensionKeys("period", storedPeriod, label),
          label,
        );
      }

      const storedCountry = work.artwork?.country?.trim();
      if (work.artwork && storedCountry) {
        const label = artworkDisplayCountry(work.artwork) ?? storedCountry;
        addNamedPreference(
          maps.country,
          dimensionKeys("country", storedCountry, label),
          label,
        );
      }
    }

    for (const tag of exhibition.tags) {
      const storedMovement = tag.movement?.trim();
      if (storedMovement) {
        addNamedPreference(
          maps.movement,
          dimensionKeys("movement", storedMovement, storedMovement),
          storedMovement,
        );
      }
      const storedPeriod = tag.period?.trim();
      if (storedPeriod) {
        const label = normalizePeriodLabel(storedPeriod) ?? storedPeriod;
        addNamedPreference(
          maps.period,
          dimensionKeys("period", storedPeriod, label),
          label,
        );
      }
      const storedCountry = tag.country?.trim();
      if (storedCountry) {
        const label = countryDisplayName(storedCountry) ?? storedCountry;
        addNamedPreference(
          maps.country,
          dimensionKeys("country", storedCountry, label),
          label,
        );
      }
    }

    addNamedPreference(
      maps.venue,
      [normalizeKey(exhibition.venue)],
      exhibition.venue,
    );
  }

  return maps;
}

function addNamedPreference(
  counts: Map<string, PreferenceBucket>,
  keys: string[],
  label: string,
): void {
  const usableKeys = keys.filter(Boolean);
  const trimmedLabel = label.trim();
  if (usableKeys.length === 0 || !trimmedLabel) {
    return;
  }

  let bucket: PreferenceBucket | undefined;
  for (const key of usableKeys) {
    bucket = counts.get(key);
    if (bucket) {
      break;
    }
  }

  if (bucket) {
    bucket.count += 1;
    if (preferLabel(trimmedLabel, bucket.label)) {
      bucket.label = trimmedLabel;
    }
  } else {
    bucket = { label: trimmedLabel, count: 1 };
  }

  for (const key of usableKeys) {
    counts.set(key, bucket);
  }
}

function firstMatchingExhibitionTagMovement(
  exhibition: Exhibition,
  preferences: Map<string, PreferenceBucket>,
): PreferenceBucket | null {
  for (const tag of exhibition.tags) {
    const stored = tag.movement?.trim();
    if (!stored) {
      continue;
    }
    const bucket = firstBucket(
      dimensionKeys("movement", stored, stored),
      preferences,
    );
    if (bucket) {
      return bucket;
    }
  }
  return null;
}

function countArtistPreferences(artworks: Artwork[]): Map<string, PreferenceBucket> {
  const counts = new Map<string, PreferenceBucket>();

  for (const artwork of artworks) {
    const artist = artwork.artist?.trim() || null;
    const artistKo = artwork.artist_ko?.trim() || null;
    if (!artist && !artistKo) {
      continue;
    }

    const label = artistKo ?? artist ?? "";
    const keys = nameKeys(artist, artistKo);
    if (keys.length === 0) {
      continue;
    }

    let bucket: PreferenceBucket | undefined;
    for (const key of keys) {
      bucket = counts.get(key);
      if (bucket) {
        break;
      }
    }

    if (bucket) {
      bucket.count += 1;
      if (preferLabel(label, bucket.label)) {
        bucket.label = label;
      }
    } else {
      bucket = { label, count: 1 };
    }

    for (const key of keys) {
      counts.set(key, bucket);
    }
  }

  return counts;
}

function countDimension(
  artworks: Artwork[],
  getValue: (artwork: Artwork) => { keys: string[]; label: string } | null,
): Map<string, PreferenceBucket> {
  const counts = new Map<string, PreferenceBucket>();

  for (const artwork of artworks) {
    const value = getValue(artwork);
    if (!value) {
      continue;
    }

    let bucket: PreferenceBucket | undefined;
    for (const key of value.keys) {
      bucket = counts.get(key);
      if (bucket) {
        break;
      }
    }

    if (bucket) {
      bucket.count += 1;
      if (preferLabel(value.label, bucket.label)) {
        bucket.label = value.label;
      }
    } else {
      bucket = { label: value.label, count: 1 };
    }

    for (const key of value.keys) {
      counts.set(key, bucket);
    }
  }

  return counts;
}

function fieldPreference(key: "movement" | "period" | "country") {
  return (artwork: Artwork): { keys: string[]; label: string } | null => {
    const stored = artwork[key]?.trim() || null;
    if (!stored) {
      return null;
    }

    const label = exhibitionPreferenceLabel(key, artwork);
    if (!label) {
      return null;
    }

    return {
      keys: dimensionKeys(key, stored, label),
      label,
    };
  };
}

function exhibitionPreferenceLabel(
  key: "movement" | "period" | "country",
  artwork: Artwork,
): string {
  if (key === "movement") {
    return artworkDisplayMovement(artwork) ?? artwork.movement ?? "";
  }
  if (key === "period") {
    return artworkDisplayPeriod(artwork) ?? artwork.period ?? "";
  }
  return artworkDisplayCountry(artwork) ?? artwork.country ?? "";
}

function matchingArtistBucket(
  artist: ExhibitionArtist,
  preferences: Map<string, PreferenceBucket>,
): PreferenceBucket | null {
  return firstBucket(
    nameKeys(
      artist.artist_name,
      artist.artist_name_ko,
      artist.profile?.canonical_name,
      artist.profile?.name_ko,
      artist.profile?.name_en,
    ),
    preferences,
  );
}

function matchingWorkArtistBucket(
  work: ExhibitionWork,
  preferences: Map<string, PreferenceBucket>,
): PreferenceBucket | null {
  return firstBucket(
    nameKeys(
      work.artist_name,
      work.artwork?.artist,
      work.artwork?.artist_ko,
    ),
    preferences,
  );
}

function firstMatchingMovementFromWorks(
  works: ExhibitionWork[],
  preferences: Map<string, PreferenceBucket>,
): PreferenceBucket | null {
  for (const work of works) {
    const artwork = work.artwork;
    const stored = artwork?.movement?.trim();
    if (!artwork || !stored) {
      continue;
    }
    const label = artworkDisplayMovement(artwork) ?? stored;
    const bucket = firstBucket(dimensionKeys("movement", stored, label), preferences);
    if (bucket) {
      return bucket;
    }
  }
  return null;
}

function firstMatchingArtistMovement(
  artists: ExhibitionArtist[],
  preferences: Map<string, PreferenceBucket>,
): PreferenceBucket | null {
  for (const artist of artists) {
    const stored = artist.profile?.movement?.trim();
    if (!stored) {
      continue;
    }
    const label = artistDisplayMovement(artist.profile) ?? stored;
    const bucket = firstBucket(dimensionKeys("movement", stored, label), preferences);
    if (bucket) {
      return bucket;
    }
  }
  return null;
}

function firstMatchingPeriod(
  exhibition: Exhibition,
  preferences: Map<string, PreferenceBucket>,
): PreferenceBucket | null {
  for (const tag of exhibition.tags) {
    const stored = tag.period?.trim();
    if (!stored) {
      continue;
    }
    const label = normalizePeriodLabel(stored) ?? stored;
    const bucket = firstBucket(dimensionKeys("period", stored, label), preferences);
    if (bucket) {
      return bucket;
    }
  }

  for (const work of exhibition.exhibitionWorks) {
    const artwork = work.artwork;
    const stored = artwork?.period?.trim();
    if (!artwork || !stored) {
      continue;
    }
    const label = artworkDisplayPeriod(artwork) ?? stored;
    const bucket = firstBucket(dimensionKeys("period", stored, label), preferences);
    if (bucket) {
      return bucket;
    }
  }

  return null;
}

function firstMatchingCountry(
  exhibition: Exhibition,
  preferences: Map<string, PreferenceBucket>,
): PreferenceBucket | null {
  for (const tag of exhibition.tags) {
    const stored = tag.country?.trim();
    if (!stored) {
      continue;
    }
    const label = countryDisplayName(stored) ?? stored;
    const bucket = firstBucket(dimensionKeys("country", stored, label), preferences);
    if (bucket) {
      return bucket;
    }
  }

  for (const artist of exhibition.artists) {
    const stored = artist.profile?.nationality?.trim();
    if (!stored) {
      continue;
    }
    const label = artistDisplayNationality(artist.profile) ?? stored;
    const bucket = firstBucket(dimensionKeys("country", stored, label), preferences);
    if (bucket) {
      return bucket;
    }
  }

  for (const work of exhibition.exhibitionWorks) {
    const artwork = work.artwork;
    const stored = artwork?.country?.trim();
    if (!artwork || !stored) {
      continue;
    }
    const label = artworkDisplayCountry(artwork) ?? stored;
    const bucket = firstBucket(dimensionKeys("country", stored, label), preferences);
    if (bucket) {
      return bucket;
    }
  }

  return null;
}

function firstBucket(
  keys: string[],
  preferences: Map<string, PreferenceBucket>,
): PreferenceBucket | null {
  for (const key of keys) {
    const bucket = preferences.get(key);
    if (bucket) {
      return bucket;
    }
  }
  return null;
}

function artistIdentityKey(artist: ExhibitionArtist): string {
  return (
    artist.artist_id ??
    nameKeys(artist.artist_name, artist.artist_name_ko)[0] ??
    exhibitionArtistDisplayName(artist)
  );
}

function workArtistIdentityKey(work: ExhibitionWork): string {
  return (
    work.artwork?.artist_ko?.trim() ||
    work.artwork?.artist?.trim() ||
    work.artist_name?.trim() ||
    work.id
  );
}

function nameKeys(...values: Array<string | null | undefined>): string[] {
  const keys = new Set<string>();
  for (const value of values) {
    const trimmed = value?.trim();
    if (!trimmed) {
      continue;
    }
    keys.add(normalizeKey(trimmed));
  }
  return [...keys];
}

function dimensionKeys(
  dimension: "movement" | "period" | "country",
  stored: string,
  label: string,
): string[] {
  const keys = new Set<string>([normalizeKey(stored), normalizeKey(label)]);
  if (dimension === "country") {
    for (const alias of countryAliases(stored, label)) {
      keys.add(alias);
    }
  }
  return [...keys];
}

function countryAliases(stored: string, label: string): string[] {
  const blob = `${stored} ${label}`;
  if (!/한국|대한민국|korea|korean/i.test(blob)) {
    return [];
  }
  return [
    normalizeKey("한국"),
    normalizeKey("대한민국"),
    normalizeKey("korea"),
    normalizeKey("south korea"),
    normalizeKey("korean"),
  ];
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
