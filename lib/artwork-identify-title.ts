import {
  ARTWORK_IDENTIFY_ALIASES,
  type ArtworkIdentifyAliasEntry,
} from "@/data/artwork-identify-aliases";
import { KOREAN_MUST_HAVE_ARTWORKS } from "@/data/korean-must-have-artworks";
import {
  identifyTextSimilarity,
  lastNameSimilarity,
  normalizeIdentifyText,
  tokenizeIdentifyText,
} from "@/lib/artwork-identify-text";
import { hasHangul, isPlaceholderArtistName } from "@/lib/localized-text";

const TITLE_ARTICLES = /^(the|a|an)\s+/;
const TITLE_STOPWORDS = new Set([
  "the",
  "a",
  "an",
  "of",
  "and",
  "with",
  "from",
  "series",
  "also",
  "known",
  "as",
  "de",
  "la",
  "le",
  "les",
  "des",
  "du",
  "off",
  "on",
  "in",
  "at",
  "by",
  "or",
  "to",
  "for",
  "over",
  "under",
  "also",
]);

const EXTRA_TITLE_ALIASES: ReadonlyArray<readonly string[]> = [
  ["The Starry Night", "Starry Night", "별이 빛나는 밤"],
  [
    "Wheat Field with Cypresses",
    "Wheatfield with Cypresses",
    "사이프러스가 있는 밀밭",
  ],
  ["Sunflowers", "해바라기", "Vase with Fifteen Sunflowers"],
  [
    "The Great Wave off Kanagawa",
    "Great Wave",
    "The Great Wave",
    "Under the Wave off Kanagawa",
    "가나가와 앞바다의 파도",
    "가나가와 앞바다의 큰 파도",
  ],
  [
    "A Sunday on La Grande Jatte",
    "A Sunday Afternoon on the Island of La Grande Jatte",
    "Sunday on La Grande Jatte",
    "La Grande Jatte",
    "그랑자트",
    "그랑드자트",
  ],
];

const ARTIST_NAME_ALIASES: ReadonlyArray<readonly string[]> = [
  [
    "Vincent van Gogh",
    "Van Gogh",
    "Vincent Willem van Gogh",
    "빈센트 반 고흐",
    "반 고흐",
    "고흐",
  ],
];

export type TitleIdentityOptions = {
  possibleArtist?: string | null;
};

export function normalizeArtworkTitle(value: string | null | undefined): string {
  return normalizeIdentifyText(value ?? "").replace(TITLE_ARTICLES, "");
}

export function famousWorkTitlesForArtist(
  possibleArtist: string | null,
): string[] {
  const artist = possibleArtist?.trim() ?? "";
  if (!artist || isPlaceholderArtistName(artist)) {
    return [];
  }

  const aliases = artistAliasGroup(artist);
  const titles: string[] = [];

  for (const artwork of KOREAN_MUST_HAVE_ARTWORKS) {
    const artistHit = aliases.some(
      (alias) =>
        identifyTextSimilarity(alias, artwork.artist) >= 0.82 ||
        lastNameSimilarity(alias, artwork.artist) >= 0.86,
    );
    if (!artistHit) {
      continue;
    }
    for (const title of [artwork.title, artwork.titleKo]) {
      pushUniqueTitle(titles, title);
    }
  }

  for (const entry of ARTWORK_IDENTIFY_ALIASES) {
    if (!artistMatchesIdentifyAlias(possibleArtist, entry)) {
      continue;
    }
    for (const title of entry.titleAliases) {
      pushUniqueTitle(titles, title);
    }
  }

  return titles;
}

export function artistSearchNeedles(possibleArtist: string | null): string[] {
  const artist = possibleArtist?.trim() ?? "";
  if (!artist || isPlaceholderArtistName(artist)) {
    return [];
  }

  const needles: string[] = [];
  for (const alias of artistAliasGroup(artist)) {
    const trimmed = alias.trim();
    if (trimmed.length < 2) {
      continue;
    }
    if (!needles.some((existing) => existing.toLowerCase() === trimmed.toLowerCase())) {
      needles.push(trimmed);
    }
  }

  const last = tokenizeIdentifyText(artist).at(-1);
  if (
    last &&
    last.length >= 4 &&
    !needles.some((existing) => tokenizeIdentifyText(existing).includes(last))
  ) {
    needles.push(last);
  }

  return needles.slice(0, 8);
}

