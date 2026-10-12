import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { analyzeArtworkImage } from "@/lib/analyze-artwork-image";
import type { Artwork } from "@/lib/artwork";
import { identifyArtworks } from "@/lib/artwork-identify";
import { scoreIdentityCatalog } from "@/lib/artwork-identify-match";
import {
  isCanonicalStarryNight,
  oldTitleOnlyPool,
  pickVisualVerifyPool,
  retrieveFromCatalog,
} from "@/lib/artwork-identify-retrieve";
import type { ArtworkIdentifyAnalysis } from "@/lib/artwork-identify-types";

type TestResult = { name: string; ok: boolean; detail?: string };
type PhotoFixture = {
  imageBase64: string;
  mimeType: string;
  dataUrl: string;
};

const tests: TestResult[] = [];
const FIXTURE_DIR = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../tests/fixtures/identify",
);

function fixturePath(name: string): string {
  return path.join(FIXTURE_DIR, name);
}

function assert(name: string, ok: boolean, detail?: string) {
  tests.push({ name, ok, detail });
}

function artwork(partial: {
  id: string;
  title: string;
  title_ko?: string | null;
  artist?: string | null;
  image_url: string | null;
  short_description?: string | null;
}): Artwork {
  return {
    id: partial.id,
    external_source: "test",
    external_id: partial.id,
    title: partial.title,
    title_ko: partial.title_ko ?? null,
    artist: partial.artist ?? "Vincent van Gogh",
    artist_ko: "빈센트 반 고흐",
    year_text: null,
    movement: "Post-Impressionism",
    period: null,
    medium: "Oil on canvas",
    museum: null,
    country: null,
    short_description: partial.short_description ?? null,
    short_description_ko: null,
    historical_context: null,
    historical_context_ko: null,
    recommendation_text: null,
    recommendation_text_ko: null,
    image_url: partial.image_url,
    source_url: null,
    is_public_domain: true,
  };
}

function loadPhoto(name: string): PhotoFixture {
  const bytes = readFileSync(fixturePath(name));
  const imageBase64 = bytes.toString("base64");
  return {
    imageBase64,
    mimeType: "image/jpeg",
    dataUrl: `data:image/jpeg;base64,${imageBase64}`,
  };
}

function idsOf(items: Array<{ id: string }>): string[] {
  return items.map((item) => item.id);
}

async function identifyFixture(params: {
  photo: PhotoFixture;
  analysis: ArtworkIdentifyAnalysis;
  catalog: Artwork[];
}) {
  return identifyArtworks(params.analysis, params.photo, {
    fetchPool: async (analysis) => retrieveFromCatalog(analysis, params.catalog),
  });
}

