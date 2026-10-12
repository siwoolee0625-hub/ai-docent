/**
 * Display-only country and nationality labels.
 * Stored country and nationality values in the database stay unchanged.
 */

const COUNTRY_DISPLAY_NAMES: Record<string, string> = {
  France: "프랑스",
  Italy: "이탈리아",
  Netherlands: "네덜란드",
  "The Netherlands": "네덜란드",
  "Kingdom of the Netherlands": "네덜란드",
  "Dutch Republic": "네덜란드",
  Holland: "네덜란드",
  Nederland: "네덜란드",
  Spain: "스페인",
  Germany: "독일",
  "United Kingdom": "영국",
  England: "영국",
  Britain: "영국",
  "United States": "미국",
  "United States of America": "미국",
  USA: "미국",
  Japan: "일본",
  China: "중국",
  Korea: "대한민국",
  "South Korea": "대한민국",
  "Republic of Korea": "대한민국",
  대한민국: "대한민국",
  Belgium: "벨기에",
  Austria: "오스트리아",
  Russia: "러시아",
  Switzerland: "스위스",
  Greece: "그리스",
  Egypt: "이집트",
  India: "인도",
  Mexico: "멕시코",
  Brazil: "브라질",
  Canada: "캐나다",
  Australia: "오스트레일리아",
  Portugal: "포르투갈",
  Poland: "폴란드",
  Sweden: "스웨덴",
  Norway: "노르웨이",
  Denmark: "덴마크",
  Hungary: "헝가리",
  Turkey: "튀르키예",
  Iran: "이란",
  Ireland: "아일랜드",
  Scotland: "스코틀랜드",
  Czechia: "체코",
  "Czech Republic": "체코",
  Finland: "핀란드",
  "New Zealand": "뉴질랜드",
  Argentina: "아르헨티나",
  Chile: "칠레",
  Peru: "페루",
  Morocco: "모로코",
  Algeria: "알제리",
  Tunisia: "튀니지",
  Indonesia: "인도네시아",
  Thailand: "태국",
  Vietnam: "베트남",
  Taiwan: "대만",
  "Hong Kong": "홍콩",
  Dutch: "네덜란드",
  French: "프랑스",
  Italian: "이탈리아",
  Spanish: "스페인",
  German: "독일",
  British: "영국",
  English: "영국",
  American: "미국",
  Japanese: "일본",
  Chinese: "중국",
  Korean: "대한민국",
  Belgian: "벨기에",
  Austrian: "오스트리아",
  Russian: "러시아",
  Swiss: "스위스",
  Greek: "그리스",
  Egyptian: "이집트",
  Indian: "인도",
  Flemish: "플랑드르",
  Flanders: "플랑드르",
};

const NATIONALITY_DISPLAY_NAMES: Record<string, string> = {
  Korean: "한국",
  Korea: "한국",
  "South Korea": "한국",
  "Republic of Korea": "한국",
  대한민국: "한국",
  한국: "한국",
  Florentine: "이탈리아",
  "Republic of Florence": "이탈리아",
  Netherlandish: "네덜란드",
};

const COUNTRY_DISPLAY_NAMES_FOLD = foldLookup(COUNTRY_DISPLAY_NAMES);
const NATIONALITY_DISPLAY_NAMES_FOLD = foldLookup(NATIONALITY_DISPLAY_NAMES);

export function countryDisplayName(
  country: string | null | undefined,
): string | null {
  return mappedDisplayName(country, COUNTRY_DISPLAY_NAMES, COUNTRY_DISPLAY_NAMES_FOLD);
}

export function nationalityDisplayName(
  nationality: string | null | undefined,
): string | null {
  const trimmed = nationality?.trim() || null;
  if (!trimmed) {
    return null;
  }
  const nationalityLabel = mappedDisplayName(
    trimmed,
    NATIONALITY_DISPLAY_NAMES,
    NATIONALITY_DISPLAY_NAMES_FOLD,
  );
  if (nationalityLabel && nationalityLabel !== trimmed) {
    return nationalityLabel;
  }
  return countryDisplayName(trimmed);
}

function mappedDisplayName(
  value: string | null | undefined,
  exact: Record<string, string>,
  folded: Map<string, string>,
): string | null {
  const trimmed = value?.trim() || null;
  if (!trimmed) {
    return null;
  }
  return exact[trimmed] ?? folded.get(foldLabelKey(trimmed)) ?? trimmed;
}

function foldLookup(record: Record<string, string>): Map<string, string> {
  const map = new Map<string, string>();
  for (const [key, label] of Object.entries(record)) {
    map.set(foldLabelKey(key), label);
  }
  return map;
}

function foldLabelKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}
