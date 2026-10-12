import { EMPTY_VISUAL_READING } from "@/lib/artwork-identify-types";
import type { Artwork } from "@/lib/artwork";
import type { ArtworkIdentifyAnalysis } from "@/lib/artwork-identify-types";
import {
  applyIdentityVerification,
  applyInsufficientImageGuard,
  matchArtworksToAnalysis,
  parseShortlist,
  parseVerification,
  scoreIdentityArtwork,
  scoreIdentityCatalog,
} from "@/lib/artwork-identify-match";
import {
  isCanonicalStarryNight,
  oldTitleOnlyPool,
  pickVisualVerifyPool,
  retrieveFromCatalog,
} from "@/lib/artwork-identify-retrieve";
import {
  identifyTextSimilarity,
  lastNameSimilarity,
} from "@/lib/artwork-identify-text";
import {
  famousWorkTitlesForArtist,
  titleIdentityScore,
  titleSearchNeedles,
} from "@/lib/artwork-identify-title";
import {
  objectSearchNeedles,
  pickSimilarCatalogArtworks,
} from "@/lib/artwork-identify-similar";

type TestResult = { name: string; ok: boolean; detail?: string };

const tests: TestResult[] = [];

function artwork(partial: {
  id: string;
  title: string;
  title_ko?: string | null;
  artist?: string | null;
  movement?: string | null;
  medium?: string | null;
  short_description?: string | null;
}): Artwork {
  return {
    id: partial.id,
    external_source: "test",
    external_id: partial.id,
    title: partial.title,
    title_ko: partial.title_ko ?? null,
    artist: partial.artist === undefined ? "Vincent van Gogh" : partial.artist,
    artist_ko: null,
    year_text: null,
    movement: partial.movement === undefined ? "Post-Impressionism" : partial.movement,
    period: null,
    medium: partial.medium ?? "Oil on canvas",
    museum: null,
    country: null,
    short_description: partial.short_description ?? null,
    short_description_ko: null,
    historical_context: null,
    historical_context_ko: null,
    recommendation_text: null,
    recommendation_text_ko: null,
    image_url: `https://example.com/${partial.id}.jpg`,
    source_url: null,
    is_public_domain: true,
  };
}

const starryNight = artwork({
  id: "starry-night",
  title: "The Starry Night",
  title_ko: "별이 빛나는 밤",
  short_description: "A night village under a swirling sky with a cypress.",
});
const wheatField = artwork({
  id: "wheat-field",
  title: "Wheat Field with Cypresses",
  title_ko: "사이프러스가 있는 밀밭",
  short_description: "A sunlit wheat field and green cypresses under clouds.",
});
const sunflowers = artwork({
  id: "sunflowers",
  title: "Sunflowers",
  title_ko: "해바라기",
});
const greatWave = artwork({
  id: "great-wave",
  title:
    'Under the Wave off Kanagawa (Kanagawa oki nami ura), also known as The Great Wave, from the series "Thirty-Six Views of Mount Fuji (Fugaku sanjūrokkei)"',
  title_ko: "가나가와 앞바다의 큰 파도",
  artist: "Katsushika Hokusai",
  movement: "Ukiyo-e",
});
const starryRhone = artwork({
  id: "starry-rhone",
  title: "Starry Night over the Rhône",
  title_ko: "론강의 별이 빛나는 밤",
});
const potatoEaters = artwork({
  id: "potato-eaters",
  title: "The Potato Eaters",
  title_ko: "감자 먹는 사람들",
});

const catalog = [
  starryNight,
  wheatField,
  sunflowers,
  greatWave,
  starryRhone,
  potatoEaters,
];

function analysis(
  partial: Partial<ArtworkIdentifyAnalysis> &
    Pick<ArtworkIdentifyAnalysis, "possibleTitle">,
): ArtworkIdentifyAnalysis {
  const identityConfidence = partial.identityConfidence ?? partial.confidence ?? "high";
  return {
    possibleTitle: partial.possibleTitle,
    possibleArtist: partial.possibleArtist ?? "Vincent van Gogh",
    possibleMovement: partial.possibleMovement ?? "후기인상주의",
    visualFeatures: partial.visualFeatures ?? [
      "소용돌이 붓터치",
      "푸른색과 노란색",
      "사이프러스",
    ],
    visualReading: partial.visualReading ?? { ...EMPTY_VISUAL_READING },
    identityConfidence,
    confidence: identityConfidence,
    objectVisual: partial.objectVisual ?? null,
  };
}

