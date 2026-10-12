import {
  normalizeMovementLabel,
  normalizeMovementKey,
} from "@/data/movement-normalization";
import { normalizePeriodLabel } from "@/data/period-normalization";
import {
  artworkDisplayMovement,
  artworkDisplayPeriod,
  type Artwork,
} from "@/lib/artwork";
import {
  identifyTextSimilarity,
  lastNameSimilarity,
  normalizeIdentifyText,
  tokenizeIdentifyText,
} from "@/lib/artwork-identify-text";
import type {
  ArtworkIdentifyAnalysis,
  ArtworkObjectVisualFeatures,
  ArtworkSimilarWork,
} from "@/lib/artwork-identify-types";
import { isPlaceholderArtistName } from "@/lib/localized-text";

export const MAX_SIMILAR_ARTWORKS = 3;
/** Extra object candidates kept for visual rerank before the final top 3. */
export const OBJECT_SIMILAR_RERANK_POOL = 8;
/** Combined-score floor. Strong single signals can pass on their own. */
export const MIN_SIMILAR_SCORE = 0.36;
const MOVEMENT_STRONG = 0.72;
const ARTIST_STRONG = 0.74;
const ARTIST_SUPPORTING = 0.5;
const SUBJECT_STRONG = 0.7;
const SUBJECT_SUPPORTING = 0.28;
const YEAR_PROXIMITY = 40;

const GENERIC_MOVEMENT_KEYS = new Set(
  [
    "art",
    "painting",
    "modern",
    "modernism",
    "contemporary",
    "contemporary art",
    "미술",
    "회화",
    "서양화",
    "동양화",
    "현대",
    "현대미술",
    "근현대",
    "모더니즘",
  ].map((value) => normalizeMovementKey(value)),
);

const GENERIC_SUBJECT_TOKENS = new Set([
  "인물",
  "사람",
  "풍경",
  "배경",
  "전경",
  "여자",
  "남자",
  "portrait",
  "landscape",
  "figure",
  "people",
  "scene",
  "view",
]);

const STOP_TOKENS = new Set([
  "작품",
  "그림",
  "사진",
  "색감",
  "색채",
  "표현",
  "구도",
  "화면",
  "특징",
  "느낌",
  "처럼",
  "보여요",
  "보이는",
  "있는",
  "같은",
  "매우",
  "조금",
  "약간",
  "전체",
  "부분",
  "사용",
  "보임",
  "보입",
  "추정",
  "가능",
  "미술",
  "화풍",
  "양식",
  "사조",
  "this",
  "that",
  "with",
  "from",
  "work",
  "painting",
  "image",
  "photo",
  "color",
  "colors",
]);

type SimilarScore = {
  artwork: Artwork;
  total: number;
  movementScore: number;
  artistScore: number;
  periodScore: number;
  subjectScore: number;
  visualScore: number;
};

export function pickSimilarCatalogArtworks(
  analysis: ArtworkIdentifyAnalysis,
  catalog: Artwork[],
  limit = MAX_SIMILAR_ARTWORKS,
): ArtworkSimilarWork[] {
  if (isObjectLikeAnalysis(analysis)) {
    return pickSimilarObjectArtworks(analysis, catalog, limit);
  }

  const scored = catalog
    .map((artwork) => scoreSimilarArtwork(artwork, analysis))
    .filter((item) => isUsefulSimilar(item))
    .sort((left, right) => {
      if (Math.abs(right.total - left.total) >= 0.02) {
        return right.total - left.total;
      }
      if (Math.abs(right.movementScore - left.movementScore) >= 0.04) {
        return right.movementScore - left.movementScore;
      }
      if (Math.abs(right.artistScore - left.artistScore) >= 0.04) {
        return right.artistScore - left.artistScore;
      }
      return Number(Boolean(right.artwork.image_url?.trim())) -
        Number(Boolean(left.artwork.image_url?.trim()));
    });

  const artistLed = (scored[0]?.artistScore ?? 0) >= ARTIST_STRONG;
  const picked: SimilarScore[] = [];

  for (const item of scored) {
    if (picked.length >= limit) {
      break;
    }
    if (picked.some((existing) => isNearDuplicate(existing.artwork, item.artwork))) {
      continue;
    }
    if (!artistLed && countSameArtist(picked, item.artwork) >= 1) {
      continue;
    }
    picked.push(item);
  }

  return picked.map((item) => ({
    ...item.artwork,
    similarReason: similarPaintingReason(item),
  }));
}