export function titleSearchNeedles(
  possibleTitle: string | null,
  possibleArtist: string | null = null,
): string[] {
  const trimmed = possibleTitle?.trim() ?? "";
  if (!trimmed) {
    return [];
  }

  const needles: string[] = [];
  for (const variant of titleVariants(trimmed, { possibleArtist })) {
    if (!isUsableTitleNeedle(variant)) {
      continue;
    }
    if (TITLE_STOPWORDS.has(variant.toLowerCase())) {
      continue;
    }
    if (!needles.some((existing) => existing === variant)) {
      needles.push(variant);
    }
  }

  return needles.slice(0, 8);
}

/** Hangul curated titles may be shorter than Latin needles (e.g. 황소). */
export function isUsableTitleNeedle(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) {
    return false;
  }
  if (hasHangul(trimmed)) {
    return trimmed.length >= 2;
  }
  return trimmed.length >= 4;
}

export function titleIdentityScore(
  possibleTitle: string | null,
  title: string | null | undefined,
  titleKo: string | null | undefined,
  options?: TitleIdentityOptions,
): number {
  if (!possibleTitle?.trim()) {
    return 0;
  }

  const possibleArtist = options?.possibleArtist ?? null;
  const guesses = titleVariants(possibleTitle, { possibleArtist });
  const targets = [
    ...titleVariants(title ?? "", { possibleArtist }),
    ...titleVariants(titleKo ?? "", { possibleArtist }),
  ];
  if (guesses.length === 0 || targets.length === 0) {
    return 0;
  }

  let best = 0;
  for (const guess of guesses) {
    for (const target of targets) {
      best = Math.max(best, compareNormalizedTitles(guess, target));
      if (best >= 0.99) {
        return 1;
      }
    }
  }

  return best;
}

function compareNormalizedTitles(left: string, right: string): number {
  if (!left || !right) {
    return 0;
  }
  if (left === right) {
    return 1;
  }
  if (areDistinctFamousTitles(left, right)) {
    return 0;
  }
  if (areDistinctCanonicalAndDerivativeTitles(left, right)) {
    return 0;
  }

  return Math.max(
    identifyTextSimilarity(left, right),
    significantTokenScore(left, right),
  );
}

function areDistinctFamousTitles(left: string, right: string): boolean {
  const leftGroup = titleAliasGroup(left);
  const rightGroup = titleAliasGroup(right);
  if (!leftGroup || !rightGroup || leftGroup === rightGroup) {
    return false;
  }
  return true;
}

/**
 * Canonical finished works must not identity-match preparatory studies/sketches
 * merely because most title tokens overlap (e.g. Grande Jatte vs Study for…).
 */
export function areDistinctCanonicalAndDerivativeTitles(
  left: string,
  right: string,
): boolean {
  const leftDerivative = isDerivativeArtworkTitle(left);
  const rightDerivative = isDerivativeArtworkTitle(right);
  if (leftDerivative === rightDerivative) {
    return false;
  }

  const canonical = leftDerivative ? right : left;
  const derivative = leftDerivative ? left : right;
  const canonicalNorm = normalizeArtworkTitle(canonical);
  const derivCore = stripDerivativeArtworkTitle(derivative);
  if (!canonicalNorm || !derivCore) {
    return false;
  }

  if (canonicalNorm === normalizeArtworkTitle(derivCore)) {
    return true;
  }

  if (
    derivCore.includes(canonicalNorm) ||
    canonicalNorm.includes(derivCore)
  ) {
    return true;
  }

  return (
    identifyTextSimilarity(canonicalNorm, derivCore) >= 0.55 ||
    significantTokenScore(canonicalNorm, derivCore) >= 0.5
  );
}

export function isDerivativeArtworkTitle(value: string | null | undefined): boolean {
  const normalized = normalizeArtworkTitle(value);
  if (!normalized) {
    return false;
  }
  return (
    /^(study|sketch|oil sketch|final study|preparatory|cartoon|detail)\b/.test(
      normalized,
    ) ||
    /\b(study|sketch|oil sketch|preparatory|cartoon)\s+(for|of|after)\b/.test(
      normalized,
    )
  );
}

