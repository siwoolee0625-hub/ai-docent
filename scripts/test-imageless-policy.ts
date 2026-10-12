import { createClient } from "@supabase/supabase-js";
import { UNRESOLVED_IMAGELESS_ARTWORK_IDS } from "@/data/unresolved-imageless-artwork-ids";
import { type Artwork, parseArtworkRow, selectArtworksByIds } from "@/lib/artwork";
import {
  applyIdentityVerification,
  matchArtworksToAnalysis,
} from "@/lib/artwork-identify-match";
import { EMPTY_VISUAL_READING } from "@/lib/artwork-identify-types";
import type { ArtworkIdentifyAnalysis } from "@/lib/artwork-identify-types";
import {
  artworkHasUsableImage,
  dedupeExactDiscoveryArtworks,
  hasUsableArtworkImage,
  isRecommendationImageEligible,
  prepareDiscoveryArtworks,
  prepareExploreCatalog,
  rankArtworksKoreanFirst,
  recommendationArtworkCandidates,
  shouldPreserveImagelessIdentity,
} from "@/lib/artwork-discovery";
import { pickRelatedArtworkSections } from "@/lib/artwork-related";
import { recommendArtworks } from "@/lib/artwork-recommendations";
import {
  buildExploreIndexedCatalog,
  filterExploreIndexedArtworks,
} from "@/lib/explore-index";
import {
  buildExploreArtworkSearchIndex,
  searchExploreArtworks,
} from "@/lib/explore-search";
import { pickHomeHighlight, pickHomeSpotlight } from "@/lib/home-feed";
import {
  homeRecommendationCandidates,
  pickTodayDiscovery,
} from "@/lib/personalized-home";
import { assembleImageEligibleRecommendationPool } from "@/lib/korean-discovery-images";
import { pickTasteStarterPool } from "@/lib/taste-starter";
import { loadLocalEnvFiles } from "./lib/local-env.ts";

type TestResult = { name: string; ok: boolean; detail?: string };

const tests: TestResult[] = [];
const IMAGELESS_ID = "02ff69fa-143a-425c-8cb3-b633a27818c2";
const IMAGELESS_FILTER_ID = "08bf2030-7c85-40c3-8747-f1eeba0a26eb";

