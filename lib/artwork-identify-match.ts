import { normalizeMovementLabel } from "@/data/movement-normalization";
import { type Artwork } from "@/lib/artwork";
import {
  identifyTextSimilarity,
  lastNameSimilarity,
  tokenizeIdentifyText,
} from "@/lib/artwork-identify-text";
import { titleIdentityScore } from "@/lib/artwork-identify-title";
import {
  EMPTY_VISUAL_READING,
  NO_MATCH_FALLBACK,
  type ArtworkIdentifyAnalysis,
  type ArtworkIdentifyResponse,
  type ArtworkObjectVisualFeatures,
  type ArtworkVisibleText,
  type ArtworkVisualReading,
  type IdentifyConfidence,
  type IdentifyStatus,
  type IdentityVisualVerification,
} from "@/lib/artwork-identify-types";

export const TITLE_STRONG = 0.82;
export const TITLE_PLAUSIBLE = 0.58;
export const TITLE_VERIFY = 0.36;
/** Title scores this close already rank as a tie. They are not one exact work. */
const TITLE_SCORE_TIE = 0.02;
export const MAX_IDENTITY_CANDIDATES = 3;

export type IdentityMatchOptions = {
  /** Do not confirm one catalog work when another title is equally strong. */
  separateSimilarWorks?: boolean;
};

export type ScoredArtwork = {
  artwork: Artwork;
  titleScore: number;
  artistScore: number;
  movementScore: number;
  visualScore: number;
  identityScore: number;
  total: number;
};

export function createNoMatchResponse(
  analysis?: Partial<ArtworkIdentifyAnalysis>,
): ArtworkIdentifyResponse {
  return {
    status: "no_match",
    candidates: [],
    similarArtworks: [],
    analysis: {
      possibleTitle: analysis?.possibleTitle ?? null,
      possibleArtist: analysis?.possibleArtist ?? null,
      possibleMovement: analysis?.possibleMovement ?? null,
      visualFeatures: analysis?.visualFeatures ?? [],
      visualReading: analysis?.visualReading ?? { ...EMPTY_VISUAL_READING },
      identityConfidence:
        analysis?.identityConfidence ?? analysis?.confidence ?? "low",
      confidence: analysis?.identityConfidence ?? analysis?.confidence ?? "low",
      fallbackDescription: analysis?.fallbackDescription ?? NO_MATCH_FALLBACK,
      objectVisual: analysis?.objectVisual ?? null,
      visibleText: analysis?.visibleText ?? null,
      imageQuality: analysis?.imageQuality ?? null,
    },
  };
}

export function parseModelAnalysis(raw: unknown): ArtworkIdentifyAnalysis | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }

  const record = raw as Record<string, unknown>;
  const visualFeatures = toStringList(
    record.visualFeatures ?? record.visual_features,
  );
  const visualReading = parseVisualReading(
    record.visualReading ?? record.visual_reading,
  );
  const objectVisual = parseObjectVisual(
    record.objectVisual ?? record.object_visual,
  );
  const visibleText =
    parseVisibleText(record.visibleText ?? record.visible_text) ??
    parseVisibleText(record);
  const identityConfidence = toConfidence(
    record.identityConfidence ?? record.identity_confidence ?? record.confidence,
  );

  return {
    possibleTitle: toNullableString(record.possibleTitle ?? record.possible_title),
    possibleArtist: toNullableString(
      record.possibleArtist ?? record.possible_artist,
    ),
    possibleMovement: toNullableString(
      record.possibleMovement ?? record.possible_movement,
    ),
    visualFeatures,
    visualReading,
    identityConfidence,
    confidence: identityConfidence,
    objectVisual,
    visibleText,
    imageQuality: toImageQuality(record.imageQuality ?? record.image_quality),
  };
}

export function extractJsonObject(text: string): unknown {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const payload = fenced?.[1]?.trim() ?? trimmed;
  const start = payload.indexOf("{");
  const end = payload.lastIndexOf("}");

  if (start < 0 || end <= start) {
    throw new Error("JSON object not found");
  }

  return JSON.parse(payload.slice(start, end + 1)) as unknown;
}

export function matchArtworksToAnalysis(
  analysis: ArtworkIdentifyAnalysis,
  catalog: Artwork[],
  options?: IdentityMatchOptions,
): ArtworkIdentifyResponse {
  return matchScoredArtworks(
    analysis,
    scoreIdentityCatalog(analysis, catalog),
    options,
  );
}

export function scoreIdentityArtwork(
  artwork: Artwork,
  analysis: ArtworkIdentifyAnalysis,
): ScoredArtwork {
  return scoreArtwork(artwork, analysis);
}