function assert(name: string, ok: boolean, detail?: string) {
  tests.push({ name, ok, detail });
}

function legacyIdentityScore(
  item: Artwork,
  input: ArtworkIdentifyAnalysis,
): { titleScore: number; artistScore: number; total: number; eligible: boolean } {
  const titleScore = Math.max(
    identifyTextSimilarity(input.possibleTitle, item.title),
    identifyTextSimilarity(input.possibleTitle, item.title_ko),
  );
  const artistScore = Math.max(
    identifyTextSimilarity(input.possibleArtist, item.artist),
    identifyTextSimilarity(input.possibleArtist, item.artist_ko),
    lastNameSimilarity(input.possibleArtist, item.artist),
    lastNameSimilarity(input.possibleArtist, item.artist_ko),
  );
  let identityScore = titleScore * 0.52 + artistScore * 0.3 + titleScore * artistScore * 0.18;
  if (titleScore >= 0.82) {
    identityScore = Math.max(identityScore, 0.82 + artistScore * 0.1);
  } else if (titleScore >= 0.6 && artistScore >= 0.74) {
    identityScore = Math.max(identityScore, 0.78);
  }
  const total = Math.min(1, identityScore + 0.1);
  const eligible =
    (titleScore >= 0.52 || artistScore >= 0.68) && total >= 0.46;
  return { titleScore, artistScore, total, eligible };
}

function idsOf(response: { candidates: Artwork[] }): string[] {
  return response.candidates.map((item) => item.id);
}

const starryGuess = analysis({
  possibleTitle: "The Starry Night",
  identityConfidence: "high",
});

const starryNew = scoreIdentityArtwork(starryNight, starryGuess);
const wheatNew = scoreIdentityArtwork(wheatField, starryGuess);
const starryLegacyWrongTitle = legacyIdentityScore(
  wheatField,
  analysis({
    possibleTitle: "Wheat Field with Cypresses",
    identityConfidence: "high",
  }),
);
const starryLegacyCorrect = legacyIdentityScore(starryNight, starryGuess);
const wheatLegacyCorrect = legacyIdentityScore(wheatField, starryGuess);

console.log("Starry Night score comparison");
console.log(
  JSON.stringify(
    {
      why:
        "Old identity treated same-artist (and title+artist boosts) as enough. A first-pass mix-up of The Starry Night with Wheat Field with Cypresses could MATCH the wheat field because both are Van Gogh with swirling blue/yellow brushwork. Artist-only rows could also enter the candidate pool when title retrieval was OR-merged with artist matches.",
      old: {
        starryNight: starryLegacyCorrect,
        wheatFieldGivenStarryTitle: wheatLegacyCorrect,
        wheatFieldGivenWrongTitle: starryLegacyWrongTitle,
      },
      new: {
        starryNight: {
          titleScore: starryNew.titleScore,
          artistScore: starryNew.artistScore,
          total: starryNew.total,
          eligible: starryNew.titleScore >= 0.58,
        },
        wheatFieldGivenStarryTitle: {
          titleScore: wheatNew.titleScore,
          artistScore: wheatNew.artistScore,
          total: wheatNew.total,
          eligible: wheatNew.titleScore >= 0.58,
        },
      },
    },
    null,
    2,
  ),
);

const starryResult = matchArtworksToAnalysis(starryGuess, catalog);
assert(
  "Starry Night photo analysis identifies The Starry Night",
  idsOf(starryResult).includes("starry-night"),
  idsOf(starryResult).join(","),
);
assert(
  "Wheat Field with Cypresses is NOT an identity candidate for Starry Night",
  !idsOf(starryResult).includes("wheat-field"),
  idsOf(starryResult).join(","),
);
assert(
  "Starry Night over the Rhône is not auto-identified as The Starry Night",
  !idsOf(starryResult).includes("starry-rhone"),
  idsOf(starryResult).join(","),
);
assert(
  "Distinct famous Van Gogh titles do not share an identity score",
  titleIdentityScore("The Starry Night", "Starry Night over the Rhône", null) < 0.58,
  String(titleIdentityScore("The Starry Night", "Starry Night over the Rhône", null)),
);

