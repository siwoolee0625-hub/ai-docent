import { ARTIST_NAME_ALIAS_GROUPS } from "@/data/artist-name-aliases";
import {
  resolveArtistNameFields,
  type ArtistNameFields,
} from "@/lib/artist-identity";
import { isPlaceholderArtistName } from "@/lib/localized-text";

export type ArtistLookupFields = ArtistNameFields;

export type ArtistProfileLookupFields = {
  canonical_name: string;
  name_ko?: string | null;
  name_en?: string | null;
};

const ALIAS_SPLIT =
  /\s*(?:,|;|\/|\||\b(?:dit|d['’]après|also known as|known as|a\.k\.a\.|aka)\b)\s*/i;

const ALIAS_KEY_TO_GROUP = buildAliasKeyIndex();

export function uniqueArtistLookupNames(
  artwork: ArtistLookupFields,
): string[] {
  const identity = resolveArtistNameFields(artwork);
  return uniqueArtistNamesFromValues([identity.artist_ko, identity.artist]);
}

export function uniqueArtistProfileLookupNames(
  profile: ArtistProfileLookupFields,
): string[] {
  return uniqueArtistNamesFromValues([
    profile.name_ko,
    profile.name_en,
    profile.canonical_name,
  ]);
}

function uniqueArtistNamesFromValues(
  values: Array<string | null | undefined>,
): string[] {
  const names: string[] = [];
  const seen = new Set<string>();

  for (const value of values) {
    for (const candidate of artistNameLookupCandidates(value)) {
      const key = normalizeArtistLookupKey(candidate);
      if (!key || seen.has(key)) {
        continue;
      }
      seen.add(key);
      names.push(candidate);
    }
  }

  return names;
}

export function artistNameLookupCandidates(
  value: string | null | undefined,
): string[] {
  const trimmed = value?.trim() ?? "";
  if (!trimmed || isPlaceholderArtistName(trimmed)) {
    return [];
  }

  const parts = collectArtistNameParts(trimmed);
  return expandArtistAliasNames(parts);
}

export function pickMatchingArtistProfile<T extends ArtistProfileLookupFields>(
  profiles: T[],
  lookupNames: readonly string[],
): T | null {
  const lookupKeys = new Set(
    lookupNames.flatMap((name) => artistNameLookupCandidates(name)).map(normalizeArtistLookupKey),
  );
  lookupKeys.delete("");

  let best: T | null = null;
  let bestScore = 0;

  for (const profile of profiles) {
    const score = artistProfileMatchScore(profile, lookupKeys);
    if (score > bestScore) {
      best = profile;
      bestScore = score;
    }
  }

  return bestScore > 0 ? best : null;
}

export function normalizeArtistLookupKey(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/['’`]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function artistProfileMatchScore(
  profile: ArtistProfileLookupFields,
  lookupKeys: Set<string>,
): number {
  const profileKeys = expandArtistAliasNames(
    [profile.canonical_name, profile.name_ko, profile.name_en].filter(
      (value): value is string => Boolean(value?.trim()),
    ),
  ).map(normalizeArtistLookupKey);

  let score = 0;
  for (const key of profileKeys) {
    if (!key) {
      continue;
    }
    if (lookupKeys.has(key)) {
      score = Math.max(score, 3);
    }
  }
  return score;
}

function collectArtistNameParts(value: string): string[] {
  const inners: string[] = [];
  const withoutParens = value.replace(/\(([^)]*)\)/g, (_, inner: string) => {
    inners.push(inner);
    return " ";
  });
  const bases = [
    withoutParens.replace(/\s+/g, " ").trim(),
    ...inners,
  ];

  const split: string[] = [value];
  for (const part of bases) {
    if (!part) {
      continue;
    }
    split.push(part);
    for (const piece of part.split(ALIAS_SPLIT)) {
      const cleaned = cleanArtistNamePiece(piece);
      if (cleaned) {
        split.push(cleaned);
      }
    }
  }
  return split;
}

function cleanArtistNamePiece(value: string): string {
  return value.replace(/^["'“”()[\]]+|["'“”()[\]]+$/g, "").trim();
}

function expandArtistAliasNames(names: readonly string[]): string[] {
  const expanded: string[] = [];
  const seen = new Set<string>();

  const add = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed || isPlaceholderArtistName(trimmed)) {
      return;
    }
    const key = normalizeArtistLookupKey(trimmed);
    if (!key || seen.has(key)) {
      return;
    }
    seen.add(key);
    expanded.push(trimmed);
  };

  for (const name of names) {
    add(name);
    const group = ALIAS_KEY_TO_GROUP.get(normalizeArtistLookupKey(name));
    if (!group) {
      continue;
    }
    for (const alias of group) {
      add(alias);
    }
  }

  return expanded;
}

function buildAliasKeyIndex(): Map<string, readonly string[]> {
  const index = new Map<string, readonly string[]>();
  for (const group of ARTIST_NAME_ALIAS_GROUPS) {
    for (const alias of group) {
      const key = normalizeArtistLookupKey(alias);
      if (key) {
        index.set(key, group);
      }
    }
  }
  return index;
}
