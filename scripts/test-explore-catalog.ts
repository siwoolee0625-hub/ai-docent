import { type Artwork } from "@/lib/artwork";
import {
  artworkHasUsableImage,
  artworkMatchesExploreQuery,
  dedupeExactDiscoveryArtworks,
  groupExactDiscoveryDuplicates,
  prepareDiscoveryArtworks,
} from "@/lib/artwork-discovery";
import {
  buildExploreIndexedCatalog,
  filterExploreIndexedArtworks,
  filterExploreIndexedArtworksByScope,
} from "@/lib/explore-index";
import {
  buildMuseumRegionByName,
  classifyArtworkMuseumRegion,
} from "@/lib/museum-region";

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

const COMMONS_CUP =
  "https://commons.wikimedia.org/wiki/Special:FilePath/Klokvormige%20kop%20met%20het%20portret%20van%20Lieve%20Geelvinck%2C%20AK-NM-13438-B.jpg?width=1280";
const COMMONS_MONDRIAN =
  "https://commons.wikimedia.org/wiki/Special:FilePath/Composition%20no.%20III%20with%20red%2C%20yellow%2C%20and%20blue%20by%20Piet%20Mondrian.jpg?width=1280";
const COMMONS_MONA =
  "https://commons.wikimedia.org/wiki/Special:FilePath/Mona%20Lisa%2C%20by%20Leonardo%20da%20Vinci.jpg?width=1280";

const grandeJatte = artwork({
  id: "jatte-final",
  title: "A Sunday on La Grande Jatte — 1884",
  title_ko: "그랑자트 섬의 일요일 오후",
  artist: "Georges Seurat",
  artist_ko: "조르주 쇠라",
  year_text: "1884",
  museum: "Art Institute of Chicago",
  external_source: "aic",
  external_id: "27992",
  image_url: "https://www.artic.edu/iiif/2/jatte/full/400,/0/default.jpg",
});

const grandeJatteSketch = artwork({
  id: "jatte-sketch",
  title: 'Oil Sketch for "A Sunday on La Grande Jatte — 1884"',
  title_ko: "그랑자트 섬의 일요일 오후를 위한 유화 습작",
  artist: "Georges Seurat",
  artist_ko: "조르주 쇠라",
  year_text: "1884",
  museum: "Art Institute of Chicago",
  external_source: "aic",
  external_id: "65819",
  image_url: "https://www.artic.edu/iiif/2/sketch/full/400,/0/default.jpg",
});

