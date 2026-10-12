import { countryDisplayName, nationalityDisplayName } from "@/data/country-labels";
import { normalizeMovementLabel } from "@/data/movement-normalization";
import { normalizePeriodLabel } from "@/data/period-normalization";
import {
  parseArtworkRow,
  UUID_PATTERN,
  type Artwork,
} from "@/lib/artwork";
import {
  getArtworkImageUrls,
  isHttpImageUrl,
  isUsableArtworkImageUrl,
} from "@/lib/artwork-image";
import { artistDescriptorFromProfile } from "@/lib/artist-descriptor";
import { looksLikePersonName } from "@/lib/exhibition-title-artists";
import { preferLocalizedText } from "@/lib/localized-text";

export type ArtistProfile = {
  id: string;
  canonical_name: string;
  name_ko: string | null;
  name_en: string | null;
  birth_year: number | null;
  death_year: number | null;
  nationality: string | null;
  movement: string | null;
  short_bio: string | null;
  short_bio_ko: string | null;
  image_url: string | null;
  source_url: string | null;
};

export type ExhibitionArtist = {
  artist_name: string;
  artist_name_ko: string | null;
  artist_id: string | null;
  role: string | null;
  display_order: number;
  profile: ArtistProfile | null;
  majorWorks: Artwork[];
};

export type ExhibitionTag = {
  movement: string | null;
  period: string | null;
  country: string | null;
};

export type ExhibitionWork = {
  id: string;
  artwork_id: string | null;
  title: string;
  artist_name: string | null;
  year_text: string | null;
  image_url: string | null;
  source_url: string;
  display_order: number;
  verification_status: "confirmed";
  artwork: Artwork | null;
};

export type Exhibition = {
  id: string;
  external_source: string | null;
  external_id: string | null;
  title: string;
  venue: string;
  city: string | null;
  address: string | null;
  start_date: string;
  end_date: string;
  description: string | null;
  description_ko: string | null;
  image_url: string | null;
  image_source_url: string | null;
  image_license: string | null;
  image_reuse_status: string | null;
  official_url: string | null;
  ticket_url: string | null;
  description_source_url: string | null;
  artists: ExhibitionArtist[];
  tags: ExhibitionTag[];
  exhibitionWorks: ExhibitionWork[];
};

export const EXHIBITION_WORKS_UNAVAILABLE_MESSAGE =
  "공식 자료에서 개별 출품작 목록은 확인되지 않았어요.";

const REUSABLE_IMAGE_STATUSES = new Set([
  "kogl_type0",
  "kogl_type1",
  "public_domain",
  "wikimedia_commons",
]);

export const EXHIBITION_SELECT_COLUMNS =
  "id, external_source, external_id, title, venue, city, address, start_date, end_date, description, image_url, official_url, ticket_url";

export const EXHIBITION_SELECT_COLUMNS_V2 =
  `${EXHIBITION_SELECT_COLUMNS}, image_source_url, image_license, image_reuse_status, description_source_url`;

export const EXHIBITION_SELECT_COLUMNS_LOCALIZED =
  `${EXHIBITION_SELECT_COLUMNS_V2}, description_ko`;

/** List/card/scoring rows. Detail pages keep the fuller column sets above. */
export const EXHIBITION_LIST_SELECT_COLUMNS =
  "id, external_source, external_id, title, venue, city, start_date, end_date, image_url, image_reuse_status";

export const EXHIBITION_LIST_SELECT_COLUMNS_MIN =
  "id, title, venue, city, start_date, end_date, image_url";

export function isExhibitionUuid(id: string): boolean {
  return UUID_PATTERN.test(id);
}

export function exhibitionHasReusableImage(
  exhibition: Pick<Exhibition, "image_url" | "image_reuse_status">,
): boolean {
  const url = exhibition.image_url?.trim() ?? "";
  if (!isHttpImageUrl(url)) {
    return false;
  }

  const status = exhibition.image_reuse_status?.trim() ?? "";
  return REUSABLE_IMAGE_STATUSES.has(status);
}

