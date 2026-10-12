import {
  HOME_SPOTLIGHT_KOREAN_TITLES,
  HOME_SPOTLIGHT_TITLE_REVIEWS,
  type HomeSpotlightTitleReview,
} from "@/data/home-spotlight-title-ko";
import { artworkDisplayTitle, type Artwork } from "@/lib/artwork";
import { hasHangul } from "@/lib/localized-text";

export type HomeSpotlightTitleSource = "stored" | "curated" | "review";

export type HomeSpotlightTitleState = {
  title: string;
  source: HomeSpotlightTitleSource;
};

const TITLES_BY_ID = new Map(
  HOME_SPOTLIGHT_KOREAN_TITLES.map((entry) => [entry.id, entry]),
);

const REVIEWS_BY_ID = new Map(
  HOME_SPOTLIGHT_TITLE_REVIEWS.map((entry) => [entry.id, entry]),
);

const YEAR_ONLY = /^\d{3,4}(?:\s*[–—-]\s*\d{2,4})?$/;

/**
 * Title shown on the home spotlight card.
 * Detail pages keep artworkDisplayTitle and the full catalog title.
 */
export function homeSpotlightTitle(artwork: Artwork): string {
  return homeSpotlightTitleState(artwork).title;
}

/** Stored, mapped, or checked-in Korean title. Unreviewed English titles are false. */
export function hasConfirmedDailyKoreanTitle(artwork: Artwork): boolean {
  return homeSpotlightTitleState(artwork).source !== "review";
}

export function homeSpotlightTitleState(artwork: Artwork): HomeSpotlightTitleState {
  const stored = storedKoreanTitle(artwork);
  if (stored) {
    return {
      title: conciseHomeSpotlightTitle(stored),
      source: "stored",
    };
  }

  const curated = curatedHomeTitle(artwork);
  if (curated) {
    return { title: curated, source: "curated" };
  }

  return {
    title: artwork.title.trim() || artworkDisplayTitle(artwork),
    source: "review",
  };
}

export function homeSpotlightTitleReview(
  artwork: Artwork,
): HomeSpotlightTitleReview | null {
  if (homeSpotlightTitleState(artwork).source !== "review") {
    return null;
  }
  const noted = REVIEWS_BY_ID.get(artwork.id);
  if (noted && noted.sourceTitle.trim() === artwork.title.trim()) {
    return noted;
  }
  return {
    id: artwork.id,
    sourceTitle: artwork.title,
    reason: "확인된 한국어 제목이 없음",
  };
}

/**
 * Home-only shortening. Drops a reverse-side clause, a trailing series note,
 * life dates, and a short name that follows a long descriptive title.
 */
export function conciseHomeSpotlightTitle(title: string): string {
  const original = title.replace(/\s+/g, " ").trim();
  if (!original) {
    return title.trim();
  }

  let text = dropReverseClause(original);
  text = text.replace(/,\s*from\b.*$/i, "").trim();
  text = text.replace(/,\s*[^,]*에서$/, "").trim();
  text = text
    .replace(
      /\s*\((?:약\s*)?(?:c\.?\s*)?\d{3,4}\s*년?\s*[–—-]\s*\d{2,4}\s*년?\)/gi,
      "",
    )
    .trim();
  text = preferShortEmDashName(text);
  text = text.replace(/\s+/g, " ").trim();
  return text || original;
}

function storedKoreanTitle(artwork: Artwork): string | null {
  const display = artworkDisplayTitle(artwork).trim();
  return hasHangul(display) ? display : null;
}

function curatedHomeTitle(artwork: Artwork): string | null {
  const entry = TITLES_BY_ID.get(artwork.id);
  if (!entry || entry.sourceTitle.trim() !== artwork.title.trim()) {
    return null;
  }
  const title = entry.titleKo.trim();
  return hasHangul(title) ? title : null;
}

function dropReverseClause(text: string): string {
  const withoutParen = text
    .replace(/\s*\((?:reverse|verso|뒷면|후면)\b[^)]*\)/gi, "")
    .trim();
  const parts = withoutParen.split(/\s*;\s*/);
  if (parts.length < 2) {
    return withoutParen;
  }
  const kept = parts.filter((part) => !isReverseClause(part));
  if (kept.length === 0 || kept.length === parts.length) {
    return withoutParen;
  }
  return kept.join("; ");
}

function isReverseClause(part: string): boolean {
  return /^(?:\(|\[)?(?:reverse|verso|뒷면|후면)\b/i.test(part.trim());
}

function preferShortEmDashName(text: string): string {
  const match = text.match(/^(.+?)\s*[—–]\s*(.+)$/);
  if (!match) {
    return text;
  }
  const left = match[1]?.trim() ?? "";
  const right = match[2]?.trim() ?? "";
  if (!left || !right || YEAR_ONLY.test(right)) {
    return left || text;
  }
  if (left.length >= 24 && right.length <= 20 && !/[,:;]/.test(right)) {
    return right;
  }
  return text;
}