function runDedupeTests() {
  const rijksCupA = artwork({
    id: "cup-a",
    title: "Bell-shaped cup and saucer with a portrait of Lieve Geelvinck",
    artist: "Unknown",
    year_text: "1760",
    museum: "Rijksmuseum",
    external_source: "rijksmuseum",
    external_id: "AK-NM-13438",
    image_url: COMMONS_CUP,
  });
  const rijksCupB = artwork({
    id: "cup-b",
    title: "Bell-shaped cup and saucer with a portrait of Lieve Geelvinck",
    artist: "Unknown",
    year_text: "1760",
    museum: "Rijksmuseum",
    external_source: "rijksmuseum",
    external_id: "121201",
    image_url: `${COMMONS_CUP}&cache=1`,
  });

  const mondrianA = artwork({
    id: "mondrian-a",
    title: "Composition no. III with red, yellow, and blue",
    artist: "Piet Mondrian",
    year_text: "1927",
    museum: "Rijksmuseum",
    external_source: "rijksmuseum",
    external_id: "SK-C-1752",
    image_url: COMMONS_MONDRIAN,
  });
  const mondrianB = artwork({
    id: "mondrian-b",
    title: "Composition no. III with red, yellow, and blue",
    artist: "Piet Mondrian",
    year_text: "1927",
    museum: "Rijksmuseum",
    external_source: "rijksmuseum",
    external_id: "A 1931",
    image_url: COMMONS_MONDRIAN,
  });

  const standingA = artwork({
    id: "buddha-a",
    title: "Standing Buddha",
    artist: "Unknown",
    year_text: "591",
    museum: "The Cleveland Museum of Art",
    external_source: "cleveland",
    external_id: "144058",
  });
  const standingB = artwork({
    id: "buddha-b",
    title: "Standing Buddha",
    artist: "Unknown",
    year_text: "400s CE",
    museum: "The Cleveland Museum of Art",
    external_source: "cleveland",
    external_id: "123021",
  });

  const waveA = artwork({
    id: "wave-a",
    title:
      'Under the Wave off Kanagawa (Kanagawa oki nami ura), also known as The Great Wave, from the series "Thirty-Six Views of Mount Fuji (Fugaku sanjurokkei)"',
    artist: "Katsushika Hokusai",
    year_text: "1830/33",
    museum: "Art Institute of Chicago",
    external_source: "aic",
    external_id: "89503",
    image_url: "https://www.artic.edu/iiif/2/wave-a/full/400,/0/default.jpg",
  });
  const waveB = artwork({
    id: "wave-b",
    title:
      'Under the Wave off Kanagawa (Kanagawa oki nami ura), also known as The Great Wave, from the series "Thirty-Six Views of Mount Fuji (Fugaku sanjurokkei)"',
    artist: "Katsushika Hokusai",
    year_text: "1830/33",
    museum: "Art Institute of Chicago",
    external_source: "aic",
    external_id: "77333",
    image_url: "https://www.artic.edu/iiif/2/wave-b/full/400,/0/default.jpg",
  });

  const aicRow = artwork({
    id: "aic-row",
    title: "Water Lilies",
    artist: "Claude Monet",
    year_text: "1906",
    museum: "Art Institute of Chicago",
    external_source: "aic",
    external_id: "16568",
  });
  const articRow = artwork({
    id: "artic-row",
    title: "Water Lilies",
    artist: "Claude Monet",
    year_text: "1906",
    museum: "Art Institute of Chicago",
    external_source: "artic",
    external_id: "16568",
  });

  const monaLouvre = artwork({
    id: "mona-a",
    title: "Mona Lisa",
    title_ko: "모나리자",
    artist: "Leonardo da Vinci",
    year_text: "1503",
    museum: "Musée du Louvre",
    external_source: "louvre",
    external_id: "ark-mona",
    image_url: COMMONS_MONA,
  });
  const monaSeed = artwork({
    id: "mona-b",
    title: "La Joconde",
    artist: "Leonardo da Vinci",
    year_text: "1503",
    museum: "Louvre",
    external_source: "louvre",
    external_id: "joconde",
    image_url: COMMONS_MONA,
  });

  const unique = dedupeExactDiscoveryArtworks([
    grandeJatte,
    grandeJatteSketch,
    rijksCupA,
    rijksCupB,
    mondrianA,
    mondrianB,
    standingA,
    standingB,
    waveA,
    waveB,
    aicRow,
    articRow,
    monaLouvre,
    monaSeed,
  ]);
  const ids = new Set(unique.map((row) => row.id));

  check(
    "Grande Jatte painting and oil sketch stay distinct",
    ids.has("jatte-final") && ids.has("jatte-sketch"),
  );
  check(
    "Rijksmuseum inventory vs numeric id with same image collapses",
    ids.has("cup-a") !== ids.has("cup-b") && (ids.has("cup-a") || ids.has("cup-b")),
  );
  check(
    "Mondrian accession aliases with same image collapse",
    ids.has("mondrian-a") !== ids.has("mondrian-b") &&
      (ids.has("mondrian-a") || ids.has("mondrian-b")),
  );
  check(
    "Standing Buddhas with different years stay distinct",
    ids.has("buddha-a") && ids.has("buddha-b"),
  );
  check(
    "Two Great Wave impressions with different AIC ids stay distinct",
    ids.has("wave-a") && ids.has("wave-b"),
  );
  check(
    "AIC vs artic same object id collapses",
    ids.has("aic-row") !== ids.has("artic-row") &&
      (ids.has("aic-row") || ids.has("artic-row")),
  );
  check(
    "Mona Lisa Louvre import vs seed with same image collapses",
    ids.has("mona-a") !== ids.has("mona-b") && (ids.has("mona-a") || ids.has("mona-b")),
  );

  const cupGroup = groupExactDiscoveryDuplicates([rijksCupA, rijksCupB]).find(
    (group) => group.length > 1,
  );
  check("cup duplicate group has two rows", (cupGroup?.length ?? 0) === 2);
}