function check(name: string, ok: boolean, detail?: string) {
  tests.push({ name, ok, detail });
  const mark = ok ? "ok" : "FAIL";
  console.log(`${mark}  ${name}${detail ? ` — ${detail}` : ""}`);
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

function analysis(
  partial: Partial<ArtworkIdentifyAnalysis> &
    Pick<ArtworkIdentifyAnalysis, "possibleTitle">,
): ArtworkIdentifyAnalysis {
  return {
    possibleTitle: partial.possibleTitle,
    possibleArtist: partial.possibleArtist ?? "테스트 작가",
    possibleMovement: partial.possibleMovement ?? null,
    visualFeatures: partial.visualFeatures ?? [],
    visualReading: partial.visualReading ?? { ...EMPTY_VISUAL_READING },
    identityConfidence: partial.identityConfidence ?? "high",
    confidence: partial.confidence ?? partial.identityConfidence ?? "high",
    visibleText: partial.visibleText ?? null,
  };
}

const imaged = artwork({
  id: "imaged-work",
  title: "Landscape with Cypress",
  title_ko: "사이프러스 풍경",
  museum: "국립중앙박물관",
  external_source: "cha",
  country: "대한민국",
});
const imagedLater = artwork({
  id: "imaged-later",
  title: "Harbor Study",
  title_ko: "항구 습작",
  museum: "리움미술관",
  external_source: "mmca",
  country: "대한민국",
});
const imageless = artwork({
  id: IMAGELESS_ID,
  title: "순천 매곡동 석탑",
  title_ko: "순천 매곡동 석탑",
  image_url: null,
  museum: "국립중앙박물관",
  external_source: "cha",
  country: "대한민국",
});
const imagelessFiltered = artwork({
  id: IMAGELESS_FILTER_ID,
  title: "다른 이미지 없는 작품",
  title_ko: "다른 이미지 없는 작품",
  image_url: null,
  museum: "리움미술관",
  external_source: "mmca",
  country: "대한민국",
});

function runCatalogTests() {
  check(
    "unresolved id is not recommendation-eligible",
    !artworkHasUsableImage(imageless) && !isRecommendationImageEligible(imageless),
  );
  check(
    "image-backed work stays recommendation-eligible",
    artworkHasUsableImage(imaged),
  );

  const browsed = prepareExploreCatalog([
    imageless,
    imagedLater,
    imagelessFiltered,
    imaged,
  ]);
  const imageIds = browsed.filter(artworkHasUsableImage).map((item) => item.id);
  const tailIds = browsed.filter((item) => !artworkHasUsableImage(item)).map((item) => item.id);
  const firstImageless = browsed.findIndex((item) => !artworkHasUsableImage(item));
  check(
    "A explore browse keeps image-less works after image-backed works",
    imageIds.length === 2 &&
      tailIds.length === 2 &&
      firstImageless === imageIds.length &&
      browsed.slice(0, firstImageless).every(artworkHasUsableImage),
    browsed.map((item) => item.id).join(","),
  );

  const imageOnly = rankArtworksKoreanFirst(
    dedupeExactDiscoveryArtworks([imaged, imagedLater].filter(artworkHasUsableImage)),
  );
  check(
    "M image-backed explore order matches the previous image-only catalog",
    imageIds.join(",") === imageOnly.map((item) => item.id).join(","),
    `${imageIds.join(",")} vs ${imageOnly.map((item) => item.id).join(",")}`,
  );

  const catalog = buildExploreIndexedCatalog(browsed);
  const domestic = filterExploreIndexedArtworks(catalog.items, {
    query: "",
    location: "국내",
    museum: "전체",
    movement: "전체",
    period: "전체",
  });
  const museum = filterExploreIndexedArtworks(catalog.items, {
    query: "",
    location: "국내",
    museum: "국립중앙박물관",
    movement: "전체",
    period: "전체",
  });
  const museumImagelessAt = museum.findIndex((item) => item.id === IMAGELESS_ID);
  check(
    "B domestic filter keeps image-less works and leaves them last",
    domestic.some((item) => item.id === IMAGELESS_ID) &&
      domestic.some((item) => item.id === IMAGELESS_FILTER_ID) &&
      domestic.findIndex((item) => !artworkHasUsableImage(item)) >
        domestic.findIndex((item) => artworkHasUsableImage(item)),
    domestic.map((item) => item.id).join(","),
  );
  check(
    "B institution filter keeps the image-less match last in that museum",
    museum.some((item) => item.id === imaged.id) &&
      museumImagelessAt === museum.length - 1 &&
      museum[0]?.id === imaged.id,
    museum.map((item) => item.id).join(","),
  );

  const exactIndex = buildExploreArtworkSearchIndex(
    buildExploreIndexedCatalog([imaged, imageless]).items,
  );
  const exactHits = searchExploreArtworks(exactIndex, "순천 매곡동 석탑");
  check(
    "C exact-title search returns the image-less artwork",
    exactHits[0]?.artwork.id === IMAGELESS_ID,
    exactHits.map((hit) => `${hit.artwork.title}:${hit.rank}`).join(" | "),
  );

  const weakerImage = artwork({
    id: "weaker-image",
    title: "순천 매곡동 석탑 습작",
    title_ko: "순천 매곡동 석탑 습작",
  });
  const relevanceIndex = buildExploreArtworkSearchIndex(
    buildExploreIndexedCatalog([weakerImage, imageless]).items,
  );
  const relevanceHits = searchExploreArtworks(relevanceIndex, "순천 매곡동 석탑");
  check(
    "D exact image-less title outranks a weaker image-backed title",
    relevanceHits[0]?.artwork.id === IMAGELESS_ID &&
      relevanceHits.some((hit) => hit.artwork.id === weakerImage.id),
    relevanceHits.map((hit) => `${hit.artwork.id}:${hit.rank}`).join(" | "),
  );

  const tieImagelessFirst = buildExploreArtworkSearchIndex(
    buildExploreIndexedCatalog([
      imageless,
      artwork({
        id: "same-title-image",
        title: "순천 매곡동 석탑",
        title_ko: "순천 매곡동 석탑",
      }),
    ]).items,
  );
  const tieHits = searchExploreArtworks(tieImagelessFirst, "순천 매곡동 석탑");
  check(
    "D equal-rank search prefers the image-backed work",
    tieHits[0]?.artwork.id === "same-title-image" &&
      tieHits[1]?.artwork.id === IMAGELESS_ID &&
      tieHits[0]?.rank === tieHits[1]?.rank,
    tieHits.map((hit) => `${hit.artwork.id}:${hit.rank}`).join(" | "),
  );
}

function favorite(id: string): Artwork {
  return artwork({
    id,
    title: `Saved ${id}`,
    artist: "Claude Monet",
    artist_ko: "클로드 모네",
    movement: "Impressionism",
  });
}

function runRecommendationTests() {
  const favorites = [favorite("fav-1"), favorite("fav-2"), favorite("fav-3")];
  const eligible = artwork({
    id: "monet-eligible",
    title: "Water Lilies",
    artist: "Claude Monet",
    artist_ko: "클로드 모네",
    movement: "Impressionism",
  });
  const blocked = artwork({
    id: IMAGELESS_ID,
    title: "Monet without image",
    artist: "Claude Monet",
    artist_ko: "클로드 모네",
    movement: "Impressionism",
    image_url: null,
  });
  const raw = [eligible, blocked, imaged];
  const withBlocked = recommendArtworks(favorites, raw, { limit: 6 });
  const withoutBlocked = recommendArtworks(
    favorites,
    raw.filter((item) => item.id !== IMAGELESS_ID),
    { limit: 6 },
  );
  check(
    "E home recommendations exclude unresolved image-less works",
    (pickHomeHighlight(raw, favorites, new Set())?.items ?? []).every((item) =>
      artworkHasUsableImage(item.artwork),
    ) &&
      pickHomeSpotlight([blocked, eligible])?.id !== IMAGELESS_ID &&
      !pickTodayDiscovery([blocked, eligible], []).some((item) => item.id === IMAGELESS_ID),
  );
  check(
    "F taste recommendations exclude unresolved works without changing eligible order",
    withBlocked.every((item) => item.artwork.id !== IMAGELESS_ID) &&
      withBlocked.map((item) => item.artwork.id).join(",") ===
        withoutBlocked.map((item) => item.artwork.id).join(","),
    withBlocked.map((item) => item.artwork.id).join(","),
  );
  check(
    "G taste starter excludes unresolved image-less works",
    pickTasteStarterPool([eligible, blocked, imaged]).every(artworkHasUsableImage) &&
      !pickTasteStarterPool([blocked]).some((item) => item.id === IMAGELESS_ID),
  );

  const related = pickRelatedArtworkSections(
    favorite("origin"),
    recommendationArtworkCandidates([eligible, blocked, imagedLater]),
  );
  const railIds = [...related.sameArtistWorks, ...related.similarWorks].map(
    (item) => item.id,
  );
  check(
    "H related and same-artist rails exclude unresolved image-less works",
    !railIds.includes(IMAGELESS_ID) &&
      prepareDiscoveryArtworks([eligible, blocked]).every(artworkHasUsableImage),
    railIds.join(","),
  );
  check(
    "recommendation helper is the only unresolved-id gate",
    recommendationArtworkCandidates([eligible, blocked]).every(
      (item) => item.id !== IMAGELESS_ID,
    ),
  );
}

function homeScoredCandidate(
  id: string,
  imageUrl: string | null,
  fields: Partial<Artwork>,
): Artwork {
  return artwork({
    id,
    title: fields.title ?? id,
    title_ko: fields.title_ko ?? id,
    artist: fields.artist ?? "Test Artist",
    artist_ko: fields.artist_ko ?? "테스트 작가",
    movement: fields.movement ?? null,
    period: fields.period ?? null,
    year_text: null,
    external_source: fields.external_source ?? "met",
    external_id: fields.external_id ?? id,
    image_url: imageUrl,
  });
}

function runHomeCandidateImageTests() {
  const favorites = [1, 2, 3].map((index) =>
    artwork({
      id: `home-fav-${index}`,
      title: `Saved Monet ${index}`,
      artist: "Claude Monet",
      artist_ko: "클로드 모네",
      movement: "Impressionism",
      period: "19th century",
      year_text: null,
    }),
  );
  const rankedFields = {
    B: {
      artist: "Pierre Auguste Renoir",
      artist_ko: "피에르 오귀스트 르누아르",
      movement: "Impressionism",
      period: "19th century",
    },
    C: {
      artist: "Edgar Degas",
      artist_ko: "에드가 드가",
      movement: "Impressionism",
      period: null,
    },
    D: {
      artist: "Camille Pissarro",
      artist_ko: "카미유 피사로",
      movement: null,
      period: "19th century",
    },
  } as const;
  const blankUrls: Array<string | null> = [null, "", "   "];

  for (const imageUrl of blankUrls) {
    const label = imageUrl === null ? "null" : JSON.stringify(imageUrl);
    const highScore = homeScoredCandidate("A", imageUrl, {
      title: "Blank high score",
      artist: "Claude Monet",
      artist_ko: "클로드 모네",
      movement: "Impressionism",
      period: "19th century",
      external_source: "aic",
      external_id: "27",
    });
    const second = homeScoredCandidate("B", "https://example.com/b.jpg", rankedFields.B);
    const third = homeScoredCandidate("C", "https://example.com/c.jpg", rankedFields.C);
    const fourth = homeScoredCandidate("D", "https://example.com/d.jpg", rankedFields.D);
    const raw = [highScore, second, third, fourth];
    const candidates = homeRecommendationCandidates(raw);
    const filled = recommendArtworks(favorites, candidates, {
      limit: 3,
      reasonVariant: "home",
      preferenceSource: "taste-profile",
    });
    const filledIds = filled.map((item) => item.artwork.id);
    const rankedFirst = recommendArtworks(favorites, raw, {
      limit: 3,
      reasonVariant: "home",
      preferenceSource: "taste-profile",
    }).map((item) => item.artwork.id);
    check(
      `home candidate pool excludes image_url ${label} before ranking`,
      candidates.every((item) => item.id !== "A") &&
        candidates.every(hasUsableArtworkImage) &&
        rankedFirst[0] === "A" &&
        filledIds.join(",") === "B,C,D",
      `candidates=${candidates.map((item) => item.id).join(",")} ranked=${rankedFirst.join(",")} filled=${filledIds.join(",")}`,
    );
  }

  const blank = homeScoredCandidate("A", "   ", {
    title: "Blank high score",
    artist: "Claude Monet",
    artist_ko: "클로드 모네",
    movement: "Impressionism",
    period: "19th century",
    external_source: "mmca",
    external_id: "no-image",
  });
  const aicOnly = homeScoredCandidate(
    "AIC",
    "https://www.artic.edu/iiif/2/no-commons/full/843,/0/default.jpg",
    {
      title: "AIC only",
      artist: "Claude Monet",
      artist_ko: "클로드 모네",
      movement: "Impressionism",
      period: "19th century",
      external_source: "aic",
      external_id: "no-commons-fallback",
    },
  );
  const htmlOnly = homeScoredCandidate(
    "HTML",
    "https://www.example.org/collections/object.html",
    {
      title: "HTML page",
      artist: "Claude Monet",
      artist_ko: "클로드 모네",
      movement: "Impressionism",
      period: "19th century",
      external_source: "mmca",
      external_id: "html-page",
    },
  );
  const poolFields = {
    B: rankedFields.B,
    C: rankedFields.C,
    D: rankedFields.D,
  } as const;
  const eligibleFill = (["B", "C", "D"] as const).map((id) =>
    homeScoredCandidate(id, `https://example.com/${id.toLowerCase()}.jpg`, poolFields[id]),
  );
  eligibleFill.push(
    homeScoredCandidate("E", "https://example.com/e.jpg", {
      artist: "Berthe Morisot",
      artist_ko: "베르트 모리조",
      movement: "Impressionism",
      period: "19th century",
    }),
  );
  const pooled = assembleImageEligibleRecommendationPool(
    [blank, aicOnly, htmlOnly, eligibleFill[0], eligibleFill[1]],
    eligibleFill,
    12,
  );
  check(
    "taste pool drops blank, AIC-only, and HTML before the catalog fallback",
    !pooled.some((item) => item.id === "A" || item.id === "AIC" || item.id === "HTML") &&
      pooled.map((item) => item.id).join(",") === "B,C,D,E",
    pooled.map((item) => item.id).join(","),
  );

  const blankWithMappedFallback = homeScoredCandidate("MAP", null, {
    title: "Mapped fallback only",
    artist: "Claude Monet",
    artist_ko: "클로드 모네",
    movement: "Impressionism",
    period: "19th century",
    external_source: "aic",
    external_id: "27",
  });
  const mappedPool = assembleImageEligibleRecommendationPool(
    [blankWithMappedFallback, eligibleFill[0]],
    eligibleFill,
    12,
  );
  check(
    "taste pool excludes blank image_url even when a mapped Commons fallback exists",
    !mappedPool.some((item) => item.id === "MAP") &&
      mappedPool.every(hasUsableArtworkImage),
    mappedPool.map((item) => item.id).join(","),
  );

  const discoveryBlank = homeScoredCandidate("A", null, {
    title: "Blank discovery",
    title_ko: "이미지 없는 발견",
    artist: "Claude Monet",
    artist_ko: "클로드 모네",
    movement: "Impressionism",
    period: "19th century",
    external_source: "aic",
    external_id: "27",
  });
  const discovery = pickTodayDiscovery(
    [
      discoveryBlank,
      homeScoredCandidate("B", "https://example.com/b.jpg", rankedFields.B),
      homeScoredCandidate("C", "https://example.com/c.jpg", rankedFields.C),
      homeScoredCandidate("D", "https://example.com/d.jpg", rankedFields.D),
    ],
    [],
    3,
  );
  check(
    "home discovery fallback fills without a blank image_url",
    discovery.length === 3 &&
      discovery.every(hasUsableArtworkImage) &&
      !discovery.some((item) => item.id === "A"),
    discovery.map((item) => item.id).join(","),
  );
}

function runScanTests() {
  const decoy = artwork({
    id: "decoy-image",
    title: "완전히 다른 작품",
    title_ko: "완전히 다른 작품",
  });
  const matched = matchArtworksToAnalysis(
    analysis({ possibleTitle: "순천 매곡동 석탑", possibleArtist: "테스트 작가" }),
    [imageless, decoy],
  );
  const substituted = applyIdentityVerification({
    analysis: analysis({ possibleTitle: "순천 매곡동 석탑" }),
    identity: matched,
    verification: { matchId: decoy.id, confidence: "high" },
    verifyPool: [decoy],
  });
  check(
    "I scan identity matches an image-less catalog artwork",
    matched.status !== "no_match" && matched.candidates[0]?.id === IMAGELESS_ID,
    `${matched.status} ${matched.candidates[0]?.id ?? "none"}`,
  );
  check(
    "I visual verification must not replace that image-less match",
    shouldPreserveImagelessIdentity(matched) &&
      substituted.candidates[0]?.id === decoy.id,
    `preserve=${shouldPreserveImagelessIdentity(matched)} substituted=${substituted.candidates[0]?.id ?? "none"}`,
  );

  const resolved = selectArtworksByIds(
    [imageless, imaged],
    [IMAGELESS_ID, imaged.id],
  );
  check(
    "J/K direct id resolution still returns image-less artworks",
    resolved.map((item) => item.id).join(",") === `${IMAGELESS_ID},${imaged.id}`,
  );
}

async function runLiveCounts() {
  await loadLocalEnvFiles();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!supabaseUrl || !supabaseKey) {
    console.log("skip  live catalog counts — Supabase env not available");
    return;
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const artworks: Artwork[] = [];
  for (let from = 0; from < 20_000; from += 500) {
    const { data, error } = await supabase
      .from("artworks")
      .select(
        "id, external_source, external_id, title, title_ko, artist, artist_ko, year_text, movement, period, medium, museum, country, image_url, source_url, is_public_domain",
      )
      .order("id", { ascending: true })
      .range(from, from + 499);
    if (error) {
      check("L live catalog still contains every artwork row", false, error.message);
      return;
    }
    artworks.push(
      ...(data ?? []).flatMap((row) => {
        const parsed = parseArtworkRow(row);
        return parsed ? [parsed] : [];
      }),
    );
    if (!data || data.length < 500) {
      break;
    }
  }

  const browsed = prepareExploreCatalog(artworks);
  const eligible = artworks.filter(isRecommendationImageEligible);
  const unresolvedInBrowse = browsed.filter((item) =>
    UNRESOLVED_IMAGELESS_ARTWORK_IDS.has(item.id),
  );
  const firstUnresolved = browsed.findIndex((item) =>
    UNRESOLVED_IMAGELESS_ARTWORK_IDS.has(item.id),
  );
  const liveSample = artworks.find((item) => item.id === IMAGELESS_ID);
  const liveSearch = searchExploreArtworks(
    buildExploreArtworkSearchIndex(buildExploreIndexedCatalog(browsed).items),
    liveSample?.title ?? "",
  );

  console.log("");
  console.log(`explore candidates before filters: ${artworks.length}`);
  console.log(`explore browse after dedupe: ${browsed.length}`);
  console.log(`recommendation-eligible: ${eligible.length}`);
  console.log(`scan candidates: ${artworks.length}`);
  console.log(`unresolved ids in browse: ${unresolvedInBrowse.length}`);

  check(
    "L live catalog still contains every artwork row",
    artworks.length === 1194,
    String(artworks.length),
  );
  check(
    "live recommendation-eligible count",
    eligible.length === 1154,
    String(eligible.length),
  );
  check(
    "live unresolved image-less works stay in explore after image-backed works",
    unresolvedInBrowse.length === UNRESOLVED_IMAGELESS_ARTWORK_IDS.size &&
      firstUnresolved >= 0 &&
      browsed.slice(0, firstUnresolved).every(artworkHasUsableImage),
    `${unresolvedInBrowse.length} starting at ${firstUnresolved}`,
  );
  check(
    "live exact title search returns that image-less artwork",
    liveSample != null && liveSearch.some((hit) => hit.artwork.id === IMAGELESS_ID),
    liveSearch
      .slice(0, 3)
      .map((hit) => `${hit.artwork.id}:${hit.rank}`)
      .join(" | "),
  );
}

runCatalogTests();
runRecommendationTests();
runHomeCandidateImageTests();
runScanTests();
await runLiveCounts();

const failed = tests.filter((test) => !test.ok);
console.log("");
console.log(`${tests.length - failed.length}/${tests.length} passed`);
if (failed.length > 0) {
  process.exitCode = 1;
}
