import type { Artwork } from "@/lib/artwork";

/**
 * Explore-only period buckets. Stored `period` / `year_text` values are unchanged.
 */

export const PERIOD_FILTER_ALL = "전체";

export const PERIOD_FILTER_BUCKETS = [
  "고대",
  "중세",
  "15–17세기",
  "18세기",
  "19세기",
  "20세기",
  "21세기",
] as const;

export type PeriodFilterBucket = (typeof PERIOD_FILTER_BUCKETS)[number];
export type PeriodFilterValue = typeof PERIOD_FILTER_ALL | PeriodFilterBucket;

export const PERIOD_FILTER_OPTIONS: readonly PeriodFilterValue[] = [
  PERIOD_FILTER_ALL,
  ...PERIOD_FILTER_BUCKETS,
];

const BUCKET_ANCIENT: PeriodFilterBucket = "고대";
const BUCKET_MEDIEVAL: PeriodFilterBucket = "중세";
const BUCKET_15_17: PeriodFilterBucket = "15–17세기";
const BUCKET_18: PeriodFilterBucket = "18세기";
const BUCKET_19: PeriodFilterBucket = "19세기";
const BUCKET_20: PeriodFilterBucket = "20세기";
const BUCKET_21: PeriodFilterBucket = "21세기";

const ROMAN_CENTURIES: ReadonlyArray<readonly [string, number]> = [
  ["xxi", 21],
  ["xx", 20],
  ["xix", 19],
  ["xviii", 18],
  ["xvii", 17],
  ["xvi", 16],
  ["xv", 15],
  ["xiv", 14],
  ["xiii", 13],
  ["xii", 12],
  ["xi", 11],
  ["x", 10],
  ["ix", 9],
  ["viii", 8],
  ["vii", 7],
  ["vi", 6],
  ["v", 5],
  ["iv", 4],
  ["iii", 3],
  ["ii", 2],
  ["i", 1],
];

const ENGLISH_CENTURY_WORDS: Record<string, number> = {
  first: 1,
  second: 2,
  third: 3,
  fourth: 4,
  fifth: 5,
  sixth: 6,
  seventh: 7,
  eighth: 8,
  ninth: 9,
  tenth: 10,
  eleventh: 11,
  twelfth: 12,
  thirteenth: 13,
  fourteenth: 14,
  fifteenth: 15,
  sixteenth: 16,
  seventeenth: 17,
  eighteenth: 18,
  nineteenth: 19,
  twentieth: 20,
};

type YearRange = { min: number; max: number };

export function artworkPeriodFilterBucket(
  artwork: Pick<Artwork, "period" | "year_text">,
): PeriodFilterBucket | null {
  return classifyPeriodTexts(artwork.year_text, artwork.period);
}

export function artworkMatchesPeriodFilter(
  artwork: Pick<Artwork, "period" | "year_text">,
  selected: string,
): boolean {
  if (selected === PERIOD_FILTER_ALL) {
    return true;
  }
  return artworkPeriodFilterBucket(artwork) === selected;
}

export function classifyPeriodTexts(
  yearText: string | null | undefined,
  period: string | null | undefined,
): PeriodFilterBucket | null {
  const yearNormalized = normalizePeriodInput(yearText);
  const periodNormalized = normalizePeriodInput(period);

  const fromYearText = classifySingleText(yearNormalized);
  if (fromYearText) {
    return fromYearText;
  }

  const fromPeriod = classifySingleText(periodNormalized);
  if (fromPeriod) {
    return fromPeriod;
  }

  return matchLockedEra(joinTexts(yearNormalized, periodNormalized));
}

function classifySingleText(text: string): PeriodFilterBucket | null {
  if (!text) {
    return null;
  }

  const lockedEra = matchLockedEra(text);
  const yearRange = extractYearRange(text);
  if (yearRange) {
    const fromYears = bucketFromYearRange(yearRange);
    if (fromYears) {
      return fromYears;
    }
  }

  const centuries = extractCenturies(text);
  if (lockedEra && centuries.length > 0) {
    return lockedEra;
  }
  if (lockedEra && !yearRange) {
    return lockedEra;
  }

  if (centuries.length > 0) {
    return bucketFromCenturies(centuries);
  }

  return null;
}

function normalizePeriodInput(value: string | null | undefined): string {
  if (typeof value !== "string") {
    return "";
  }
  return value
    .normalize("NFKC")
    .replace(/[\u0000]/g, "")
    .replace(/[–—−]/g, "-")
    .replace(/[∼〜]/g, "~")
    .replace(/\s+/g, " ")
    .trim();
}

function joinTexts(...parts: string[]): string {
  return parts.filter(Boolean).join(" ");
}