export function scoreIdentityCatalog(
  analysis: ArtworkIdentifyAnalysis,
  catalog: Artwork[],
): ScoredArtwork[] {
  return catalog
    .map((artwork) => scoreArtwork(artwork, analysis))
    .sort(compareIdentifyScores);
}

export function matchScoredArtworks(
  analysis: ArtworkIdentifyAnalysis,
  scored: ScoredArtwork[],
  options?: IdentityMatchOptions,
): ArtworkIdentifyResponse {
  const eligible = scored.filter((item) =>
    hasPlausibleTitleIdentity(item.titleScore),
  );
  const top = eligible[0];

  if (!top) {
    return createNoMatchResponse({
      ...analysis,
      identityConfidence: "low",
      confidence: "low",
      fallbackDescription: NO_MATCH_FALLBACK,
    });
  }

  let status = resolveStatus(top, analysis);
  if (
    options?.separateSimilarWorks &&
    status === "matched" &&
    hasTiedStrongTitle(eligible, top)
  ) {
    status = "uncertain";
  }
  if (status === "no_match") {
    return createNoMatchResponse({
      ...analysis,
      fallbackDescription: NO_MATCH_FALLBACK,
    });
  }

  const selected = pickDiverseCandidates(eligible, MAX_IDENTITY_CANDIDATES);

  return {
    status,
    candidates: selected.map((item) => item.artwork),
    similarArtworks: [],
    analysis: analysisWithStatus(analysis, status),
  };
}

export function parseShortlist(
  raw: unknown,
  allowedIds: string[],
  limit: number,
): string[] {
  if (!raw || typeof raw !== "object") {
    return [];
  }

  const record = raw as Record<string, unknown>;
  const value =
    record.shortlistIds ??
    record.shortlist_ids ??
    record.candidateIds ??
    record.ids;
  const allowed = new Set(allowedIds);
  const ids = Array.isArray(value) ? value : typeof value === "string" ? [value] : [];
  const picked: string[] = [];

  for (const item of ids) {
    if (typeof item !== "string") {
      continue;
    }
    const id = item.trim();
    if (!id || /^(none|null|unknown)$/i.test(id) || !allowed.has(id)) {
      continue;
    }
    if (!picked.includes(id)) {
      picked.push(id);
    }
    if (picked.length >= limit) {
      break;
    }
  }

  return picked;
}

export function parseVerification(
  raw: unknown,
  allowedIds: string[],
): IdentityVisualVerification {
  if (!raw || typeof raw !== "object") {
    return { matchId: null, confidence: "low" };
  }

  const record = raw as Record<string, unknown>;
  const allowed = new Set(allowedIds);
  const matchValue =
    record.matchId ?? record.match_id ?? record.bestMatchingCandidateId;
  const matchId =
    typeof matchValue === "string" &&
    matchValue.trim() &&
    !/^(none|null|unknown)$/i.test(matchValue.trim()) &&
    allowed.has(matchValue.trim())
      ? matchValue.trim()
      : null;
  const confidence =
    record.confidence === "high" ||
    record.confidence === "medium" ||
    record.confidence === "low"
      ? record.confidence
      : matchId
        ? "medium"
        : "low";

  return { matchId, confidence };
}

export function applyIdentityVerification(params: {
  analysis: ArtworkIdentifyAnalysis;
  identity: ArtworkIdentifyResponse;
  verification: IdentityVisualVerification | null;
  verifyPool: Artwork[];
  separateSimilarWorks?: boolean;
}): ArtworkIdentifyResponse {
  const { analysis, identity, verification, verifyPool } = params;
  if (!verification || verification.skipped) {
    if (
      verification?.skipReason === "request_failed" &&
      params.verifyPool.length > 1
    ) {
      return createNoMatchResponse({
        ...analysis,
        fallbackDescription: NO_MATCH_FALLBACK,
      });
    }
    return identity;
  }

  if (!verification.matchId) {
    return createNoMatchResponse({
      ...analysis,
      fallbackDescription: NO_MATCH_FALLBACK,
    });
  }

  const matched =
    verifyPool.find((artwork) => artwork.id === verification.matchId) ??
    identity.candidates.find((artwork) => artwork.id === verification.matchId);
  if (!matched) {
    return createNoMatchResponse({
      ...analysis,
      fallbackDescription: NO_MATCH_FALLBACK,
    });
  }

  const titleScore = titleIdentityScore(
    analysis.possibleTitle,
    matched.title,
    matched.title_ko,
    { possibleArtist: analysis.possibleArtist },
  );
  const tiedCandidates = params.separateSimilarWorks
    ? tiedStrongArtworks(analysis, matched, [...identity.candidates, ...verifyPool])
    : [];
  const status: IdentifyStatus =
    tiedCandidates.length > 1
      ? "uncertain"
      : verification.confidence === "high" || titleScore >= TITLE_STRONG
        ? "matched"
        : "uncertain";

  return {
    status,
    candidates:
      status === "uncertain" && tiedCandidates.length > 1
        ? tiedCandidates.slice(0, MAX_IDENTITY_CANDIDATES)
        : [matched],
    similarArtworks: [],
    analysis: analysisWithStatus(analysis, status),
  };
}

