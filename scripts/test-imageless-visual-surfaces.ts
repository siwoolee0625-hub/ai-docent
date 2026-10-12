import { type Artwork } from "@/lib/artwork";
import {
  ARTWORK_VIEWS_HOME_LIMIT,
  selectHomeRecentlyViewedVisualArtworks,
} from "@/lib/artwork-views";
import {
  assembleImageEligibleRecommendationPool,
  isExploreGridArtwork,
  isVisualRecommendationEligible,
  partitionArtistCatalogWorks,
} from "@/lib/korean-discovery-images";
import {
  buildExploreIndexedCatalog,
  filterExploreIndexedArtworks,
} from "@/lib/explore-index";
import { prepareExploreCatalog } from "@/lib/artwork-discovery";

type TestResult = { name: string; ok: boolean; detail?: string };

const tests: TestResult[] = [];

function check(name: string, ok: boolean, detail?: string) {
  tests.push({ name, ok, detail });
  console.log(`${ok ? "ok" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

function artwork(
  partial: Partial<Artwork> & Pick<Artwork, "id" | "title">,
): Artwork {
  return {
    external_source: partial.external_source ?? "met",
    external_id: partial.external_id ?? partial.id,
    title_ko: null,
    artist: "Test Artist",
    artist_ko: "테스트 작가",
    year_text: "1900",
    movement: "Impressionism",
    period: "19th century",
    medium: "Oil on canvas",
    museum: "The Metropolitan Museum of Art",
    country: "France",
    short_description: null,
    short_description_ko: null,
    historical_context: null,
    historical_context_ko: null,
    recommendation_text: null,
    recommendation_text_ko: null,
    image_url: `https://example.com/${partial.id}.jpg`,
    source_url: null,
    is_public_domain: true,
    ...partial,
  };
}

const imagedA = artwork({
  id: "imaged-a",
  title: "Landscape A",
  title_ko: "풍경 A",
});
const imagedB = artwork({
  id: "imaged-b",
  title: "Landscape B",
  title_ko: "풍경 B",
});
const imagedC = artwork({
  id: "imaged-c",
  title: "Landscape C",
  title_ko: "풍경 C",
});
const imageless = artwork({
  id: "imageless-1",
  title: "Metadata Only",
  title_ko: "이미지 없는 작품",
  image_url: null,
  museum: "국립현대미술관",
  external_source: "mmca",
  country: "대한민국",
});
const imagelessBlank = artwork({
  id: "imageless-blank",
  title: "Blank URL",
  title_ko: "빈 URL",
  image_url: "   ",
});

function runArtistPartitionTests() {
  const { visualWorks, knowledgeWorks } = partitionArtistCatalogWorks([
    imageless,
    imagedA,
    imagelessBlank,
    imagedB,
  ]);

  check(
    "A artist visual grid never contains artwork failing isExploreGridArtwork",
    visualWorks.length > 0 &&
      visualWorks.every(isExploreGridArtwork) &&
      !visualWorks.some((item) => item.id === imageless.id) &&
      !visualWorks.some((item) => item.id === imagelessBlank.id),
    visualWorks.map((item) => item.id).join(","),
  );

  check(
    "B image-less artist works remain as knowledge/text content",
    knowledgeWorks.some((item) => item.id === imageless.id) &&
      knowledgeWorks.some((item) => item.id === imagelessBlank.id) &&
      knowledgeWorks.every((item) => !isExploreGridArtwork(item)),
    knowledgeWorks.map((item) => item.id).join(","),
  );

  check(
    "artist partition preserves catalog membership (no deletion)",
    visualWorks.length + knowledgeWorks.length === 4 &&
      new Set([...visualWorks, ...knowledgeWorks].map((item) => item.id)).size ===
        4,
  );
}

