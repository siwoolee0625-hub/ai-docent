import { UUID_PATTERN, type Artwork } from "@/lib/artwork";
import { PERSONAL_ARTWORK_DEFAULT_TITLE } from "@/lib/artwork-identify-types";
import type { ArtworkReflection } from "@/lib/artwork-reflections";
import { formatIsoDate } from "@/lib/exhibition";
import { koreaTodayIso } from "@/lib/exhibitions";

export const EXHIBITION_VISIT_ERROR =
  "관람 기록을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.";
export const EXHIBITION_VISIT_LOAD_ERROR = "관람 기록을 불러오지 못했어요.";
export const EXHIBITION_VISIT_UNAUTHENTICATED = "로그인이 필요해요.";
export const EXHIBITION_VISIT_END_CONFIRM = "관람을 마칠까요?";
export const VISIT_HISTORY_LIMIT = 40;

export class ExhibitionVisitError extends Error {
  code:
    | "unauthenticated"
    | "not_found"
    | "inactive"
    | "validation"
    | "unknown";

  constructor(
    message: string,
    code: ExhibitionVisitError["code"] = "unknown",
  ) {
    super(message);
    this.name = "ExhibitionVisitError";
    this.code = code;
  }
}

export type ExhibitionVisit = {
  id: string;
  user_id: string;
  exhibition_id: string;
  started_at: string;
  ended_at: string | null;
  created_at: string;
};

export type ExhibitionVisitItemRecord = {
  id: string;
  visit_id: string;
  artwork_id: string | null;
  personal_artwork_id: string | null;
  added_at: string;
};

export type VisitTarget =
  | { artworkId: string; personalArtworkId?: null }
  | { artworkId?: null; personalArtworkId: string };

export type VisitPersonalCard = {
  id: string;
  title: string;
  artist: string | null;
  imageUrl: string | null;
};

export type VisitItemView = {
  id: string;
  addedAt: string;
  kind: "catalog" | "personal";
  artworkId: string | null;
  personalArtworkId: string | null;
  title: string;
  artist: string | null;
  imageUrl: string | null;
  href: string | null;
  hasReflection: boolean;
  reflection: ArtworkReflection | null;
  artwork: Artwork | null;
  saved: boolean;
};

export type VisitExhibitionCard = {
  id: string;
  title: string;
  venue: string;
  city: string | null;
};

export type ExhibitionVisitDetail = {
  visit: ExhibitionVisit;
  exhibition: VisitExhibitionCard | null;
  items: VisitItemView[];
  artworkCount: number;
  reflectionCount: number;
  savedCount: number | null;
};

export type ExhibitionVisitListItem = {
  visit: ExhibitionVisit;
  exhibition: VisitExhibitionCard | null;
  artworkCount: number;
};

export function isActiveVisit(visit: Pick<ExhibitionVisit, "ended_at">): boolean {
  return visit.ended_at == null;
}

export function formatVisitDate(startedAt: string): string {
  const date = new Date(startedAt);
  if (Number.isNaN(date.getTime())) {
    return formatIsoDate(startedAt);
  }
  return formatIsoDate(koreaTodayIso(date));
}

export function visitArtworkCountLabel(count: number): string {
  return `본 작품 ${count}`;
}

export function visitLaunchLabel(hasActiveVisit: boolean): string {
  return hasActiveVisit ? "관람 계속하기" : "관람 시작";
}

export function parseVisitTarget(input: {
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
  throw new ExhibitionVisitError(EXHIBITION_VISIT_ERROR, "validation");
}

export function visitItemIdentityKey(item: {
  artwork_id?: string | null;
  personal_artwork_id?: string | null;
}): string | null {
  const artworkId = asUuid(item.artwork_id);
  const personalArtworkId = asUuid(item.personal_artwork_id);
  if (artworkId && !personalArtworkId) {
    return `catalog:${artworkId}`;
  }
  if (personalArtworkId && !artworkId) {
    return `personal:${personalArtworkId}`;
  }
  return null;
}

export function hasDuplicateVisitItem(
  items: Array<{ artwork_id?: string | null; personal_artwork_id?: string | null }>,
  target: VisitTarget,
): boolean {
  const nextKey = visitItemIdentityKey({
    artwork_id: target.artworkId,
    personal_artwork_id: target.personalArtworkId,
  });
  if (!nextKey) {
    return false;
  }
  return items.some((item) => visitItemIdentityKey(item) === nextKey);
}

export function personalVisitDisplayTitle(input: {
  user_title?: string | null;
  title?: string | null;
}): string {
  const userTitle = input.user_title?.trim();
  if (userTitle) {
    return userTitle;
  }
  const title = input.title?.trim();
  if (title) {
    return title;
  }
  return PERSONAL_ARTWORK_DEFAULT_TITLE;
}

export function personalVisitDisplayArtist(input: {
  user_artist?: string | null;
}): string | null {
  const artist = input.user_artist?.trim();
  return artist || null;
}

export function summarizeVisitCounts(input: {
  items: Array<{ hasReflection: boolean; saved: boolean }>;
  favoritesKnown: boolean;
}): {
  artworkCount: number;
  reflectionCount: number;
  savedCount: number | null;
} {
  const artworkCount = input.items.length;
  const reflectionCount = input.items.filter((item) => item.hasReflection).length;
  const savedCount = input.favoritesKnown
    ? input.items.filter((item) => item.saved).length
    : null;
  return { artworkCount, reflectionCount, savedCount };
}

export function parseExhibitionVisit(record: unknown): ExhibitionVisit | null {
  if (!record || typeof record !== "object") {
    return null;
  }
  const row = record as Record<string, unknown>;
  const id = asUuid(row.id);
  const userId = asUuid(row.user_id);
  const exhibitionId = asUuid(row.exhibition_id);
  const startedAt = asTimestamp(row.started_at);
  const createdAt = asTimestamp(row.created_at) ?? startedAt;
  if (!id || !userId || !exhibitionId || !startedAt || !createdAt) {
    return null;
  }
  return {
    id,
    user_id: userId,
    exhibition_id: exhibitionId,
    started_at: startedAt,
    ended_at: asTimestamp(row.ended_at),
    created_at: createdAt,
  };
}

export function parseExhibitionVisitItem(
  record: unknown,
): ExhibitionVisitItemRecord | null {
  if (!record || typeof record !== "object") {
    return null;
  }
  const row = record as Record<string, unknown>;
  const id = asUuid(row.id);
  const visitId = asUuid(row.visit_id);
  const addedAt = asTimestamp(row.added_at);
  const artworkId = asUuid(row.artwork_id);
  const personalArtworkId = asUuid(row.personal_artwork_id);
  if (!id || !visitId || !addedAt) {
    return null;
  }
  if ((artworkId && personalArtworkId) || (!artworkId && !personalArtworkId)) {
    return null;
  }
  return {
    id,
    visit_id: visitId,
    artwork_id: artworkId,
    personal_artwork_id: personalArtworkId,
    added_at: addedAt,
  };
}

function asUuid(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return UUID_PATTERN.test(trimmed) ? trimmed : null;
}

function asTimestamp(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed || null;
}