function runRegionTests() {
  const cleveland = artwork({
    id: "c1",
    title: "The Large Plane Trees",
    artist: "Vincent van Gogh",
    external_source: "cleveland",
    source_url: "https://www.clevelandart.org/art/1947.209",
  });
  const rijks = artwork({
    id: "r1",
    title: "The Night Watch",
    artist: "Rembrandt",
    external_source: "rijksmuseum",
  });
  const mmca = artwork({
    id: "m1",
    title: "어디서 무엇이 되어 다시 만나랴",
    artist: "김환기",
    external_source: "mmca",
  });
  const regionByName = buildMuseumRegionByName([cleveland, rijks, mmca]);

  check(
    "cleveland source without museum is overseas",
    classifyArtworkMuseumRegion(cleveland, regionByName) === "overseas",
  );
  check(
    "rijksmuseum source without museum is overseas",
    classifyArtworkMuseumRegion(rijks, regionByName) === "overseas",
  );
  check(
    "mmca source without museum is domestic",
    classifyArtworkMuseumRegion(mmca, regionByName) === "korea",
  );

  const catalog = buildExploreIndexedCatalog([
    artwork({
      id: "k1",
      title: "호작도",
      artist: "작자 미상",
      museum: "국립중앙박물관",
      external_source: "cha",
    }),
    artwork({
      id: "o1",
      title: "Starry Night",
      artist: "Vincent van Gogh",
      museum: "Museum of Modern Art",
      external_source: "moma",
    }),
    cleveland,
  ]);
  const korea = filterExploreIndexedArtworks(catalog.items, {
    query: "",
    location: "국내",
    museum: "전체",
    movement: "전체",
    period: "전체",
  });
  const overseas = filterExploreIndexedArtworks(catalog.items, {
    query: "",
    location: "해외",
    museum: "전체",
    movement: "전체",
    period: "전체",
  });
  check(
    "국내 plus 해외 covers the unique catalog",
    korea.length + overseas.length === catalog.items.length &&
      catalog.items.every((item) => item.museumRegion !== null),
  );
  const all = filterExploreIndexedArtworksByScope(catalog.items, {
    query: "",
    museumScope: "전체",
    museum: "전체",
    movement: "전체",
    period: "전체",
  });
  check(
    "demo 전체 scope covers the unique catalog",
    all.length === catalog.items.length,
  );
}

function runSearchTests() {
  check(
    "search 습작 still matches the oil sketch",
    artworkMatchesExploreQuery(grandeJatteSketch, "습작"),
  );
  const catalog = buildExploreIndexedCatalog(
    dedupeExactDiscoveryArtworks([grandeJatte, grandeJatteSketch]),
  );
  const hits = filterExploreIndexedArtworks(catalog.items, {
    query: "습작",
    location: "해외",
    museum: "전체",
    movement: "전체",
    period: "전체",
  });
  check(
    "explore search for 습작 returns the study only",
    hits.length === 1 && hits[0]?.id === "jatte-sketch",
  );
}

function runImageEligibilityTests() {
  const htmlPage = artwork({
    id: "html-page",
    title: "남향집",
    image_url:
      "https://www.heritage.go.kr/heri/cul/culSelectDetail.do?ccbaKdcd=79&ccbaAsno=0005360000000&ccbaCtcd=31",
  });
  check(
    "html collection pages are not usable discovery images",
    !artworkHasUsableImage(htmlPage),
  );
  check(
    "prepareDiscoveryArtworks drops image-less works",
    prepareDiscoveryArtworks([grandeJatte, htmlPage]).every(artworkHasUsableImage) &&
      prepareDiscoveryArtworks([grandeJatte, htmlPage]).length === 1,
  );
}

runDedupeTests();
runRegionTests();
runSearchTests();
runImageEligibilityTests();

const failed = tests.filter((test) => !test.ok);
console.log("");
console.log(`${tests.length - failed.length}/${tests.length} passed`);
if (failed.length > 0) {
  process.exitCode = 1;
}