export function similarSearchNeedles(analysis: ArtworkIdentifyAnalysis): string[] {
  const tokens = distinctiveSubjectTokens(analysis);
  return tokens.filter((token) => token.length >= 2).slice(0, 3);
}

export function objectSearchNeedles(analysis: ArtworkIdentifyAnalysis): string[] {
  if (!isObjectLikeAnalysis(analysis)) {
    return [];
  }

  const visual = resolvedObjectVisual(analysis);
  const needles: string[] = [];
  const seen = new Set<string>();

  const add = (value: string | null | undefined) => {
    const trimmed = value?.trim();
    if (!trimmed || trimmed.length < 2) {
      return;
    }
    const key = normalizeIdentifyText(trimmed) || trimmed.toLowerCase();
    if (key.length < 2 || seen.has(key)) {
      return;
    }
    seen.add(key);
    needles.push(trimmed);
  };

  if (isCeramicLike(visual, analysis)) {
    add("도자기");
    add("ceramic");
    add("porcelain");
  }
  if (hasWhitePorcelainSignal(visual, analysis)) {
    add("백자");
    add("porcelain");
  }
  if (hasCeladonSignal(visual, analysis)) {
    add("청자");
    add("celadon");
  }
  if (hasJarSignal(visual, analysis)) {
    add("항아리");
    add("jar");
  }
  if (hasBottleSignal(visual, analysis)) {
    add("병");
    add("bottle");
  }

  for (const token of expandObjectTokens(objectVisualBlob(visual, analysis))) {
    if (token.length >= 2 && !OBJECT_STOP_TOKENS.has(token)) {
      add(token);
    }
  }

  return needles.slice(0, 8);
}

export function isObjectLikeAnalysis(analysis: ArtworkIdentifyAnalysis): boolean {
  const visual = analysis.objectVisual;
  if (visual?.objectCategory && !isPaintingCategory(visual.objectCategory)) {
    return true;
  }

  const blob = analysisObjectBlob(analysis);
  const objectHit = OBJECT_HINTS.test(blob);
  if (!objectHit) {
    return false;
  }

  return !PAINTING_HINTS.test(blob);
}

function scoreSimilarArtwork(
  artwork: Artwork,
  analysis: ArtworkIdentifyAnalysis,
): SimilarScore {
  const movementScore = similarMovementScore(analysis.possibleMovement, artwork);
  const artistScore = similarArtistScore(analysis.possibleArtist, artwork);
  const periodScore = similarPeriodScore(analysis, artwork);
  const subjectScore = similarSubjectScore(analysis, artwork);
  const visualScore = similarVisualScore(analysis, artwork);
  const total = Math.min(
    1,
    movementScore * 0.42 +
      artistScore * 0.34 +
      periodScore * 0.14 +
      subjectScore * 0.22 +
      visualScore * 0.1,
  );

  return {
    artwork,
    total,
    movementScore,
    artistScore,
    periodScore,
    subjectScore,
    visualScore,
  };
}

function isUsefulSimilar(item: SimilarScore): boolean {
  const genericMovement =
    isGenericMovement(item.artwork.movement) &&
    isGenericMovement(normalizeMovementLabel(item.artwork.movement));
  const strongMovement =
    item.movementScore >= MOVEMENT_STRONG && !genericMovement;
  const strongArtist = item.artistScore >= ARTIST_STRONG;
  const strongSubject = item.subjectScore >= SUBJECT_STRONG;
  const combined =
    !genericMovement &&
    item.movementScore >= 0.55 &&
    (item.subjectScore >= SUBJECT_SUPPORTING ||
      item.artistScore >= ARTIST_SUPPORTING ||
      item.periodScore >= 0.7) &&
    item.total >= MIN_SIMILAR_SCORE;

  return strongMovement || strongArtist || strongSubject || combined;
}

function similarMovementScore(
  possibleMovement: string | null,
  artwork: Artwork,
): number {
  if (!possibleMovement || isGenericMovement(possibleMovement)) {
    return 0;
  }

  return Math.max(
    identifyTextSimilarity(possibleMovement, artwork.movement),
    identifyTextSimilarity(
      normalizeMovementLabel(possibleMovement),
      artworkDisplayMovement(artwork),
    ),
    identifyTextSimilarity(
      normalizeMovementLabel(possibleMovement),
      normalizeMovementLabel(artwork.movement),
    ),
  );
}

