const COMMON_SHORT_SURNAMES =
  /^(lee|kim|park|choi|jung|han|van|von|de)$/i;

export function identifyTextSimilarity(
  left: string | null | undefined,
  right: string | null | undefined,
): number {
  const a = normalizeIdentifyText(left ?? "");
  const b = normalizeIdentifyText(right ?? "");
  if (!a || !b) {
    return 0;
  }
  if (a === b) {
    return 1;
  }
  if (a.includes(b) || b.includes(a)) {
    const shorter = Math.min(a.length, b.length);
    const longer = Math.max(a.length, b.length);
    const ratio = shorter / longer;
    if (shorter < 5 && ratio < 0.55) {
      return diceCoefficient(a, b);
    }
    return Math.max(0.78, (2 * shorter) / (shorter + longer));
  }
  return diceCoefficient(a, b);
}

export function lastNameSimilarity(
  possibleArtist: string | null,
  artist: string | null | undefined,
): number {
  const guess = tokenizeIdentifyText(possibleArtist ?? "").at(-1);
  const known = tokenizeIdentifyText(artist ?? "");
  if (!guess || guess.length < 3) {
    return 0;
  }
  if (guess.length <= 3 && COMMON_SHORT_SURNAMES.test(guess)) {
    return 0;
  }
  return known.some((part) => part.includes(guess) || guess.includes(part))
    ? 0.86
    : 0;
}

export function normalizeIdentifyText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenizeIdentifyText(value: string): string[] {
  return normalizeIdentifyText(value)
    .split(" ")
    .filter((token) => token.length > 0);
}

function diceCoefficient(a: string, b: string): number {
  const left = ngrams(a);
  const right = ngrams(b);
  if (left.size === 0 || right.size === 0) {
    return 0;
  }

  let overlap = 0;
  for (const gram of left) {
    if (right.has(gram)) {
      overlap += 1;
    }
  }

  return (2 * overlap) / (left.size + right.size);
}

function ngrams(value: string): Set<string> {
  const compact = value.replace(/\s+/g, "");
  const grams = new Set<string>();
  if (compact.length < 2) {
    if (compact) {
      grams.add(compact);
    }
    return grams;
  }
  for (let index = 0; index < compact.length - 1; index += 1) {
    grams.add(compact.slice(index, index + 2));
  }
  return grams;
}
