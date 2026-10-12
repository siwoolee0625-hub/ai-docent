/**
 * Content-preserving Korean museum-copy normalizer.
 * Converts sentence endings to 합쇼체 (ㅂ니다/습니다) and fixes obvious
 * mixed-language leftovers. Does not summarize, shorten, or add facts.
 * Used only by offline SQL generators.
 */

const HANGUL = /[\uAC00-\uD7A3]/;
const FORMAL_ENDING =
  /(?:(?<!아)니다|습니다|입니다만|습니까|십니까|십시오|시지요)\s*[.”"']?$/;
const PLAIN_ENDING =
  /(?:이다|아니다|한다|된다|했다|였다|이었다|있다|없다|같다|인다|간다|온다|준다|본다|둔다|난다|는다|진다|웠다|혔다|켰다|졌다|랐다|렸다|았다|었다|웠다)\s*[.”"']?$/;
const INFORMAL_ENDING =
  /(?:해요|이에요|예요|했어요|됐어요|있어요|없어요|같아요|보여요|그래요|거든요|네요)\s*[.”"']?$/;
const CASUAL_ENDING = /(?:이다|아니다|한다|된다|했다|였다|하였다|있다|없다|같다|해요|이에요|예요)\s*[.”"']?$/;

const TRANSLATION_ARTIFACTS: Array<[RegExp, string]> = [
  [/초\s*portrait/gi, "초상화"],
  [/이중구절절기와/g, "중양절과"],
  [/이중구절절기는/g, "중양절은"],
  [/이중구절절기를/g, "중양절을"],
  [/이중구절절기의/g, "중양절의"],
  [/이중구절절기/g, "중양절"],
  [/라커 제품/g, "칠기"],
  [/금\s*joinery/gi, "금 이음"],
  [/파도의\s*crest/gi, "파도의 마루"],
  [/재\s*lye/gi, "잿물"],
  [/tirelessly/gi, "끊임없이"],
  [/기법을\s*exemplifies/gi, "기법을 잘 보여줍니다"],
  [/이\s*robust\s*bull/gi, "이 건장한 황소"],
  [/raised\s*ring/gi, "돌출된 고리"],
  [/plein-air/gi, "야외"],
  [/세느\s*강/g, "센강"],
  [/아이코노그래피/g, "도상"],
  [/업스타일/g, "묶은 머리"],
  [/국내 식물/g, "자생 식물"],
];

const LEFTOVER_ENGLISH = [
  /\bcrest\b/i,
  /\bjoinery\b/i,
  /\btirelessly\b/i,
  /\bexemplifies\b/i,
  /\brobust\b/i,
  /\braised ring\b/i,
  /\bplein-air\b/i,
  /\blye\b/i,
  /초\s*portrait/i,
  /라커 제품/,
  /이중구절절기/,
];

const AWKWARD_CALQUES = [
  /세느\s*강/,
  /아이코노그래피/,
  /업스타일/,
  /그의 컬렉션에서/,
  /이 그림은 .{0,40}를 배경으로 하고/,
  /비뚤어진 시각을 불어넣고/,
  /사랑을 받게 만들었습니다/,
  /국내 식물/,
  /습기 있는 땅/,
  /전례 없는 비평적/,
  /초\s*portrait/i,
  /이중구절절기/,
  /라커 제품/,
  /금\s*joinery/i,
];

export type KoreanProseStyle =
  | "empty"
  | "english"
  | "formal"
  | "plain"
  | "informal"
  | "fragment"
  | "mixed";

export type KoreanProseIssue =
  | "empty"
  | "english_only"
  | "plain_ending"
  | "informal_ending"
  | "fragment_ending"
  | "mixed_style"
  | "awkward_calque"
  | "leftover_english"
  | "leftover_casual_ending";

export type KoreanProseAudit = {
  style: KoreanProseStyle;
  issues: KoreanProseIssue[];
  sentenceCount: number;
  needsNormalization: boolean;
  needsManualReview: boolean;
};

export function hasHangulText(value: string | null | undefined): boolean {
  return Boolean(value && HANGUL.test(value));
}

export function splitKoreanSentences(value: string): string[] {
  return value
    .replace(/\r\n/g, "\n")
    .split(/(?<=[.!?。:])\s+|\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function classifyKoreanProse(
  value: string | null | undefined,
): KoreanProseAudit {
  const text = value?.replace(/\u0000/g, "").trim() ?? "";
  if (!text) {
    return {
      style: "empty",
      issues: ["empty"],
      sentenceCount: 0,
      needsNormalization: false,
      needsManualReview: false,
    };
  }

  if (!hasHangulText(text)) {
    return {
      style: "english",
      issues: ["english_only"],
      sentenceCount: splitKoreanSentences(text).length,
      needsNormalization: false,
      needsManualReview: false,
    };
  }

  const sentences = splitKoreanSentences(text);
  const issues: KoreanProseIssue[] = [];
  let formal = 0;
  let plain = 0;
  let informal = 0;
  let fragment = 0;

  for (const sentence of sentences) {
    const ending = sentence.replace(/[”"']+$/g, "").trim();
    if (FORMAL_ENDING.test(ending)) {
      formal += 1;
    } else if (INFORMAL_ENDING.test(ending)) {
      informal += 1;
    } else if (PLAIN_ENDING.test(ending) || /(?<![습입십])다\s*[.”"']?$/.test(ending)) {
      plain += 1;
    } else {
      fragment += 1;
    }
  }

  let style: KoreanProseStyle = "formal";
  if (informal > 0 && (plain > 0 || formal > 0 || fragment > 0)) {
    style = "mixed";
  } else if (plain > 0 && (formal > 0 || fragment > 0)) {
    style = "mixed";
  } else if (fragment > 0 && (formal > 0 || plain > 0)) {
    style = "mixed";
  } else if (informal > 0) {
    style = "informal";
  } else if (plain > 0) {
    style = "plain";
  } else if (fragment > 0 && formal === 0) {
    style = "fragment";
  }

  if (plain > 0) issues.push("plain_ending");
  if (informal > 0) issues.push("informal_ending");
  if (fragment > 0 && style !== "formal" && (plain > 0 || informal > 0)) {
    issues.push("fragment_ending");
  }
  if (style === "mixed" && (plain > 0 || informal > 0)) {
    issues.push("mixed_style");
  }
  if (AWKWARD_CALQUES.some((pattern) => pattern.test(text))) {
    issues.push("awkward_calque");
  }
  if (hasLeftoverEnglish(text)) {
    issues.push("leftover_english");
  }
  if (hasLeftoverCasualEnding(text)) {
    issues.push("leftover_casual_ending");
  }

  const uniqueIssues = [...new Set(issues)];
  const needsNormalization =
    uniqueIssues.includes("plain_ending") ||
    uniqueIssues.includes("informal_ending") ||
    uniqueIssues.includes("mixed_style") ||
    uniqueIssues.includes("awkward_calque") ||
    uniqueIssues.includes("leftover_english") ||
    uniqueIssues.includes("leftover_casual_ending");

  return {
    style,
    issues: uniqueIssues,
    sentenceCount: sentences.length,
    needsNormalization,
    needsManualReview: false,
  };
}

export function toFormalKorean(value: string): string {
  const normalized = applyTranslationArtifacts(value.replace(/\r\n/g, "\n"));
  const sentences = splitKoreanSentences(normalized);
  let next = normalized;
  for (const sentence of sentences) {
    const converted = polishSentence(toFormalSentence(sentence));
    if (converted && converted !== sentence) {
      next = replaceOnce(next, sentence, converted);
    }
  }
  return next.trim();
}

export function isContentPreserving(original: string, proposed: string): boolean {
  if (!proposed.trim()) {
    return false;
  }
  const originalSentences = splitKoreanSentences(original);
  const proposedSentences = splitKoreanSentences(proposed);
  if (proposedSentences.length < originalSentences.length) {
    return false;
  }
  const compactOriginal = compactForCompare(original);
  const compactProposed = compactForCompare(proposed);
  if (compactProposed.length < Math.floor(compactOriginal.length * 0.92)) {
    return false;
  }
  for (const token of preservedTokens(original)) {
    if (!proposed.includes(token)) {
      return false;
    }
  }
  return true;
}

export function hasLeftoverCasualEnding(value: string): boolean {
  return splitKoreanSentences(value).some((sentence) => {
    const ending = sentence.replace(/[”"']+$/g, "").trim();
    if (FORMAL_ENDING.test(ending)) {
      return false;
    }
    return CASUAL_ENDING.test(ending) || /(?<![습입십])다\s*[.”"']?$/.test(ending);
  });
}

export function hasLeftoverEnglish(value: string): boolean {
  return LEFTOVER_ENGLISH.some((pattern) => pattern.test(value));
}

export function isFormalKoreanProse(value: string): boolean {
  const audit = classifyKoreanProse(value);
  return (
    (audit.style === "formal" ||
      (audit.style === "mixed" && !audit.needsNormalization) ||
      audit.style === "fragment") &&
    !audit.needsNormalization &&
    !hasLeftoverCasualEnding(value)
  );
}

function applyTranslationArtifacts(value: string): string {
  return TRANSLATION_ARTIFACTS.reduce(
    (text, [pattern, replacement]) => text.replace(pattern, replacement),
    value,
  );
}

function toFormalSentence(sentence: string): string {
  let next = sentence.trim();
  if (!next) {
    return "";
  }

  const trailing = next.match(/[:;”"']+$/)?.[0] ?? "";
  if (trailing) {
    next = next.slice(0, -trailing.length);
  }

  if (FORMAL_ENDING.test(next.trim())) {
    return trailing.includes(":") || trailing.includes(";")
      ? `${next.trim()}${trailing}`
      : `${ensurePeriod(next)}${trailing}`;
  }

  const replacements: Array<[RegExp, string]> = [
    [/이에요\.?$/g, "입니다."],
    [/예요\.?$/g, "입니다."],
    [/했어요\.?$/g, "했습니다."],
    [/됐어요\.?$/g, "됐습니다."],
    [/있어요\.?$/g, "있습니다."],
    [/없어요\.?$/g, "없습니다."],
    [/같아요\.?$/g, "같습니다."],
    [/보여요\.?$/g, "보입니다."],
    [/해요\.?$/g, "합니다."],
    [/거든요\.?$/g, "습니다."],
    [/네요\.?$/g, "습니다."],
    [/아닙니다\.?$/g, "아닙니다."],
    [/아니다\.?$/g, "아닙니다."],
    [/확인할 수 있다\.?$/g, "확인할 수 있습니다."],
    [/볼 수 있다\.?$/g, "볼 수 있습니다."],
    [/알려져 있다\.?$/g, "알려져 있습니다."],
    [/그려져 있다\.?$/g, "그려져 있습니다."],
    [/남아 있다\.?$/g, "남아 있습니다."],
    [/들어 있다\.?$/g, "들어 있습니다."],
    [/수 있다\.?$/g, "수 있습니다."],
    [/기 때문이다\.?$/g, "기 때문입니다."],
    [/것이다\.?$/g, "것입니다."],
    [/하였다\.?$/g, "했습니다."],
    [/했다\.?$/g, "했습니다."],
    [/됐다\.?$/g, "됐습니다."],
    [/되었다\.?$/g, "되었습니다."],
    [/된다\.?$/g, "됩니다."],
    [/한다\.?$/g, "합니다."],
    [/였다\.?$/g, "였습니다."],
    [/이었다\.?$/g, "이었습니다."],
    [/입니다\.?$/g, "입니다."],
    [/이다\.?$/g, "입니다."],
    [/있다\.?$/g, "있습니다."],
    [/없다\.?$/g, "없습니다."],
    [/같다\.?$/g, "같습니다."],
    [/보인다\.?$/g, "보입니다."],
    [/그린다\.?$/g, "그립니다."],
    [/만든다\.?$/g, "만듭니다."],
    [/받는다\.?$/g, "받습니다."],
    [/나타낸다\.?$/g, "나타냅니다."],
    [/보여준다\.?$/g, "보여줍니다."],
    [/이루어진다\.?$/g, "이루어집니다."],
    [/준다\.?$/g, "줍니다."],
    [/간다\.?$/g, "갑니다."],
    [/온다\.?$/g, "옵니다."],
    [/둔다\.?$/g, "둡니다."],
    [/난다\.?$/g, "납니다."],
    [/진다\.?$/g, "집니다."],
    [/킨다\.?$/g, "킵니다."],
    [/린다\.?$/g, "립니다."],
    [/긴다\.?$/g, "깁니다."],
    [/닌다\.?$/g, "닙니다."],
    [/민다\.?$/g, "밉니다."],
    [/빈다\.?$/g, "빕니다."],
    [/신다\.?$/g, "십니다."],
    [/인다\.?$/g, "입니다."],
    [/는다\.?$/g, "습니다."],
    [/웠다\.?$/g, "웠습니다."],
    [/혔다\.?$/g, "혔습니다."],
    [/켰다\.?$/g, "켰습니다."],
    [/졌다\.?$/g, "졌습니다."],
    [/랐다\.?$/g, "랐습니다."],
    [/렸다\.?$/g, "렸습니다."],
    [/았다\.?$/g, "았습니다."],
    [/었다\.?$/g, "었습니다."],
    [/매끄럽다\.?$/g, "매끄럽습니다."],
    [/럽다\.?$/g, "럽습니다."],
    [/갑다\.?$/g, "갑습니다."],
    [/많다\.?$/g, "많습니다."],
    [/좋다\.?$/g, "좋습니다."],
    [/크다\.?$/g, "큽니다."],
    [/작다\.?$/g, "작습니다."],
    [/(?<![습입십])다\.?$/g, "습니다."],
  ];

  for (const [pattern, replacement] of replacements) {
    if (pattern.test(next)) {
      next = next.replace(pattern, replacement);
      break;
    }
  }

  if (trailing.includes(":") || trailing.includes(";")) {
    return `${next.replace(/\.+$/g, "").trim()}${trailing}`;
  }
  return `${ensurePeriod(next)}${trailing}`;
}

function polishSentence(sentence: string): string {
  return sentence
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([.,!?])/g, "$1")
    .replace(/입니다입니다/g, "입니다")
    .replace(/습니다습니다/g, "습니다")
    .replace(/봅니다습니다/g, "보입니다")
    .trim();
}

function ensurePeriod(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) {
    return "";
  }
  if (/[.!?]$/.test(trimmed)) {
    return trimmed;
  }
  if (/(?:습니다|입니다|십니까|십시오)$/.test(trimmed)) {
    return `${trimmed}.`;
  }
  return trimmed;
}

function replaceOnce(haystack: string, search: string, replacement: string): string {
  const index = haystack.indexOf(search);
  if (index < 0) {
    return haystack;
  }
  return haystack.slice(0, index) + replacement + haystack.slice(index + search.length);
}

function compactForCompare(value: string): string {
  return value.replace(/\s+/g, "");
}

function preservedTokens(value: string): string[] {
  const tokens = value.match(/\d+(?:[.,]\d+)?/g) ?? [];
  return [...new Set(tokens)];
}