export function applyInsufficientImageGuard(
  response: ArtworkIdentifyResponse,
): ArtworkIdentifyResponse {
  if (response.analysis.imageQuality !== "insufficient" || response.status !== "matched") {
    return response;
  }
  if (response.candidates.length === 0) {
    return createNoMatchResponse(response.analysis);
  }
  return {
    ...response,
    status: "uncertain",
    analysis: analysisWithStatus(response.analysis, "uncertain"),
  };
}

export function pickDiverseCandidates(
  scored: ScoredArtwork[],
  limit: number,
): ScoredArtwork[] {
  const picked: ScoredArtwork[] = [];

  for (const item of scored) {
    if (picked.length >= limit) {
      break;
    }
    const duplicate = picked.some((existing) =>
      isNearDuplicate(existing.artwork, item.artwork),
    );
    if (!duplicate) {
      picked.push(item);
    }
  }

  return picked;
}

export function mergeArtworksById(primary: Artwork[], extra: Artwork[]): Artwork[] {
  const seen = new Set(primary.map((artwork) => artwork.id));
  const merged = [...primary];
  for (const artwork of extra) {
    if (!seen.has(artwork.id)) {
      seen.add(artwork.id);
      merged.push(artwork);
    }
  }
  return merged;
}

function resolveStatus(
  top: ScoredArtwork,
  analysis: ArtworkIdentifyAnalysis,
): IdentifyStatus {
  const identityConfidence = analysis.identityConfidence ?? analysis.confidence;

  if (hasStrongTitleIdentity(top.titleScore) && identityConfidence !== "low") {
    return "matched";
  }

  if (hasPlausibleTitleIdentity(top.titleScore)) {
    return "uncertain";
  }

  return "no_match";
}

function hasStrongTitleIdentity(titleScore: number): boolean {
  return titleScore >= TITLE_STRONG;
}

function hasPlausibleTitleIdentity(titleScore: number): boolean {
  return titleScore >= TITLE_PLAUSIBLE;
}

function scoreArtwork(
  artwork: Artwork,
  analysis: ArtworkIdentifyAnalysis,
): ScoredArtwork {
  const titleScore = titleIdentityScore(
    analysis.possibleTitle,
    artwork.title,
    artwork.title_ko,
    { possibleArtist: analysis.possibleArtist },
  );
  const artistScore = Math.max(
    identifyTextSimilarity(analysis.possibleArtist, artwork.artist),
    identifyTextSimilarity(analysis.possibleArtist, artwork.artist_ko),
    lastNameSimilarity(analysis.possibleArtist, artwork.artist),
    lastNameSimilarity(analysis.possibleArtist, artwork.artist_ko),
  );
  const movementScore = Math.max(
    identifyTextSimilarity(analysis.possibleMovement, artwork.movement),
    identifyTextSimilarity(
      normalizeMovementLabel(analysis.possibleMovement) ?? null,
      normalizeMovementLabel(artwork.movement) ?? artwork.movement,
    ),
  );
  const visualScore = visualFeatureScore(analysis, artwork);

  return {
    artwork,
    titleScore,
    artistScore,
    movementScore,
    visualScore,
    identityScore: titleScore,
    total: titleScore,
  };
}

function compareIdentifyScores(a: ScoredArtwork, b: ScoredArtwork): number {
  if (Math.abs(b.titleScore - a.titleScore) >= TITLE_SCORE_TIE) {
    return b.titleScore - a.titleScore;
  }

  if (Math.abs(b.artistScore - a.artistScore) >= 0.05) {
    return b.artistScore - a.artistScore;
  }

  return b.movementScore - a.movementScore;
}