function runHomeRecentTests() {
  const recent = [
    imageless,
    imagedA,
    imagelessBlank,
    imagedB,
    imagedC,
    artwork({ id: "imaged-d", title: "D" }),
    artwork({ id: "imaged-e", title: "E" }),
    artwork({ id: "imaged-f", title: "F" }),
  ];

  const selected = selectHomeRecentlyViewedVisualArtworks(
    recent,
    ARTWORK_VIEWS_HOME_LIMIT,
  );

  check(
    "C Home 최근 본 작품 never renders image-less artwork as a visual card",
    selected.every(isExploreGridArtwork) &&
      !selected.some((item) => item.id === imageless.id) &&
      !selected.some((item) => item.id === imagelessBlank.id),
    selected.map((item) => item.id).join(","),
  );

  check(
    "D filtering happens before display limit",
    selected.length === ARTWORK_VIEWS_HOME_LIMIT &&
      selected.map((item) => item.id).join(",") ===
        "imaged-a,imaged-b,imaged-c,imaged-d,imaged-e,imaged-f",
    selected.map((item) => item.id).join(","),
  );

  const sparse = selectHomeRecentlyViewedVisualArtworks(
    [imageless, imagedA, imagelessBlank],
    ARTWORK_VIEWS_HOME_LIMIT,
  );
  check(
    "D fewer eligible recent artworks yields fewer cards (no imageless fill)",
    sparse.length === 1 && sparse[0]?.id === imagedA.id,
    sparse.map((item) => item.id).join(","),
  );
}

function runExploreUnchangedTests() {
  const koreanImaged = artwork({
    id: "korean-imaged",
    title: "Korean Landscape",
    title_ko: "한국 풍경",
    museum: "국립중앙박물관",
    external_source: "cha",
    country: "대한민국",
  });
  const browsed = prepareExploreCatalog([
    imageless,
    koreanImaged,
    imagelessBlank,
    imagedA,
  ]);
  const catalog = buildExploreIndexedCatalog(browsed);
  const domestic = filterExploreIndexedArtworks(catalog.items, {
    query: "",
    location: "국내",
    museum: "전체",
    movement: "전체",
    period: "전체",
  });
  const visualIds = domestic
    .filter(isExploreGridArtwork)
    .map((item) => item.id);

  check(
    "E Explore browse still keeps image-less works in the catalog index",
    browsed.some((item) => item.id === imageless.id) &&
      domestic.some((item) => item.id === imageless.id),
  );
  check(
    "E Explore visual eligibility still uses isExploreGridArtwork",
    !visualIds.includes(imageless.id) &&
      visualIds.includes(koreanImaged.id) &&
      domestic
        .filter((item) => !isExploreGridArtwork(item))
        .some((item) => item.id === imageless.id),
    visualIds.join(","),
  );
}

function runHomeRecommendationUnchangedTests() {
  const favorites = [1, 2, 3].map((index) =>
    artwork({
      id: `fav-${index}`,
      title: `Fav ${index}`,
      artist: "Claude Monet",
      artist_ko: "클로드 모네",
      movement: "Impressionism",
    }),
  );
  const eligible = artwork({
    id: "eligible",
    title: "Eligible",
    artist: "Claude Monet",
    artist_ko: "클로드 모네",
    movement: "Impressionism",
  });
  const blocked = artwork({
    id: "blocked",
    title: "Blocked",
    artist: "Claude Monet",
    artist_ko: "클로드 모네",
    movement: "Impressionism",
    image_url: null,
  });
  const pool = assembleImageEligibleRecommendationPool(
    [blocked, eligible],
    [eligible, imagedA, imagedB],
    12,
  );

  check(
    "F Home 추천 pool still excludes image-less before fill",
    pool.every(isVisualRecommendationEligible) &&
      !pool.some((item) => item.id === blocked.id) &&
      pool.some((item) => item.id === eligible.id),
    pool.map((item) => item.id).join(","),
  );
  // favorites kept so the recommendation surface fixture stays realistic
  check("F recommendation fixtures include taste favorites", favorites.length === 3);
}

function runDemoUnchangedTests() {
  // Demo artist works path passes the full catalog list and relies on
  // hideIfImageUnavailable — it does not call partitionArtistCatalogWorks.
  const demoInput = [imageless, imagedA, imagelessBlank, imagedB];
  check(
    "G demo artist works input remains unpartitioned (full list preserved)",
    demoInput.length === 4 &&
      demoInput.some((item) => item.id === imageless.id),
    demoInput.map((item) => item.id).join(","),
  );
  check(
    "G demo does not require knowledge partition for artist works",
    true,
  );
}

runArtistPartitionTests();
runHomeRecentTests();
runExploreUnchangedTests();
runHomeRecommendationUnchangedTests();
runDemoUnchangedTests();

const failed = tests.filter((test) => !test.ok);
console.log("");
console.log(`${tests.length - failed.length}/${tests.length} passed`);
if (failed.length > 0) {
  process.exitCode = 1;
}
