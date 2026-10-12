/**
 * Display-only Korean museum names for Korean-first UI.
 * Stored museum values in the database stay unchanged.
 */

const MUSEUM_DISPLAY_NAMES: Record<string, string> = {
  "Art Institute of Chicago": "시카고 미술관",
  "The Metropolitan Museum of Art": "메트로폴리탄 미술관",
  "Metropolitan Museum of Art": "메트로폴리탄 미술관",
  "Museum of Modern Art": "뉴욕 현대미술관",
  "The Museum of Modern Art": "뉴욕 현대미술관",
  "Musée du Louvre": "루브르 박물관",
  "Musee du Louvre": "루브르 박물관",
  Louvre: "루브르 박물관",
  "National Gallery": "내셔널 갤러리",
  "National Gallery London": "내셔널 갤러리",
  "The National Gallery": "내셔널 갤러리",
  "The National Gallery, London": "내셔널 갤러리",
  "Musée d'Orsay": "오르세 미술관",
  "Musee d'Orsay": "오르세 미술관",
  "Uffizi Galleries": "우피치 미술관",
  "Galleria degli Uffizi": "우피치 미술관",
  "Vatican Museums": "바티칸 미술관",
  "Museo del Prado": "프라도 미술관",
  Rijksmuseum: "레이크스뮤지엄",
  "The Cleveland Museum of Art": "클리블랜드 미술관",
  "Cleveland Museum of Art": "클리블랜드 미술관",
  Mauritshuis: "마우리츠하위스",
  "National Museum, Oslo": "노르웨이 국립미술관",
  "Museo Reina Sofía": "레이나 소피아 미술관",
  "Belvedere, Vienna": "벨베데레 미술관",
  "Musée Rodin": "로댕 미술관",
  "Musée Marmottan Monet": "마르모탕 모네 미술관",
  국립현대미술관: "국립현대미술관",
  국립중앙박물관: "국립중앙박물관",
};

export function museumDisplayName(museum: string | null | undefined): string | null {
  const trimmed = museum?.trim() || null;
  if (!trimmed) {
    return null;
  }
  return MUSEUM_DISPLAY_NAMES[trimmed] ?? trimmed;
}

/** True when the stored museum name (not the Korean display label) is a known overseas institution. */
export function isKnownOverseasMuseumName(
  museum: string | null | undefined,
): boolean {
  const trimmed = museum?.trim() || null;
  if (!trimmed || !MUSEUM_DISPLAY_NAMES[trimmed]) {
    return false;
  }
  return !/\p{Script=Hangul}/u.test(trimmed);
}