function analysisWithStatus(
  analysis: ArtworkIdentifyAnalysis,
  status: IdentifyStatus,
): ArtworkIdentifyAnalysis {
  const confidence: IdentifyConfidence =
    status === "matched"
      ? "high"
      : analysis.identityConfidence === "low" || analysis.confidence === "low"
        ? "medium"
        : (analysis.identityConfidence ?? analysis.confidence);

  return {
    possibleTitle: analysis.possibleTitle,
    possibleArtist: analysis.possibleArtist,
    possibleMovement: analysis.possibleMovement,
    visualFeatures: analysis.visualFeatures,
    visualReading: analysis.visualReading,
    identityConfidence: confidence,
    confidence,
    objectVisual: analysis.objectVisual ?? null,
    visibleText: analysis.visibleText ?? null,
    imageQuality: analysis.imageQuality ?? null,
  };
}

function hasTiedStrongTitle(eligible: ScoredArtwork[], top: ScoredArtwork): boolean {
  if (!hasStrongTitleIdentity(top.titleScore)) {
    return false;
  }
  return eligible.some(
    (item) =>
      item.artwork.id !== top.artwork.id &&
      hasStrongTitleIdentity(item.titleScore) &&
      Math.abs(item.titleScore - top.titleScore) < TITLE_SCORE_TIE,
  );
}

function tiedStrongArtworks(
  analysis: ArtworkIdentifyAnalysis,
  chosen: Artwork,
  pool: Artwork[],
): Artwork[] {
  const chosenScore = titleIdentityScore(
    analysis.possibleTitle,
    chosen.title,
    chosen.title_ko,
    { possibleArtist: analysis.possibleArtist },
  );
  if (!hasStrongTitleIdentity(chosenScore)) {
    return [];
  }

  const seen = new Set<string>();
  const tied: Artwork[] = [];
  for (const artwork of [chosen, ...pool]) {
    if (seen.has(artwork.id)) {
      continue;
    }
    const score = titleIdentityScore(
      analysis.possibleTitle,
      artwork.title,
      artwork.title_ko,
      { possibleArtist: analysis.possibleArtist },
    );
    if (
      !hasStrongTitleIdentity(score) ||
      Math.abs(score - chosenScore) >= TITLE_SCORE_TIE
    ) {
      continue;
    }
    seen.add(artwork.id);
    tied.push(artwork);
  }
  return tied;
}

function isNearDuplicate(left: Artwork, right: Artwork): boolean {
  if (left.id === right.id) {
    return true;
  }

  if (
    left.external_id &&
    right.external_id &&
    left.external_source &&
    left.external_source === right.external_source &&
    left.external_id === right.external_id
  ) {
    return true;
  }

  const titleScore = Math.max(
    identifyTextSimilarity(left.title, right.title),
    identifyTextSimilarity(left.title, right.title_ko),
    identifyTextSimilarity(left.title_ko, right.title),
    identifyTextSimilarity(left.title_ko, right.title_ko),
  );
  const artistScore = Math.max(
    identifyTextSimilarity(left.artist, right.artist),
    identifyTextSimilarity(left.artist, right.artist_ko),
    identifyTextSimilarity(left.artist_ko, right.artist),
    identifyTextSimilarity(left.artist_ko, right.artist_ko),
  );

  return (
    (titleScore >= 0.82 && artistScore >= 0.72) ||
    (titleScore >= 0.9 && artistScore >= 0.55)
  );
}

function visualFeatureScore(
  analysis: ArtworkIdentifyAnalysis,
  artwork: Artwork,
): number {
  const features = [
    ...analysis.visualFeatures,
    analysis.visualReading.colors,
    analysis.visualReading.composition,
    analysis.visualReading.technique,
    analysis.visualReading.subjects,
    analysis.visualReading.artisticTraits,
  ].filter((feature): feature is string => Boolean(feature?.trim()));

  if (features.length === 0) {
    return 0;
  }

  const haystack = [
    artwork.title,
    artwork.title_ko,
    artwork.artist,
    artwork.artist_ko,
    artwork.movement,
    artwork.medium,
    artwork.museum,
    artwork.country,
    artwork.short_description,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

  let hits = 0;
  for (const feature of features) {
    const tokens = tokenizeIdentifyText(feature).filter((token) => token.length >= 2);
    if (tokens.length === 0) {
      continue;
    }
    if (tokens.some((token) => haystack.includes(token))) {
      hits += 1;
    }
  }

  return hits / features.length;
}

function parseVisibleText(value: unknown): ArtworkVisibleText | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const record = value as Record<string, unknown>;
  const detectedArtist = toNullableString(
    record.detectedArtist ?? record.detected_artist,
  );
  const detectedTitle = toNullableString(
    record.detectedTitle ?? record.detected_title,
  );
  const detectedYear = toNullableString(
    record.detectedYear ?? record.detected_year,
  );
  const detectedMuseumOrInstitution = toNullableString(
    record.detectedMuseumOrInstitution ??
      record.detected_museum_or_institution ??
      record.detectedMuseum ??
      record.detected_museum,
  );
  const visibleText = toNullableString(
    record.visibleText ?? record.visible_text ?? record.labelText,
  );
  const hasArtworkLabel =
    toOptionalBoolean(record.hasArtworkLabel ?? record.has_artwork_label) ??
    Boolean(
      detectedArtist ||
        detectedTitle ||
        detectedYear ||
        detectedMuseumOrInstitution ||
        visibleText,
    );
  const textConfidence = inferTextConfidence(
    record.textConfidence ?? record.text_confidence,
    detectedArtist,
    detectedTitle,
  );

  if (
    !hasArtworkLabel &&
    !detectedArtist &&
    !detectedTitle &&
    !detectedYear &&
    !detectedMuseumOrInstitution &&
    !visibleText
  ) {
    return null;
  }

  return {
    hasArtworkLabel,
    visibleText,
    detectedArtist,
    detectedTitle,
    detectedYear,
    detectedMuseumOrInstitution,
    textConfidence,
  };
}

