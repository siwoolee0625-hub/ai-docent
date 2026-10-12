import { type Artwork } from "@/lib/artwork";
import {
  normalizeTasteStarterSelectionIds,
  pickTasteStarterPool,
  isTasteStarterEligible,
  starterArtistKey,
  starterMedium,
  starterRegion,
  TASTE_STARTER_MAX_PER_ARTIST,
  TASTE_STARTER_MAX_SELECTIONS,
  TASTE_STARTER_MIN_SELECTIONS,
  TASTE_STARTER_POOL_MAX,
  TASTE_STARTER_POOL_MIN,
} from "@/lib/taste-starter";

type TestResult = { name: string; ok: boolean; detail?: string };

const tests: TestResult[] = [];

function check(name: string, ok: boolean, detail?: string) {
  tests.push({ name, ok, detail });
  const mark = ok ? "ok" : "FAIL";
  console.log(`${mark}  ${name}${detail ? ` — ${detail}` : ""}`);
}

function artwork(
  partial: Partial<Artwork> & Pick<Artwork, "id" | "title">,
): Artwork {
  return {
    external_source: null,
    external_id: null,
    title_ko: null,
    artist: null,
    artist_ko: null,
    year_text: null,
    movement: null,
    period: null,
    medium: null,
    museum: null,
    country: null,
    short_description: null,
    short_description_ko: null,
    historical_context: null,
    historical_context_ko: null,
    recommendation_text: null,
    recommendation_text_ko: null,
    image_url: null,
    source_url: null,
    is_public_domain: null,
    ...partial,
  };
}

function withImage(id: string, extra: Partial<Artwork> & Pick<Artwork, "title">): Artwork {
  return artwork({
    id,
    image_url: `https://example.com/${id}.jpg`,
    short_description: "Catalog note",
    ...extra,
  });
}

