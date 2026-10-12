/**
 * Priority artist checklist for Korean catalog coverage.
 * Not a database seed. Do not create artwork rows from this file.
 */

export type KoreanPriorityArtist = {
  nameKo: string;
  nameEn: string | null;
  nameEnProvenance: string | null;
  notes: string;
};

export const KOREAN_PRIORITY_ARTISTS: KoreanPriorityArtist[] = [
  {
    nameKo: "김환기",
    nameEn: "Kim Whanki",
    nameEnProvenance: "conventional museum romanization; MMCA/Whanki Foundation usage",
    notes: "Modern abstract painting. MMCA holds 론도 (국가등록문화유산). Famous 어디서 무엇이 되어 다시 만나랴 is privately held — do not invent an MMCA row for it.",
  },
  {
    nameKo: "이중섭",
    nameEn: "Lee Jung-seob",
    nameEnProvenance: "conventional romanization",
    notes: "Modern painting (황소 등). Confirm each holding against an official museum record before import.",
  },
  {
    nameKo: "박수근",
    nameEn: "Park Soo-keun",
    nameEnProvenance: "conventional romanization",
    notes: "Modern painting. Confirm each holding against an official museum record before import.",
  },
  {
    nameKo: "천경자",
    nameEn: "Chun Kyung-ja",
    nameEnProvenance: "conventional romanization",
    notes: "Modern painting. Confirm each holding against an official museum record before import.",
  },
  {
    nameKo: "장욱진",
    nameEn: "Chang Ucchin",
    nameEnProvenance: "conventional romanization",
    notes: "Modern painting. Confirm each holding against an official museum record before import.",
  },
  {
    nameKo: "유영국",
    nameEn: "Yoo Young-kuk",
    nameEnProvenance: "conventional romanization",
    notes: "Modern abstract painting. Confirm each holding against an official museum record before import.",
  },
  {
    nameKo: "나혜석",
    nameEn: "Na Hye-sok",
    nameEnProvenance: "conventional romanization",
    notes: "Modern painting. Do not confuse with 고희동, 부채를 든 자화상 at MMCA.",
  },
  {
    nameKo: "이응노",
    nameEn: "Lee Ungno",
    nameEnProvenance: "conventional romanization",
    notes: "Modern painting/calligraphy. Confirm each holding against an official museum record before import.",
  },
  {
    nameKo: "백남준",
    nameEn: "PAIK Nam June",
    nameEnProvenance: "MMCA collection page artist field",
    notes: "Video/installation. MMCA Gwacheon holds 다다익선 (wrkinfoSeqno 3036, 관리번호 03036).",
  },
  {
    nameKo: "박서보",
    nameEn: "Park Seo-bo",
    nameEnProvenance: "conventional romanization",
    notes: "Dansaekhwa. Confirm each holding against an official museum record before import.",
  },
  {
    nameKo: "이우환",
    nameEn: "Lee Ufan",
    nameEnProvenance: "conventional romanization",
    notes: "Dansaekhwa / Mono-ha. Confirm each holding against an official museum record before import.",
  },
  {
    nameKo: "윤형근",
    nameEn: "Yun Hyong-keun",
    nameEnProvenance: "conventional romanization",
    notes: "Dansaekhwa. Confirm each holding against an official museum record before import.",
  },
  {
    nameKo: "고희동",
    nameEn: "KO Huidong",
    nameEnProvenance: "MMCA collection page artist field",
    notes: "MMCA holds 자화상 / 부채를 든 자화상 (wrkinfoSeqno 126; 국가등록문화유산).",
  },
  {
    nameKo: "오지호",
    nameEn: null,
    nameEnProvenance: null,
    notes: "MMCA holds 남향집 (국가등록문화유산, CHA 79/0005360000000/31).",
  },
  {
    nameKo: "이상범",
    nameEn: null,
    nameEnProvenance: null,
    notes: "MMCA holds 초동 (국가등록문화유산, CHA 79/0005320000000/31).",
  },
  {
    nameKo: "정선",
    nameEn: null,
    nameEnProvenance: null,
    notes: "국립중앙박물관 holds 정선 필 인왕제색도 (국보, CHA 11/0002160000000/11).",
  },
  {
    nameKo: "김홍도",
    nameEn: null,
    nameEnProvenance: null,
    notes: "국립중앙박물관 holds 김홍도 필 풍속도 화첩 (보물, CHA 12/0005270000000/11).",
  },
  {
    nameKo: "김정희",
    nameEn: null,
    nameEnProvenance: null,
    notes: "국립중앙박물관 holds 김정희 필 세한도 (국보, CHA 11/0001800000000/11).",
  },
];