for (const title of ["Starry Night", "The Starry Night", "별이 빛나는 밤"]) {
  const result = matchArtworksToAnalysis(
    analysis({ possibleTitle: title, identityConfidence: "high" }),
    catalog,
  );
  assert(
    `Title variant "${title}" matches Starry Night`,
    idsOf(result)[0] === "starry-night",
    idsOf(result).join(","),
  );
}

const wheatResult = matchArtworksToAnalysis(
  analysis({
    possibleTitle: "Wheat Field with Cypresses",
    identityConfidence: "high",
  }),
  catalog,
);
assert(
  "Wheat Field with Cypresses photo identifies that work",
  idsOf(wheatResult)[0] === "wheat-field",
  idsOf(wheatResult).join(","),
);

const sunflowerResult = matchArtworksToAnalysis(
  analysis({ possibleTitle: "Sunflowers", identityConfidence: "high" }),
  catalog,
);
assert(
  "Sunflowers photo identifies Sunflowers",
  idsOf(sunflowerResult)[0] === "sunflowers",
  idsOf(sunflowerResult).join(","),
);

const waveResult = matchArtworksToAnalysis(
  analysis({
    possibleTitle: "Great Wave",
    possibleArtist: "Katsushika Hokusai",
    possibleMovement: "우키요에",
    identityConfidence: "high",
  }),
  catalog,
);
assert(
  "Great Wave photo identifies Great Wave",
  idsOf(waveResult)[0] === "great-wave",
  idsOf(waveResult).join(","),
);

const styleOnly = matchArtworksToAnalysis(
  analysis({
    possibleTitle: null,
    possibleArtist: "Vincent van Gogh",
    possibleMovement: "후기인상주의",
    visualFeatures: ["소용돌이 붓터치", "푸른색", "노란색"],
    identityConfidence: "low",
  }),
  catalog,
);
assert(
  "Van Gogh-like painting is not auto-identified as a catalog Van Gogh",
  styleOnly.status === "no_match" && styleOnly.candidates.length === 0,
  `${styleOnly.status}:${idsOf(styleOnly).join(",")}`,
);

const wrongTitleIdentity = matchArtworksToAnalysis(
  analysis({
    possibleTitle: "Wheat Field with Cypresses",
    identityConfidence: "high",
  }),
  catalog,
);
const verifiedNone = applyIdentityVerification({
  analysis: wrongTitleIdentity.analysis,
  identity: wrongTitleIdentity,
  verification: { matchId: null, confidence: "low" },
  verifyPool: [wheatField, starryNight],
});
assert(
  "Second pass none rejects Wheat Field identity for a Starry Night photo",
  verifiedNone.status === "no_match" &&
    !idsOf(verifiedNone).includes("wheat-field"),
  `${verifiedNone.status}:${idsOf(verifiedNone).join(",")}`,
);

const verifiedStarry = applyIdentityVerification({
  analysis: starryGuess,
  identity: starryResult,
  verification: { matchId: "starry-night", confidence: "high" },
  verifyPool: [starryNight, wheatField, starryRhone],
});
assert(
  "Second pass can confirm The Starry Night",
  verifiedStarry.status === "matched" &&
    idsOf(verifiedStarry)[0] === "starry-night" &&
    !idsOf(verifiedStarry).includes("wheat-field"),
  `${verifiedStarry.status}:${idsOf(verifiedStarry).join(",")}`,
);

const parsedNone = parseVerification(
  { matchId: "none", confidence: "low" },
  ["starry-night", "wheat-field"],
);
assert("Second-pass parser treats none as no match", parsedNone.matchId === null);

const parsedStarry = parseVerification(
  { matchId: "starry-night", confidence: "high" },
  ["starry-night", "wheat-field"],
);
assert(
  "Second-pass parser accepts a catalog id",
  parsedStarry.matchId === "starry-night" && parsedStarry.confidence === "high",
);

