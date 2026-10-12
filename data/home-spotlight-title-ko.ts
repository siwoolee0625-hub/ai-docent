/**
 * Korean titles for the home "오늘의 작품" card only.
 *
 * Stored `title_ko` and mapped Korean titles are used first.
 * Add a row here only when those are missing and the Korean name is certain.
 * `sourceTitle` must match the catalog `title`. A mismatch is ignored.
 * Uncertain names belong in HOME_SPOTLIGHT_TITLE_REVIEWS, not as guessed titles.
 * This file is read locally. Opening the home page does not call a translation API
 * and does not write to the database.
 */

export type HomeSpotlightKoreanTitle = {
  id: string;
  sourceTitle: string;
  titleKo: string;
};

export type HomeSpotlightTitleReview = {
  id: string;
  sourceTitle: string;
  reason: string;
};

export const HOME_SPOTLIGHT_KOREAN_TITLES: readonly HomeSpotlightKoreanTitle[] = [
  {
    id: "5790df35-37fc-40e2-bff6-a9df3a93b527",
    sourceTitle:
      "The Triumph of Fame; (reverse) Impresa of the Medici Family and Arms of the Medici and Tornabuoni Families",
    titleKo: "명성의 개선",
  },
  {
    id: "467841e0-2130-4699-a43b-6db5634bc7a4",
    sourceTitle: "María Teresa (1638–1683), Infanta of Spain",
    titleKo: "스페인의 왕녀 마리아 테레사",
  },
  {
    id: "1d7474d5-afbf-47ac-99a7-3222ce4a2bac",
    sourceTitle: "Water Lily Pond",
    titleKo: "수련 연못",
  },
  {
    id: "0509a188-3d70-4162-b29c-ebf32d253703",
    sourceTitle: "Rolltop desk",
    titleKo: "롤탑 책상",
  },
  {
    id: "934f5928-efe6-4506-bc09-3828d370b28a",
    sourceTitle: "Monte Pincio, Rome",
    titleKo: "로마의 핀초 언덕",
  },
  {
    id: "a3596dc8-bee3-42b2-8aa4-9d5cb64e2da2",
    sourceTitle: "The Fighting Temeraire",
    titleKo: "전함 테메레르",
  },
  {
    id: "d815d5d4-4ad9-4e42-a0ed-d6af5436de55",
    sourceTitle:
      'Plate 33 from "Los Caprichos": To the Count Palatine (Al Conde Palatino)',
    titleKo: "카프리초 33: 팔라티노 백작에게",
  },
  {
    id: "c3c71898-3f3f-4c3e-9adf-c2247e8728c6",
    sourceTitle: "The Little Fourteen-Year-Old Dancer",
    titleKo: "14세의 어린 무용수",
  },
  {
    id: "381175a2-b331-479e-a951-52df53e3d619",
    sourceTitle:
      'Old Women of Arles, from the "Volpini Suite: Dessins lithographiques"',
    titleKo: "아를의 노파들",
  },
  {
    id: "28679aad-c989-47db-9005-1ebd7664485a",
    sourceTitle: "Stowing Sail",
    titleKo: "돛을 걷다",
  },
  {
    id: "423e9229-da8e-444b-bd01-edd90b3dab9b",
    sourceTitle: "Honoré de Balzac",
    titleKo: "오노레 드 발자크",
  },
];

export const HOME_SPOTLIGHT_TITLE_REVIEWS: readonly HomeSpotlightTitleReview[] = [
  {
    id: "d95f633c-4066-4440-b6b5-778225374602",
    sourceTitle: "Marie Emilie Coignet de Courson (1716–1806) with a Dog",
    reason: "인명 음역이 확정되지 않아 한국어 제목을 만들지 않음",
  },
  {
    id: "71a5054f-86be-4873-8f0f-36cc1d0ecb25",
    sourceTitle: "Avenue of Pollard Birches and Poplars",
    reason: "pollard의 확정된 한국어 작품명이 없어 직역하지 않음",
  },
];