async function main() {
  if (!process.env.OPENAI_API_KEY) {
    console.log("SKIP artwork identify integration tests: OPENAI_API_KEY is not set");
    return;
  }

  const starryPhoto = loadPhoto("starry-night.jpg");
  const wheatPhoto = loadPhoto("wheat-field-with-cypresses.jpg");
  const sunflowerPhoto = loadPhoto("sunflowers.jpg");

  const catalog = [
    artwork({
      id: "starry-night",
      title: "The Starry Night",
      title_ko: "별이 빛나는 밤",
      image_url: starryPhoto.dataUrl,
      short_description: "A night village under a swirling sky with a cypress.",
    }),
    artwork({
      id: "wheat-field",
      title: "Wheat Field with Cypresses",
      title_ko: "사이프러스가 있는 밀밭",
      image_url: wheatPhoto.dataUrl,
      short_description: "A sunlit wheat field and green cypresses under clouds.",
    }),
    artwork({
      id: "sunflowers",
      title: "Sunflowers",
      title_ko: "해바라기",
      image_url: sunflowerPhoto.dataUrl,
    }),
    artwork({
      id: "bedroom",
      title: "The Bedroom",
      title_ko: "아를의 침실",
      image_url: null,
    }),
    artwork({
      id: "starry-rhone",
      title: "Starry Night over the Rhône",
      title_ko: "론강의 별이 빛나는 밤",
      image_url: null,
    }),
  ];

  const starryAnalysis = await analyzeArtworkImage({
    imageBase64: starryPhoto.imageBase64,
    mimeType: starryPhoto.mimeType,
  });

  const retrieved = retrieveFromCatalog(starryAnalysis, catalog);
  const scored = scoreIdentityCatalog(starryAnalysis, catalog);
  const oldPool = oldTitleOnlyPool(scored, 5);
  const verifyPool = pickVisualVerifyPool({
    scored,
    retrieved,
  });
  const starryInOld = oldPool.some((item) => isCanonicalStarryNight(item));
  const starryInNew = retrieved.some((item) =>
    isCanonicalStarryNight(item.artwork),
  );

  console.log(
    JSON.stringify(
      {
        possibleTitle: starryAnalysis.possibleTitle,
        possibleArtist: starryAnalysis.possibleArtist,
        identityConfidence: starryAnalysis.identityConfidence,
        oldCandidatePool: oldPool.map((item) => item.title),
        starryNightPresentInOldTitlePool: starryInOld,
        newCandidatePool: retrieved.map((item) => ({
          title: item.artwork.title,
          sources: item.sources,
        })),
        starryNightPresentBeforeVerification: starryInNew,
        verificationCandidates: verifyPool.map((item) => item.title),
      },
      null,
      2,
    ),
  );

  const starryResult = await identifyFixture({
    photo: starryPhoto,
    analysis: starryAnalysis,
    catalog,
  });

  console.log(
    JSON.stringify(
      {
        secondPassSelection: starryResult.candidates.map((item) => ({
          id: item.id,
          title: item.title,
        })),
        status: starryResult.status,
      },
      null,
      2,
    ),
  );

  assert(
    "actual Starry Night image candidate pool contains The Starry Night",
    starryInNew,
    retrieved.map((item) => item.artwork.title).join(","),
  );
  assert(
    "second-pass selects The Starry Night",
    starryResult.candidates[0]?.id === "starry-night",
    `${starryResult.status}:${idsOf(starryResult.candidates).join(",")}`,
  );
  assert(
    "Wheat Field with Cypresses is NOT selected as identity for Starry Night",
    !idsOf(starryResult.candidates).includes("wheat-field"),
    idsOf(starryResult.candidates).join(","),
  );

  const wrongTitleAnalysis: ArtworkIdentifyAnalysis = {
    ...starryAnalysis,
    possibleTitle: "Wheat Field with Cypresses",
    identityConfidence: "high",
    confidence: "high",
  };
  const wrongRetrieved = retrieveFromCatalog(wrongTitleAnalysis, catalog);
  const wrongOld = oldTitleOnlyPool(
    scoreIdentityCatalog(wrongTitleAnalysis, catalog),
    5,
  );
  const wrongResult = await identifyFixture({
    photo: starryPhoto,
    analysis: wrongTitleAnalysis,
    catalog,
  });
  console.log(
    JSON.stringify(
      {
        forcedWrongTitle: wrongTitleAnalysis.possibleTitle,
        oldCandidatePool: wrongOld.map((item) => item.title),
        starryNightPresentInOldTitlePool: wrongOld.some((item) =>
          isCanonicalStarryNight(item),
        ),
        newCandidatePool: wrongRetrieved.map((item) => item.artwork.title),
        starryNightPresentBeforeVerification: wrongRetrieved.some((item) =>
          isCanonicalStarryNight(item.artwork),
        ),
        secondPassSelection: wrongResult.candidates.map((item) => item.title),
      },
      null,
      2,
    ),
  );
  assert(
    "wrong first-pass title still has Starry Night in the retrieval pool",
    wrongRetrieved.some((item) => item.artwork.id === "starry-night"),
    wrongRetrieved.map((item) => item.artwork.title).join(","),
  );
  assert(
    "wrong first-pass title still selects Starry Night after image verification",
    wrongResult.candidates[0]?.id === "starry-night" &&
      !idsOf(wrongResult.candidates).includes("wheat-field"),
    `${wrongResult.status}:${idsOf(wrongResult.candidates).join(",")}`,
  );

  const wheatAnalysis = await analyzeArtworkImage({
    imageBase64: wheatPhoto.imageBase64,
    mimeType: wheatPhoto.mimeType,
  });
  const wheatResult = await identifyFixture({
    photo: wheatPhoto,
    analysis: wheatAnalysis,
    catalog,
  });
  assert(
    "actual Wheat Field image identifies Wheat Field",
    wheatResult.candidates[0]?.id === "wheat-field",
    `${wheatAnalysis.possibleTitle}:${wheatResult.status}:${idsOf(wheatResult.candidates).join(",")}`,
  );

  const sunflowerAnalysis = await analyzeArtworkImage({
    imageBase64: sunflowerPhoto.imageBase64,
    mimeType: sunflowerPhoto.mimeType,
  });
  const sunflowerResult = await identifyFixture({
    photo: sunflowerPhoto,
    analysis: sunflowerAnalysis,
    catalog,
  });
  assert(
    "actual Sunflowers image identifies Sunflowers",
    sunflowerResult.candidates[0]?.id === "sunflowers",
    `${sunflowerAnalysis.possibleTitle}:${sunflowerResult.status}:${idsOf(sunflowerResult.candidates).join(",")}`,
  );

  const failed = tests.filter((test) => !test.ok);
  for (const test of tests) {
    console.log(
      `${test.ok ? "PASS" : "FAIL"} ${test.name}${test.detail ? ` (${test.detail})` : ""}`,
    );
  }

  if (failed.length > 0) {
    console.error(`\n${failed.length} failing integration test(s)`);
    process.exit(1);
  }

  console.log(`\n${tests.length} integration tests passed`);
}

void main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
