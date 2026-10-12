import { type Artwork } from "@/lib/artwork";
import {
  TITLE_PLAUSIBLE,
  TITLE_STRONG,
  pickDiverseCandidates,
  type ScoredArtwork,
} from "@/lib/artwork-identify-match";
import { similarSearchNeedles } from "@/lib/artwork-identify-similar";
import {
  identifyTextSimilarity,
  lastNameSimilarity,
} from "@/lib/artwork-identify-text";
import {
  famousWorkTitlesForArtist,
  normalizeArtworkTitle,
  titleIdentityScore,
} from "@/lib/artwork-identify-title";
import type { ArtworkIdentifyAnalysis } from "@/lib/artwork-identify-types";
import { isPlaceholderArtistName } from "@/lib/localized-text";

export type IdentifyRetrievalSource =
  | "title"
  | "artist"
  | "famous_alias"
  | "visual";

export type IdentifyRetrievedArtwork = {
  artwork: Artwork;
  sources: IdentifyRetrievalSource[];
};

export const MAX_VISUAL_VERIFY_CANDIDATES = 12;
export const MIN_STAGE2_CANDIDATES = 2;
export const MAX_STAGE2_CANDIDATES = 4;
const ARTIST_STRONG = 0.74;
const FAMOUS_TITLE_MATCH = 0.82;

export function mergeIdentifyRetrievalRoutes(routes: {
  title: Artwork[];
  artist: Artwork[];
  famousAlias: Artwork[];
  visual: Artwork[];
}): IdentifyRetrievedArtwork[] {
  const byId = new Map<string, IdentifyRetrievedArtwork>();

  addRoute(byId, routes.title, "title");
  addRoute(byId, routes.famousAlias, "famous_alias");
  addRoute(byId, routes.artist, "artist");
  addRoute(byId, routes.visual, "visual");

  return [...byId.values()];
}

export function classifyRetrievalSources(
  analysis: ArtworkIdentifyAnalysis,
  artwork: Artwork,
): IdentifyRetrievalSource[] {
  const sources: IdentifyRetrievalSource[] = [];
  const titleScore = titleIdentityScore(
    analysis.possibleTitle,
    artwork.title,
    artwork.title_ko,
    { possibleArtist: analysis.possibleArtist },
  );
  if (titleScore >= 0.36) {
    sources.push("title");
  }

  const artistScore = artistIdentityScore(analysis.possibleArtist, artwork);
  if (artistScore >= ARTIST_STRONG) {
    sources.push("artist");
  }

  if (isFamousWorkForArtist(analysis.possibleArtist, artwork)) {
    sources.push("famous_alias");
  }

  if (hasVisualNeedleOverlap(analysis, artwork)) {
    sources.push("visual");
  }

  return sources;
}

export function annotateRetrievedArtworks(
  analysis: ArtworkIdentifyAnalysis,
  retrieved: IdentifyRetrievedArtwork[],
): IdentifyRetrievedArtwork[] {
  return retrieved.map((item) => ({
    artwork: item.artwork,
    sources: uniqueSources([
      ...item.sources,
      ...classifyRetrievalSources(analysis, item.artwork),
    ]),
  }));
}

export function retrieveFromCatalog(
  analysis: ArtworkIdentifyAnalysis,
  catalog: Artwork[],
): IdentifyRetrievedArtwork[] {
  return catalog
    .map((artwork) => ({
      artwork,
      sources: classifyRetrievalSources(analysis, artwork),
    }))
    .filter((item) => item.sources.length > 0);
}

export function pickVisualVerifyPool(params: {
  scored: ScoredArtwork[];
  retrieved: IdentifyRetrievedArtwork[];
}): Artwork[] {
  const scoredById = new Map(
    params.scored.map((item) => [item.artwork.id, item]),
  );
  const retrievedById = new Map(
    params.retrieved.map((item) => [item.artwork.id, item]),
  );
  const ranked = params.retrieved
    .filter((item) => hasUsableVerifyImage(item.artwork))
    .map((item) => {
      const scored = scoredById.get(item.artwork.id);
      return {
        artwork: item.artwork,
        titleScore: scored?.titleScore ?? 0,
        artistScore: scored?.artistScore ?? 0,
        movementScore: scored?.movementScore ?? 0,
        visualScore: scored?.visualScore ?? 0,
        identityScore: scored?.identityScore ?? 0,
        total: verifyPriorityScore(item, scored),
      } satisfies ScoredArtwork;
    })
    .sort((left, right) => right.total - left.total);

  const picked = pickDiverseCandidates(
    ranked,
    MAX_VISUAL_VERIFY_CANDIDATES,
  ).map((item) => item.artwork);

  return ensureFamousArtistWorks({
    pool: picked,
    retrievedById,
    scoredById,
  });
}

export function isCanonicalStarryNight(artwork: Artwork): boolean {
  const title = normalizeArtworkTitle(artwork.title);
  const titleKo = (artwork.title_ko ?? "").trim();
  const blob = `${title} ${titleKo}`.toLowerCase();
  if (/rhone|rhône|론강/.test(blob)) {
    return false;
  }
  return (
    title === "starry night" ||
    titleKo === "별이 빛나는 밤" ||
    titleIdentityScore("The Starry Night", artwork.title, artwork.title_ko) >=
      0.95
  );
}