const needles = titleSearchNeedles("The Starry Night");
assert(
  "Title search needles include article-stripped and Korean variants",
  needles.some((needle) => /starry night/i.test(needle)) &&
    needles.some((needle) => needle.includes("별이")),
  needles.join(" | "),
);

assert(
  "Title identity score aliases Korean Starry Night",
  titleIdentityScore("별이 빛나는 밤", "The Starry Night", null) >= 0.82,
  String(titleIdentityScore("별이 빛나는 밤", "The Starry Night", null)),
);

const bedroom = artwork({
  id: "bedroom",
  title: "The Bedroom",
  title_ko: "아를의 침실",
});
const catalogWithBedroom = [...catalog, bedroom];

const wrongTitleGuess = analysis({
  possibleTitle: "Wheat Field with Cypresses",
  identityConfidence: "high",
});
const retrievedWrongTitle = retrieveFromCatalog(wrongTitleGuess, catalogWithBedroom);
const retrievedIds = retrievedWrongTitle.map((item) => item.artwork.id);
const starryRetrieved = retrievedWrongTitle.find((item) => item.artwork.id === "starry-night");
assert(
  "Wrong first-pass title still retrieves The Starry Night via artist/famous routes",
  retrievedIds.includes("starry-night") &&
    Boolean(starryRetrieved?.sources.includes("artist")) &&
    Boolean(starryRetrieved?.sources.includes("famous_alias")),
  `${retrievedIds.join(",")} sources=${starryRetrieved?.sources.join("|") ?? "missing"}`,
);
assert(
  "Famous Van Gogh aliases include Starry Night, Wheat Field, Sunflowers, Bedroom",
  ["The Starry Night", "Wheat Field with Cypresses", "Sunflowers", "The Bedroom"].every(
    (title) =>
      famousWorkTitlesForArtist("Vincent van Gogh").some(
        (item) => titleIdentityScore(title, item, null) >= 0.82,
      ),
  ),
  famousWorkTitlesForArtist("Vincent van Gogh").join(" | "),
);

const scoredWrongTitle = scoreIdentityCatalog(wrongTitleGuess, catalogWithBedroom);
const oldPoolIds = oldTitleOnlyPool(scoredWrongTitle, 5).map((item) => item.id);
assert(
  "Old title-only pool excludes The Starry Night when possibleTitle is Wheat Field",
  !oldPoolIds.includes("starry-night"),
  oldPoolIds.join(","),
);

const verifyPool = pickVisualVerifyPool({
  scored: scoredWrongTitle,
  retrieved: retrievedWrongTitle,
});
const verifyIds = verifyPool.map((item) => item.id);
assert(
  "Visual verify pool contains The Starry Night even if first-pass title is wrong",
  verifyIds.includes("starry-night") && verifyPool.length <= 12,
  verifyIds.join(","),
);
assert(
  "Artist-only Starry Night is not a title identity candidate for a Wheat Field guess",
  !idsOf(matchArtworksToAnalysis(wrongTitleGuess, catalogWithBedroom)).includes(
    "starry-night",
  ),
);

const verifiedFromExpandedPool = applyIdentityVerification({
  analysis: wrongTitleGuess,
  identity: matchArtworksToAnalysis(wrongTitleGuess, catalogWithBedroom),
  verification: { matchId: "starry-night", confidence: "high" },
  verifyPool,
});
assert(
  "Second-pass image match can select Starry Night from the expanded pool",
  verifiedFromExpandedPool.status === "matched" &&
    idsOf(verifiedFromExpandedPool)[0] === "starry-night" &&
    !idsOf(verifiedFromExpandedPool).includes("wheat-field"),
  `${verifiedFromExpandedPool.status}:${idsOf(verifiedFromExpandedPool).join(",")}`,
);

assert(
  "Canonical Starry Night detector ignores Starry Night over the Rhône",
  isCanonicalStarryNight(starryNight) && !isCanonicalStarryNight(starryRhone),
);

