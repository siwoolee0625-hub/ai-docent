/**
 * Display-only medium label mapping.
 * Stored medium values in the database stay unchanged.
 */

const MEDIUM_NORMALIZATION_ENTRIES: ReadonlyArray<readonly [string, string]> = [
  ["Oil on canvas", "캔버스에 유채"],
  ["oil on canvas", "캔버스에 유채"],
  ["Oil paint on canvas", "캔버스에 유채"],
  ["huile sur toile", "캔버스에 유채"],
  ["Huile sur toile", "캔버스에 유채"],
  ["Oil on wood", "나무에 유채"],
  ["Oil on panel", "패널에 유채"],
  ["Oil on oak panel", "오크 패널에 유채"],
  ["Oil on oak", "오크에 유채"],
  ["Oil on board", "보드에 유채"],
  ["Oil on cardboard", "판지에 유채"],
  ["Oil on paper", "종이에 유채"],
  ["huile sur bois", "나무에 유채"],
  ["Huile sur bois", "나무에 유채"],
  ["huile sur panneau", "패널에 유채"],
  ["Tempera on panel", "패널에 템페라"],
  ["Tempera on wood", "나무에 템페라"],
  ["Egg tempera on panel", "패널에 난황 템페라"],
  ["Acrylic on canvas", "캔버스에 아크릴"],
  ["Watercolor on paper", "종이에 수채"],
  ["Watercolour on paper", "종이에 수채"],
  ["aquarelle", "수채"],
  ["Ink on paper", "종이에 먹"],
  ["Ink and color on paper", "종이에 수묵담채"],
  ["Ink and colour on paper", "종이에 수묵담채"],
  ["Graphite on paper", "종이에 흑연"],
  ["Charcoal on paper", "종이에 목탄"],
  ["Pastel on paper", "종이에 파스텔"],
  ["Gouache on paper", "종이에 과슈"],
  ["Bronze", "청동"],
  ["bronze", "청동"],
  ["Marble", "대리석"],
  ["marble", "대리석"],
  ["marbre", "대리석"],
  ["Limestone", "석회암"],
  ["Wood", "나무"],
  ["Ceramic", "도자기"],
  ["Porcelain", "자기"],
  ["White porcelain", "백자"],
  ["white porcelain", "백자"],
  ["Celadon", "청자"],
  ["celadon", "청자"],
  ["Stoneware", "석기"],
  ["stoneware", "석기"],
  ["Jar", "항아리"],
  ["Bottle", "병"],
  ["Bowl", "그릇"],
  ["Vase", "병"],
  ["Sculpture", "조각"],
  ["Photograph", "사진"],
  ["Gelatin silver print", "젤라틴 실버 프린트"],
  ["Lithograph", "석판화"],
  ["Etching", "에칭"],
  ["Engraving", "판화"],
  ["Woodblock print", "목판화"],
  ["Woodcut", "목판화"],
  ["Fresco", "프레스코"],
  ["Mixed media", "혼합 재료"],
  ["Oil on linen", "린넨에 유채"],
  ["Pen and ink on paper", "종이에 펜과 잉크"],
  ["Pencil on paper", "종이에 연필"],
  ["Silk", "비단"],
  ["Color on silk", "비단에 채색"],
  ["Colour on silk", "비단에 채색"],
  ["Ink on silk", "비단에 먹"],
];

const MEDIUM_NORMALIZATION = new Map<string, string>(
  MEDIUM_NORMALIZATION_ENTRIES.map(([source, normalized]) => [
    normalizeMediumKey(source),
    normalized,
  ]),
);

export function normalizeMediumKey(value: string): string {
  return value
    .normalize("NFKC")
    .trim()
    .toLowerCase()
    .replace(/[_/]+/g, " ")
    .replace(/[–—−]/g, "-")
    .replace(/\s+/g, " ");
}

export function normalizeMediumLabel(value: string | null | undefined): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.replace(/\u0000/g, "").trim();
  if (!trimmed) {
    return null;
  }

  const mapped = MEDIUM_NORMALIZATION.get(normalizeMediumKey(trimmed));
  if (mapped) {
    return mapped;
  }

  const withoutDetail = trimmed.split("(")[0]?.trim() ?? trimmed;
  if (withoutDetail !== trimmed) {
    const mappedCore = MEDIUM_NORMALIZATION.get(normalizeMediumKey(withoutDetail));
    if (mappedCore) {
      return mappedCore;
    }
  }

  return trimmed;
}