function stripDerivativeArtworkTitle(value: string): string {
  const normalized = normalizeArtworkTitle(value);
  return normalized
    .replace(
      /^(study|sketch|oil sketch|final study|preparatory|cartoon|detail)(\s+(for|of|after))?\s+/i,
      "",
    )
    .replace(/^for\s+/i, "")
    .trim();
}

function titleAliasGroup(value: string): string[] | null {
  const key = normalizeArtworkTitle(value);
  if (!key) {
    return null;
  }
  return (
    TITLE_ALIAS_GROUPS.find((group) =>
      group.some((item) => normalizeArtworkTitle(item) === key),
    ) ?? null
  );
}

function significantTokenScore(left: string, right: string): number {
  const guessTokens = significantTitleTokens(left);
  const targetTokens = significantTitleTokens(right);
  if (guessTokens.length === 0 || targetTokens.length === 0) {
    return 0;
  }

  const distinctive =
    guessTokens.length >= 2 || (guessTokens[0]?.length ?? 0) >= 8;
  if (!distinctive) {
    return 0;
  }

  let hits = 0;
  for (const token of guessTokens) {
    if (
      targetTokens.some(
        (candidate) =>
          candidate === token ||
          candidate.includes(token) ||
          token.includes(candidate),
      )
    ) {
      hits += 1;
    }
  }

  return hits / guessTokens.length;
}

function significantTitleTokens(value: string): string[] {
  return tokenizeIdentifyText(value).filter(
    (token) => token.length >= 3 && !TITLE_STOPWORDS.has(token),
  );
}

function titleVariants(
  value: string,
  options?: TitleIdentityOptions,
): string[] {
  const trimmed = value.trim();
  if (!trimmed) {
    return [];
  }

  const variants = new Set<string>();
  addTitleVariant(variants, trimmed);
  addTitleVariant(variants, normalizeArtworkTitle(trimmed));

  for (const alias of aliasesForTitle(trimmed, options?.possibleArtist ?? null)) {
    addTitleVariant(variants, alias);
    addTitleVariant(variants, normalizeArtworkTitle(alias));
  }

  return [...variants];
}

function addTitleVariant(variants: Set<string>, value: string) {
  const trimmed = value.trim();
  if (trimmed.length >= 2) {
    variants.add(trimmed);
  }
}

function artistAliasGroup(possibleArtist: string): string[] {
  const key = normalizeIdentifyText(possibleArtist);
  if (!key) {
    return [possibleArtist];
  }

  for (const group of ALL_ARTIST_ALIAS_GROUPS) {
    if (
      group.some((item) => {
        const alias = normalizeIdentifyText(item);
        return (
          alias === key ||
          identifyTextSimilarity(item, possibleArtist) >= 0.82 ||
          lastNameSimilarity(possibleArtist, item) >= 0.86
        );
      })
    ) {
      return [...group];
    }
  }

  return [possibleArtist];
}

function aliasesForTitle(
  value: string,
  possibleArtist: string | null,
): string[] {
  const key = normalizeArtworkTitle(value);
  if (!key) {
    return [];
  }

  for (const group of TITLE_ALIAS_GROUPS) {
    if (group.some((item) => normalizeArtworkTitle(item) === key)) {
      return group;
    }
  }

  for (const entry of ARTWORK_IDENTIFY_ALIASES) {
    if (!titleTouchesIdentifyAlias(value, entry)) {
      continue;
    }

    const ambiguous = ambiguousAliasKeys(entry);
    const inputIsAmbiguous = ambiguous.has(key);
    const artistOk = artistMatchesIdentifyAlias(possibleArtist, entry);

    // Generic English names (e.g. Bull) must not bridge to the Korean
    // canonical title without artist corroboration.
    if (inputIsAmbiguous && !artistOk) {
      return [];
    }

    return allowedTitleAliasesForEntry(entry, artistOk);
  }

  return [];
}

function titleTouchesIdentifyAlias(
  value: string,
  entry: ArtworkIdentifyAliasEntry,
): boolean {
  const key = normalizeArtworkTitle(value);
  return entry.titleAliases.some(
    (alias) => normalizeArtworkTitle(alias) === key,
  );
}

function ambiguousAliasKeys(entry: ArtworkIdentifyAliasEntry): Set<string> {
  return new Set(
    (entry.ambiguousTitleAliases ?? []).map((alias) =>
      normalizeArtworkTitle(alias),
    ),
  );
}