const catalog: Artwork[] = [
  withImage("mona-lisa", {
    title: "Mona Lisa",
    title_ko: "모나리자",
    artist: "Leonardo da Vinci",
    artist_ko: "레오나르도 다 빈치",
    year_text: "1503",
    movement: "Renaissance",
    period: "16th century",
    medium: "Oil on panel",
    museum: "Musée du Louvre",
    country: "Italy",
  }),
  withImage("starry-night", {
    title: "The Starry Night",
    title_ko: "별이 빛나는 밤",
    artist: "Vincent van Gogh",
    artist_ko: "빈센트 반 고흐",
    year_text: "1889",
    movement: "Post-Impressionism",
    period: "19th century",
    medium: "Oil on canvas",
    museum: "Museum of Modern Art",
    country: "Netherlands",
  }),
  withImage("starry-night-copy", {
    title: "The Starry Night",
    title_ko: "별이 빛나는 밤",
    artist: "Vincent van Gogh",
    artist_ko: "빈센트 반 고흐",
    year_text: "1889",
    movement: "Post-Impressionism",
    period: "19th century",
    medium: "Oil on canvas",
    museum: "Museum of Modern Art",
    country: "Netherlands",
    image_url: "https://example.com/starry-night.jpg",
  }),
  artwork({
    id: "starry-broken",
    title: "The Starry Night",
    artist: "Vincent van Gogh",
    year_text: "1889",
    movement: "Post-Impressionism",
    medium: "Oil on canvas",
    country: "Netherlands",
  }),
  withImage("sunflowers", {
    title: "Sunflowers",
    title_ko: "해바라기",
    artist: "Vincent van Gogh",
    artist_ko: "빈센트 반 고흐",
    year_text: "1888",
    movement: "Post-Impressionism",
    period: "19th century",
    medium: "Oil on canvas",
    museum: "National Gallery",
    country: "Netherlands",
  }),
  withImage("bedroom", {
    title: "The Bedroom",
    title_ko: "아를의 침실",
    artist: "Vincent van Gogh",
    artist_ko: "빈센트 반 고흐",
    year_text: "1888",
    movement: "Post-Impressionism",
    period: "19th century",
    medium: "Oil on canvas",
    museum: "Art Institute of Chicago",
    country: "Netherlands",
  }),
  withImage("liberty", {
    title: "Liberty Leading the People",
    title_ko: "민중을 이끄는 자유",
    artist: "Eugène Delacroix",
    artist_ko: "외젠 들라크루아",
    year_text: "1830",
    movement: "Romanticism",
    period: "19th century",
    medium: "Oil on canvas",
    museum: "Musée du Louvre",
    country: "France",
  }),
  withImage("grande-jatte", {
    title: "A Sunday on La Grande Jatte",
    title_ko: "그랑자트 섬의 일요일 오후",
    artist: "Georges Seurat",
    artist_ko: "조르주 쇠라",
    year_text: "1884",
    movement: "Neo-Impressionism",
    period: "19th century",
    medium: "Oil on canvas",
    museum: "Art Institute of Chicago",
    country: "France",
  }),
  withImage("water-lilies", {
    title: "Water Lilies",
    title_ko: "수련",
    artist: "Claude Monet",
    artist_ko: "클로드 모네",
    year_text: "1906",
    movement: "Impressionism",
    period: "20th century",
    medium: "Oil on canvas",
    museum: "Art Institute of Chicago",
    country: "France",
  }),
  withImage("pearl-earring", {
    title: "Girl with a Pearl Earring",
    title_ko: "진주 귀걸이를 한 소녀",
    artist: "Johannes Vermeer",
    artist_ko: "요하네스 베르메르",
    year_text: "1665",
    movement: "Dutch Golden Age",
    period: "17th century",
    medium: "Oil on canvas",
    museum: "Mauritshuis",
    country: "Netherlands",
  }),
  withImage("guernica", {
    title: "Guernica",
    title_ko: "게르니카",
    artist: "Pablo Picasso",
    artist_ko: "파블로 피카소",
    year_text: "1937",
    movement: "Cubism",
    period: "20th century",
    medium: "Oil on canvas",
    museum: "Museo Reina Sofía",
    country: "Spain",
  }),
  withImage("memory", {
    title: "The Persistence of Memory",
    title_ko: "기억의 지속",
    artist: "Salvador Dalí",
    artist_ko: "살바도르 달리",
    year_text: "1931",
    movement: "Surrealism",
    period: "20th century",
    medium: "Oil on canvas",
    museum: "Museum of Modern Art",
    country: "Spain",
  }),
  withImage("nighthawks", {
    title: "Nighthawks",
    title_ko: "밤을 지새우는 사람들",
    artist: "Edward Hopper",
    artist_ko: "에드워드 호퍼",
    year_text: "1942",
    movement: "Realism",
    period: "20th century",
    medium: "Oil on canvas",
    museum: "Art Institute of Chicago",
    country: "United States",
  }),
  withImage("great-wave", {
    title: "The Great Wave off Kanagawa",
    title_ko: "가나가와 앞바다의 파도",
    artist: "Katsushika Hokusai",
    artist_ko: "가쓰시카 호쿠사이",
    year_text: "1831",
    movement: "Ukiyo-e",
    period: "19th century",
    medium: "Woodblock print",
    museum: "Tokyo National Museum",
    country: "Japan",
  }),
  withImage("red-fuji", {
    title: "Fine Wind, Clear Morning",
    title_ko: "청명한 날의 남풍",
    artist: "Katsushika Hokusai",
    artist_ko: "가쓰시카 호쿠사이",
    year_text: "1831",
    movement: "Ukiyo-e",
    period: "19th century",
    medium: "Woodblock print",
    museum: "Tokyo National Museum",
    country: "Japan",
  }),
  withImage("hokusai-extra", {
    title: "Thunderstorm Beneath the Summit",
    artist: "Katsushika Hokusai",
    artist_ko: "가쓰시카 호쿠사이",
    year_text: "1831",
    movement: "Ukiyo-e",
    period: "19th century",
    medium: "Woodblock print",
    country: "Japan",
  }),
  withImage("utamaro", {
    title: "Three Beauties of the Present Day",
    artist: "Kitagawa Utamaro",
    artist_ko: "기타가와 우타마로",
    year_text: "1793",
    movement: "Ukiyo-e",
    period: "18th century",
    medium: "Woodblock print",
    country: "Japan",
  }),
  withImage("chinese-ink", {
    title: "Travelers Among Mountains and Streams",
    artist: "Fan Kuan",
    artist_ko: "범관",
    year_text: "1000",
    movement: "Song painting",
    period: "11th century",
    medium: "Ink on silk",
    museum: "National Palace Museum",
    country: "China",
  }),
  withImage("chinese-porcelain", {
    title: "Blue-and-white porcelain vase",
    artist: "Unknown",
    year_text: "1700",
    movement: "Qing dynasty",
    period: "18th century",
    medium: "Porcelain",
    museum: "Shanghai Museum",
    country: "China",
  }),
  withImage("bronze-ding", {
    title: "Ritual bronze ding",
    artist: "Unknown Shang workshop",
    year_text: "1200 BCE",
    movement: "Shang bronze",
    period: "Ancient",
    medium: "Bronze",
    country: "China",
  }),
  withImage("goryeo-celadon", {
    title: "Celadon maebyeong",
    title_ko: "청자 매병",
    artist: "Unknown Goryeo potter",
    artist_ko: "고려 도공",
    year_text: "1200",
    movement: "Goryeo celadon",
    period: "Goryeo",
    medium: "Celadon stoneware",
    museum: "국립중앙박물관",
    country: "대한민국",
  }),
  withImage("joseon-porcelain", {
    title: "White porcelain jar",
    title_ko: "백자 항아리",
    artist: "Unknown Joseon potter",
    artist_ko: "조선 도공",
    year_text: "1700",
    movement: "Joseon porcelain",
    period: "Joseon",
    medium: "White porcelain",
    museum: "국립중앙박물관",
    country: "대한민국",
  }),
  withImage("mmca-whanki", {
    title: "Where, in What Form, Shall We Meet Again",
    title_ko: "어디서 무엇이 되어 다시 만나랴",
    artist: "Kim Whanki",
    artist_ko: "김환기",
    year_text: "1970",
    movement: "Abstract",
    period: "20th century",
    medium: "Oil on canvas",
    museum: "국립현대미술관",
    country: "대한민국",
    external_source: "mmca",
  }),
  withImage("mmca-park", {
    title: "Ecriture",
    title_ko: "묘법",
    artist: "Park Seo-Bo",
    artist_ko: "박서보",
    year_text: "1977",
    movement: "Dansaekhwa",
    period: "20th century",
    medium: "Oil on canvas",
    museum: "국립현대미술관",
    country: "대한민국",
    external_source: "mmca",
  }),
  withImage("korean-ink", {
    title: "Landscape",
    title_ko: "산수도",
    artist: "Jeong Seon",
    artist_ko: "정선",
    year_text: "1730",
    movement: "True-view landscape",
    period: "Joseon",
    medium: "Ink on paper",
    museum: "리움",
    country: "대한민국",
  }),
  withImage("korean-sculpture", {
    title: "Gilt-bronze Buddha",
    title_ko: "금동불",
    artist: "Unknown Silla sculptor",
    year_text: "700",
    movement: "Buddhist sculpture",
    period: "Ancient",
    medium: "Gilt bronze sculpture",
    museum: "국립중앙박물관",
    country: "대한민국",
  }),
  withImage("venus", {
    title: "Venus de Milo",
    title_ko: "밀로의 비너스",
    artist: "Unknown (ancient Greek)",
    year_text: "100 BCE",
    movement: "Hellenistic",
    period: "Ancient",
    medium: "Marble sculpture",
    museum: "Musée du Louvre",
    country: "Greece",
  }),
  withImage("nike", {
    title: "Winged Victory of Samothrace",
    title_ko: "사모트라케의 니케",
    artist: "Unknown (ancient Greek sculptor)",
    year_text: "190 BCE",
    movement: "Hellenistic",
    period: "Ancient",
    medium: "Marble sculpture",
    museum: "Musée du Louvre",
    country: "Greece",
  }),
  withImage("thinker", {
    title: "The Thinker",
    title_ko: "생각하는 사람",
    artist: "Auguste Rodin",
    artist_ko: "오귀스트 로댕",
    year_text: "1904",
    movement: "Sculpture",
    period: "20th century",
    medium: "Bronze sculpture",
    museum: "Musée Rodin",
    country: "France",
  }),
  withImage("david", {
    title: "David",
    title_ko: "다비드",
    artist: "Michelangelo",
    artist_ko: "미켈란젤로",
    year_text: "1504",
    movement: "Renaissance",
    period: "16th century",
    medium: "Marble sculpture",
    museum: "Galleria dell'Accademia",
    country: "Italy",
  }),
  withImage("icon", {
    title: "Virgin and Child",
    artist: "Unknown Byzantine painter",
    year_text: "1300",
    movement: "Byzantine",
    period: "Medieval",
    medium: "Tempera on panel",
    country: "Greece",
  }),
  withImage("photo", {
    title: "The Pond—Moonlight",
    artist: "Edward Steichen",
    year_text: "1904",
    movement: "Pictorialism",
    period: "20th century",
    medium: "Photograph",
    country: "United States",
  }),
  withImage("kahlo", {
    title: "The Two Fridas",
    title_ko: "두 프리다",
    artist: "Frida Kahlo",
    artist_ko: "프리다 칼로",
    year_text: "1939",
    movement: "Surrealism",
    period: "20th century",
    medium: "Oil on canvas",
    country: "Mexico",
  }),
  withImage("warhol", {
    title: "Marilyn Diptych",
    artist: "Andy Warhol",
    artist_ko: "앤디 워홀",
    year_text: "1962",
    movement: "Pop Art",
    period: "20th century",
    medium: "Acrylic on canvas",
    country: "United States",
  }),
  withImage("mondrian", {
    title: "Composition with Red, Blue and Yellow",
    artist: "Piet Mondrian",
    artist_ko: "피트 몬드리안",
    year_text: "1930",
    movement: "De Stijl",
    period: "20th century",
    medium: "Oil on canvas",
    country: "Netherlands",
  }),
  withImage("bosch", {
    title: "The Garden of Earthly Delights",
    artist: "Hieronymus Bosch",
    year_text: "1500",
    movement: "Northern Renaissance",
    period: "16th century",
    medium: "Oil on panel",
    country: "Netherlands",
  }),
];

