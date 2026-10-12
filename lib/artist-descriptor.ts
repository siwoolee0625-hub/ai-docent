/**
 * Artist descriptor for cards / glance UI.
 * Curated profiles win. Otherwise derive a conservative one-line label
 * from verified catalog metadata only. Never invent biographies here.
 */

import {
  countryDisplayName,
  nationalityDisplayName,
} from "@/data/country-labels";
import {
  exploreMovementFilterLabel,
  isCenturyOnlyMovementLabel,
} from "@/data/movement-normalization";
import { normalizePeriodLabel } from "@/data/period-normalization";
import {
  curatedArtistDescriptor,
  lookupCuratedArtistProfile,
} from "@/lib/curated-artist-info";
import {
  type ArtistLookupFields,
  type ArtistProfileLookupFields,
} from "@/lib/artist-lookup";
import { artworkKoreanPeriodFilterBucket } from "@/lib/korean-explore-period";
import { hasHangul, isPlaceholderArtistName } from "@/lib/localized-text";

export type ArtistDescriptorFields = ArtistLookupFields & {
  country?: string | null;
  nationality?: string | null;
  movement?: string | null;
  period?: string | null;
  year_text?: string | null;
};

export type ArtistDescriptorSource = "curated" | "metadata" | null;

export type ArtistDescriptorResult = {
  descriptor: string | null;
  source: ArtistDescriptorSource;
};

/**
 * Resolve the short artist descriptor shown on cards and detail glances.
 * Biography is never derived here.
 */
export function resolveArtistDescriptor(
  fields: ArtistDescriptorFields | ArtistProfileLookupFields | null | undefined,
): ArtistDescriptorResult {
  if (!fields) {
    return { descriptor: null, source: null };
  }

  const curated = curatedArtistDescriptor(fields);
  if (curated) {
    return { descriptor: curated, source: "curated" };
  }

  if (lookupCuratedArtistProfile(fields)) {
    // Curated row without descriptor should still not invent fallback text.
    return { descriptor: null, source: null };
  }

  const metadata = metadataArtistDescriptor(fields as ArtistDescriptorFields);
  if (metadata) {
    return { descriptor: metadata, source: "metadata" };
  }

  return { descriptor: null, source: null };
}

export function artistDescriptorLine(
  fields: ArtistDescriptorFields | ArtistProfileLookupFields | null | undefined,
): string | null {
  return resolveArtistDescriptor(fields).descriptor;
}

/** ArtistProfile row → descriptor (curated, else nationality/movement metadata). */
export function artistDescriptorFromProfile(
  profile: {
    canonical_name: string;
    name_ko?: string | null;
    name_en?: string | null;
    nationality?: string | null;
    movement?: string | null;
  } | null | undefined,
): string | null {
  if (!profile) {
    return null;
  }
  return artistDescriptorLine({
    artist: profile.canonical_name,
    artist_ko: profile.name_ko,
    nationality: profile.nationality,
    movement: profile.movement,
  });
}

function metadataArtistDescriptor(
  fields: ArtistDescriptorFields,
): string | null {
  const names = [fields.artist_ko, fields.artist]
    .map((value) => value?.trim() || "")
    .filter(Boolean);
  if (
    names.length === 0 ||
    names.every((name) => isPlaceholderArtistName(name))
  ) {
    return null;
  }

  const place = descriptorPlaceLabel(fields.nationality) ??
    descriptorPlaceLabel(fields.country);
  const movement = usableMovementLabel(fields.movement);
  const periodTag = usablePeriodQualifier(fields);
  const role = broadArtistRole({
    movement,
    periodTag,
    period: fields.period,
    year_text: fields.year_text,
    country: fields.country,
  });

  if (place && movement) {
    if (isContemporaryMovement(movement)) {
      return `${place} 현대미술가`;
    }
    return `${place} 화가 · ${movement}`;
  }

  if (place && periodTag) {
    return `${place} 화가 · ${periodTag}`;
  }

  // Non-Korean artwork.country is often museum location, not nationality.
  // Allow place-alone only for Korean works or explicit nationality adjectives
  // (e.g. American → 미국), not bare museum countries like United Kingdom.
  if (place && isTrustedPlaceAloneSource(fields.nationality, fields.country)) {
    return `${place} ${role}`;
  }

  if (movement) {
    if (isContemporaryMovement(movement)) {
      return "현대미술가";
    }
    return `화가 · ${movement}`;
  }

  if (periodTag) {
    return `화가 · ${periodTag}`;
  }

  return null;
}

