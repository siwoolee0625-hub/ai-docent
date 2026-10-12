import type { Artwork } from "@/lib/artwork";
import {
  artworkDisplayArtist,
  artworkDisplayTitle,
  normalizeArtworkLookupText,
} from "@/lib/artwork";
import {
  homeRecommendationImageUrls,
  isArtworkCardPreviewSrc,
  isUsableArtworkImageUrl,
} from "@/lib/artwork-image";
import { koreaTodayIso } from "@/lib/exhibitions";
import { hasConfirmedDailyKoreanTitle } from "@/lib/home-spotlight-title";
import { isExploreGridArtwork } from "@/lib/korean-discovery-images";
import { isPlaceholderArtistName } from "@/lib/localized-text";

const PERSONAL_SOURCES = new Set(["personal", "personal-artworks"]);

/** Enough later works to replace a failed image without shipping the catalog. */
export const DAILY_ARTWORK_FALLBACK_LIMIT = 8;

/** Same artwork is not chosen again inside this many consecutive Korean days. */
export const DAILY_ARTWORK_REPEAT_DAYS = 30;

/** Similar titles are skipped across this many previous days, then the walk continues. */
const SIMILAR_TITLE_LOOKBACK = 3;

/** Same named artist is skipped across this many previous days, then the walk continues. */
const ARTIST_LOOKBACK = 2;

export type DailyArtworkKind = "회화" | "조각" | "공예" | "기타";

/**
 * Public catalog rows that can render the Today card.
 * Uses the Explore image-card policy: a nonblank URL is not enough, and a
 * known non-image or Art Institute-only URL is not eligible.
 */
export function isDailyArtworkCandidate(artwork: Artwork): boolean {
  if (!artwork.id.trim()) {
    return false;
  }
  if (isPersonalArtwork(artwork)) {
    return false;
  }
  if (!isUsableArtworkImageUrl(artwork.image_url)) {
    return false;
  }
  if (!isExploreGridArtwork(artwork)) {
    return false;
  }
  return artworkDisplayTitle(artwork).trim().length > 0;
}

/**
 * Home hero priority. Explore eligibility is unchanged.
 * Incomplete titles and standalone parts stay available, but the date walk
 * uses a fuller work first. An unknown artist is not by itself a reason
 * to defer.
 */
export function isDeferredDailyArtwork(artwork: Artwork): boolean {
  if (isStandalonePartTitle(artwork) || isIncompleteDailyTitle(artwork)) {
    return true;
  }
  return dailyFactualFieldCount(artwork) < 1;
}

export function dailyArtworkKind(artwork: Artwork): DailyArtworkKind {
  const text = `${artwork.medium ?? ""} ${artworkDisplayTitle(artwork)}`;
  const painting = /oil|huile|canvas|tempera|fresco|water\s*colou?r|aquarelle|유채|유화|수채|템페라|프레스코|회화|병풍/i.test(
    text,
  );
  const furniture = /desk|cabinet|commode|chair|table|chest|장롱|경대|책상|의자/i.test(
    text,
  );
  const ceramic = /ceramic|porcelain|stoneware|celadon|lacquer|나전|도자기|청자|백자|자기|석기|다완|향로|주자|항아리/i.test(
    text,
  );
  const sculpture = /sculpture|bronze|marble|조각|청동|대리석|불상|보살|석조|입상/i.test(
    text,
  );
  if (painting && !ceramic) {
    return "회화";
  }
  if (furniture) {
    return "공예";
  }
  if (ceramic && !sculpture) {
    return "공예";
  }
  if (sculpture && !painting) {
    return "조각";
  }
  if (painting) {
    return "회화";
  }
  if (ceramic) {
    return "공예";
  }
  if (sculpture) {
    return "조각";
  }
  return "기타";
}

export function dailyArtworkCandidates(artworks: Artwork[]): Artwork[] {
  return artworks.filter(isDailyArtworkCandidate).sort(compareRingOrder);
}