function similarArtistScore(
  possibleArtist: string | null,
  artwork: Artwork,
): number {
  if (!possibleArtist || isPlaceholderArtistName(possibleArtist)) {
    return 0;
  }

  return Math.max(
    identifyTextSimilarity(possibleArtist, artwork.artist),
    identifyTextSimilarity(possibleArtist, artwork.artist_ko),
    lastNameSimilarity(possibleArtist, artwork.artist),
    lastNameSimilarity(possibleArtist, artwork.artist_ko),
  );
}

function similarPeriodScore(
  analysis: ArtworkIdentifyAnalysis,
  artwork: Artwork,
): number {
  const analysisPeriod = inferAnalysisPeriod(analysis);
  const catalogPeriod = artworkDisplayPeriod(artwork);
  const labelScore = analysisPeriod
    ? Math.max(
        identifyTextSimilarity(analysisPeriod, catalogPeriod),
        identifyTextSimilarity(analysisPeriod, artwork.period),
      )
    : 0;

  const analysisYear = inferAnalysisYear(analysis);
  const catalogYear = parseArtworkYear(artwork);
  let yearScore = 0;
  if (analysisYear != null && catalogYear != null) {
    const delta = Math.abs(analysisYear - catalogYear);
    if (delta <= YEAR_PROXIMITY) {
      yearScore = 1 - delta / (YEAR_PROXIMITY * 2);
    }
  }

  return Math.max(labelScore, yearScore);
}

function similarSubjectScore(
  analysis: ArtworkIdentifyAnalysis,
  artwork: Artwork,
): number {
  const tokens = distinctiveSubjectTokens(analysis);
  if (tokens.length === 0) {
    return genericSubjectScore(analysis, artwork);
  }

  const haystack = catalogTextHaystack(artwork);
  if (!haystack) {
    return 0;
  }

  let hits = 0;
  for (const token of tokens) {
    if (haystack.includes(token)) {
      hits += 1;
    }
  }

  return hits / tokens.length;
}

function genericSubjectScore(
  analysis: ArtworkIdentifyAnalysis,
  artwork: Artwork,
): number {
  const generic = subjectTokens(analysis).filter((token) =>
    GENERIC_SUBJECT_TOKENS.has(token),
  );
  if (generic.length === 0) {
    return 0;
  }

  const haystack = catalogTextHaystack(artwork);
  if (!haystack) {
    return 0;
  }

  let hits = 0;
  for (const token of generic) {
    if (haystack.includes(token)) {
      hits += 1;
    }
  }

  return Math.min(0.3, (hits / generic.length) * 0.3);
}

function similarVisualScore(
  analysis: ArtworkIdentifyAnalysis,
  artwork: Artwork,
): number {
  const tokens = [
    ...tokenizeIdentifyText(analysis.visualReading.colors ?? ""),
    ...tokenizeIdentifyText(analysis.visualReading.technique ?? ""),
    ...tokenizeIdentifyText(analysis.visualReading.artisticTraits ?? ""),
    ...analysis.visualFeatures.flatMap((feature) => tokenizeIdentifyText(feature)),
  ].filter((token) => token.length >= 2 && !STOP_TOKENS.has(token));

  if (tokens.length === 0) {
    return 0;
  }

  const haystack = catalogTextHaystack(artwork, true);
  if (!haystack) {
    return 0;
  }

  let hits = 0;
  for (const token of tokens) {
    if (haystack.includes(token)) {
      hits += 1;
    }
  }

  return Math.min(1, hits / Math.min(tokens.length, 6));
}

function distinctiveSubjectTokens(analysis: ArtworkIdentifyAnalysis): string[] {
  return subjectTokens(analysis).filter(
    (token) => !GENERIC_SUBJECT_TOKENS.has(token),
  );
}

function subjectTokens(analysis: ArtworkIdentifyAnalysis): string[] {
  const movementKey = analysis.possibleMovement
    ? normalizeMovementKey(
        normalizeMovementLabel(analysis.possibleMovement) ??
          analysis.possibleMovement,
      )
    : "";
  const values = [analysis.visualReading.subjects, ...analysis.visualFeatures];
  const tokens: string[] = [];
  const seen = new Set<string>();

  for (const value of values) {
    if (!value) {
      continue;
    }
    for (const token of tokenizeIdentifyText(value)) {
      if (token.length < 2 || STOP_TOKENS.has(token) || seen.has(token)) {
        continue;
      }
      if (movementKey && normalizeMovementKey(token) === movementKey) {
        continue;
      }
      seen.add(token);
      tokens.push(token);
    }
  }

  return tokens;
}