function descriptorPlaceLabel(value: string | null | undefined): string | null {
  const fromNationality = nationalityDisplayName(value);
  const fromCountry = countryDisplayName(value);
  let label = fromNationality || fromCountry;
  if (!label) {
    return null;
  }
  if (label === "대한민국") {
    label = "한국";
  }
  if (!hasHangul(label)) {
    return null;
  }
  if (isJunkDescriptorToken(label)) {
    return null;
  }
  return label;
}

function usableMovementLabel(value: string | null | undefined): string | null {
  const label = exploreMovementFilterLabel(value);
  if (!label || !hasHangul(label) || isJunkDescriptorToken(label)) {
    return null;
  }
  return label;
}

function usablePeriodQualifier(
  fields: Pick<ArtistDescriptorFields, "period" | "year_text" | "country">,
): string | null {
  const koreanBucket = artworkKoreanPeriodFilterBucket({
    period: fields.period ?? null,
    year_text: fields.year_text ?? null,
    country: fields.country ?? null,
  });
  if (koreanBucket && koreanBucket !== "근현대") {
    return koreanBucket;
  }

  const normalized = normalizePeriodLabel(fields.period);
  if (!normalized || !hasHangul(normalized)) {
    return null;
  }
  if (isYearLikePeriod(normalized) || isYearLikePeriod(fields.period)) {
    return null;
  }
  if (isCenturyOnlyMovementLabel(normalized)) {
    return null;
  }
  if (normalized === "근현대" || normalized === "현대") {
    return null;
  }
  if (isJunkDescriptorToken(normalized)) {
    return null;
  }
  return normalized;
}

function broadArtistRole(input: {
  movement: string | null;
  periodTag: string | null;
  period?: string | null;
  year_text?: string | null;
  country?: string | null;
}): "화가" | "현대미술가" {
  if (input.movement && isContemporaryMovement(input.movement)) {
    return "현대미술가";
  }

  const koreanBucket = artworkKoreanPeriodFilterBucket({
    period: input.period ?? null,
    year_text: input.year_text ?? null,
    country: input.country ?? null,
  });
  if (koreanBucket === "근현대") {
    return "현대미술가";
  }

  const period = normalizePeriodLabel(input.period);
  if (period === "근현대" || period === "현대") {
    return "현대미술가";
  }

  return "화가";
}

function isContemporaryMovement(movement: string): boolean {
  return /현대미술|컨템포러리/.test(movement);
}

function isYearLikePeriod(value: string | null | undefined): boolean {
  const trimmed = value?.trim() || "";
  if (!trimmed) {
    return false;
  }
  if (/^\d{3,4}(\s*[–\-~]\s*\d{2,4})?년?$/.test(trimmed)) {
    return true;
  }
  if (/^\d{4}$/.test(trimmed)) {
    return true;
  }
  return false;
}

function isJunkDescriptorToken(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) {
    return true;
  }
  return /^(미분류|unknown|n\/?a|none|null|미상|기타|other)$/i.test(trimmed);
}

function isTrustedPlaceAloneSource(
  nationality: string | null | undefined,
  country: string | null | undefined,
): boolean {
  const place =
    descriptorPlaceLabel(nationality) ?? descriptorPlaceLabel(country);
  if (place === "한국") {
    return true;
  }
  return (
    isNationalityAdjective(nationality) || isNationalityAdjective(country)
  );
}

/** Values that encode nationality rather than museum geography. */
function isNationalityAdjective(value: string | null | undefined): boolean {
  const trimmed = value?.trim() || "";
  if (!trimmed) {
    return false;
  }
  return /^(american|french|dutch|italian|spanish|german|japanese|korean|chinese|flemish|austrian|belgian|swiss|british|english|russian|greek|egyptian|portuguese|polish|swedish|norwegian|danish|hungarian|irish|scottish|turkish|mexican|brazilian|canadian|australian)$/i.test(
    trimmed,
  );
}