/**
 * Stable ring position for an artwork id.
 * Independent of UUID text order and of when the row was inserted.
 */
export function dailyArtworkRingKey(id: string): number {
  return hashString(`artwork:${id.trim()}`);
}

/**
 * Studies and near-duplicate titles, including a Korean title paired with
 * the same work's English title.
 */
export function dailyArtworksShareSubject(left: Artwork, right: Artwork): boolean {
  return subjectKeysMatch(titleKeys(left), titleKeys(right));
}

function subjectKeysMatch(leftKeys: readonly string[], rightKeys: readonly string[]): boolean {
  for (const leftKey of leftKeys) {
    for (const rightKey of rightKeys) {
      if (titleKeysMatch(leftKey, rightKey)) {
        return true;
      }
    }
  }
  return false;
}

/**
 * HTTP images Today's Artwork will try, in the home card order.
 * Blur previews are omitted. The list is finite.
 */
export function dailyArtworkImageCandidates(artwork: Artwork): string[] {
  return homeRecommendationImageUrls(artwork)
    .candidates.filter((candidate) => !isArtworkCardPreviewSrc(candidate.url))
    .map((candidate) => candidate.url);
}

/**
 * Same Korean calendar date always resolves to the same artwork.
 * The date hashes onto a ring ordered by artwork id hash. A new catalog row
 * only moves dates whose hash lands on that new point, instead of shifting
 * every date the way `ordinal % count` does.
 */
export function selectDailyArtwork(
  artworks: Artwork[],
  dateIso: string = koreaTodayIso(),
): Artwork | null {
  return selectDailyArtworkSequence(artworks, dateIso, 1)[0] ?? null;
}

/**
 * Primary artwork for the Korean date, then later works on the same hash ring.
 * Image-failure fallbacks stay inside this finite list and come from the full
 * eligible pool. The list does not repeat and does not exceed `limit`.
 */
export function selectDailyArtworkSequence(
  artworks: Artwork[],
  dateIso: string = koreaTodayIso(),
  limit = DAILY_ARTWORK_FALLBACK_LIMIT,
): Artwork[] {
  const ring = selectionRing(buildRing(artworks));
  if (ring.length === 0 || limit <= 0) {
    return [];
  }

  const primary = artworkForOrdinal(ring, koreanDateOrdinal(dateIso));
  const sequence: Artwork[] = [primary];
  const start = ring.findIndex((item) => item.artwork.id === primary.id);
  const origin = start >= 0 ? start : 0;
  const capped = Math.floor(limit);
  appendFallbacks(ring, origin, sequence, capped, {
    skipSimilar: true,
    preferredOnly: true,
  });
  if (sequence.length < Math.min(capped, ring.length)) {
    appendFallbacks(ring, origin, sequence, capped, {
      skipSimilar: true,
      preferredOnly: false,
    });
  }
  if (sequence.length < Math.min(capped, ring.length)) {
    appendFallbacks(ring, origin, sequence, capped, {
      skipSimilar: false,
      preferredOnly: false,
    });
  }
  return sequence;
}

/**
 * Walks the finite daily sequence once. An artwork already marked failed
 * (every image candidate failed) is skipped. The walk stops at the end.
 */
export function displayedDailyArtwork(
  sequence: readonly Artwork[],
  failedIds: ReadonlySet<string>,
): Artwork | null {
  for (const artwork of sequence) {
    if (!failedIds.has(artwork.id)) {
      return artwork;
    }
  }
  return null;
}

export function koreanDateOrdinal(dateIso: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateIso);
  if (!match) {
    return 0;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
}

type RingItem = {
  artwork: Artwork;
  key: number;
  preferred: boolean;
  koreanTitle: boolean;
  artistKey: string | null;
  subjectKeys: string[];
};

