/**
 * Display/lookup aliases only. Not a source of nationality or other artist facts.
 */

import { KOREAN_PRIORITY_ARTISTS } from "@/data/korean-priority-artists";

const FAMOUS_ARTIST_ALIAS_GROUPS: readonly (readonly string[])[] = [
  [
    "Vincent van Gogh",
    "Van Gogh",
    "빈센트 반 고흐",
    "빈센트 반고흐",
  ],
  [
    "Leonardo da Vinci",
    "Léonard de Vinci",
    "Leonard de Vinci",
    "Leonardo di ser Piero da Vinci",
    "레오나르도 다 빈치",
  ],
  [
    "Katsushika Hokusai",
    "Hokusai",
    "가쓰시카 호쿠사이",
    "호쿠사이",
    "葛飾北斎",
  ],
  ["Claude Monet", "클로드 모네"],
  ["Pierre-Auguste Renoir", "Pierre Auguste Renoir", "피에르 오귀스트 르누아르"],
  ["Edgar Degas", "에드가 드가"],
  ["Paul Cézanne", "Paul Cezanne", "폴 세잔"],
  ["Paul Gauguin", "폴 고갱"],
  ["Georges Seurat", "조르주 쇠라"],
  ["Rembrandt", "Rembrandt van Rijn", "Rembrandt Harmensz. van Rijn", "렘브란트"],
  ["Johannes Vermeer", "Jan Vermeer", "요하네스 페르메이르"],
  ["Francisco Goya", "Francisco de Goya", "프란시스코 고야"],
  ["J.M.W. Turner", "J. M. W. Turner", "Joseph Mallord William Turner", "J. M. W. 터너"],
  ["Sandro Botticelli", "Botticelli", "산드로 보티첼리"],
  ["Raphael", "Raffaello", "Raffaello Sanzio", "라파엘로"],
  ["Caravaggio", "Michelangelo Merisi da Caravaggio", "카라바조"],
  ["Peter Paul Rubens", "Rubens", "페테르 파울 루벤스"],
  ["Gustav Klimt", "구스타프 클림트"],
  ["Edvard Munch", "에드바르 뭉크"],
  ["Wassily Kandinsky", "Vasily Kandinsky", "바실리 칸딘스키"],
  ["Piet Mondrian", "Pieter Cornelis Mondriaan", "피에트 몬드리안"],
  ["Utagawa Hiroshige", "Ando Hiroshige", "Hiroshige", "우타가와 히로시게"],
  ["Ai Weiwei", "아이 웨이웨이"],
];

const KOREAN_ARTIST_ALIAS_GROUPS = KOREAN_PRIORITY_ARTISTS.flatMap((artist) => {
  if (!artist.nameEn) {
    return [];
  }
  return [[artist.nameKo, artist.nameEn]];
});

export const ARTIST_NAME_ALIAS_GROUPS: readonly (readonly string[])[] = [
  ...FAMOUS_ARTIST_ALIAS_GROUPS,
  ...KOREAN_ARTIST_ALIAS_GROUPS,
];