export function oldTitleOnlyPool(
  scored: ScoredArtwork[],
  limit: number,
): Artwork[] {
  return pickDiverseCandidates(
    scored.filter((item) => item.titleScore >= 0.36),
    limit,
  ).map((item) => item.artwork);
}

function ensureFamousArtistWorks(params: {
  pool: Artwork[];
  retrievedById: Map<string, IdentifyRetrievedArtwork>;
  scoredById: Map<string, ScoredArtwork>;
}): Artwork[] {
  const famous = [...params.retrievedById.values()].filter(
    (item) =>
      item.sources.includes("famous_alias") &&
      hasUsableVerifyImage(item.artwork),
  );
  if (famous.length === 0) {
    return params.pool;
  }

  const pool = [...params.pool];
  const seen = new Set(pool.map((artwork) => artwork.id));

  for (const item of famous) {
    if (seen.has(item.artwork.id)) {
      continue;
    }
    if (pool.length < MAX_VISUAL_VERIFY_CANDIDATES) {
      pool.push(item.artwork);
      seen.add(item.artwork.id);
      continue;
    }

    const replaceAt = lastReplaceableIndex(pool, params.scoredById, params.retrievedById);
    if (replaceAt < 0) {
      continue;
    }
    seen.delete(pool[replaceAt].id);
    pool[replaceAt] = item.artwork;
    seen.add(item.artwork.id);
  }

  return pool;
}

function lastReplaceableIndex(
  pool: Artwork[],
  scoredById: Map<string, ScoredArtwork>,
  retrievedById: Map<string, IdentifyRetrievedArtwork>,
): number {
  for (let index = pool.length - 1; index >= 0; index -= 1) {
    const artwork = pool[index];
    if (!artwork) {
      continue;
    }
    const scored = scoredById.get(artwork.id);
    const retrieved = retrievedById.get(artwork.id);
    const strongTitle = (scored?.titleScore ?? 0) >= TITLE_STRONG;
    const famousRow = retrieved?.sources.includes("famous_alias") ?? false;
    if (!strongTitle && !famousRow) {
      return index;
    }
  }
  return -1;
}

function verifyPriorityScore(
  retrieved: IdentifyRetrievedArtwork,
  scored: ScoredArtwork | undefined,
): number {
  const titleScore = scored?.titleScore ?? 0;
  let total = titleScore;
  if (titleScore >= TITLE_STRONG) {
    total += 8;
  } else if (titleScore >= TITLE_PLAUSIBLE) {
    total += 4;
  }
  if (retrieved.sources.includes("famous_alias")) {
    total += 3;
  }
  if (retrieved.sources.includes("artist")) {
    total += 1.2;
  }
  if (retrieved.sources.includes("visual")) {
    total += 0.6;
  }
  total += (scored?.artistScore ?? 0) * 0.05;
  return total;
}

function addRoute(
  byId: Map<string, IdentifyRetrievedArtwork>,
  artworks: Artwork[],
  source: IdentifyRetrievalSource,
) {
  for (const artwork of artworks) {
    const existing = byId.get(artwork.id);
    if (existing) {
      existing.sources = uniqueSources([...existing.sources, source]);
      continue;
    }
    byId.set(artwork.id, { artwork, sources: [source] });
  }
}

function uniqueSources(
  sources: IdentifyRetrievalSource[],
): IdentifyRetrievalSource[] {
  return [...new Set(sources)];
}

function artistIdentityScore(
  possibleArtist: string | null,
  artwork: Artwork,
): number {
  return Math.max(
    identifyTextSimilarity(possibleArtist, artwork.artist),
    identifyTextSimilarity(possibleArtist, artwork.artist_ko),
    lastNameSimilarity(possibleArtist, artwork.artist),
    lastNameSimilarity(possibleArtist, artwork.artist_ko),
  );
}

function isFamousWorkForArtist(
  possibleArtist: string | null,
  artwork: Artwork,
): boolean {
  if (isPlaceholderArtistName(possibleArtist) || !possibleArtist?.trim()) {
    return false;
  }
  return famousWorkTitlesForArtist(possibleArtist).some(
    (title) =>
      titleIdentityScore(title, artwork.title, artwork.title_ko, {
        possibleArtist,
      }) >= FAMOUS_TITLE_MATCH,
  );
}

function hasVisualNeedleOverlap(
  analysis: ArtworkIdentifyAnalysis,
  artwork: Artwork,
): boolean {
  const needles = similarSearchNeedles(analysis).map((needle) =>
    needle.toLowerCase(),
  );
  if (needles.length === 0) {
    return false;
  }
  const haystack = [
    artwork.title,
    artwork.title_ko,
    artwork.short_description,
    artwork.short_description_ko,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return needles.some((needle) => haystack.includes(needle));
}

function hasUsableVerifyImage(artwork: Artwork): boolean {
  return Boolean(artwork.image_url?.trim());
}