function extractYearRange(text: string): YearRange | null {
  const years: number[] = [];
  const skip = skipRanges(text);

  const patterns: RegExp[] = [
    /\b(?:c(?:irca)?\.?|ca\.?)\s*(-?\d{3,4})\b/gi,
    /\b(?:ad|a\.d\.|ce)\s*(\d{3,4})\b/gi,
    /(\d{3,4})\s*(?:ce|ad|a\.d\.)\b/gi,
    /(?:기원전|bc|b\.c\.|bce|b\.c\.e\.)\s*(\d{2,4})\b/gi,
    /(\d{2,4})\s*(?:기원전|bc|b\.c\.|bce|b\.c\.e\.)\b/gi,
    /\((-?\d{3,4})\)/g,
    /(-?\d{3,4})\s*(?:년|年)/g,
  ];

  for (const pattern of patterns) {
    for (const match of text.matchAll(pattern)) {
      if (isInsideSkip(match.index ?? -1, skip)) {
        continue;
      }
      const raw = match[1];
      if (!raw) {
        continue;
      }
      const negative =
        /기원전|bc|b\.c\.|bce|b\.c\.e\./i.test(match[0]) && !raw.startsWith("-");
      const year = Number.parseInt(raw, 10);
      if (!Number.isFinite(year)) {
        continue;
      }
      years.push(negative ? -Math.abs(year) : year);
    }
  }

  const standalone = /\b(\d{3,4})\b/g;
  for (const match of text.matchAll(standalone)) {
    const index = match.index ?? -1;
    if (isInsideSkip(index, skip) || looksLikeFrenchOrdinal(text, index)) {
      continue;
    }
    if (isCenturyNumber(text, index, match[1].length)) {
      continue;
    }
    const year = Number.parseInt(match[1], 10);
    if (!isPlausibleYear(year)) {
      continue;
    }
    years.push(year);
  }

  if (years.length === 0) {
    return null;
  }
  return { min: Math.min(...years), max: Math.max(...years) };
}

function skipRanges(text: string): Array<{ start: number; end: number }> {
  const ranges: Array<{ start: number; end: number }> = [];
  for (const match of text.matchAll(/\d{1,2}\s*(?:st|nd|rd|th)?\s*[-~]?\s*\d{0,2}\s*(?:st|nd|rd|th)?\s*세기/gi)) {
    ranges.push({ start: match.index ?? 0, end: (match.index ?? 0) + match[0].length });
  }
  for (const match of text.matchAll(/\d{1,2}\s*(?:st|nd|rd|th)\s*-?\s*centur(?:y|ies)/gi)) {
    ranges.push({ start: match.index ?? 0, end: (match.index ?? 0) + match[0].length });
  }
  for (const match of text.matchAll(/\b\d{1,2}\s*(?:e|ème|eme)\s*(?:quart|moitié|moitie|half)?/gi)) {
    ranges.push({ start: match.index ?? 0, end: (match.index ?? 0) + match[0].length });
  }
  return ranges;
}

function isInsideSkip(index: number, ranges: Array<{ start: number; end: number }>): boolean {
  return ranges.some((range) => index >= range.start && index < range.end);
}

function looksLikeFrenchOrdinal(text: string, index: number): boolean {
  return /^\d{1,2}\s*(?:e|ème|eme)\b/i.test(text.slice(index));
}

function isCenturyNumber(text: string, index: number, length: number): boolean {
  const after = text.slice(index + length);
  return /^\s*(?:세기|centur(?:y|ies)|siècle|siecle)/i.test(after);
}

function isPlausibleYear(year: number): boolean {
  return year >= 100 && year <= 2099;
}

