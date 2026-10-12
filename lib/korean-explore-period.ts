import type { Artwork } from "@/lib/artwork";
import { PERIOD_FILTER_ALL } from "@/lib/artwork-period-filter";

/**
 * Explore filter groups for location = 국내.
 * Stored artwork period / year_text values are not modified.
 * Overseas Explore keeps the Western buckets in artwork-period-filter.ts.
 *
 * Each artwork is assigned at most one group.
 *
 * Precedence:
 * 1. Explicit era names in `period`, then in `year_text`.
 *    When several era names appear, the later era wins
 *    (통일신라 over 삼국시대, 고려 over 통일신라, 개항기·대한제국 over 조선,
 *    일제강점기 over 개항기·대한제국, 근현대 over 일제강점기).
 * 2. Otherwise, if the country is Korean, infer from year_text, then period.
 *    A date range that crosses groups uses the start year only.
 *    Shared boundary years belong to the later group:
 *    668 통일신라, 918 고려, 1392 조선, 1876 개항기·대한제국,
 *    1910 일제강점기, 1945 근현대.
 * 3. Undated Korean works, and any work without a Korean era name or Korean
 *    country, stay unclassified and appear only under 전체.
 */

export const KOREAN_PERIOD_FILTER_BUCKETS = [
  "선사·고대",
  "삼국시대",
  "통일신라",
  "고려",
  "조선",
  "개항기·대한제국",
  "일제강점기",
  "근현대",
] as const;

export type KoreanPeriodFilterBucket =
  (typeof KOREAN_PERIOD_FILTER_BUCKETS)[number];

export const KOREAN_PERIOD_FILTER_OPTIONS: readonly string[] = [
  PERIOD_FILTER_ALL,
  ...KOREAN_PERIOD_FILTER_BUCKETS,
];

const ERA_ORDER: readonly KoreanPeriodFilterBucket[] =
  KOREAN_PERIOD_FILTER_BUCKETS;

const KOREAN_COUNTRIES = new Set([
  "대한민국",
  "한국",
  "남한",
  "북한",
  "조선민주주의인민공화국",
  "korea",
  "south korea",
  "north korea",
  "republic of korea",
  "rok",
]);

const CENTURY_MODIFIER = "중엽|전반|후반|초|중|말";

type YearRange = { min: number; max: number };

export function artworkKoreanPeriodFilterBucket(
  artwork: Pick<Artwork, "period" | "year_text" | "country">,
): KoreanPeriodFilterBucket | null {
  return classifyKoreanExplorePeriod(
    artwork.period,
    artwork.year_text,
    artwork.country,
  );
}

export function classifyKoreanExplorePeriod(
  period: string | null | undefined,
  yearText: string | null | undefined,
  country: string | null | undefined,
): KoreanPeriodFilterBucket | null {
  const periodText = normalizePeriodText(period);
  const yearField = normalizePeriodText(yearText);

  const fromPeriod = explicitEra(periodText);
  if (fromPeriod) {
    return fromPeriod;
  }

  const fromYearLabel = explicitEra(yearField);
  if (fromYearLabel) {
    return fromYearLabel;
  }

  if (!isKoreanCountry(country)) {
    return null;
  }

  return inferFromDates(yearField) ?? inferFromDates(periodText);
}