function catalogTextHaystack(artwork: Artwork, includeStyle = false): string {
  return [
    artwork.title,
    artwork.title_ko,
    artwork.short_description,
    artwork.short_description_ko,
    includeStyle ? artwork.movement : null,
    includeStyle ? artwork.medium : null,
    includeStyle ? artwork.period : null,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "");
}

function inferAnalysisPeriod(analysis: ArtworkIdentifyAnalysis): string | null {
  const values = [analysis.visualReading.artisticTraits, ...analysis.visualFeatures];
  const movementKey = analysis.possibleMovement
    ? normalizeMovementKey(
        normalizeMovementLabel(analysis.possibleMovement) ??
          analysis.possibleMovement,
      )
    : "";

  for (const value of values) {
    if (!value) {
      continue;
    }
    const century = value.match(/(\d{1,2})\s*세기/);
    if (century) {
      return `${century[1]}세기`;
    }
    const period = normalizePeriodLabel(value);
    if (!period) {
      continue;
    }
    if (movementKey && normalizeMovementKey(period) === movementKey) {
      continue;
    }
    return period;
  }
  return null;
}

function inferAnalysisYear(analysis: ArtworkIdentifyAnalysis): number | null {
  const text = [
    analysis.visualReading.artisticTraits,
    analysis.possibleMovement,
    ...analysis.visualFeatures,
  ]
    .filter(Boolean)
    .join(" ");

  const century = text.match(/(\d{1,2})\s*세기/);
  if (century) {
    const value = Number(century[1]);
    if (value >= 10 && value <= 21) {
      return (value - 1) * 100 + 50;
    }
  }

  const year = text.match(/\b(1[0-9]{3}|20[0-2][0-9])\b/);
  if (!year) {
    return null;
  }
  return Number(year[1]);
}

function parseArtworkYear(artwork: Artwork): number | null {
  const text = artwork.year_text?.trim();
  if (!text) {
    return null;
  }

  const years = [...text.matchAll(/\b(\d{3,4})\b/g)]
    .map((match) => Number(match[1]))
    .filter((year) => year >= 100 && year <= 2100);
  if (years.length === 0) {
    return null;
  }

  return Math.round(years.reduce((sum, year) => sum + year, 0) / years.length);
}

function isGenericMovement(value: string | null | undefined): boolean {
  const trimmed = value?.trim();
  if (!trimmed) {
    return true;
  }
  return GENERIC_MOVEMENT_KEYS.has(normalizeMovementKey(trimmed));
}

function countSameArtist(picked: SimilarScore[], artwork: Artwork): number {
  return picked.filter((item) => isSameArtistName(item.artwork, artwork)).length;
}