function buildRing(artworks: Artwork[]): RingItem[] {
  return dailyArtworkCandidates(artworks).map((artwork) => ({
    artwork,
    key: dailyArtworkRingKey(artwork.id),
    preferred: !isDeferredDailyArtwork(artwork),
    koreanTitle: hasConfirmedDailyKoreanTitle(artwork),
    artistKey: dailyArtistKey(artwork),
    subjectKeys: titleKeys(artwork),
  }));
}

/**
 * Today's Artwork walks this ring.
 * Quality-priority works with a confirmed Korean title come first.
 * Works without a Korean title stay in Explore and out of this ring.
 * A later Korean title joins automatically because the check is live.
 * If confirmed Korean titles cannot cover the 30-day gap, deferred Korean
 * works are added. If none exist, the full eligible ring is used.
 */
function selectionRing(ring: readonly RingItem[]): RingItem[] {
  const preferredKorean = ring.filter(
    (item) => item.preferred && item.koreanTitle,
  );
  if (preferredKorean.length >= DAILY_ARTWORK_REPEAT_DAYS) {
    return preferredKorean;
  }
  const korean = ring.filter((item) => item.koreanTitle);
  if (korean.length > 0) {
    return korean;
  }
  return [...ring];
}

export function selectDailyArtworkCalendar(
  artworks: Artwork[],
  startIso: string,
  dayCount: number,
): Array<{ date: string; artwork: Artwork }> {
  const ring = selectionRing(buildRing(artworks));
  if (ring.length === 0 || dayCount <= 0) {
    return [];
  }
  const startOrdinal = koreanDateOrdinal(startIso);
  return replay(ring, startOrdinal + dayCount - 1, startOrdinal).recorded;
}

function artworkForOrdinal(ring: readonly RingItem[], targetOrdinal: number): Artwork {
  const lastOrdinal = targetOrdinal < 0 ? 0 : targetOrdinal;
  return replay(ring, lastOrdinal).chosen;
}

function replay(
  ring: readonly RingItem[],
  endOrdinal: number,
  recordFromOrdinal = endOrdinal,
): { chosen: Artwork; recorded: Array<{ date: string; artwork: Artwork }> } {
  const recent: Artwork[] = [];
  const recorded: Array<{ date: string; artwork: Artwork }> = [];
  const meta = new Map(ring.map((item) => [item.artwork.id, item]));
  let chosen = ring[0]!.artwork;
  for (let ordinal = 0; ordinal <= endOrdinal; ordinal += 1) {
    const date = isoFromOrdinal(ordinal);
    chosen = chooseFromRing(ring, date, recent, meta);
    if (ordinal >= recordFromOrdinal) {
      recorded.push({ date, artwork: chosen });
    }
    recent.push(chosen);
    if (recent.length >= DAILY_ARTWORK_REPEAT_DAYS) {
      recent.shift();
    }
  }
  return { chosen, recorded };
}

function chooseFromRing(
  ring: readonly RingItem[],
  dateIso: string,
  recent: readonly Artwork[],
  meta: ReadonlyMap<string, RingItem>,
): Artwork {
  const blockCount = Math.min(recent.length, Math.max(ring.length - 1, 0));
  const blocked = new Set(
    recent.slice(-blockCount).map((artwork) => artwork.id),
  );
  const similarTo = recent.slice(-Math.min(SIMILAR_TITLE_LOOKBACK, blockCount));
  const recentArtists = new Set<string>();
  for (const artwork of recent.slice(-ARTIST_LOOKBACK)) {
    const key = meta.get(artwork.id)?.artistKey;
    if (key) {
      recentArtists.add(key);
    }
  }
  const start = ringStartIndex(ring, dateIso);
  const preferred = (artwork: Artwork) => meta.get(artwork.id)?.preferred !== false;
  const similar = (artwork: Artwork) =>
    isSimilarToAnyCached(artwork, similarTo, meta);
  const sameArtist = (artwork: Artwork) =>
    sharesRecentArtistCached(artwork, recentArtists, meta);
  const passes = [
    (artwork: Artwork) =>
      preferred(artwork) &&
      !blocked.has(artwork.id) &&
      !similar(artwork) &&
      !sameArtist(artwork),
    (artwork: Artwork) =>
      preferred(artwork) && !blocked.has(artwork.id) && !similar(artwork),
    (artwork: Artwork) => preferred(artwork) && !blocked.has(artwork.id),
    (artwork: Artwork) =>
      !blocked.has(artwork.id) && !similar(artwork) && !sameArtist(artwork),
    (artwork: Artwork) => !blocked.has(artwork.id),
  ];
  for (const accept of passes) {
    const found = walkRing(ring, start, accept);
    if (found) {
      return found;
    }
  }
  return ring[start]!.artwork;
}

