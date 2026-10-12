import { ARTIST_NAME_ALIAS_GROUPS } from "@/data/artist-name-aliases";
import { countryDisplayName } from "@/data/country-labels";
import { KOREAN_MUST_HAVE_ARTWORKS_DOMESTIC } from "@/data/korean-must-have-artworks-domestic";
import { KOREAN_MUST_HAVE_ARTWORKS } from "@/data/korean-must-have-artworks";
import { normalizeMediumLabel } from "@/data/medium-normalization";
import { normalizeMovementLabel } from "@/data/movement-normalization";
import { normalizePeriodLabel } from "@/data/period-normalization";
import { resolveArtistNameFields } from "@/lib/artist-identity";
import {
  hasHangul,
  isPlaceholderArtistName,
  preferLocalizedText,
} from "@/lib/localized-text";
import { museumDisplayName } from "@/lib/museum-labels";

export type Artwork = {
  id: string;
  external_source: string | null;
  external_id: string | null;
  title: string;
  title_ko: string | null;
  artist: string | null;
  artist_ko: string | null;
  year_text: string | null;
  movement: string | null;
  period: string | null;
  medium: string | null;
  museum: string | null;
  country: string | null;
  short_description: string | null;
  short_description_ko: string | null;
  historical_context: string | null;
  historical_context_ko: string | null;
  recommendation_text: string | null;
  recommendation_text_ko: string | null;
  image_url: string | null;
  source_url: string | null;
  is_public_domain: boolean | null;
};

export type ArtworkSourceRef = {
  name: string | null;
  url: string;
};

export type DocentArtistFacts = {
  name: string | null;
  name_ko: string | null;
  lifespan: string | null;
  nationality: string | null;
  movement: string | null;
  bio: string | null;
};

export type DocentRelatedWorkFacts = {
  title: string;
  title_ko: string | null;
  year_text: string | null;
  medium: string | null;
  movement: string | null;
};

export type ArtworkDocentFacts = {
  artwork: Artwork;
  period: string | null;
  historical_context: string | null;
  source_name: string | null;
  sources: ArtworkSourceRef[];
  artistProfile: DocentArtistFacts | null;
  sameArtistWorks: DocentRelatedWorkFacts[];
};

export const ARTWORK_DOCENT_EXTRA_COLUMNS =
  "historical_context, short_description_ko, historical_context_ko, recommendation_text, recommendation_text_ko";

export const ARTWORK_IMAGE_LOOKUP_COLUMNS =
  "id, external_source, external_id, image_url";

export const ARTWORK_SELECT_COLUMNS =
  `${ARTWORK_IMAGE_LOOKUP_COLUMNS}, title, title_ko, artist, artist_ko, year_text, movement, period, medium, museum, country, short_description, source_url, is_public_domain`;

export const ARTWORK_CARD_SELECT_COLUMNS =
  `${ARTWORK_IMAGE_LOOKUP_COLUMNS}, title, title_ko, artist, artist_ko, year_text, movement, period, medium, museum, country, source_url, is_public_domain`;

export const ARTWORK_SELECT_COLUMNS_LOCALIZED =
  `${ARTWORK_SELECT_COLUMNS}, ${ARTWORK_DOCENT_EXTRA_COLUMNS}`;

export const ARTWORK_SELECT_COLUMN_CANDIDATES = [
  ARTWORK_SELECT_COLUMNS_LOCALIZED,
  `${ARTWORK_SELECT_COLUMNS}, historical_context`,
  ARTWORK_SELECT_COLUMNS,
] as const;

export const ARTWORK_CARD_SELECT_COLUMN_CANDIDATES = [
  ARTWORK_CARD_SELECT_COLUMNS,
  ARTWORK_SELECT_COLUMNS,
] as const;

export function toArtworkCardPayload(artwork: Artwork): Artwork {
  return {
    id: artwork.id,
    external_source: artwork.external_source,
    external_id: artwork.external_id,
    title: artwork.title,
    title_ko: artwork.title_ko,
    artist: artwork.artist,
    artist_ko: artwork.artist_ko,
    year_text: artwork.year_text,
    movement: artwork.movement,
    period: artwork.period,
    medium: artwork.medium,
    museum: artwork.museum,
    country: artwork.country,
    image_url: artwork.image_url,
    source_url: artwork.source_url,
    is_public_domain: artwork.is_public_domain,
  } as Artwork;
}