export function exhibitionWorkHasImage(work: ExhibitionWork): boolean {
  if (work.artwork) {
    const urls = getArtworkImageUrls(work.artwork, "card");
    if (urls.candidates.length > 0) {
      return true;
    }
  }
  return Boolean(work.image_url && isUsableArtworkImageUrl(work.image_url));
}

export function exhibitionMajorWorks(exhibition: Exhibition): Artwork[] {
  const seen = new Set<string>();
  const works: Artwork[] = [];

  for (const artist of exhibition.artists) {
    for (const work of artist.majorWorks) {
      if (seen.has(work.id)) {
        continue;
      }
      seen.add(work.id);
      works.push(work);
    }
  }

  return works;
}

export function exhibitionDateRange(
  exhibition: Pick<Exhibition, "start_date" | "end_date">,
): string {
  return formatDateRange(exhibition.start_date, exhibition.end_date);
}

export function formatDateRange(start: string, end: string): string {
  return `${formatIsoDate(start)} – ${formatIsoDate(end)}`;
}

export function formatIsoDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
  if (!match) {
    return value;
  }
  return `${match[1]}.${match[2]}.${match[3]}`;
}

export function formatKoreanLongDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
  if (!match) {
    return value;
  }
  return `${match[1]}년 ${Number(match[2])}월 ${Number(match[3])}일`;
}

export function exhibitionPosterUrl(
  exhibition: Pick<Exhibition, "image_url" | "image_reuse_status">,
): string | null {
  if (!exhibitionHasReusableImage(exhibition)) {
    return null;
  }
  return exhibition.image_url?.trim() || null;
}

/** Compact card copy when no reusable exhibition poster is shown. */
export const EXHIBITION_IMAGE_UNAVAILABLE_LABEL = "전시 이미지 미제공";
export const EXHIBITION_IMAGE_UNAVAILABLE_CARD_DETAIL =
  "이미지 이용 조건에 따라 제공되지 않습니다.";

/** Detail hero copy when no reusable exhibition poster is shown. */
export const EXHIBITION_IMAGE_UNAVAILABLE_DETAIL =
  "저작권 및 이미지 이용 조건에 따라 AI Docent에서는 전시 이미지를 제공하지 않습니다.";

export const EXHIBITION_OFFICIAL_INFO_LABEL = "공식 전시 정보 보기 ↗";

/** List-card fields only. Omits descriptions, works, profiles, and unused nulls. */
export type ExhibitionCardModel = {
  id: string;
  title: string;
  venue: string;
  city: string | null;
  start_date: string;
  end_date: string;
  image_url: string | null;
  image_reuse_status: string | null;
  artists: Array<{
    artist_name: string;
    artist_name_ko: string | null;
  }>;
};

export function toExhibitionCardPayload(
  exhibition: Exhibition,
): ExhibitionCardModel {
  return {
    id: exhibition.id,
    title: exhibition.title,
    venue: exhibition.venue,
    city: exhibition.city,
    start_date: exhibition.start_date,
    end_date: exhibition.end_date,
    image_url: exhibition.image_url,
    image_reuse_status: exhibition.image_reuse_status,
    artists: exhibition.artists.slice(0, 4).map((artist) => ({
      artist_name: artist.artist_name,
      artist_name_ko: artist.artist_name_ko,
    })),
  };
}

export function exhibitionVenueLine(
  exhibition: Pick<Exhibition, "venue" | "city">,
): string {
  const city = exhibition.city?.trim();
  if (city && city !== exhibition.venue) {
    return `${exhibition.venue} · ${city}`;
  }
  return exhibition.venue;
}

export function exhibitionArtistLine(exhibition: {
  artists: ReadonlyArray<{
    artist_name: string;
    artist_name_ko: string | null;
  }>;
}): string | null {
  if (exhibition.artists.length === 0) {
    return null;
  }

  const labels = exhibition.artists
    .map((artist) => {
      const korean = artist.artist_name_ko?.trim();
      if (korean) {
        return korean;
      }
      return artist.artist_name.trim();
    })
    .filter(looksLikePersonName);

  if (labels.length === 0) {
    return null;
  }

  if (labels.length <= 3) {
    return labels.join(", ");
  }

  return `${labels.slice(0, 3).join(", ")} 외 ${labels.length - 3}명`;
}