const parsedShortlist = parseShortlist(
  { shortlistIds: ["starry-night", "none", "wheat-field"] },
  ["starry-night", "wheat-field"],
  4,
);
assert(
  "Stage-1 shortlist parser keeps allowed catalog ids",
  parsedShortlist.join(",") === "starry-night,wheat-field",
  parsedShortlist.join(","),
);

const moonJar = artwork({
  id: "moon-jar",
  title: "Moon Jar",
  title_ko: "백자 달항아리",
  artist: "Unknown",
  movement: null,
  medium: "Porcelain",
  short_description: "A round white porcelain jar with a short neck.",
});
const whiteBottle = artwork({
  id: "white-bottle",
  title: "White Porcelain Bottle",
  title_ko: "백자 병",
  artist: "Unknown",
  movement: null,
  medium: "Porcelain",
  short_description: "A white porcelain bottle.",
});
const mixedCatalog = [...catalog, moonJar, whiteBottle];

const ceramicAnalysis = analysis({
  possibleTitle: null,
  possibleArtist: null,
  possibleMovement: null,
  identityConfidence: "low",
  visualFeatures: ["흰 도자기 항아리", "둥근 몸체", "짧은 목", "백색 유약"],
  visualReading: {
    ...EMPTY_VISUAL_READING,
    subjects: "백색 자기 항아리",
    technique: "매끈한 유약",
    colors: "흰색",
  },
  objectVisual: {
    objectCategory: "ceramic vessel",
    material: "porcelain",
    dominantColor: "white",
    bodyShape: "round globular jar",
    neckShape: "short neck",
    rimShape: "slightly wide rim",
    baseShape: "stable foot",
    surface: "smooth white glaze",
    decorationLevel: "plain",
    visibleMotifs: [],
    estimatedTradition: null,
  },
});

const ceramicIdentity = matchArtworksToAnalysis(ceramicAnalysis, mixedCatalog);
const ceramicSimilar = pickSimilarCatalogArtworks(ceramicAnalysis, mixedCatalog);
const ceramicSimilarIds = ceramicSimilar.map((item) => item.id);
const ceramicNeedles = objectSearchNeedles(ceramicAnalysis);

assert(
  "Modern white ceramic vessel has no exact catalog match",
  ceramicIdentity.status === "no_match" && ceramicIdentity.candidates.length === 0,
  `${ceramicIdentity.status}:${idsOf(ceramicIdentity).join(",")}`,
);
assert(
  "White porcelain jar appears in similarArtworks",
  ceramicSimilarIds.includes("moon-jar") && ceramicSimilar.length <= 3,
  ceramicSimilarIds.join(","),
);
assert(
  "Unrelated paintings do not appear in ceramic similarArtworks",
  !ceramicSimilarIds.some((id) =>
    ["starry-night", "wheat-field", "sunflowers", "great-wave"].includes(id),
  ),
  ceramicSimilarIds.join(","),
);
assert(
  "Ceramic similar reasons are not identity prompts",
  ceramicSimilar.every(
    (item) => !item.similarReason || !item.similarReason.includes("이 작품이 맞나요"),
  ),
);
assert(
  "Ceramic similar search needles include porcelain/jar terms",
  ceramicNeedles.includes("백자") && ceramicNeedles.includes("항아리"),
  ceramicNeedles.join(" | "),
);

const vanGoghLike = analysis({
  possibleTitle: null,
  possibleArtist: "Vincent van Gogh",
  possibleMovement: "후기인상주의",
  visualFeatures: ["소용돌이 붓터치", "푸른색", "노란색"],
  identityConfidence: "low",
});
const paintingSimilar = pickSimilarCatalogArtworks(vanGoghLike, mixedCatalog);
const paintingSimilarIds = paintingSimilar.map((item) => item.id);

assert(
  "Van Gogh-like painting similarity still prefers catalog Van Gogh paintings",
  paintingSimilarIds.some((id) =>
    ["starry-night", "wheat-field", "sunflowers"].includes(id),
  ) &&
    !paintingSimilarIds.includes("moon-jar") &&
    paintingSimilar.length <= 3,
  paintingSimilarIds.join(","),
);

