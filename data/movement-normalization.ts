/**
 * Display-only movement label mapping.
 * Never use this to assign a movement when the source has none.
 */

const MOVEMENT_NORMALIZATION_ENTRIES: ReadonlyArray<readonly [string, string]> = [
  ["Impressionism", "인상주의"],
  ["Impressionist", "인상주의"],
  ["Impressionnisme", "인상주의"],
  ["Post-Impressionism", "후기인상주의"],
  ["Post Impressionism", "후기인상주의"],
  ["Post-Impressionist", "후기인상주의"],
  ["Neo-Impressionism", "신인상주의"],
  ["Neo Impressionism", "신인상주의"],
  ["Pointillism", "점묘주의"],
  ["Divisionism", "분할주의"],
  ["Baroque", "바로크"],
  ["Rococo", "로코코"],
  ["Romanticism", "낭만주의"],
  ["Romantic", "낭만주의"],
  ["Realism", "사실주의"],
  ["Naturalism", "자연주의"],
  ["Renaissance", "르네상스"],
  ["Early Renaissance", "초기 르네상스"],
  ["High Renaissance", "성기 르네상스"],
  ["Northern Renaissance", "북유럽 르네상스"],
  ["Italian Renaissance", "이탈리아 르네상스"],
  ["Mannerism", "매너리즘"],
  ["Neoclassicism", "신고전주의"],
  ["Neo-classicism", "신고전주의"],
  ["Classicism", "고전주의"],
  ["Ukiyo-e", "우키요에"],
  ["Ukiyo e", "우키요에"],
  ["Cubism", "입체주의"],
  ["Analytical Cubism", "분석적 입체주의"],
  ["Synthetic Cubism", "종합적 입체주의"],
  ["Fauvism", "야수주의"],
  ["Expressionism", "표현주의"],
  ["Abstract Expressionism", "추상표현주의"],
  ["Surrealism", "초현실주의"],
  ["Dada", "다다"],
  ["Dadaism", "다다"],
  ["Symbolism", "상징주의"],
  ["Art Nouveau", "아르누보"],
  ["Art Deco", "아르데코"],
  ["Vienna Secession", "빈 분리파"],
  ["Secession", "분리파"],
  ["De Stijl", "신조형주의"],
  ["Neoplasticism", "신조형주의"],
  ["Constructivism", "구성주의"],
  ["Futurism", "미래주의"],
  ["Orphism", "오르피즘"],
  ["Suprematism", "절대주의"],
  ["Minimalism", "미니멀리즘"],
  ["Pop Art", "팝아트"],
  ["Pop art", "팝아트"],
  ["Conceptual Art", "개념미술"],
  ["Photorealism", "포토리얼리즘"],
  ["Hyperrealism", "하이퍼리얼리즘"],
  ["Contemporary Art", "현대미술"],
  ["Modernism", "모더니즘"],
  ["Academic Art", "아카데미즘"],
  ["Academicism", "아카데미즘"],
  ["Dutch Golden Age", "네덜란스 황금시대"],
  ["Dutch Golden Age painting", "네덜란드 황금시대"],
  ["Gothic", "고딕"],
  ["International Gothic", "국제고딕"],
  ["Medieval", "중세"],
  ["Byzantine", "비잔틴"],
  ["Pre-Raphaelite Brotherhood", "라파엘 전파"],
  ["Pre-Raphaelite", "라파엘 전파"],
  ["Nabis", "나비파"],
  ["Les Nabis", "나비파"],
  ["Barbizon school", "바르비종파"],
  ["Hudson River School", "허드슨 리버 화파"],
  ["Tonalism", "토널리즘"],
  ["Luminism", "루미니즘"],
  ["Orientalism", "오리엔탈리즘"],
  ["Japonisme", "자포니즘"],
  ["Primitivism", "원시주의"],
  ["Naive Art", "소박파"],
  ["Naïve Art", "소박파"],
  ["Magic Realism", "마술적 사실주의"],
  ["Social Realism", "사회적 사실주의"],
  ["American Impressionism", "미국 인상주의"],
  ["American Realism", "미국 사실주의"],
  ["Ashcan School", "애시캔 화파"],
  ["Color Field", "색면추상"],
  ["Color Field painting", "색면추상"],
  ["Abstract art", "추상미술"],
  ["Abstraction", "추상미술"],
  ["Geometric abstraction", "기하학적 추상"],
  ["Lyrical abstraction", "서정적 추상"],
  ["Op Art", "옵아트"],
  ["Kinetic art", "키네틱 아트"],
  ["Arte Povera", "아르테 포베라"],
  ["Fluxus", "플럭서스"],
  ["CoBrA", "코브라"],
  ["Bauhaus", "바우하우스"],
  ["Qajar", "카자르"],
  ["Edo period", "에도 시대"],
  ["Meiji period", "메이지 시대"],
];