export function parseExhibitionRow(
  row: unknown,
  extras?: {
    artists?: ExhibitionArtist[];
    tags?: ExhibitionTag[];
    exhibitionWorks?: ExhibitionWork[];
  },
): Exhibition | null {
  if (!row || typeof row !== "object") {
    return null;
  }

  const record = row as Record<string, unknown>;
  const id = asNonEmptyString(record.id);
  const title = asNonEmptyString(record.title);
  const venue = asNonEmptyString(record.venue);
  const startDate = parseExhibitionDate(record.start_date);
  const endDate = parseExhibitionDate(record.end_date);

  if (!id || !title || !venue || !startDate || !endDate) {
    return null;
  }

  return {
    id,
    external_source: asNullableString(record.external_source),
    external_id: asNullableString(record.external_id),
    title,
    venue,
    city: asNullableString(record.city),
    address: asNullableString(record.address),
    start_date: startDate,
    end_date: endDate,
    description: asNullableString(record.description),
    description_ko: asNullableString(record.description_ko),
    image_url: asNullableString(record.image_url),
    image_source_url: asNullableString(record.image_source_url),
    image_license: asNullableString(record.image_license),
    image_reuse_status: asNullableString(record.image_reuse_status),
    official_url: asNullableString(record.official_url),
    ticket_url: asNullableString(record.ticket_url),
    description_source_url: asNullableString(record.description_source_url),
    artists: extras?.artists ?? [],
    tags: extras?.tags ?? [],
    exhibitionWorks: extras?.exhibitionWorks ?? [],
  };
}

export function parseExhibitionArtistRow(row: unknown): ExhibitionArtist | null {
  if (!row || typeof row !== "object") {
    return null;
  }

  const record = row as Record<string, unknown>;
  const artistName = asNonEmptyString(record.artist_name);
  if (!artistName) {
    return null;
  }

  return {
    artist_name: artistName,
    artist_name_ko: asNullableString(record.artist_name_ko),
    artist_id: asNullableString(record.artist_id),
    role: asNullableString(record.role),
    display_order: asNumber(record.display_order) ?? 0,
    profile: null,
    majorWorks: [],
  };
}

export function parseArtistProfileRow(row: unknown): ArtistProfile | null {
  if (!row || typeof row !== "object") {
    return null;
  }

  const record = row as Record<string, unknown>;
  const id = asNonEmptyString(record.id);
  const canonicalName = asNonEmptyString(record.canonical_name);
  if (!id || !canonicalName) {
    return null;
  }

  return {
    id,
    canonical_name: canonicalName,
    name_ko: asNullableString(record.name_ko),
    name_en: asNullableString(record.name_en),
    birth_year: asNumber(record.birth_year),
    death_year: asNumber(record.death_year),
    nationality: asNullableString(record.nationality),
    movement: asNullableString(record.movement),
    short_bio: asNullableString(record.short_bio),
    short_bio_ko: asNullableString(record.short_bio_ko),
    image_url: asNullableString(record.image_url),
    source_url: asNullableString(record.source_url),
  };
}

export function parseExhibitionWorkRow(row: unknown): ExhibitionWork | null {
  if (!row || typeof row !== "object") {
    return null;
  }

  const record = row as Record<string, unknown>;
  const id = asNonEmptyString(record.id);
  const title = asNonEmptyString(record.title);
  const sourceUrl = asNonEmptyString(record.source_url);
  if (!id || !title || !sourceUrl) {
    return null;
  }

  return {
    id,
    artwork_id: asNullableString(record.artwork_id),
    title,
    artist_name: asNullableString(record.artist_name),
    year_text: asNullableString(record.year_text),
    image_url: asNullableString(record.image_url),
    source_url: sourceUrl,
    display_order: asNumber(record.display_order) ?? 0,
    verification_status: "confirmed",
    artwork: record.artwork ? parseArtworkRow(record.artwork) : null,
  };
}

export function exhibitionDisplayDescription(
  exhibition: Pick<Exhibition, "description" | "description_ko">,
): string | null {
  return preferLocalizedText(exhibition.description_ko, exhibition.description);
}

