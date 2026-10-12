/**
 * Korean-first display helpers. Stored original-language fields stay unchanged.
 */

const HANGUL = /[\uAC00-\uD7A3]/;
const PLACEHOLDER_ARTIST =
  /^(unknown|unidentified|anonymous|n\/a|none|not known|artist unknown|unbekannt|inconnu|sconosciuto)(\s+artist)?$/i;
const PLACEHOLDER_ARTIST_KEYS = new Set([
  "unknown",
  "unknown artist",
  "unidentified",
  "anonymous",
  "anonymous artist",
  "artist unknown",
  "not known",
  "n/a",
  "na",
  "none",
  "null",
  "undefined",
  "unbekannt",
  "inconnu",
  "sconosciuto",
  "작가 미상",
  "작자 미상",
  "작가미상",
  "작자미상",
  "미상",
]);

export function hasHangul(value: string | null | undefined): boolean {
  return Boolean(value && HANGUL.test(value));
}

export function preferLocalizedText(
  localized: string | null | undefined,
  original: string | null | undefined,
): string | null {
  const korean = trimText(localized);
  if (korean) {
    return korean;
  }
  return trimText(original);
}

export function trimText(value: string | null | undefined): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.replace(/\u0000/g, "").trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function isPlaceholderArtistName(value: string | null | undefined): boolean {
  const trimmed = trimText(value);
  if (!trimmed) {
    return true;
  }
  if (PLACEHOLDER_ARTIST.test(trimmed)) {
    return true;
  }
  return PLACEHOLDER_ARTIST_KEYS.has(normalizeArtistPlaceholderKey(trimmed));
}

function normalizeArtistPlaceholderKey(value: string): string {
  return value.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
}
