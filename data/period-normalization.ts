/**
 * Display-only period label mapping.
 * Stored period values in the database stay unchanged.
 */

import { normalizeMovementLabel } from "@/data/movement-normalization";

const PERIOD_NORMALIZATION_ENTRIES: ReadonlyArray<readonly [string, string]> = [
  ["Ancient", "고대"],
  ["Antiquity", "고대"],
  ["Classical antiquity", "고대"],
  ["Medieval", "중세"],
  ["Middle Ages", "중세"],
  ["Renaissance", "르네상스"],
  ["Early Renaissance", "초기 르네상스"],
  ["High Renaissance", "성기 르네상스"],
  ["Baroque", "바로크"],
  ["Rococo", "로코코"],
  ["Neoclassical", "신고전주의"],
  ["Romantic", "낭만주의"],
  ["Modern", "근현대"],
  ["Contemporary", "현대"],
  ["Edo period", "에도 시대"],
  ["Meiji period", "메이지 시대"],
  ["Joseon", "조선"],
  ["Joseon Dynasty", "조선"],
  ["Goryeo", "고려"],
  ["Silla", "신라"],
  ["Three Kingdoms", "삼국시대"],
  ["Qing dynasty", "청"],
  ["Ming dynasty", "명"],
  ["Tang dynasty", "당"],
  ["Song dynasty", "송"],
];

const PERIOD_NORMALIZATION = new Map<string, string>(
  PERIOD_NORMALIZATION_ENTRIES.map(([source, normalized]) => [
    normalizePeriodKey(source),
    normalized,
  ]),
);

const ENGLISH_CENTURY =
  /^(?:the\s+)?(\d{1,2})(?:st|nd|rd|th)\s+centur(?:y|ies)$/i;
const FRENCH_CENTURY =
  /^(?:(\d{1,2})\s*(?:e|ème|eme)\s*(?:siècle|siecle)|((?:xxi|xx|xix|xviii|xvii|xvi|xv|xiv|xiii|xii|xi|x|ix|viii|vii|vi|v|iv|iii|ii|i)e?)\s*(?:siècle|siecle))$/i;

const ROMAN_CENTURIES: Record<string, number> = {
  i: 1,
  ii: 2,
  iii: 3,
  iv: 4,
  v: 5,
  vi: 6,
  vii: 7,
  viii: 8,
  ix: 9,
  x: 10,
  xi: 11,
  xii: 12,
  xiii: 13,
  xiv: 14,
  xv: 15,
  xvi: 16,
  xvii: 17,
  xviii: 18,
  xix: 19,
  xx: 20,
  xxi: 21,
};

export function normalizePeriodKey(value: string): string {
  return value
    .normalize("NFKC")
    .trim()
    .toLowerCase()
    .replace(/[_/]+/g, " ")
    .replace(/[–—−]/g, "-")
    .replace(/\s+/g, " ");
}

export function normalizePeriodLabel(value: string | null | undefined): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.replace(/\u0000/g, "").trim();
  if (!trimmed) {
    return null;
  }

  const mapped = PERIOD_NORMALIZATION.get(normalizePeriodKey(trimmed));
  if (mapped) {
    return mapped;
  }

  const century = centuryLabel(trimmed);
  if (century) {
    return century;
  }

  return normalizeMovementLabel(trimmed);
}

function centuryLabel(value: string): string | null {
  const english = ENGLISH_CENTURY.exec(value.trim());
  if (english?.[1]) {
    return `${english[1]}세기`;
  }

  const french = FRENCH_CENTURY.exec(normalizePeriodKey(value));
  if (french?.[1]) {
    return `${Number.parseInt(french[1], 10)}세기`;
  }
  if (french?.[2]) {
    const roman = french[2].replace(/e$/i, "").toLowerCase();
    const century = ROMAN_CENTURIES[roman];
    if (century) {
      return `${century}세기`;
    }
  }

  return null;
}