// --- Curated identify aliases + exact-work guards (alias/text resolution) ---
const hwangso = artwork({
  id: "29a17489-43da-46f1-b408-908a24828589",
  title: "황소",
  title_ko: "황소",
  artist: "LEE Jungseop",
});
hwangso.artist_ko = "이중섭";
hwangso.image_url = null;

const pawingBull = artwork({
  id: "pawing-bull",
  title: "Pawing Bull",
  title_ko: "발을 구르는 황소",
  artist: "Unknown",
});
pawingBull.artist_ko = "작가 미상";

const grandeJatte = artwork({
  id: "grande-jatte",
  title: "A Sunday on La Grande Jatte — 1884",
  title_ko: "그랑자트 섬의 일요일 오후",
  artist: "Georges Seurat",
});
const grandeJatteStudy = artwork({
  id: "grande-jatte-study",
  title: 'Study for "A Sunday on La Grande Jatte"',
  title_ko: null,
  artist: "Georges Seurat",
});

const koreanBullCatalog = [
  hwangso,
  pawingBull,
  artwork({
    id: "lee-children",
    title: "열 명의 아이들",
    title_ko: "열 명의 아이들",
    artist: "LEE Jungseop",
  }),
];

const bullLee = matchArtworksToAnalysis(
  analysis({
    possibleTitle: "Bull",
    possibleArtist: "Lee Jung-seob",
    identityConfidence: "high",
  }),
  koreanBullCatalog,
);
assert(
  "A. Bull + Lee Jung-seob resolves to 이중섭 황소",
  bullLee.status !== "no_match" && idsOf(bullLee)[0] === hwangso.id,
  `${bullLee.status}:${idsOf(bullLee).join(",")}`,
);
assert(
  "A. Bull + Lee Jung-seob title identity is strong",
  titleIdentityScore("Bull", "황소", "황소", {
    possibleArtist: "Lee Jung-seob",
  }) >= 0.82,
  String(
    titleIdentityScore("Bull", "황소", "황소", {
      possibleArtist: "Lee Jung-seob",
    }),
  ),
);

const theBullLee = matchArtworksToAnalysis(
  analysis({
    possibleTitle: "The Bull",
    possibleArtist: "LEE Jungseop",
    identityConfidence: "high",
  }),
  koreanBullCatalog,
);
assert(
  "B. The Bull + LEE Jungseop resolves to 황소",
  idsOf(theBullLee)[0] === hwangso.id,
  idsOf(theBullLee).join(","),
);

const hwangsoKo = matchArtworksToAnalysis(
  analysis({
    possibleTitle: "황소",
    possibleArtist: "이중섭",
    identityConfidence: "high",
  }),
  koreanBullCatalog,
);
assert(
  "C. 황소 + 이중섭 resolves to 황소",
  idsOf(hwangsoKo)[0] === hwangso.id,
  idsOf(hwangsoKo).join(","),
);

const whiteOx = matchArtworksToAnalysis(
  analysis({
    possibleTitle: "White Ox",
    possibleArtist: "Lee Jung-seob",
    identityConfidence: "medium",
  }),
  koreanBullCatalog,
);
assert(
  "D. White Ox + Lee Jung-seob MUST NOT become 황소",
  whiteOx.status === "no_match" || !idsOf(whiteOx).includes(hwangso.id),
  `${whiteOx.status}:${idsOf(whiteOx).join(",")}`,
);

const bullUnknown = matchArtworksToAnalysis(
  analysis({
    possibleTitle: "Bull",
    possibleArtist: null,
    identityConfidence: "high",
  }),
  koreanBullCatalog,
);
assert(
  "E. Bull + unknown artist MUST NOT confidently force 황소",
  !idsOf(bullUnknown).includes(hwangso.id),
  `${bullUnknown.status}:${idsOf(bullUnknown).join(",")}`,
);
assert(
  "E. Bull without artist does not unlock 황소 title identity",
  titleIdentityScore("Bull", "황소", "황소", { possibleArtist: null }) < 0.58,
  String(titleIdentityScore("Bull", "황소", "황소", { possibleArtist: null })),
);

