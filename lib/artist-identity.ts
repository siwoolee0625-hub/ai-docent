import { isPlaceholderArtistName } from "@/lib/localized-text";

export type ArtistNameFields = {
  artist?: string | null;
  artist_ko?: string | null;
  external_source?: string | null;
  external_id?: string | null;
};

type VerifiedArtist = {
  artist: string;
  artist_ko: string;
};

/**
 * Museum creator records that were stored as unknown.
 * Keys are source + external id. These are not title guesses.
 * Cleveland Open Access creators, checked 2026-10-09.
 */
const VERIFIED_ARTIST_WHEN_STORED_UNKNOWN = new Map<string, VerifiedArtist>([
  ["cleveland:136510", { artist: "Claude Monet", artist_ko: "클로드 모네" }],
  ["cleveland:130391", { artist: "Claude Monet", artist_ko: "클로드 모네" }],
  ["cleveland:135382", { artist: "Claude Monet", artist_ko: "클로드 모네" }],
  ["cleveland:95272", { artist: "Claude Monet", artist_ko: "클로드 모네" }],
  ["cleveland:125234", { artist: "Claude Monet", artist_ko: "클로드 모네" }],
  [
    "cleveland:120286",
    { artist: "Pierre-Auguste Renoir", artist_ko: "피에르 오귀스트 르누아르" },
  ],
]);

export function hasStoredArtistName(fields: ArtistNameFields): boolean {
  return [fields.artist, fields.artist_ko].some(
    (value) => Boolean(value?.trim()) && !isPlaceholderArtistName(value),
  );
}

export function resolveArtistNameFields<T extends ArtistNameFields>(fields: T): T {
  if (hasStoredArtistName(fields)) {
    return fields;
  }

  const source = fields.external_source?.trim().toLowerCase() ?? "";
  const externalId = fields.external_id?.trim() ?? "";
  const correction =
    source && externalId
      ? VERIFIED_ARTIST_WHEN_STORED_UNKNOWN.get(`${source}:${externalId}`)
      : null;
  if (!correction) {
    return fields;
  }

  return {
    ...fields,
    artist: correction.artist,
    artist_ko: correction.artist_ko,
  };
}
