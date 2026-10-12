/**
 * Lookup helpers for curated artist descriptors and structured biographies.
 * Artist-level facts live in data/curated-artist-profiles.ts — not per artwork row.
 *
 * UI contract:
 * - Cards / Explore lists: descriptor_ko only (never life_ko / art_style_ko)
 * - Artwork 작가 tab + artist page: 생애 + 작품 특징 via curatedArtistLife / curatedArtistArtStyle
 */

import {
  CURATED_ARTIST_PROFILES,
  type CuratedArtistProfile,
} from "@/data/curated-artist-profiles";
import {
  normalizeArtistLookupKey,
  uniqueArtistLookupNames,
  type ArtistLookupFields,
  type ArtistProfileLookupFields,
} from "@/lib/artist-lookup";

const PROFILE_BY_KEY = buildProfileIndex();

export function lookupCuratedArtistProfile(
  fields: ArtistLookupFields | ArtistProfileLookupFields | null | undefined,
): CuratedArtistProfile | null {
  if (!fields) {
    return null;
  }

  const names =
    "canonical_name" in fields
      ? [
          fields.name_ko,
          fields.name_en,
          fields.canonical_name,
        ]
      : uniqueArtistLookupNames(fields);

  for (const name of names) {
    if (!name?.trim()) {
      continue;
    }
    const hit = PROFILE_BY_KEY.get(normalizeArtistLookupKey(name));
    if (hit) {
      return hit;
    }
  }
  return null;
}

/** Card / header line: "한국 추상미술가 · 한국 모더니즘" */
export function curatedArtistDescriptor(
  fields: ArtistLookupFields | ArtistProfileLookupFields | null | undefined,
): string | null {
  const profile = lookupCuratedArtistProfile(fields);
  const descriptor = profile?.descriptor_ko?.trim() || null;
  return descriptor || null;
}

/** 생애 section. Never invent at runtime. */
export function curatedArtistLife(
  fields: ArtistLookupFields | ArtistProfileLookupFields | null | undefined,
): string | null {
  return lookupCuratedArtistProfile(fields)?.life_ko?.trim() || null;
}

/** 작품 특징 section. Never invent at runtime. */
export function curatedArtistArtStyle(
  fields: ArtistLookupFields | ArtistProfileLookupFields | null | undefined,
): string | null {
  return lookupCuratedArtistProfile(fields)?.art_style_ko?.trim() || null;
}

/**
 * Compatibility helper for docent grounding payloads.
 * Prefers 생애; appends 작품 특징 when both exist.
 */
export function curatedArtistBio(
  fields: ArtistLookupFields | ArtistProfileLookupFields | null | undefined,
): string | null {
  const life = curatedArtistLife(fields);
  const art = curatedArtistArtStyle(fields);
  if (life && art) {
    return `${life}\n\n${art}`;
  }
  return life || art;
}

export function curatedArtistLifespan(
  fields: ArtistLookupFields | ArtistProfileLookupFields | null | undefined,
): string | null {
  return lookupCuratedArtistProfile(fields)?.lifespan?.trim() || null;
}

export function curatedArtistSourceUrls(
  fields: ArtistLookupFields | ArtistProfileLookupFields | null | undefined,
): readonly string[] {
  return lookupCuratedArtistProfile(fields)?.source_urls ?? [];
}

function buildProfileIndex(): Map<string, CuratedArtistProfile> {
  const index = new Map<string, CuratedArtistProfile>();

  const add = (value: string | null | undefined, profile: CuratedArtistProfile) => {
    const key = normalizeArtistLookupKey(value ?? "");
    if (!key || index.has(key)) {
      return;
    }
    index.set(key, profile);
  };

  for (const profile of CURATED_ARTIST_PROFILES) {
    add(profile.key, profile);
    add(profile.name_ko, profile);
    add(profile.name, profile);
    for (const alias of profile.aliases ?? []) {
      add(alias, profile);
    }
  }

  return index;
}