const pool = pickTasteStarterPool(catalog);
const poolIds = new Set(pool.map((item) => item.id));
const artistCounts = new Map<string, number>();
for (const item of pool) {
  const key = starterArtistKey(item);
  artistCounts.set(key, (artistCounts.get(key) ?? 0) + 1);
}

check(
  "pool stays within 18–24",
  pool.length >= TASTE_STARTER_POOL_MIN && pool.length <= TASTE_STARTER_POOL_MAX,
  `${pool.length}`,
);

check(
  "every starter work has an image",
  pool.every((item) => Boolean(item.image_url?.trim())),
);

check("broken image rows are excluded", !poolIds.has("starry-broken"));
check(
  "html collection pages are not starter eligible",
  !isTasteStarterEligible(
    artwork({
      id: "html-page",
      title: "남향집",
      image_url:
        "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=79&ccbaAsno=0005360000000&ccbaCtcd=31",
    }),
  ),
);

check(
  "exact duplicate of Starry Night is collapsed",
  Number(poolIds.has("starry-night")) + Number(poolIds.has("starry-night-copy")) <= 1,
);

check(
  "no more than two works per artist",
  [...artistCounts.values()].every((count) => count <= TASTE_STARTER_MAX_PER_ARTIST),
  `max=${Math.max(0, ...artistCounts.values())}`,
);