function appendFallbacks(
  ring: readonly RingItem[],
  origin: number,
  sequence: Artwork[],
  limit: number,
  options: { skipSimilar: boolean; preferredOnly: boolean },
) {
  if (limit <= 0) {
    return;
  }
  for (let step = 1; step < ring.length && sequence.length < limit; step += 1) {
    const artwork = ring[(origin + step) % ring.length]!.artwork;
    if (sequence.some((chosen) => chosen.id === artwork.id)) {
      continue;
    }
    if (options.preferredOnly && !isPreferredDailyArtwork(artwork)) {
      continue;
    }
    if (
      options.skipSimilar &&
      sequence.some((chosen) => dailyArtworksShareSubject(chosen, artwork))
    ) {
      continue;
    }
    sequence.push(artwork);
  }
}

function isPreferredDailyArtwork(artwork: Artwork): boolean {
  return !isDeferredDailyArtwork(artwork);
}

function ringStartIndex(ring: readonly RingItem[], dateIso: string): number {
  const target = hashString(`daily:${dateIso}`);
  let low = 0;
  let high = ring.length;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (ring[mid]!.key < target) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }
  return low === ring.length ? 0 : low;
}

function walkRing(
  ring: readonly RingItem[],
  start: number,
  accept: (artwork: Artwork) => boolean,
): Artwork | null {
  for (let step = 0; step < ring.length; step += 1) {
    const artwork = ring[(start + step) % ring.length]!.artwork;
    if (accept(artwork)) {
      return artwork;
    }
  }
  return null;
}

function isSimilarToAny(artwork: Artwork, others: readonly Artwork[]): boolean {
  return others.some((other) => dailyArtworksShareSubject(artwork, other));
}

function isSimilarToAnyCached(
  artwork: Artwork,
  others: readonly Artwork[],
  meta: ReadonlyMap<string, RingItem>,
): boolean {
  const leftKeys = meta.get(artwork.id)?.subjectKeys ?? titleKeys(artwork);
  return others.some((other) => {
    const rightKeys = meta.get(other.id)?.subjectKeys ?? titleKeys(other);
    return subjectKeysMatch(leftKeys, rightKeys);
  });
}

function sharesRecentArtistCached(
  artwork: Artwork,
  keys: ReadonlySet<string>,
  meta: ReadonlyMap<string, RingItem>,
): boolean {
  const key = meta.get(artwork.id)?.artistKey;
  return key != null && keys.has(key);
}

function titleKeys(artwork: Artwork): string[] {
  const keys = new Set<string>();
  for (const value of [artwork.title, artwork.title_ko, artworkDisplayTitle(artwork)]) {
    const key = normalizedTitleKey(value);
    if (key.length >= 2) {
      keys.add(key);
    }
  }
  return [...keys];
}

function normalizedTitleKey(value: string | null | undefined): string {
  if (!value?.trim()) {
    return "";
  }
  const withoutNotes = value
    .replace(/\([^)]*\)/g, " ")
    .replace(/\b(study|studies|sketch|esquisse)\b/gi, " ")
    .replace(/습작|에튀드|밑그림/g, " ");
  return normalizeArtworkLookupText(withoutNotes);
}