const pawingResult = matchArtworksToAnalysis(
  analysis({
    possibleTitle: "Pawing Bull",
    possibleArtist: "Unknown",
    identityConfidence: "high",
  }),
  koreanBullCatalog,
);
assert(
  "F. Pawing Bull MUST NOT become 이중섭 황소",
  idsOf(pawingResult)[0] !== hwangso.id,
  idsOf(pawingResult).join(","),
);

const seuratCatalog = [grandeJatte, grandeJatteStudy, starryNight];
const jatteResult = matchArtworksToAnalysis(
  analysis({
    possibleTitle: "A Sunday Afternoon on the Island of La Grande Jatte",
    possibleArtist: "Georges Seurat",
    identityConfidence: "high",
  }),
  seuratCatalog,
);
assert(
  "G. Grande Jatte canonical beats Study for…",
  idsOf(jatteResult)[0] === "grande-jatte",
  idsOf(jatteResult).join(","),
);
assert(
  "G. Canonical Grande Jatte is not title-identical to its Study",
  titleIdentityScore(
    "A Sunday on La Grande Jatte",
    'Study for "A Sunday on La Grande Jatte"',
    null,
  ) < 0.58,
  String(
    titleIdentityScore(
      "A Sunday on La Grande Jatte",
      'Study for "A Sunday on La Grande Jatte"',
      null,
    ),
  ),
);

assert(
  "H. Starry Night behavior unchanged (title identity)",
  titleIdentityScore("The Starry Night", "The Starry Night", "별이 빛나는 밤") >=
    0.82,
);
assert(
  "I. Great Wave behavior unchanged (title identity)",
  titleIdentityScore(
    "Great Wave",
    "Under the Wave off Kanagawa (Kanagawa oki nami ura), also known as The Great Wave, from the series \"Thirty-Six Views of Mount Fuji (Fugaku sanjūrokkei)\"",
    "가나가와 앞바다의 큰 파도",
  ) >= 0.82,
);

const unknownWork = matchArtworksToAnalysis(
  analysis({
    possibleTitle: null,
    possibleArtist: null,
    visualFeatures: ["주황색 배경", "소의 얼굴", "굵은 붓질"],
    identityConfidence: "low",
  }),
  koreanBullCatalog,
);
assert(
  "J. Unknown artwork (no title/artist) stays no_match",
  unknownWork.status === "no_match" && unknownWork.candidates.length === 0,
  `${unknownWork.status}:${idsOf(unknownWork).join(",")}`,
);

const bullNeedles = titleSearchNeedles("Bull", "Lee Jung-seob");
assert(
  "Bull + Lee search needles include curated Korean 황소",
  bullNeedles.some((needle) => needle.includes("황소")),
  bullNeedles.join(" | "),
);
assert(
  "Bull without artist does not expand search needles to 황소",
  !titleSearchNeedles("Bull", null).some((needle) => needle.includes("황소")),
  titleSearchNeedles("Bull", null).join(" | "),
);

const waterLilies = artwork({
  id: "water-lilies",
  title: "Water Lilies",
  title_ko: "수련",
  artist: "Claude Monet",
  movement: "Impressionism",
});
const agapanthus = artwork({
  id: "water-lilies-agapanthus",
  title: "Water Lilies (Agapanthus)",
  title_ko: "수련 (아가판서스)",
  artist: "Claude Monet",
  movement: "Impressionism",
});
const monetCatalog = [waterLilies, agapanthus];
const monetGuess = analysis({
  possibleTitle: "Water Lilies",
  possibleArtist: "Claude Monet",
  possibleMovement: "인상주의",
  identityConfidence: "high",
});
const legacyLilies = matchArtworksToAnalysis(monetGuess, monetCatalog);
assert(
  "Without the normal-app guard, tied Water Lilies still follow the previous exact-match rule",
  legacyLilies.status === "matched" && legacyLilies.candidates.length >= 1,
  `${legacyLilies.status}:${idsOf(legacyLilies).join(",")}`,
);
const ambiguousLilies = matchArtworksToAnalysis(monetGuess, monetCatalog, {
  separateSimilarWorks: true,
});
assert(
  "Two Monet Water Lilies stay separate candidates",
  ambiguousLilies.status === "uncertain" &&
    idsOf(ambiguousLilies).includes("water-lilies") &&
    idsOf(ambiguousLilies).includes("water-lilies-agapanthus") &&
    idsOf(ambiguousLilies).length <= 3,
  `${ambiguousLilies.status}:${idsOf(ambiguousLilies).join(",")}`,
);
const confirmedWrongLily = applyIdentityVerification({
  analysis: monetGuess,
  identity: ambiguousLilies,
  verification: { matchId: "water-lilies-agapanthus", confidence: "high" },
  verifyPool: monetCatalog,
  separateSimilarWorks: true,
});
assert(
  "Visual high confidence does not confirm one of two tied Water Lilies",
  confirmedWrongLily.status === "uncertain" &&
    idsOf(confirmedWrongLily).includes("water-lilies") &&
    idsOf(confirmedWrongLily).includes("water-lilies-agapanthus") &&
    idsOf(confirmedWrongLily)[0] === "water-lilies-agapanthus",
  `${confirmedWrongLily.status}:${idsOf(confirmedWrongLily).join(",")}`,
);