function inferTextConfidence(
  value: unknown,
  detectedArtist: string | null,
  detectedTitle: string | null,
): IdentifyConfidence {
  const parsed = toOptionalConfidence(value);
  if (parsed) {
    return parsed;
  }
  if (detectedArtist && detectedTitle) {
    return "medium";
  }
  return "low";
}

function parseObjectVisual(value: unknown): ArtworkObjectVisualFeatures | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const record = value as Record<string, unknown>;
  const parsed: ArtworkObjectVisualFeatures = {
    objectCategory: toNullableString(
      record.objectCategory ?? record.object_category,
    ),
    material: toNullableString(record.material),
    dominantColor: toNullableString(
      record.dominantColor ?? record.dominant_color,
    ),
    bodyShape: toNullableString(record.bodyShape ?? record.body_shape),
    neckShape: toNullableString(record.neckShape ?? record.neck_shape),
    rimShape: toNullableString(record.rimShape ?? record.rim_shape),
    baseShape: toNullableString(record.baseShape ?? record.base_shape),
    surface: toNullableString(record.surface ?? record.glaze),
    decorationLevel: toNullableString(
      record.decorationLevel ?? record.decoration_level,
    ),
    visibleMotifs: toStringList(
      record.visibleMotifs ?? record.visible_motifs,
    ).slice(0, 6),
    estimatedTradition: toNullableString(
      record.estimatedTradition ?? record.estimated_tradition,
    ),
  };

  const hasValue = [
    parsed.objectCategory,
    parsed.material,
    parsed.dominantColor,
    parsed.bodyShape,
    parsed.neckShape,
    parsed.rimShape,
    parsed.baseShape,
    parsed.surface,
    parsed.decorationLevel,
    parsed.estimatedTradition,
  ].some(Boolean) || (parsed.visibleMotifs?.length ?? 0) > 0;

  return hasValue ? parsed : null;
}

function parseVisualReading(value: unknown): ArtworkVisualReading {
  if (!value || typeof value !== "object") {
    return { ...EMPTY_VISUAL_READING };
  }

  const record = value as Record<string, unknown>;
  return {
    colors: toNullableString(record.colors ?? record.palette),
    composition: toNullableString(record.composition),
    technique: toNullableString(
      record.technique ?? record.expression ?? record.brushwork,
    ),
    subjects: toNullableString(record.subjects ?? record.subject ?? record.motifs),
    artisticTraits: toNullableString(
      record.artisticTraits ?? record.artistic_traits ?? record.styleTraits,
    ),
  };
}

function toNullableString(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  if (!trimmed || /^(unknown|n\/a|none|null|uncertain|모름|불명)$/i.test(trimmed)) {
    return null;
  }
  return trimmed;
}

function toStringList(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 8);
}

function toConfidence(value: unknown): IdentifyConfidence {
  return toOptionalConfidence(value) ?? "low";
}

function toImageQuality(value: unknown): "sufficient" | "insufficient" | null {
  if (value === "sufficient" || value === "insufficient") {
    return value;
  }
  return null;
}

function toOptionalConfidence(value: unknown): IdentifyConfidence | null {
  if (value === "high" || value === "medium" || value === "low") {
    return value;
  }
  return null;
}

function toOptionalBoolean(value: unknown): boolean | null {
  if (typeof value === "boolean") {
    return value;
  }
  if (value === "true" || value === 1 || value === "1") {
    return true;
  }
  if (value === "false" || value === 0 || value === "0") {
    return false;
  }
  return null;
}
