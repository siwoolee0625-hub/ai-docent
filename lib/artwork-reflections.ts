import { UUID_PATTERN, type Artwork } from "@/lib/artwork";

export const REFLECTION_TEXT_MAX = 300;
export const REFLECTION_KEYWORD_MAX = 3;
export const REFLECTION_KEYWORD_LENGTH_MAX = 20;
export const USER_REFLECTIONS_LIMIT = 12;
export const REFLECTION_EXCERPT_MAX = 80;

export const REFLECTION_SAVE_ERROR =
  "감상을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.";
export const REFLECTION_DELETE_ERROR =
  "감상을 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.";
export const REFLECTION_LOAD_ERROR =
  "감상을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.";
export const REFLECTION_TEXT_REQUIRED = "감상을 입력해 주세요.";
export const REFLECTION_TEXT_TOO_LONG = "감상은 300자까지 입력할 수 있어요.";
export const REFLECTION_KEYWORD_TOO_MANY =
  "키워드는 3개까지 남길 수 있어요.";
export const REFLECTION_KEYWORD_TOO_LONG =
  "키워드는 20자까지 입력할 수 있어요.";
export const REFLECTION_TARGET_INVALID =
  "감상할 작품을 확인할 수 없어요.";
export const REFLECTION_DATE_INVALID = "관람 날짜를 다시 확인해 주세요.";
export const REFLECTION_DELETE_CONFIRM = "이 감상을 삭제할까요?";

export class ArtworkReflectionError extends Error {
  code: "unauthenticated" | "not_found" | "validation" | "unknown";

  constructor(
    message: string,
    code: ArtworkReflectionError["code"] = "unknown",
  ) {
    super(message);
    this.name = "ArtworkReflectionError";
    this.code = code;
  }
}

export type ArtworkReflection = {
  id: string;
  user_id: string;
  artwork_id: string | null;
  personal_artwork_id: string | null;
  reflection_text: string;
  keywords: string[];
  viewed_on: string | null;
  created_at: string;
  updated_at: string;
};

export type ReflectionTarget =
  | { artworkId: string; personalArtworkId?: null }
  | { artworkId?: null; personalArtworkId: string };

export type UpsertArtworkReflectionInput = {
  artworkId?: string | null;
  personalArtworkId?: string | null;
  reflectionText: string;
  keywords?: string[] | null;
  viewedOn?: string | null;
};

export type ReflectionJournalItem = {
  reflection: ArtworkReflection;
  kind: "catalog" | "personal";
  href: string;
  title: string;
  artist: string | null;
  artwork: Artwork | null;
  imageUrl: string | null;
};

export function sanitizeReflectionText(value: unknown): string {
  if (typeof value !== "string") {
    throw new ArtworkReflectionError(REFLECTION_TEXT_REQUIRED, "validation");
  }
  const trimmed = value.trim();
  if (!trimmed) {
    throw new ArtworkReflectionError(REFLECTION_TEXT_REQUIRED, "validation");
  }
  if (trimmed.length > REFLECTION_TEXT_MAX) {
    throw new ArtworkReflectionError(REFLECTION_TEXT_TOO_LONG, "validation");
  }
  return trimmed;
}

export function sanitizeKeywords(values: unknown): string[] {
  if (values == null) {
    return [];
  }

  const list = Array.isArray(values)
    ? values
    : typeof values === "string"
      ? [values]
      : null;
  if (!list) {
    throw new ArtworkReflectionError(REFLECTION_KEYWORD_TOO_MANY, "validation");
  }

  const seen = new Set<string>();
  const keywords: string[] = [];
  for (const item of list) {
    if (typeof item !== "string") {
      continue;
    }
    const trimmed = item.trim();
    if (!trimmed) {
      continue;
    }
    if (trimmed.length > REFLECTION_KEYWORD_LENGTH_MAX) {
      throw new ArtworkReflectionError(REFLECTION_KEYWORD_TOO_LONG, "validation");
    }
    if (seen.has(trimmed)) {
      continue;
    }
    seen.add(trimmed);
    keywords.push(trimmed);
  }

  if (keywords.length > REFLECTION_KEYWORD_MAX) {
    throw new ArtworkReflectionError(REFLECTION_KEYWORD_TOO_MANY, "validation");
  }

  return keywords;
}

export function sanitizeViewedOn(value: unknown): string | null {
  if (value == null) {
    return null;
  }
  if (typeof value !== "string") {
    throw new ArtworkReflectionError(REFLECTION_DATE_INVALID, "validation");
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    throw new ArtworkReflectionError(REFLECTION_DATE_INVALID, "validation");
  }

  const year = Number(trimmed.slice(0, 4));
  const month = Number(trimmed.slice(5, 7));
  const day = Number(trimmed.slice(8, 10));
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new ArtworkReflectionError(REFLECTION_DATE_INVALID, "validation");
  }

  return trimmed;
}

export function parseReflectionTarget(input: {
  artworkId?: string | null;
  personalArtworkId?: string | null;
}): { artworkId: string; personalArtworkId: null } | {
  artworkId: null;
  personalArtworkId: string;
} {
  const artworkId = asUuid(input.artworkId);
  const personalArtworkId = asUuid(input.personalArtworkId);
  if (artworkId && !personalArtworkId) {
    return { artworkId, personalArtworkId: null };
  }
  if (personalArtworkId && !artworkId) {
    return { artworkId: null, personalArtworkId };
  }
  throw new ArtworkReflectionError(REFLECTION_TARGET_INVALID, "validation");
}

export function parseArtworkReflection(row: unknown): ArtworkReflection | null {
  if (!row || typeof row !== "object") {
    return null;
  }
  const record = row as Record<string, unknown>;
  const id = asUuid(record.id);
  const userId = asUuid(record.user_id);
  const artworkId = asUuid(record.artwork_id);
  const personalArtworkId = asUuid(record.personal_artwork_id);
  const reflectionText =
    typeof record.reflection_text === "string" ? record.reflection_text.trim() : "";
  if (!id || !userId || !reflectionText) {
    return null;
  }
  if ((artworkId && personalArtworkId) || (!artworkId && !personalArtworkId)) {
    return null;
  }

  let keywords: string[] = [];
  try {
    keywords = sanitizeKeywords(record.keywords);
  } catch {
    keywords = [];
  }

  return {
    id,
    user_id: userId,
    artwork_id: artworkId,
    personal_artwork_id: personalArtworkId,
    reflection_text: reflectionText,
    keywords,
    viewed_on: sanitizeViewedOnLoose(record.viewed_on),
    created_at: typeof record.created_at === "string" ? record.created_at : "",
    updated_at: typeof record.updated_at === "string" ? record.updated_at : "",
  };
}

export function todayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatReflectionDate(value: string | null): string | null {
  if (!value) {
    return null;
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) {
    return null;
  }
  return `${Number(match[1])}. ${Number(match[2])}. ${Number(match[3])}`;
}

export function reflectionExcerpt(
  text: string,
  max = REFLECTION_EXCERPT_MAX,
): string {
  const trimmed = text.trim();
  if (trimmed.length <= max) {
    return trimmed;
  }
  return `${trimmed.slice(0, max).trimEnd()}…`;
}

function asUuid(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return UUID_PATTERN.test(trimmed) ? trimmed : null;
}

function sanitizeViewedOnLoose(value: unknown): string | null {
  try {
    return sanitizeViewedOn(value);
  } catch {
    return null;
  }
}