/** Explore grid card. Detail text and recommendation fields stay on the server. */
export function toExploreCardPayload(artwork: Artwork): Artwork {
  return {
    id: artwork.id,
    external_source: artwork.external_source,
    external_id: artwork.external_id,
    title: artwork.title,
    title_ko: artwork.title_ko,
    artist: artwork.artist,
    artist_ko: artwork.artist_ko,
    year_text: artwork.year_text,
    movement: artwork.movement,
    period: artwork.period,
    museum: artwork.museum,
    image_url: artwork.image_url,
  } as Artwork;
}

/** Spotlight card: list fields plus the one-line intro text. */
export function toArtworkSpotlightPayload(artwork: Artwork): Artwork {
  return {
    ...toArtworkCardPayload(artwork),
    short_description: artwork.short_description,
    short_description_ko: artwork.short_description_ko,
  } as Artwork;
}

export const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isArtworkUuid(id: string): boolean {
  return UUID_PATTERN.test(id);
}

export function artworkDisplayTitle(artwork: Artwork): string {
  const storedKorean = hangulText(artwork.title_ko);
  if (storedKorean) {
    return applyKoreanTitleSpelling(storedKorean);
  }

  const mapped = mappedKoreanTitle(artwork);
  if (mapped) {
    return mapped;
  }

  return artwork.title_ko?.trim() || artwork.title;
}

export function artworkDisplayArtist(artwork: Artwork): string {
  const identity = resolveArtistNameFields(artwork);
  const storedKorean = hangulText(identity.artist_ko);
  if (storedKorean && !isPlaceholderArtistName(storedKorean)) {
    return storedKorean;
  }

  const mapped = mappedKoreanArtist(identity);
  if (mapped && !isPlaceholderArtistName(mapped)) {
    return mapped;
  }

  const original = [identity.artist, identity.artist_ko].find(
    (value) => value?.trim() && !isPlaceholderArtistName(value),
  );
  return original?.trim() || "작가 미상";
}

export function artworkHasVerifiedArtist(artwork: Artwork): boolean {
  return artworkDisplayArtist(artwork) !== "작가 미상";
}

export function artworkOriginalTitle(artwork: Artwork): string | null {
  const original = artwork.title.trim();
  const display = artworkDisplayTitle(artwork);
  if (!original || original === display) {
    return null;
  }
  return original;
}

export function artworkOriginalArtist(artwork: Artwork): string | null {
  const original = resolveArtistNameFields(artwork).artist?.trim() || null;
  if (!original || isPlaceholderArtistName(original)) {
    return null;
  }
  const display = artworkDisplayArtist(artwork);
  return original === display ? null : original;
}