const uniqueStarry = matchArtworksToAnalysis(
  analysis({ possibleTitle: "The Starry Night", identityConfidence: "high" }),
  catalog,
  { separateSimilarWorks: true },
);
assert(
  "A unique catalog title still matches exactly",
  uniqueStarry.status === "matched" && idsOf(uniqueStarry)[0] === "starry-night",
  `${uniqueStarry.status}:${idsOf(uniqueStarry).join(",")}`,
);
const visualStarryDespiteWrongTitle = applyIdentityVerification({
  analysis: analysis({
    possibleTitle: "Wheat Field with Cypresses",
    identityConfidence: "high",
  }),
  identity: matchArtworksToAnalysis(
    analysis({
      possibleTitle: "Wheat Field with Cypresses",
      identityConfidence: "high",
    }),
    catalog,
    { separateSimilarWorks: true },
  ),
  verification: { matchId: "starry-night", confidence: "high" },
  verifyPool: [starryNight, wheatField],
  separateSimilarWorks: true,
});
assert(
  "A visually confirmed different composition still matches that artwork id",
  visualStarryDespiteWrongTitle.status === "matched" &&
    idsOf(visualStarryDespiteWrongTitle)[0] === "starry-night",
  `${visualStarryDespiteWrongTitle.status}:${idsOf(visualStarryDespiteWrongTitle).join(",")}`,
);

const absentWork = matchArtworksToAnalysis(
  analysis({
    possibleTitle: "A Painting Not In This Catalog",
    possibleArtist: "Unknown Painter",
    identityConfidence: "high",
  }),
  catalog,
  { separateSimilarWorks: true },
);
assert(
  "An artwork absent from the catalog is not a confirmed match",
  absentWork.status === "no_match" && absentWork.candidates.length === 0,
  `${absentWork.status}:${idsOf(absentWork).join(",")}`,
);

const blurryConfirmed = applyInsufficientImageGuard({
  ...uniqueStarry,
  analysis: { ...uniqueStarry.analysis, imageQuality: "insufficient" },
});
assert(
  "An insufficient photograph is not auto-confirmed",
  blurryConfirmed.status === "uncertain" &&
    idsOf(blurryConfirmed)[0] === "starry-night" &&
    blurryConfirmed.analysis.imageQuality === "insufficient",
  `${blurryConfirmed.status}:${idsOf(blurryConfirmed).join(",")}`,
);

const clearConfirmed = applyInsufficientImageGuard({
  ...uniqueStarry,
  analysis: { ...uniqueStarry.analysis, imageQuality: "sufficient" },
});
assert(
  "A sufficient photograph keeps a unique exact match",
  clearConfirmed.status === "matched" && idsOf(clearConfirmed)[0] === "starry-night",
);

const failed = tests.filter((test) => !test.ok);
for (const test of tests) {
  console.log(`${test.ok ? "PASS" : "FAIL"} ${test.name}${test.detail ? ` (${test.detail})` : ""}`);
}

if (failed.length > 0) {
  console.error(`\n${failed.length} failing test(s)`);
  process.exit(1);
}

console.log(`\n${tests.length} tests passed`);