function allowedTitleAliasesForEntry(
  entry: ArtworkIdentifyAliasEntry,
  artistOk: boolean,
): string[] {
  const ambiguous = ambiguousAliasKeys(entry);
  return entry.titleAliases.filter((alias) => {
    const key = normalizeArtworkTitle(alias);
    if (!ambiguous.has(key)) {
      return true;
    }
    return artistOk;
  });
}

export function artistMatchesIdentifyAlias(
  possibleArtist: string | null,
  entry: ArtworkIdentifyAliasEntry,
): boolean {
  if (isPlaceholderArtistName(possibleArtist) || !possibleArtist?.trim()) {
    return false;
  }

  return entry.artistAliases.some(
    (alias) =>
      identifyTextSimilarity(possibleArtist, alias) >= 0.82 ||
      lastNameSimilarity(possibleArtist, alias) >= 0.86 ||
      normalizeIdentifyText(possibleArtist) === normalizeIdentifyText(alias),
  );
}

function pushUniqueTitle(titles: string[], title: string | null | undefined) {
  const trimmed = title?.trim() ?? "";
  if (
    trimmed &&
    !titles.some(
      (existing) =>
        normalizeArtworkTitle(existing) === normalizeArtworkTitle(trimmed),
    )
  ) {
    titles.push(trimmed);
  }
}

const ALL_ARTIST_ALIAS_GROUPS = buildArtistAliasGroups();
const TITLE_ALIAS_GROUPS = buildTitleAliasGroups();

function buildArtistAliasGroups(): string[][] {
  const groups = ARTIST_NAME_ALIASES.map((group) => [...group]);
  for (const entry of ARTWORK_IDENTIFY_ALIASES) {
    const variants = entry.artistAliases.filter((value) => value.trim());
    if (variants.length === 0) {
      continue;
    }
    const existing = groups.find((group) =>
      group.some((item) =>
        variants.some(
          (variant) =>
            normalizeIdentifyText(item) === normalizeIdentifyText(variant) ||
            identifyTextSimilarity(item, variant) >= 0.82,
        ),
      ),
    );
    if (existing) {
      for (const variant of variants) {
        if (
          !existing.some(
            (item) =>
              normalizeIdentifyText(item) === normalizeIdentifyText(variant),
          )
        ) {
          existing.push(variant);
        }
      }
    } else {
      groups.push([...variants]);
    }
  }
  return groups;
}

function buildTitleAliasGroups(): string[][] {
  const groups = EXTRA_TITLE_ALIASES.map((group) => [...group]);
  for (const artwork of KOREAN_MUST_HAVE_ARTWORKS) {
    const variants = [artwork.title, artwork.titleKo].filter(
      (value): value is string => Boolean(value?.trim()),
    );
    if (variants.length < 2) {
      continue;
    }
    mergeTitleAliasGroup(groups, variants);
  }

  // Unambiguous curated aliases join the shared title-alias table.
  // Ambiguous English generics stay out so they cannot bridge without artist
  // context (handled in aliasesForTitle / allowedTitleAliasesForEntry).
  for (const entry of ARTWORK_IDENTIFY_ALIASES) {
    const ambiguous = new Set(
      (entry.ambiguousTitleAliases ?? []).map((alias) =>
        normalizeArtworkTitle(alias),
      ),
    );
    const unambiguous = entry.titleAliases.filter(
      (alias) => !ambiguous.has(normalizeArtworkTitle(alias)),
    );
    if (unambiguous.length >= 1) {
      mergeTitleAliasGroup(groups, unambiguous);
    }
  }

  return groups;
}

function mergeTitleAliasGroup(groups: string[][], variants: string[]) {
  const existing = groups.find((group) =>
    group.some((item) =>
      variants.some(
        (variant) =>
          normalizeArtworkTitle(item) === normalizeArtworkTitle(variant),
      ),
    ),
  );
  if (existing) {
    for (const variant of variants) {
      if (
        !existing.some(
          (item) =>
            normalizeArtworkTitle(item) === normalizeArtworkTitle(variant),
        )
      ) {
        existing.push(variant);
      }
    }
  } else if (variants.length >= 2) {
    groups.push([...variants]);
  } else if (variants.length === 1) {
    groups.push([...variants]);
  }
}