function explicitEra(text: string): KoreanPeriodFilterBucket | null {
  if (!text) {
    return null;
  }

  let rest = text;
  const found = new Set<KoreanPeriodFilterBucket>();

  const take = (pattern: RegExp, bucket: KoreanPeriodFilterBucket) => {
    const flags = pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`;
    const global = new RegExp(pattern.source, flags);
    if (!global.test(rest)) {
      return;
    }
    found.add(bucket);
    rest = rest.replace(new RegExp(pattern.source, flags), " ");
  };

  take(/고조선|위만조선|낙랑/, "선사·고대");
  take(/선사|구석기|신석기|청동기|철기\s*시대/, "선사·고대");
  take(/통일\s*신라|unified\s+silla/i, "통일신라");
  take(/통일\s*초/, "통일신라");
  take(/원삼국|삼국|three\s+kingdoms|고구려|goguryeo|백제|baekje|paekche|가야|gaya/i, "삼국시대");
  take(/신라|\bsilla\b/i, "삼국시대");
  take(/고려|goryeo|koryo/i, "고려");
  take(/대한\s*제국|대한제국|korean\s+empire|개항/i, "개항기·대한제국");
  take(/조선|joseon|chosun|choson/i, "조선");
  take(/일제\s*강점|일제강점|강점기/, "일제강점기");
  take(/근현대|해방\s*이후|해방이후/, "근현대");
  take(/(?:^|[^가-힣])현대(?:[^가-힣]|$)/, "근현대");

  let selected: KoreanPeriodFilterBucket | null = null;
  for (const bucket of ERA_ORDER) {
    if (found.has(bucket)) {
      selected = bucket;
    }
  }
  return selected;
}

function isKoreanCountry(country: string | null | undefined): boolean {
  const key = normalizePeriodText(country).toLowerCase();
  return KOREAN_COUNTRIES.has(key);
}

function inferFromDates(text: string): KoreanPeriodFilterBucket | null {
  if (!text || /^(?:미상|미상세|unknown|n\/a|none)$/i.test(text)) {
    return null;
  }

  const years = extractCalendarYears(text);
  const range =
    years.length > 0
      ? { min: Math.min(...years), max: Math.max(...years) }
      : extractCenturyRange(text);
  if (!range) {
    return null;
  }

  return bucketFromYear(range.min);
}

function bucketFromYear(year: number): KoreanPeriodFilterBucket | null {
  if (year < -57) {
    return "선사·고대";
  }
  if (year < 668) {
    return "삼국시대";
  }
  if (year < 918) {
    return "통일신라";
  }
  if (year < 1392) {
    return "고려";
  }
  if (year < 1876) {
    return "조선";
  }
  if (year < 1910) {
    return "개항기·대한제국";
  }
  if (year < 1945) {
    return "일제강점기";
  }
  if (year <= 2099) {
    return "근현대";
  }
  return null;
}

function extractCalendarYears(text: string): number[] {
  const years: number[] = [];
  const consumed: Array<{ start: number; end: number }> = [];

  const remember = (index: number, length: number, year: number) => {
    consumed.push({ start: index, end: index + length });
    years.push(year);
  };

  const bce =
    /(?:기원전|bce|b\.c\.e\.|bc|b\.c\.)\s*(\d{1,4})|(\d{1,4})\s*(?:기원전|bce|b\.c\.e\.|bc|b\.c\.)/gi;
  for (const match of text.matchAll(bce)) {
    const raw = match[1] ?? match[2];
    const year = Number.parseInt(raw ?? "", 10);
    if (!Number.isFinite(year)) {
      continue;
    }
    remember(match.index ?? 0, match[0].length, -Math.abs(year));
  }

  const withNyeon = /(\d{3,4})\s*년/g;
  for (const match of text.matchAll(withNyeon)) {
    const index = match.index ?? 0;
    if (overlaps(index, consumed)) {
      continue;
    }
    remember(index, match[0].length, Number.parseInt(match[1], 10));
  }

  const parenthetical = /\((\d{3,4})\)/g;
  for (const match of text.matchAll(parenthetical)) {
    const index = match.index ?? 0;
    if (overlaps(index, consumed)) {
      continue;
    }
    remember(index, match[0].length, Number.parseInt(match[1], 10));
  }

  const decade = /\b(\d{3,4})\s*s\b/gi;
  for (const match of text.matchAll(decade)) {
    const index = match.index ?? 0;
    if (overlaps(index, consumed)) {
      continue;
    }
    const start = Number.parseInt(match[1], 10);
    remember(index, match[0].length, start);
    years.push(start + 99);
  }

  const standalone = /(?<!\d)(\d{4})(?!\d)/g;
  for (const match of text.matchAll(standalone)) {
    const index = match.index ?? 0;
    if (overlaps(index, consumed) || isCenturyNumber(text, index, match[1].length)) {
      continue;
    }
    const year = Number.parseInt(match[1], 10);
    if (year < 1000 || year > 2099) {
      continue;
    }
    remember(index, match[0].length, year);
  }

  return years;
}

function extractCenturyRange(text: string): YearRange | null {
  const spans: YearRange[] = [];
  let rest = text;

  const paired = new RegExp(
    `(\\d{1,2})\\s*세기\\s*(${CENTURY_MODIFIER})?\\s*~\\s*(\\d{1,2})\\s*세기\\s*(${CENTURY_MODIFIER})?`,
    "g",
  );
  rest = rest.replace(paired, (_full, startRaw, startMod, endRaw, endMod) => {
    pushCenturySpan(spans, Number.parseInt(startRaw, 10), startMod, Number.parseInt(endRaw, 10), endMod);
    return " ";
  });

  const shortSpan = /(\d{1,2})\s*[~,]\s*(\d{1,2})\s*세기/g;
  rest = rest.replace(shortSpan, (_full, startRaw, endRaw) => {
    pushCenturySpan(
      spans,
      Number.parseInt(startRaw, 10),
      undefined,
      Number.parseInt(endRaw, 10),
      undefined,
    );
    return " ";
  });

  const single = new RegExp(`(\\d{1,2})\\s*세기\\s*(${CENTURY_MODIFIER})?`, "g");
  for (const match of rest.matchAll(single)) {
    const bounds = centuryBounds(Number.parseInt(match[1], 10), match[2]);
    if (bounds) {
      spans.push(bounds);
    }
  }

  if (spans.length === 0) {
    return null;
  }
  return {
    min: Math.min(...spans.map((span) => span.min)),
    max: Math.max(...spans.map((span) => span.max)),
  };
}

function pushCenturySpan(
  spans: YearRange[],
  startCentury: number,
  startModifier: string | undefined,
  endCentury: number,
  endModifier: string | undefined,
): void {
  const start = centuryBounds(startCentury, startModifier);
  const end = centuryBounds(endCentury, endModifier);
  if (!start || !end) {
    return;
  }
  spans.push({
    min: Math.min(start.min, end.min),
    max: Math.max(start.max, end.max),
  });
}

function centuryBounds(
  century: number,
  modifier: string | undefined,
): YearRange | null {
  if (!Number.isFinite(century) || century < 1 || century > 21) {
    return null;
  }
  const start = (century - 1) * 100 + 1;
  const end = century * 100;
  switch (modifier) {
    case "초":
      return { min: start, max: start + 29 };
    case "전반":
      return { min: start, max: start + 49 };
    case "중":
    case "중엽":
      return { min: start + 25, max: start + 74 };
    case "후반":
      return { min: start + 50, max: end };
    case "말":
      return { min: end - 29, max: end };
    default:
      return { min: start, max: end };
  }
}

function overlaps(
  index: number,
  ranges: Array<{ start: number; end: number }>,
): boolean {
  return ranges.some((range) => index >= range.start && index < range.end);
}

function isCenturyNumber(text: string, index: number, length: number): boolean {
  return /^\s*세기/.test(text.slice(index + length));
}

function normalizePeriodText(value: string | null | undefined): string {
  if (typeof value !== "string") {
    return "";
  }
  return value
    .normalize("NFKC")
    .replace(/[\u0000]/g, "")
    .replace(/[–—−]/g, "-")
    .replace(/[∼〜～]/g, "~")
    .replace(/\s+/g, " ")
    .trim();
}