export function normalizeArtworkLookupText(value: string): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[“”"'`]/g, "")
    .replace(/[—–-]/g, " ")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function artworkDisplayDescription(artwork: Artwork): string | null {
  return preferLocalizedText(
    artwork.short_description_ko,
    artwork.short_description,
  );
}

export function artworkDisplayHistoricalContext(artwork: Artwork): string | null {
  return preferLocalizedText(
    artwork.historical_context_ko,
    artwork.historical_context,
  );
}

export function artworkDisplayRecommendation(artwork: Artwork): string | null {
  return preferLocalizedText(
    artwork.recommendation_text_ko,
    artwork.recommendation_text,
  );
}

export function artworkDisplayMovement(artwork: Artwork): string | null {
  return normalizeMovementLabel(artwork.movement);
}

export function artworkDisplayPeriod(artwork: Artwork): string | null {
  return normalizePeriodLabel(artwork.period);
}

export function artworkDisplayMedium(artwork: Artwork): string | null {
  return normalizeMediumLabel(artwork.medium);
}

export function artworkDisplayCountry(artwork: Artwork): string | null {
  return countryDisplayName(artwork.country);
}

export function artworkImageAlt(artwork: Artwork): string {
  const title = artworkDisplayTitle(artwork);
  const artist = artworkDisplayArtist(artwork);
  return artist === "작가 미상" ? title : `${title}, ${artist}`;
}

export function artworkMuseumName(artwork: Artwork): string | null {
  return museumDisplayName(artwork.museum);
}

export function artworkStyleLabel(artwork: Artwork): string | null {
  return artworkDisplayMovement(artwork) || artworkDisplayPeriod(artwork);
}

export function isInternalSourceCode(value: string | null | undefined): boolean {
  return Boolean(value && /^(aic|met|local)$/i.test(value.trim()));
}

export function artworkDisplaySourceName(
  name: string | null | undefined,
  artwork: Artwork,
): string | null {
  const trimmed = name?.trim() || null;
  if (!trimmed || isInternalSourceCode(trimmed)) {
    return artworkMuseumName(artwork);
  }
  return trimmed;
}

export function artworkMetaLine(artwork: Artwork): string | null {
  const parts = [artwork.year_text?.trim(), artworkStyleLabel(artwork)].filter(
    (part): part is string => Boolean(part),
  );
  return parts.length > 0 ? parts.join(" · ") : null;
}

export function artworkYearLabel(artwork: Artwork): string | null {
  return artwork.year_text?.trim() || null;
}

export function artworkOneLineIntro(artwork: Artwork): string | null {
  const description = artworkDisplayDescription(artwork);
  if (description) {
    const firstSentence =
      description.split(/(?<=[.。!?])\s+/)[0]?.trim() || description;
    const compact = firstSentence.replace(/\s+/g, " ");
    if (compact.length <= 80) {
      return compact;
    }
    return `${compact.slice(0, 77).trim()}…`;
  }

  const parts: string[] = [];
  const medium = artworkDisplayMedium(artwork);
  if (medium) {
    parts.push(medium);
  }
  const museum = artworkMuseumName(artwork);
  if (museum) {
    parts.push(`${museum} 소장`);
  }
  return parts.length > 0 ? parts.join(" · ") : null;
}

export function uniqueArtworkValues(
  artworks: Artwork[],
  key: "museum" | "movement" | "period",
): string[] {
  const values = new Set<string>();
  for (const artwork of artworks) {
    const value = artwork[key]?.trim();
    if (value) {
      values.add(value);
    }
  }
  return Array.from(values).sort((left, right) => left.localeCompare(right, "ko"));
}

export function uniqueArtworkMovementLabels(artworks: Artwork[]): string[] {
  const values = new Set<string>();
  for (const artwork of artworks) {
    const label = normalizeMovementLabel(artwork.movement);
    if (label) {
      values.add(label);
    }
  }
  return Array.from(values).sort((left, right) => left.localeCompare(right, "ko"));
}

export function artworkMatchesMovementFilter(
  artwork: Artwork,
  movement: string,
): boolean {
  if (movement === "전체") {
    return true;
  }
  return normalizeMovementLabel(artwork.movement) === movement;
}

export function selectArtworksByIds(
  artworks: Artwork[],
  ids: string[],
): Artwork[] {
  const byId = new Map(artworks.map((artwork) => [artwork.id, artwork]));
  return ids
    .map((id) => byId.get(id))
    .filter((artwork): artwork is Artwork => Boolean(artwork));
}

export function pickFeaturedArtwork(artworks: Artwork[]): Artwork | null {
  return artworks.find((artwork) => Boolean(artwork.image_url)) ?? artworks[0] ?? null;
}

export function pickRecommendedArtworks(
  artworks: Artwork[],
  options?: { excludeId?: string | null; limit?: number },
): Artwork[] {
  const excludeId = options?.excludeId;
  const limit = options?.limit ?? 8;
  return artworks
    .filter((artwork) => artwork.id !== excludeId)
    .slice(0, limit);
}

export function artworkFactualSummary(artwork: Artwork): string {
  const description = artworkDisplayDescription(artwork);
  if (description) {
    return description;
  }

  const facts: string[] = [];
  if (artwork.year_text?.trim()) {
    facts.push(artwork.year_text.trim());
  }
  const medium = artworkDisplayMedium(artwork);
  if (medium) {
    facts.push(medium);
  }
  if (artwork.museum?.trim()) {
    facts.push(`${museumDisplayName(artwork.museum) ?? artwork.museum.trim()} 소장`);
  }

  if (facts.length === 0) {
    return "이 작품에 대한 짧은 설명은 아직 자료에 없습니다.";
  }

  return facts.join(". ") + ".";
}

export function artworkSuggestedQuestions(artwork: Artwork): string[] {
  const questions: string[] = [];

  if (artwork.year_text?.trim()) {
    questions.push("이 작품의 제작 시기는 자료에 어떻게 적혀 있나요?");
  }
  if (artwork.medium?.trim()) {
    questions.push("어떤 재료나 기법으로 만들어졌나요?");
  }
  if (artwork.museum?.trim()) {
    questions.push("이 작품은 어디에 소장되어 있나요?");
  }
  if (artwork.movement?.trim()) {
    questions.push("사조나 양식은 자료에 어떻게 적혀 있나요?");
  }

  const extras = [
    "화면에서 가장 먼저 눈에 들어오는 부분은 무엇인가요?",
    "색채와 구도는 어떻게 읽히나요?",
    "이 작품의 출처 자료는 어디서 확인할 수 있나요?",
  ];

  for (const extra of extras) {
    if (questions.length >= 3) {
      break;
    }
    questions.push(extra);
  }

  return questions.slice(0, 3);
}

export function parseArtworkDocentExtras(row: unknown): {
  period: string | null;
  historical_context: string | null;
  historical_context_ko: string | null;
  short_description_ko: string | null;
  recommendation_text: string | null;
  recommendation_text_ko: string | null;
  source_name: string | null;
} {
  if (!row || typeof row !== "object") {
    return {
      period: null,
      historical_context: null,
      historical_context_ko: null,
      short_description_ko: null,
      recommendation_text: null,
      recommendation_text_ko: null,
      source_name: null,
    };
  }

  const record = row as Record<string, unknown>;
  return {
    period: asNullableString(record.period),
    historical_context: asNullableString(record.historical_context),
    historical_context_ko: asNullableString(record.historical_context_ko),
    short_description_ko: asNullableString(record.short_description_ko),
    recommendation_text: asNullableString(record.recommendation_text),
    recommendation_text_ko: asNullableString(record.recommendation_text_ko),
    source_name: asNullableString(record.source_name),
  };
}

export function parseArtworkSourceRow(row: unknown): ArtworkSourceRef | null {
  if (!row || typeof row !== "object") {
    return null;
  }

  const record = row as Record<string, unknown>;
  const url =
    asHttpUrl(record.source_url) ??
    asHttpUrl(record.url) ??
    asHttpUrl(record.page_url);
  if (!url) {
    return null;
  }

  const name =
    asNullableString(record.source_name) ??
    asNullableString(record.name) ??
    asNullableString(record.title);

  return { name, url };
}

export function mergeArtworkSources(
  artwork: Artwork,
  extras: { source_name: string | null },
  rows: ArtworkSourceRef[],
): ArtworkSourceRef[] {
  const merged: ArtworkSourceRef[] = [];
  const seen = new Set<string>();

  const add = (source: ArtworkSourceRef) => {
    const key = source.url.replace(/\/+$/, "").toLowerCase();
    if (seen.has(key)) {
      return;
    }
    seen.add(key);
    merged.push(source);
  };

  if (artwork.source_url && asHttpUrl(artwork.source_url)) {
    add({
      name: artworkDisplaySourceName(extras.source_name, artwork),
      url: artwork.source_url,
    });
  }

  for (const row of rows) {
    add({
      ...row,
      name: artworkDisplaySourceName(row.name, artwork),
    });
  }

  return merged.sort((left, right) => sourceUrlPriority(left.url) - sourceUrlPriority(right.url));
}

function sourceUrlPriority(url: string): number {
  if (isOfficialMuseumSourceUrl(url)) {
    return 0;
  }
  if (/wikipedia\.org|wikimedia\.org/i.test(url)) {
    return 2;
  }
  return 1;
}

function isOfficialMuseumSourceUrl(url: string): boolean {
  return /(metmuseum\.org|artic\.edu|moma\.org|nga\.gov|louvre\.fr|vangoghmuseum\.nl|rijksmuseum\.nl|britishmuseum\.org|si\.edu|harvard\.edu|mmca\.go\.kr|museum\.go\.kr|korea\.go\.kr)/i.test(
    url,
  );
}

export function parseArtworkRow(row: unknown): Artwork | null {
  if (!row || typeof row !== "object") {
    return null;
  }

  const record = row as Record<string, unknown>;
  const id = asNonEmptyString(record.id);
  const title = asNonEmptyString(record.title);

  if (!id || !title) {
    return null;
  }

  return {
    id,
    external_source: asNullableString(record.external_source),
    external_id: asNullableString(record.external_id),
    title,
    title_ko: asNullableString(record.title_ko),
    artist: asNullableString(record.artist),
    artist_ko: asNullableString(record.artist_ko),
    year_text: asNullableString(record.year_text),
    movement: asNullableString(record.movement),
    period: asNullableString(record.period),
    medium: asNullableString(record.medium),
    museum: asNullableString(record.museum),
    country: asNullableString(record.country),
    short_description: asNullableString(record.short_description),
    short_description_ko: asNullableString(record.short_description_ko),
    historical_context: asNullableString(record.historical_context),
    historical_context_ko: asNullableString(record.historical_context_ko),
    recommendation_text: asNullableString(record.recommendation_text),
    recommendation_text_ko: asNullableString(record.recommendation_text_ko),
    image_url: asNullableString(record.image_url),
    source_url: asNullableString(record.source_url),
    is_public_domain: asNullableBoolean(record.is_public_domain),
  };
}

const VERIFIED_TITLE_KO: ReadonlyArray<readonly [string, string]> = [
  ["A Sunday on La Grande Jatte — 1884", "그랑자트 섬의 일요일 오후"],
  ["A Sunday on La Grande Jatte", "그랑자트 섬의 일요일 오후"],
  ['Oil Sketch for "A Sunday on La Grande Jatte — 1884"', "그랑자트 섬의 일요일 오후를 위한 유화 습작"],
  ['Study for "A Sunday on La Grande Jatte"', "그랑자트 섬의 일요일 오후를 위한 습작"],
];

const VERIFIED_ARTIST_KO: ReadonlyArray<readonly [string, string]> = [
  ["Georges Seurat", "조르주 쇠라"],
];

const TITLE_KO_BY_KEY = buildTitleKoIndex();
const ARTIST_KO_BY_KEY = buildArtistKoIndex();

function mappedKoreanTitle(artwork: Artwork): string | null {
  for (const value of [artwork.title, artwork.title_ko]) {
    const key = normalizeArtworkLookupText(value ?? "");
    if (!key) {
      continue;
    }
    const mapped = TITLE_KO_BY_KEY.get(key);
    if (mapped) {
      return mapped;
    }
  }
  return null;
}

function mappedKoreanArtist(artwork: Artwork): string | null {
  for (const value of [artwork.artist, artwork.artist_ko]) {
    const key = normalizeArtworkLookupText(value ?? "");
    if (!key) {
      continue;
    }
    const mapped = ARTIST_KO_BY_KEY.get(key);
    if (mapped) {
      return mapped;
    }
  }
  return null;
}

function applyKoreanTitleSpelling(value: string): string {
  return value.replaceAll("그랑드자트", "그랑자트");
}

function hangulText(value: string | null | undefined): string | null {
  const trimmed = value?.trim() || null;
  return trimmed && hasHangul(trimmed) ? trimmed : null;
}

function buildTitleKoIndex(): Map<string, string> {
  const index = new Map<string, string>();
  const add = (match: string | null | undefined, ko: string | null | undefined) => {
    const key = normalizeArtworkLookupText(match ?? "");
    const korean = hangulText(ko);
    if (!key || !korean) {
      return;
    }
    index.set(key, applyKoreanTitleSpelling(korean));
  };

  for (const [match, ko] of VERIFIED_TITLE_KO) {
    add(match, ko);
  }
  for (const entry of KOREAN_MUST_HAVE_ARTWORKS) {
    add(entry.title, entry.titleKo);
    add(entry.titleKo, entry.titleKo);
  }
  for (const entry of KOREAN_MUST_HAVE_ARTWORKS_DOMESTIC) {
    add(entry.titleEn, entry.title);
    add(entry.title, entry.title);
  }
  return index;
}

function buildArtistKoIndex(): Map<string, string> {
  const index = new Map<string, string>();
  const add = (match: string, ko: string) => {
    const key = normalizeArtworkLookupText(match);
    if (key) {
      index.set(key, ko);
    }
  };

  for (const [match, ko] of VERIFIED_ARTIST_KO) {
    add(match, ko);
  }
  for (const group of ARTIST_NAME_ALIAS_GROUPS) {
    const korean = group.find((alias) => hasHangul(alias))?.trim();
    if (!korean) {
      continue;
    }
    for (const alias of group) {
      add(alias, korean);
    }
  }
  return index;
}

function asNonEmptyString(value: unknown): string | null {
  return asNullableString(value);
}

function asNullableString(value: unknown): string | null {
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

function asNullableBoolean(value: unknown): boolean | null {
  if (typeof value === "boolean") {
    return value;
  }
  return null;
}

function asHttpUrl(value: unknown): string | null {
  const text = asNullableString(value);
  if (!text) {
    return null;
  }
  try {
    const parsed = new URL(text);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}