const MOVEMENT_NORMALIZATION = new Map<string, string>(
  MOVEMENT_NORMALIZATION_ENTRIES.map(([source, normalized]) => [
    normalizeMovementKey(source),
    normalized,
  ]),
);

export function normalizeMovementKey(value: string): string {
  return value
    .normalize("NFKC")
    .trim()
    .toLowerCase()
    .replace(/[_/]+/g, " ")
    .replace(/[–—−]/g, "-")
    .replace(/\s*-\s*/g, "-")
    .replace(/\s+/g, " ");
}

const ROMAN_CENTURY =
  "(?:xxi|xx|xix|xviii|xvii|xvi|xv|xiv|xiii|xii|xi|x|ix|viii|vii|vi|v|iv|iii|ii|i)";
const CENTURY_NUMBER = `(?:${ROMAN_CENTURY}e?|\\d{1,2}(?:st|nd|rd|th|e|ème|eme)?)`;
const CENTURY_WORD = "(?:세기|世紀|centur(?:y|ies)|siècle|siecle)";
const CENTURY_EXPRESSION = `${CENTURY_NUMBER}(?:-${CENTURY_NUMBER})?[\\s-]*${CENTURY_WORD}`;
const WHOLE_CENTURY_LABEL = new RegExp(`^${CENTURY_EXPRESSION}$`);
const LEADING_CHRONOLOGY_AFFIX =
  /^(?:the|le|la|early|late|mid(?:dle)?|c(?:a)?\.?|circa|초반|후반|전반|중반|중기|초|말)(?:-|\s+)/;
const TRAILING_CHRONOLOGY_AFFIX =
  /(?:-|\s+)(?:early|late|mid(?:dle)?|초반|후반|전반|중반|중기|초|말)$/;

function stripChronologyAffixes(value: string): string {
  return value
    .replace(LEADING_CHRONOLOGY_AFFIX, "")
    .replace(TRAILING_CHRONOLOGY_AFFIX, "")
    .trim();
}

/**
 * Century-only strings belong in 시기, not 사조.
 * Mixed values such as "19세기 인상주의" are kept as movements.
 */
export function isCenturyOnlyMovementLabel(value: string): boolean {
  const key = normalizeMovementKey(value);
  if (!key) {
    return false;
  }

  const stripped = stripChronologyAffixes(key);
  if (WHOLE_CENTURY_LABEL.test(stripped) || WHOLE_CENTURY_LABEL.test(key)) {
    return true;
  }

  const centuryToken = new RegExp(CENTURY_EXPRESSION, "g");
  if (!centuryToken.test(key)) {
    return false;
  }

  const leftover = key
    .replace(new RegExp(CENTURY_EXPRESSION, "g"), " ")
    .replace(
      /\b(?:the|le|la|early|late|mid(?:dle)?|c(?:a)?\.?|circa|and|to|from|of)\b/g,
      " ",
    )
    .replace(/(?:초반|후반|전반|중반|중기)/g, " ")
    .replace(/[-~,.;:()/]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return leftover.length === 0;
}

export function exploreMovementFilterLabel(
  value: string | null | undefined,
): string | null {
  const label = normalizeMovementLabel(value);
  if (!label || isCenturyOnlyMovementLabel(label)) {
    return null;
  }
  if (typeof value === "string" && isCenturyOnlyMovementLabel(value)) {
    return null;
  }
  return label;
}

export function exploreMovementFilterLabels(
  labels: readonly string[],
): string[] {
  return labels.filter((label) => exploreMovementFilterLabel(label) !== null);
}

export function normalizeMovementLabel(value: string | null | undefined): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.replace(/\u0000/g, "").trim();
  if (!trimmed) {
    return null;
  }

  const mapped = MOVEMENT_NORMALIZATION.get(normalizeMovementKey(trimmed));
  return mapped ?? trimmed;
}

export function movementSearchTerms(value: string | null | undefined): string[] {
  const trimmed = typeof value === "string" ? value.replace(/\u0000/g, "").trim() : "";
  if (!trimmed) {
    return [];
  }

  const normalized = normalizeMovementLabel(trimmed) ?? trimmed;
  const terms: string[] = [];
  addMovementSearchTerm(terms, trimmed);
  addMovementSearchTerm(terms, normalized);

  const targetKey = normalizeMovementKey(normalized);
  for (const [source, label] of MOVEMENT_NORMALIZATION_ENTRIES) {
    if (normalizeMovementKey(label) !== targetKey) {
      continue;
    }
    addMovementSearchTerm(terms, source);
    if (terms.length >= 6) {
      break;
    }
  }

  return terms;
}

function addMovementSearchTerm(terms: string[], value: string) {
  const trimmed = value.trim();
  if (trimmed.length < 3) {
    return;
  }
  const key = normalizeMovementKey(trimmed);
  if (terms.some((existing) => normalizeMovementKey(existing) === key)) {
    return;
  }
  terms.push(trimmed);
}