function titleKeysMatch(left: string, right: string): boolean {
  if (left === right) {
    return left.length >= 2;
  }
  const shorter = left.length <= right.length ? left : right;
  const longer = left.length <= right.length ? right : left;
  if (shorter.length >= 8 && longer.includes(shorter)) {
    return true;
  }
  let shared = 0;
  const limit = Math.min(left.length, right.length);
  while (shared < limit && left.charCodeAt(shared) === right.charCodeAt(shared)) {
    shared += 1;
  }
  return shared >= 12;
}

function compareRingOrder(left: Artwork, right: Artwork): number {
  const keyDiff = dailyArtworkRingKey(left.id) - dailyArtworkRingKey(right.id);
  if (keyDiff !== 0) {
    return keyDiff;
  }
  if (left.id < right.id) {
    return -1;
  }
  if (left.id > right.id) {
    return 1;
  }
  return 0;
}

function hashString(value: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function isoFromOrdinal(ordinal: number): string {
  const date = new Date(ordinal * 86_400_000);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const COMPLETE_SHORT_TITLE =
  /^(다완|향로|주자|항아리|사발|불상|보살|병풍|화병|도장|비석|불화|탱화|합|잔|접시)$/;

function isStandalonePartTitle(artwork: Artwork): boolean {
  for (const value of titleSources(artwork)) {
    const compact = value.replace(/\s+/g, "");
    if (/(뚜껑|받침대|좌대|파편|손잡이|부속품|부속|부재|굽)$/.test(compact)) {
      return true;
    }
    if (/의\s*(받침대|좌대|뚜껑|파편|손잡이)/.test(value)) {
      return true;
    }
    if (/(받침대|좌대|뚜껑|파편)\s*[:：]/.test(value)) {
      return true;
    }
    if (/\(\s*(뚜껑|받침대|좌대|lid|cover|pedestal)\s*\)/i.test(value)) {
      return true;
    }
    if (/^\s*(lid|cover|pedestal|plinth|socle|fragment|shard)\b/i.test(value)) {
      return true;
    }
    if (
      /\b(lid|cover|pedestal|plinth|socle|fragment|shard)\b/i.test(value) &&
      !/\b(lidded|with (a |its )?(lid|cover)|and (a |its )?(lid|cover)|covered (jar|box|bowl|vase))\b/i.test(
        value,
      )
    ) {
      return true;
    }
  }
  return false;
}

function isIncompleteDailyTitle(artwork: Artwork): boolean {
  const display = artworkDisplayTitle(artwork).trim();
  if (!display) {
    return true;
  }
  if (titleSources(artwork).some((value) => isBrokenBilingualTitle(value))) {
    return true;
  }
  const key = normalizeArtworkLookupText(display).replace(/\s+/g, "");
  if (/^(untitled|무제|제목미상|작품)$/i.test(key)) {
    return true;
  }
  return key.length <= 2 && !COMPLETE_SHORT_TITLE.test(key);
}

function isBrokenBilingualTitle(title: string): boolean {
  const outside = title.replace(/\([^)]*\)/g, " ");
  return /[A-Za-z]{3,}/.test(outside) && /[가-힣]/.test(outside);
}

function dailyFactualFieldCount(artwork: Artwork): number {
  let count = 0;
  for (const value of [
    artwork.medium,
    artwork.year_text,
    artwork.period,
    artwork.museum,
    artwork.movement,
  ]) {
    if (value?.trim()) {
      count += 1;
    }
  }
  return count;
}

function titleSources(artwork: Artwork): string[] {
  return [artwork.title, artwork.title_ko, artworkDisplayTitle(artwork)].filter(
    (value): value is string => Boolean(value?.trim()),
  );
}

function dailyArtistKey(artwork: Artwork): string | null {
  const name = artworkDisplayArtist(artwork);
  if (isPlaceholderArtistName(name)) {
    return null;
  }
  const key = normalizeArtworkLookupText(name);
  return key.length > 0 ? key : null;
}

function isPersonalArtwork(artwork: Artwork): boolean {
  const source = artwork.external_source?.trim().toLowerCase() ?? "";
  return PERSONAL_SOURCES.has(source);
}