check(
  "Van Gogh is capped at two works",
  (artistCounts.get(starterArtistKey(catalog[1])) ?? 0) <= 2,
);

check(
  "Hokusai is capped at two works",
  (artistCounts.get(starterArtistKey(catalog.find((item) => item.id === "great-wave")!)) ?? 0) <= 2,
);

const regions = new Set(pool.map(starterRegion));
check(
  "pool includes Korean, East Asian, and Western works",
  regions.has("korean") && regions.has("east_asian") && regions.has("western"),
  [...regions].join(","),
);

const mediums = new Set(pool.map(starterMedium));
check(
  "pool mixes painting with ceramic or object",
  mediums.has("painting") && (mediums.has("ceramic") || mediums.has("object")),
  [...mediums].join(","),
);

check("pool is deterministic", sameIds(pool, pickTasteStarterPool(catalog)));

const selected = normalizeTasteStarterSelectionIds(
  ["starry-night", "starry-night", " missing ", ...pool.slice(0, 12).map((item) => item.id)],
  poolIds,
);
check(
  "selection caps at 10 unique pool ids",
  selected.length === TASTE_STARTER_MAX_SELECTIONS &&
    selected.length === new Set(selected).size &&
    selected.every((id) => poolIds.has(id)),
  `${selected.length}`,
);

check(
  "selection below 5 is allowed by the normalizer",
  normalizeTasteStarterSelectionIds(pool.slice(0, 3).map((item) => item.id), poolIds)
    .length === 3,
);

check(
  "save threshold stays at 5 without forcing exactly 5",
  TASTE_STARTER_MIN_SELECTIONS === 5 && TASTE_STARTER_MAX_SELECTIONS === 10,
);

const failed = tests.filter((test) => !test.ok);
if (failed.length > 0) {
  console.error(`\n${failed.length} failed`);
  process.exit(1);
}

console.log(`\n${tests.length} passed`);

function sameIds(left: Artwork[], right: Artwork[]): boolean {
  if (left.length !== right.length) {
    return false;
  }
  return left.every((item, index) => item.id === right[index]?.id);
}
