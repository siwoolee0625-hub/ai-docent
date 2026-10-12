/**
 * Curated identification aliases for VERIFIED catalog works.
 *
 * These are identify/search metadata only — not display titles.
 * Add new Korean famous-work aliases here when a catalog row is verified and
 * VLM English (or alternate) names must resolve to that row.
 *
 * Do NOT auto-generate English translations for all Korean titles.
 * Do NOT add ambiguous short English names (e.g. "Bull") without marking them
 * as artist-gated via `ambiguousTitleAliases`.
 */

export type ArtworkIdentifyAliasEntry = {
  /** Stable catalog artwork id */
  artworkId: string;
  /** Canonical catalog title (usually Korean for domestic works) */
  canonicalTitle: string;
  /** Optional second catalog title field (title_ko) */
  canonicalTitleKo?: string;
  /**
   * All verified title strings that should resolve to this work when
   * identification context allows (see ambiguousTitleAliases).
   */
  titleAliases: readonly string[];
  /**
   * Subset of titleAliases that are too generic to apply without artist
   * corroboration (e.g. English "Bull").
   */
  ambiguousTitleAliases?: readonly string[];
  /** Artist name variants that unlock ambiguous title aliases and retrieval */
  artistAliases: readonly string[];
};

/**
 * Future aliases: append a new entry with the live catalog `artworkId`,
 * canonical titles, verified titleAliases, and artistAliases.
 * Mark short English generics in ambiguousTitleAliases.
 */
export const ARTWORK_IDENTIFY_ALIASES: readonly ArtworkIdentifyAliasEntry[] = [
  {
    artworkId: "29a17489-43da-46f1-b408-908a24828589",
    canonicalTitle: "황소",
    canonicalTitleKo: "황소",
    titleAliases: ["황소", "Bull", "The Bull"],
    ambiguousTitleAliases: ["Bull", "The Bull"],
    artistAliases: [
      "이중섭",
      "LEE Jungseop",
      "Lee Jungseop",
      "Lee Jung-seob",
      "Lee Jung Seob",
      "Jungseob Lee",
      "LEE Jung Seob",
      "Lee Jungseob",
    ],
  },
];