export function artistDisplayBio(profile: ArtistProfile | null): string | null {
  if (!profile) {
    return null;
  }
  return preferLocalizedText(profile.short_bio_ko, profile.short_bio);
}

/** Normal-app short descriptor: curated first, then verified metadata fallback. */
export function artistDisplayDescriptor(
  profile: ArtistProfile | null,
): string | null {
  return artistDescriptorFromProfile(profile);
}

export function artistProfileDisplayName(profile: ArtistProfile): string {
  return profile.name_ko?.trim() || profile.canonical_name;
}

export function artistProfileOriginalName(profile: ArtistProfile): string | null {
  const display = artistProfileDisplayName(profile);
  const original = profile.name_en?.trim() || profile.canonical_name;
  if (!original || original === display) {
    return null;
  }
  return original;
}

export function artistDisplayNationality(
  profile: ArtistProfile | null,
): string | null {
  return nationalityDisplayName(profile?.nationality);
}

export function artistDisplayMovement(profile: ArtistProfile | null): string | null {
  return normalizeMovementLabel(profile?.movement);
}

export function exhibitionWorkDisplayTitle(work: ExhibitionWork): string {
  if (work.artwork) {
    const korean = work.artwork.title_ko?.trim();
    if (korean) {
      return korean;
    }
  }
  return work.title;
}

export function exhibitionWorkDisplayArtist(work: ExhibitionWork): string | null {
  if (work.artwork) {
    const korean = work.artwork.artist_ko?.trim();
    if (korean) {
      return korean;
    }
    if (work.artwork.artist?.trim()) {
      return work.artwork.artist.trim();
    }
  }
  return work.artist_name?.trim() || null;
}

export function exhibitionTagDisplayLabel(tag: ExhibitionTag): string | null {
  const parts = [
    normalizeMovementLabel(tag.movement),
    normalizePeriodLabel(tag.period),
    countryDisplayName(tag.country),
  ].filter((part): part is string => Boolean(part));
  return parts.length > 0 ? parts.join(" · ") : null;
}

export function exhibitionArtistDisplayName(artist: ExhibitionArtist): string {
  return (
    artist.profile?.name_ko?.trim() ||
    artist.artist_name_ko?.trim() ||
    artist.profile?.canonical_name ||
    artist.artist_name
  );
}

export function exhibitionArtistOriginalName(
  artist: ExhibitionArtist,
): string | null {
  const display = exhibitionArtistDisplayName(artist);
  const original =
    artist.profile?.name_en?.trim() ||
    (artist.artist_name !== display ? artist.artist_name : null);
  if (!original || original === display) {
    return null;
  }
  return original;
}

export function artistLifespan(profile: ArtistProfile | null): string | null {
  if (!profile?.birth_year) {
    return null;
  }
  return `${profile.birth_year}–${profile.death_year ?? ""}`;
}

export function featuredExhibitionArtists(
  artists: ExhibitionArtist[],
): ExhibitionArtist[] {
  const withProfiles = artists.filter((artist) => artist.profile);
  if (withProfiles.length > 0) {
    return withProfiles;
  }
  return artists.slice(0, 3);
}

export function parseExhibitionTagRow(row: unknown): ExhibitionTag | null {
  if (!row || typeof row !== "object") {
    return null;
  }

  const record = row as Record<string, unknown>;
  const movement = asNullableString(record.movement);
  const period = asNullableString(record.period);
  const country = asNullableString(record.country);
  if (!movement && !period && !country) {
    return null;
  }

  return { movement, period, country };
}

function asNonEmptyString(value: unknown): string | null {
  if (value == null) {
    return null;
  }
  if (typeof value === "number") {
    return Number.isFinite(value) ? String(value) : null;
  }
  if (typeof value === "bigint") {
    return String(value);
  }
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function asNullableString(value: unknown): string | null {
  return asNonEmptyString(value);
}

/** Date-only YYYY-MM-DD from a structured exhibition date field. Does not guess. */
export function parseExhibitionDate(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(value.trim());
  return match?.[1] ?? null;
}

function asNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}