function extractCenturies(text: string): number[] {
  const centuries = new Set<number>();

  for (const match of text.matchAll(/(\d{1,2})\s*[-~]\s*(\d{1,2})\s*세기/g)) {
    addCenturySpan(centuries, Number.parseInt(match[1], 10), Number.parseInt(match[2], 10));
  }

  for (const match of text.matchAll(/(\d{1,2})\s*세기/g)) {
    addCentury(centuries, Number.parseInt(match[1], 10));
  }

  for (const match of text.matchAll(
    /(\d{1,2})\s*(?:st|nd|rd|th)\s*[-~]\s*(\d{1,2})\s*(?:st|nd|rd|th)\s*-?\s*centur(?:y|ies)/gi,
  )) {
    addCenturySpan(centuries, Number.parseInt(match[1], 10), Number.parseInt(match[2], 10));
  }

  for (const match of text.matchAll(/(\d{1,2})\s*(?:st|nd|rd|th)\s*-?\s*centur(?:y|ies)/gi)) {
    addCentury(centuries, Number.parseInt(match[1], 10));
  }

  for (const match of text.matchAll(/(\d{1,2})\s*(?:e|ème|eme)\s*(?:siècle|siecle)/gi)) {
    addCentury(centuries, Number.parseInt(match[1], 10));
  }

  for (const match of text.matchAll(
    /\b(twenty-first|twenty first|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|thirteenth|fourteenth|fifteenth|sixteenth|seventeenth|eighteenth|nineteenth|twentieth)\s+centur(?:y|ies)\b/gi,
  )) {
    const word = match[1].toLowerCase().replace(/\s+/g, " ");
    if (word === "twenty-first" || word === "twenty first") {
      addCentury(centuries, 21);
    } else {
      addCentury(centuries, ENGLISH_CENTURY_WORDS[word]);
    }
  }

  const romanBody = ROMAN_CENTURIES.map(([roman]) => roman).join("|");
  const romanPattern = new RegExp(
    `\\b(${romanBody})(?:e|ème|eme|ᵉ)(?:\\s*(?:siècle|siecle|century|secolo))?\\b|\\b(${romanBody})\\s*(?:siècle|siecle|century|secolo)\\b`,
    "gi",
  );
  for (const match of text.matchAll(romanPattern)) {
    const roman = (match[1] ?? match[2] ?? "").toLowerCase();
    const found = ROMAN_CENTURIES.find(([token]) => token === roman);
    addCentury(centuries, found?.[1]);
  }

  return Array.from(centuries).sort((left, right) => left - right);
}

function addCentury(target: Set<number>, century: number | undefined): void {
  if (!century || century < 1 || century > 21) {
    return;
  }
  target.add(century);
}

function addCenturySpan(target: Set<number>, start: number, end: number): void {
  if (!start || !end) {
    return;
  }
  const min = Math.min(start, end);
  const max = Math.max(start, end);
  for (let century = min; century <= max; century += 1) {
    addCentury(target, century);
  }
}

function bucketFromYearRange(range: YearRange): PeriodFilterBucket | null {
  const start = bucketFromYear(range.min);
  const end = bucketFromYear(range.max);
  if (!start || !end || start !== end) {
    return null;
  }
  return start;
}

function bucketFromYear(year: number): PeriodFilterBucket | null {
  if (year <= 999) {
    return BUCKET_ANCIENT;
  }
  if (year <= 1399) {
    return BUCKET_MEDIEVAL;
  }
  if (year <= 1699) {
    return BUCKET_15_17;
  }
  if (year <= 1799) {
    return BUCKET_18;
  }
  if (year <= 1899) {
    return BUCKET_19;
  }
  if (year <= 1999) {
    return BUCKET_20;
  }
  if (year <= 2099) {
    return BUCKET_21;
  }
  return null;
}

function bucketFromCenturies(centuries: number[]): PeriodFilterBucket | null {
  if (centuries.length === 0) {
    return null;
  }
  const buckets = new Set<PeriodFilterBucket>();
  for (const century of centuries) {
    const bucket = bucketFromCentury(century);
    if (!bucket) {
      return null;
    }
    buckets.add(bucket);
  }
  if (buckets.size !== 1) {
    return null;
  }
  return Array.from(buckets)[0] ?? null;
}

function bucketFromCentury(century: number): PeriodFilterBucket | null {
  if (century >= 1 && century <= 10) {
    return BUCKET_ANCIENT;
  }
  if (century >= 11 && century <= 14) {
    return BUCKET_MEDIEVAL;
  }
  if (century >= 15 && century <= 17) {
    return BUCKET_15_17;
  }
  if (century === 18) {
    return BUCKET_18;
  }
  if (century === 19) {
    return BUCKET_19;
  }
  if (century === 20) {
    return BUCKET_20;
  }
  if (century === 21) {
    return BUCKET_21;
  }
  return null;
}

function matchLockedEra(text: string): PeriodFilterBucket | null {
  if (!text) {
    return null;
  }

  const lower = text.toLowerCase();

  if (
    /기원전|bcc?\b|b\.c\.|bce\b|paleolithic|neolithic|bronze age|iron age|antiquity|ancient egypt|ancient greek|ancient rome|classical antiquity/.test(
      lower,
    ) ||
    /선사|구석기|신석기|청동기|철기시대|고조선|부여|옥저|동예|삼한|원삼국|삼국시대|삼국 시대|고구려|백제|통일\s*신라|신라|대가야|가야|발해/.test(
      text,
    ) ||
    /(^|[^가-힣])고대([^가-힣]|$)/.test(text) ||
    /(^|[^a-z])ancient([^a-z]|$)/.test(lower)
  ) {
    return BUCKET_ANCIENT;
  }

  if (
    /medieval|middle ages|middle age/.test(lower) ||
    /고려|중세/.test(text)
  ) {
    return BUCKET_MEDIEVAL;
  }

  return null;
}