function isSameArtistName(left: Artwork, right: Artwork): boolean {
  const leftNames = [left.artist, left.artist_ko]
    .map((value) => value?.trim().toLowerCase())
    .filter((value): value is string => Boolean(value) && !isPlaceholderArtistName(value));
  const rightNames = new Set(
    [right.artist, right.artist_ko]
      .map((value) => value?.trim().toLowerCase())
      .filter((value): value is string => Boolean(value) && !isPlaceholderArtistName(value)),
  );
  if (leftNames.length === 0 || rightNames.size === 0) {
    return false;
  }
  return leftNames.some((name) => rightNames.has(name));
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

const OBJECT_HINTS =
  /도자기|백자|청자|항아리|토기|자기|옹기|화병|기물|ceramic|porcelain|pottery|stoneware|earthenware|celadon|vessel|vase|jar|bowl/i;
const PAINTING_HINTS =
  /회화|유화|수채|캔버스|붓터치|brushwork|oil on canvas|watercolor|acrylic|painting|canvas/i;
const PAINTING_CATEGORY = /painting|print|drawing|회화|판화|드로잉/i;
const CERAMIC_HINTS =
  /도자기|백자|청자|토기|자기|옹기|ceramic|porcelain|pottery|stoneware|earthenware|celadon/i;
const WHITE_HINTS = /white|whitish|ivory|cream|백색|흰|백자/i;
const CELADON_HINTS = /celadon|청자|청록/i;
const JAR_HINTS = /jar|vessel|항아리|달항아리|moon jar|둥근/i;
const BOTTLE_HINTS = /bottle|vase|병|화병/i;
const PAINTING_MEDIUM =
  /oil|canvas|watercolor|tempera|acrylic|print|engraving|etching|유화|수채|회화|판화|캔버스/i;
const OBJECT_MEDIUM =
  /ceramic|porcelain|pottery|stoneware|celadon|earthenware|도자|백자|청자|토기|자기/i;

const OBJECT_STOP_TOKENS = new Set([
  ...STOP_TOKENS,
  "object",
  "category",
  "shape",
  "level",
  "short",
  "slightly",
  "visible",
]);

const OBJECT_SYNONYMS: Record<string, string[]> = {
  ceramic: ["ceramic", "도자기", "porcelain", "pottery", "자기"],
  porcelain: ["porcelain", "백자", "ceramic", "도자기", "자기"],
  pottery: ["pottery", "ceramic", "도자기", "토기"],
  도자기: ["도자기", "ceramic", "porcelain", "pottery"],
  백자: ["백자", "porcelain", "white", "자기"],
  청자: ["청자", "celadon"],
  celadon: ["celadon", "청자"],
  jar: ["jar", "항아리", "vessel", "달항아리"],
  vessel: ["vessel", "jar", "항아리", "기물"],
  항아리: ["항아리", "jar", "vessel", "달항아리"],
  달항아리: ["달항아리", "moon", "jar", "항아리"],
  moon: ["moon", "달항아리", "jar"],
  bottle: ["bottle", "병", "vase"],
  vase: ["vase", "병", "화병", "bottle"],
  병: ["병", "bottle", "vase"],
  white: ["white", "백색", "흰", "ivory", "백자"],
  백색: ["백색", "white", "흰", "백자"],
  흰: ["흰", "white", "백색", "백자"],
  round: ["round", "둥근", "globular", "moon"],
  둥근: ["둥근", "round", "globular"],
  globular: ["globular", "round", "둥근"],
  short: ["short", "짧은"],
  짧은: ["짧은", "short"],
  wide: ["wide", "넓은", "broad"],
  넓은: ["넓은", "wide"],
  glaze: ["glaze", "유약"],
  유약: ["유약", "glaze"],
  plain: ["plain", "무문", "소박"],
};

type ObjectSimilarScore = {
  artwork: Artwork;
  total: number;
  categoryScore: number;
  bodyScore: number;
  materialScore: number;
  colorScore: number;
  profileScore: number;
  decorationScore: number;
  traditionScore: number;
};

function pickSimilarObjectArtworks(
  analysis: ArtworkIdentifyAnalysis,
  catalog: Artwork[],
  limit: number,
): ArtworkSimilarWork[] {
  const visual = resolvedObjectVisual(analysis);
  const scored = catalog
    .map((artwork) => scoreSimilarObjectArtwork(artwork, analysis, visual))
    .filter((item) => isUsefulSimilarObject(item))
    .sort((left, right) => {
      if (Math.abs(right.total - left.total) >= 0.02) {
        return right.total - left.total;
      }
      if (Math.abs(right.bodyScore - left.bodyScore) >= 0.04) {
        return right.bodyScore - left.bodyScore;
      }
      if (Math.abs(right.materialScore - left.materialScore) >= 0.04) {
        return right.materialScore - left.materialScore;
      }
      return Number(Boolean(right.artwork.image_url?.trim())) -
        Number(Boolean(left.artwork.image_url?.trim()));
    });

  const picked: ObjectSimilarScore[] = [];
  for (const item of scored) {
    if (picked.length >= limit) {
      break;
    }
    if (picked.some((existing) => isNearDuplicate(existing.artwork, item.artwork))) {
      continue;
    }
    picked.push(item);
  }

  return picked.map((item) => ({
    ...item.artwork,
    similarReason: similarObjectReason(visual, item),
  }));
}

function scoreSimilarObjectArtwork(
  artwork: Artwork,
  analysis: ArtworkIdentifyAnalysis,
  visual: ArtworkObjectVisualFeatures,
): ObjectSimilarScore {
  const haystack = objectCatalogHaystack(artwork);
  const categoryScore = traitOverlapScore(
    [visual.objectCategory, jarOrBottleHint(visual, analysis)],
    haystack,
  );
  const bodyScore = traitOverlapScore([visual.bodyShape], haystack);
  const materialScore = traitOverlapScore([visual.material], haystack);
  const colorScore = traitOverlapScore([visual.dominantColor], haystack);
  const profileScore = traitOverlapScore(
    [visual.neckShape, visual.rimShape, visual.baseShape],
    haystack,
  );
  const decorationScore = traitOverlapScore(
    [visual.decorationLevel, visual.surface, ...(visual.visibleMotifs ?? [])],
    haystack,
  );
  const traditionScore = Math.max(
    traitOverlapScore([visual.estimatedTradition], haystack),
    similarPeriodScore(analysis, artwork) * 0.5,
  );

  let total = Math.min(
    1,
    categoryScore * 0.28 +
      bodyScore * 0.22 +
      materialScore * 0.18 +
      colorScore * 0.14 +
      profileScore * 0.1 +
      decorationScore * 0.08 +
      traditionScore * 0.06,
  );

  if (looksLikePaintingArtwork(artwork)) {
    total *= 0.2;
  }

  return {
    artwork,
    total,
    categoryScore,
    bodyScore,
    materialScore,
    colorScore,
    profileScore,
    decorationScore,
    traditionScore,
  };
}

function isUsefulSimilarObject(item: ObjectSimilarScore): boolean {
  if (looksLikePaintingArtwork(item.artwork) && item.categoryScore < 0.55) {
    return false;
  }

  const strongCategory =
    item.categoryScore >= 0.5 &&
    (item.bodyScore >= 0.3 ||
      item.materialScore >= 0.4 ||
      item.colorScore >= 0.4);
  const strongMaterial =
    item.materialScore >= 0.5 &&
    (item.bodyScore >= 0.25 || item.colorScore >= 0.3 || item.categoryScore >= 0.3);
  const combined =
    item.total >= 0.32 &&
    (item.categoryScore >= 0.35 || item.materialScore >= 0.4);

  return strongCategory || strongMaterial || combined;
}

function similarPaintingReason(item: SimilarScore): string | null {
  if (item.movementScore >= MOVEMENT_STRONG) {
    return "비슷한 표현 방식의 특징이 보여요.";
  }
  if (item.subjectScore >= SUBJECT_STRONG) {
    return "비슷한 소재의 특징이 보여요.";
  }
  if (item.visualScore >= 0.4) {
    return "색감과 표현이 비슷해 보여요.";
  }
  if (item.artistScore >= ARTIST_STRONG) {
    return "비슷한 표현의 특징이 보여요.";
  }
  return "사진의 특징과 비슷한 점이 보여요.";
}

function similarObjectReason(
  visual: ArtworkObjectVisualFeatures,
  item: ObjectSimilarScore,
): string | null {
  const round =
    item.bodyScore >= 0.35 &&
    /round|globular|둥근|moon|달항아리/i.test(
      `${visual.bodyShape ?? ""} ${item.artwork.title} ${item.artwork.title_ko ?? ""}`,
    );
  const whiteGlaze =
    item.colorScore >= 0.35 &&
    WHITE_HINTS.test(
      `${visual.dominantColor ?? ""} ${visual.surface ?? ""} ${item.artwork.title_ko ?? ""} ${item.artwork.medium ?? ""}`,
    );
  const shortNeck =
    item.profileScore >= 0.25 && /short|짧은/i.test(visual.neckShape ?? "");
  const wideBody =
    item.bodyScore >= 0.3 && /wide|넓은|round|둥근|globular/i.test(visual.bodyShape ?? "");

  if (round && whiteGlaze) {
    return "둥근 형태와 백색 유약이 비슷해요.";
  }
  if (shortNeck && wideBody) {
    return "짧은 목과 넓은 몸체가 유사해요.";
  }
  if (item.materialScore >= 0.5 && whiteGlaze) {
    return "백색 자기와 유약 느낌이 비슷해요.";
  }
  if (item.categoryScore >= 0.5 && item.bodyScore >= 0.35) {
    return "비슷한 기형과 실루엣이 보여요.";
  }
  return null;
}

function resolvedObjectVisual(
  analysis: ArtworkIdentifyAnalysis,
): ArtworkObjectVisualFeatures {
  const explicit = analysis.objectVisual;
  if (explicit && hasObjectVisualValues(explicit)) {
    return explicit;
  }
  return inferObjectVisual(analysis);
}

function inferObjectVisual(
  analysis: ArtworkIdentifyAnalysis,
): ArtworkObjectVisualFeatures {
  const blob = analysisObjectBlob(analysis);
  return {
    objectCategory: JAR_HINTS.test(blob)
      ? "ceramic vessel"
      : BOTTLE_HINTS.test(blob)
        ? "bottle"
        : CERAMIC_HINTS.test(blob)
          ? "ceramic"
          : null,
    material: hasWhitePorcelainSignal(null, analysis)
      ? "porcelain"
      : hasCeladonSignal(null, analysis)
        ? "celadon"
        : CERAMIC_HINTS.test(blob)
          ? "ceramic"
          : null,
    dominantColor: WHITE_HINTS.test(blob)
      ? "white"
      : CELADON_HINTS.test(blob)
        ? "celadon"
        : null,
    bodyShape: /둥근|round|globular|달항아리|moon/i.test(blob)
      ? "round globular jar"
      : /넓은|wide/i.test(blob)
        ? "wide body"
        : null,
    neckShape: /짧은 목|short neck/i.test(blob) ? "short neck" : null,
    rimShape: null,
    baseShape: null,
    surface: /유약|glaze/i.test(blob) ? "glaze" : null,
    decorationLevel: /무문|plain|장식 없/i.test(blob) ? "plain" : null,
    visibleMotifs: [],
    estimatedTradition: null,
  };
}

function hasObjectVisualValues(visual: ArtworkObjectVisualFeatures): boolean {
  return [
    visual.objectCategory,
    visual.material,
    visual.dominantColor,
    visual.bodyShape,
    visual.neckShape,
    visual.rimShape,
    visual.baseShape,
    visual.surface,
    visual.decorationLevel,
    visual.estimatedTradition,
  ].some((value) => Boolean(value?.trim())) ||
    (visual.visibleMotifs?.length ?? 0) > 0;
}

function traitOverlapScore(
  values: Array<string | null | undefined>,
  haystack: string,
): number {
  const queryTokens = tokenizeIdentifyText(values.filter(Boolean).join(" ")).filter(
    (token) => token.length >= 2 && !OBJECT_STOP_TOKENS.has(token),
  );
  if (queryTokens.length === 0 || !haystack) {
    return 0;
  }

  const uniqueTokens: string[] = [];
  const seen = new Set<string>();
  for (const token of queryTokens) {
    if (seen.has(token)) {
      continue;
    }
    seen.add(token);
    uniqueTokens.push(token);
  }

  let hits = 0;
  for (const token of uniqueTokens) {
    if (objectTokenHits(token, haystack)) {
      hits += 1;
    }
  }

  return hits / uniqueTokens.length;
}

function objectTokenHits(token: string, haystack: string): boolean {
  for (const candidate of synonymsForObjectToken(token)) {
    if (haystack.includes(candidate)) {
      return true;
    }
  }
  return false;
}

function synonymsForObjectToken(token: string): string[] {
  const extras = OBJECT_SYNONYM_LOOKUP.get(token) ?? [token];
  const values: string[] = [];
  const seen = new Set<string>();
  for (const extra of extras) {
    const normalized = normalizeIdentifyText(extra) || extra;
    if (normalized.length < 2 || seen.has(normalized)) {
      continue;
    }
    seen.add(normalized);
    values.push(normalized);
  }
  return values;
}

const OBJECT_SYNONYM_LOOKUP = buildObjectSynonymLookup();

function buildObjectSynonymLookup(): Map<string, string[]> {
  const lookup = new Map<string, string[]>();
  for (const [key, values] of Object.entries(OBJECT_SYNONYMS)) {
    const normalizedKey = normalizeIdentifyText(key) || key;
    const extras = [key, ...values].map(
      (value) => normalizeIdentifyText(value) || value,
    );
    lookup.set(normalizedKey, [...new Set(extras.filter((value) => value.length >= 2))]);
  }
  return lookup;
}

function expandObjectTokens(value: string): string[] {
  const tokens: string[] = [];
  const seen = new Set<string>();
  for (const token of tokenizeIdentifyText(value)) {
    for (const extra of synonymsForObjectToken(token)) {
      if (seen.has(extra)) {
        continue;
      }
      seen.add(extra);
      tokens.push(extra);
    }
  }
  return tokens;
}

function objectCatalogHaystack(artwork: Artwork): string {
  return normalizeIdentifyText(
    [
      artwork.title,
      artwork.title_ko,
      artwork.medium,
      artwork.period,
      artwork.short_description,
      artwork.short_description_ko,
    ]
      .filter(Boolean)
      .join(" "),
  );
}

function analysisObjectBlob(analysis: ArtworkIdentifyAnalysis): string {
  return [
    analysis.objectVisual?.objectCategory,
    analysis.objectVisual?.material,
    analysis.objectVisual?.dominantColor,
    analysis.objectVisual?.bodyShape,
    analysis.objectVisual?.neckShape,
    analysis.objectVisual?.rimShape,
    analysis.objectVisual?.baseShape,
    analysis.objectVisual?.surface,
    analysis.objectVisual?.decorationLevel,
    analysis.objectVisual?.estimatedTradition,
    ...(analysis.objectVisual?.visibleMotifs ?? []),
    analysis.visualReading.subjects,
    analysis.visualReading.technique,
    analysis.visualReading.colors,
    ...analysis.visualFeatures,
  ]
    .filter(Boolean)
    .join(" ");
}

function objectVisualBlob(
  visual: ArtworkObjectVisualFeatures,
  analysis: ArtworkIdentifyAnalysis,
): string {
  return [
    visual.objectCategory,
    visual.material,
    visual.dominantColor,
    visual.bodyShape,
    visual.neckShape,
    visual.rimShape,
    visual.baseShape,
    visual.surface,
    visual.decorationLevel,
    ...(visual.visibleMotifs ?? []),
    analysis.visualReading.subjects,
    ...analysis.visualFeatures,
  ]
    .filter(Boolean)
    .join(" ");
}

function isPaintingCategory(value: string): boolean {
  return PAINTING_CATEGORY.test(value);
}

function looksLikePaintingArtwork(artwork: Artwork): boolean {
  const medium = artwork.medium ?? "";
  if (OBJECT_MEDIUM.test(medium)) {
    return false;
  }
  const blob = `${artwork.title} ${artwork.title_ko ?? ""} ${medium}`;
  return PAINTING_MEDIUM.test(medium) || PAINTING_HINTS.test(blob);
}

function isCeramicLike(
  visual: ArtworkObjectVisualFeatures | null,
  analysis: ArtworkIdentifyAnalysis,
): boolean {
  return CERAMIC_HINTS.test(
    `${visual?.objectCategory ?? ""} ${visual?.material ?? ""} ${analysisObjectBlob(analysis)}`,
  );
}

function hasWhitePorcelainSignal(
  visual: ArtworkObjectVisualFeatures | null,
  analysis: ArtworkIdentifyAnalysis,
): boolean {
  const blob = `${visual?.material ?? ""} ${visual?.dominantColor ?? ""} ${analysisObjectBlob(analysis)}`;
  return WHITE_HINTS.test(blob) && isCeramicLike(visual, analysis);
}

function hasCeladonSignal(
  visual: ArtworkObjectVisualFeatures | null,
  analysis: ArtworkIdentifyAnalysis,
): boolean {
  return CELADON_HINTS.test(
    `${visual?.material ?? ""} ${visual?.dominantColor ?? ""} ${analysisObjectBlob(analysis)}`,
  );
}

function hasJarSignal(
  visual: ArtworkObjectVisualFeatures | null,
  analysis: ArtworkIdentifyAnalysis,
): boolean {
  return JAR_HINTS.test(
    `${visual?.objectCategory ?? ""} ${visual?.bodyShape ?? ""} ${analysisObjectBlob(analysis)}`,
  );
}

function hasBottleSignal(
  visual: ArtworkObjectVisualFeatures | null,
  analysis: ArtworkIdentifyAnalysis,
): boolean {
  return BOTTLE_HINTS.test(
    `${visual?.objectCategory ?? ""} ${visual?.bodyShape ?? ""} ${visual?.neckShape ?? ""} ${analysisObjectBlob(analysis)}`,
  );
}

function jarOrBottleHint(
  visual: ArtworkObjectVisualFeatures,
  analysis: ArtworkIdentifyAnalysis,
): string | null {
  if (hasJarSignal(visual, analysis)) {
    return "jar 항아리";
  }
  if (hasBottleSignal(visual, analysis)) {
    return "bottle 병";
  }
  return visual.objectCategory ?? null;
}
