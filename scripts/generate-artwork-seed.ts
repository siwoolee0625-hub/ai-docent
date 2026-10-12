/**
 * Fetches public-domain artwork metadata from the Art Institute of Chicago API
 * and writes supabase/seed-artworks.sql for paste/run in the Supabase SQL Editor.
 *
 * Does not write to Supabase and does not use a service-role key.
 *
 * Run: npm run generate-artwork-seed
 */

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const AIC_API_BASE = "https://api.artic.edu/api/v1";
const AIC_SEARCH_URL = `${AIC_API_BASE}/artworks/search`;
const REQUEST_GAP_MS = 1000;
const MUSEUM_NAME = "Art Institute of Chicago";
const EXTERNAL_SOURCE = "artic";
const USER_AGENT = "AI-Docent-Seed/1.0 (educational MVP; local generator)";
const ARTWORK_FIELDS = [
  "id",
  "title",
  "artist_title",
  "artist_display",
  "date_display",
  "style_title",
  "medium_display",
  "place_of_origin",
  "image_id",
  "is_public_domain",
].join(",");

type RequestedArtwork = {
  title: string;
  artist: string;
  titleKo: string;
  artistKo: string;
  titleAliases?: string[];
};

type ArticArtwork = {
  id: number;
  title: string | null;
  artist_title: string | null;
  artist_display: string | null;
  date_display: string | null;
  style_title: string | null;
  medium_display: string | null;
  place_of_origin: string | null;
  image_id: string | null;
  is_public_domain: boolean | null;
};

type ArticSearchResponse = {
  data?: ArticArtwork[];
  config?: {
    iiif_url?: string;
    website_url?: string;
  };
};

type ArticDetailResponse = {
  data?: ArticArtwork;
  config?: {
    iiif_url?: string;
    website_url?: string;
  };
};

type SeedRow = {
  requested: RequestedArtwork;
  externalId: string;
  title: string;
  titleKo: string;
  artist: string;
  artistKo: string;
  yearText: string | null;
  movement: string | null;
  medium: string | null;
  museum: string;
  country: string | null;
  imageUrl: string;
  sourceUrl: string;
  imageLicense: string;
  isPublicDomain: true;
};

type FailedArtwork = {
  requested: RequestedArtwork;
  reason: string;
};

const REQUESTED_ARTWORKS: RequestedArtwork[] = [
  {
    title: "The Bedroom",
    artist: "Vincent van Gogh",
    titleKo: "침실",
    artistKo: "빈센트 반 고흐",
  },
  {
    title: "Water Lilies",
    artist: "Claude Monet",
    titleKo: "수련",
    artistKo: "클로드 모네",
    titleAliases: ["Water Lily Pond", "Nymphéas"],
  },
  {
    title: "Paris Street; Rainy Day",
    artist: "Gustave Caillebotte",
    titleKo: "파리의 거리, 비 오는 날",
    artistKo: "귀스타브 카유보트",
  },
  {
    title: "The Child's Bath",
    artist: "Mary Cassatt",
    titleKo: "아이의 목욕",
    artistKo: "메리 카사트",
  },
  {
    title: "A Sunday on La Grande Jatte — 1884",
    artist: "Georges Seurat",
    titleKo: "그랑자트 섬의 일요일 오후",
    artistKo: "조르주 쇠라",
    titleAliases: [
      "A Sunday on La Grande Jatte",
      "Sunday Afternoon on the Island of La Grande Jatte",
      "La Grande Jatte",
    ],
  },
  {
    title: "The Basket of Apples",
    artist: "Paul Cézanne",
    titleKo: "사과 바구니",
    artistKo: "폴 세잔",
  },
  {
    title: "Two Sisters (On the Terrace)",
    artist: "Pierre-Auguste Renoir",
    titleKo: "두 자매 (테라스에서)",
    artistKo: "피에르 오귀스트 르누아르",
    titleAliases: ["Two Sisters", "On the Terrace"],
  },
  {
    title: "At the Moulin Rouge",
    artist: "Henri de Toulouse-Lautrec",
    titleKo: "물랭 루즈에서",
    artistKo: "앙리 드 툴루즈로트레크",
  },
  {
    title: "Woman at Her Toilette",
    artist: "Berthe Morisot",
    titleKo: "화장하는 여인",
    artistKo: "베르트 모리조",
  },
  {
    title: "Self-Portrait",
    artist: "Vincent van Gogh",
    titleKo: "자화상",
    artistKo: "빈센트 반 고흐",
  },
  {
    title: "Arrival of the Normandy Train, Gare Saint-Lazare",
    artist: "Claude Monet",
    titleKo: "생라자르 역, 노르망디 열차의 도착",
    artistKo: "클로드 모네",
    titleAliases: [
      "Arrival of the Normandy Train",
      "Gare Saint-Lazare",
      "The Railway Station at Saint-Lazare",
    ],
  },
  {
    title: "Cliff Walk at Pourville",
    artist: "Claude Monet",
    titleKo: "푸르빌의 절벽 산책",
    artistKo: "클로드 모네",
  },
  {
    title: "Stacks of Wheat (End of Summer)",
    artist: "Claude Monet",
    titleKo: "밀짚더미 (여름의 끝)",
    artistKo: "클로드 모네",
    titleAliases: ["Stacks of Wheat", "Haystacks", "Grainstacks"],
  },
  {
    title: "The Herring Net",
    artist: "Winslow Homer",
    titleKo: "청어 그물",
    artistKo: "윈슬로 호머",
  },
  {
    title: "The Bay of Marseille, Seen from L'Estaque",
    artist: "Paul Cézanne",
    titleKo: "레스타크에서 본 마르세유 만",
    artistKo: "폴 세잔",
    titleAliases: ["Bay of Marseille", "L'Estaque"],
  },
  {
    title: "Young Woman Sewing",
    artist: "Pierre-Auguste Renoir",
    titleKo: "바느질하는 젊은 여인",
    artistKo: "피에르 오귀스트 르누아르",
  },
  {
    title: "The Assumption of the Virgin",
    artist: "El Greco",
    titleKo: "성모 승천",
    artistKo: "엘 그레코",
    titleAliases: ["Assumption of the Virgin"],
  },
  {
    title: "The Old Guitarist",
    artist: "Pablo Picasso",
    titleKo: "늙은 기타리스트",
    artistKo: "파블로 피카소",
    titleAliases: ["Old Guitarist"],
  },
  {
    title: "The Great Wave",
    artist: "Katsushika Hokusai",
    titleKo: "가나가와 앞바다의 큰 파도",
    artistKo: "가쓰시카 호쿠사이",
    titleAliases: [
      "Under the Wave off Kanagawa",
      "The Great Wave off Kanagawa",
      "Kanagawa oki nami ura",
    ],
  },
  {
    title: "The Song of the Lark",
    artist: "Jules Breton",
    titleKo: "종달새의 노래",
    artistKo: "쥘 브르통",
  },
];

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "of",
  "on",
  "at",
  "from",
  "and",
  "in",
  "to",
  "for",
  "with",
  "her",
  "his",
  "seen",
]);

let lastRequestAt = 0;

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function significantTokens(value: string): string[] {
  return normalize(value)
    .split(" ")
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

function artistMatches(requestedArtist: string, artwork: ArticArtwork): boolean {
  const requested = normalize(requestedArtist);
  const lastName = requested.split(" ").filter(Boolean).at(-1);
  const haystack = normalize(
    `${artwork.artist_title ?? ""} ${artwork.artist_display ?? ""}`,
  );

  if (!haystack || !lastName) {
    return false;
  }

  if (haystack.includes(requested)) {
    return true;
  }

  if (requestedArtist === "Vincent van Gogh") {
    return haystack.includes("van gogh") || haystack.includes("gogh");
  }

  if (requestedArtist === "Henri de Toulouse-Lautrec") {
    return haystack.includes("toulouse") && haystack.includes("lautrec");
  }

  if (requestedArtist === "Pierre-Auguste Renoir") {
    return haystack.includes("renoir");
  }

  if (requestedArtist === "El Greco") {
    return haystack.includes("el greco") || haystack.includes("greco");
  }

  return haystack.includes(lastName);
}

function titleScore(requested: RequestedArtwork, artworkTitle: string): number {
  const result = normalize(artworkTitle);
  const candidates = [requested.title, ...(requested.titleAliases ?? [])].map(
    normalize,
  );

  let best = 0;

  for (const candidate of candidates) {
    if (!candidate || !result) {
      continue;
    }

    if (result === candidate) {
      best = Math.max(best, 100);
      continue;
    }

    if (result.includes(candidate) || candidate.includes(result)) {
      best = Math.max(best, 80);
      continue;
    }

    const requestedTokens = significantTokens(candidate);
    const resultTokens = new Set(significantTokens(result));

    if (requestedTokens.length === 0) {
      continue;
    }

    const overlap = requestedTokens.filter((token) => resultTokens.has(token));
    const ratio = overlap.length / requestedTokens.length;

    if (ratio >= 0.7) {
      best = Math.max(best, Math.round(60 + ratio * 20));
    } else if (
      requested.title === "Self-Portrait" &&
      result.includes("self portrait")
    ) {
      best = Math.max(best, 70);
    }
  }

  return best;
}

function isConfidentMatch(requested: RequestedArtwork, artwork: ArticArtwork): boolean {
  if (!artwork.title || !artistMatches(requested.artist, artwork)) {
    return false;
  }

  return titleScore(requested, artwork.title) >= 60;
}

function sqlLiteral(value: string | boolean | null): string {
  if (value === null) {
    return "NULL";
  }

  if (typeof value === "boolean") {
    return value ? "TRUE" : "FALSE";
  }

  return `'${value.replace(/'/g, "''")}'`;
}

function nullableText(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

async function throttle(): Promise<void> {
  const elapsed = Date.now() - lastRequestAt;
  const waitFor = REQUEST_GAP_MS - elapsed;

  if (waitFor > 0) {
    await new Promise((resolve) => setTimeout(resolve, waitFor));
  }

  lastRequestAt = Date.now();
}

async function articFetch<T>(url: string): Promise<T> {
  await throttle();

  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": USER_AGENT,
    },
  });

  if (!response.ok) {
    throw new Error(`AIC API ${response.status} for ${url}`);
  }

  return (await response.json()) as T;
}

function searchUrl(query: string): string {
  const params = new URLSearchParams({
    q: query,
    limit: "8",
    fields: ARTWORK_FIELDS,
  });
  return `${AIC_SEARCH_URL}?${params.toString()}`;
}

function detailUrl(id: number): string {
  const params = new URLSearchParams({ fields: ARTWORK_FIELDS });
  return `${AIC_API_BASE}/artworks/${id}?${params.toString()}`;
}

function pickBestCandidate(
  requested: RequestedArtwork,
  candidates: ArticArtwork[],
): ArticArtwork | null {
  const ranked = candidates
    .filter((candidate) => isConfidentMatch(requested, candidate))
    .map((candidate) => ({
      candidate,
      score: titleScore(requested, candidate.title ?? ""),
    }))
    .sort((a, b) => b.score - a.score);

  return ranked[0]?.candidate ?? null;
}

function buildImageUrl(iiifBase: string, imageId: string): string {
  return `${iiifBase.replace(/\/$/, "")}/${imageId}/full/843,/0/default.jpg`;
}

function buildSourceUrl(id: number): string {
  return `https://www.artic.edu/artworks/${id}`;
}

function formatError(error: unknown): string {
  if (!(error instanceof Error)) {
    return "unknown API error";
  }

  const cause = "cause" in error && error.cause ? String(error.cause) : "";
  return cause ? `${error.message}: ${cause}` : error.message;
}

function toSeedRow(
  requested: RequestedArtwork,
  artwork: ArticArtwork,
  iiifBase: string,
): SeedRow | { error: string } {
  if (artwork.is_public_domain !== true) {
    return { error: "matched work is not marked is_public_domain = true" };
  }

  if (!artwork.image_id) {
    return { error: "matched work has no valid image_id" };
  }

  if (!artwork.title) {
    return { error: "matched work has no official title" };
  }

  const artist = nullableText(artwork.artist_title) ?? requested.artist;

  return {
    requested,
    externalId: String(artwork.id),
    title: artwork.title,
    titleKo: requested.titleKo,
    artist,
    artistKo: requested.artistKo,
    yearText: nullableText(artwork.date_display),
    movement: nullableText(artwork.style_title),
    medium: nullableText(artwork.medium_display),
    museum: MUSEUM_NAME,
    country: nullableText(artwork.place_of_origin),
    imageUrl: buildImageUrl(iiifBase, artwork.image_id),
    sourceUrl: buildSourceUrl(artwork.id),
    imageLicense:
      "CC0 1.0 Universal (Art Institute of Chicago Open Access)",
    isPublicDomain: true,
  };
}

function renderSql(rows: SeedRow[], failures: FailedArtwork[]): string {
  const generatedAt = new Date().toISOString();
  const columns = [
    "external_source",
    "external_id",
    "title",
    "title_ko",
    "artist",
    "artist_ko",
    "year_text",
    "movement",
    "medium",
    "museum",
    "country",
    "image_url",
    "source_url",
    "image_license",
    "is_public_domain",
  ];

  const header = [
    "-- Generated by scripts/generate-artwork-seed.ts",
    `-- Generated at: ${generatedAt}`,
    `-- Successful artworks: ${rows.length}`,
    `-- Failed artworks: ${failures.length}`,
    "-- Source: Art Institute of Chicago public API (https://api.artic.edu)",
    "-- Paste into the Supabase SQL Editor. This file does not modify schema.",
    "",
  ];

  const failureComments = failures.map(
    (failure) =>
      `-- SKIPPED: ${failure.requested.title} — ${failure.requested.artist} (${failure.reason})`,
  );

  const statements = rows.map((row) => {
    const values = [
      sqlLiteral(EXTERNAL_SOURCE),
      sqlLiteral(row.externalId),
      sqlLiteral(row.title),
      sqlLiteral(row.titleKo),
      sqlLiteral(row.artist),
      sqlLiteral(row.artistKo),
      sqlLiteral(row.yearText),
      sqlLiteral(row.movement),
      sqlLiteral(row.medium),
      sqlLiteral(row.museum),
      sqlLiteral(row.country),
      sqlLiteral(row.imageUrl),
      sqlLiteral(row.sourceUrl),
      sqlLiteral(row.imageLicense),
      sqlLiteral(row.isPublicDomain),
    ];

    const updateAssignments = columns
      .filter((column) => column !== "external_source" && column !== "external_id")
      .map((column) => `  ${column} = EXCLUDED.${column}`)
      .join(",\n");

    return [
      `INSERT INTO public.artworks (${columns.join(", ")})`,
      "VALUES (",
      `  ${values.join(",\n  ")}`,
      ")",
      "ON CONFLICT (external_source, external_id)",
      "DO UPDATE SET",
      updateAssignments,
      ";",
    ].join("\n");
  });

  return [...header, ...failureComments, "", ...statements, ""].join("\n");
}

async function resolveArtwork(
  requested: RequestedArtwork,
): Promise<SeedRow | FailedArtwork> {
  const queries = [
    `"${requested.title}" ${requested.artist}`,
    `${requested.title} ${requested.artist}`,
  ];

  let lastError = "no confident title + artist match";

  for (const query of queries) {
    try {
      const search = await articFetch<ArticSearchResponse>(searchUrl(query));
      const candidate = pickBestCandidate(requested, search.data ?? []);

      if (!candidate?.id) {
        lastError = "no confident title + artist match";
        continue;
      }

      const detail = await articFetch<ArticDetailResponse>(detailUrl(candidate.id));
      const artwork = detail.data;

      if (!artwork) {
        lastError = "detail request returned no artwork";
        continue;
      }

      if (!isConfidentMatch(requested, artwork)) {
        lastError = `detail record did not confidently match (${artwork.title ?? "untitled"})`;
        continue;
      }

      const iiifBase = detail.config?.iiif_url ?? "https://www.artic.edu/iiif/2";
      const seed = toSeedRow(requested, artwork, iiifBase);

      if ("error" in seed) {
        lastError = seed.error;
        continue;
      }

      return seed;
    } catch (error) {
      lastError = formatError(error);
    }
  }

  return { requested, reason: lastError };
}

async function main(): Promise<void> {
  const succeeded: SeedRow[] = [];
  const failed: FailedArtwork[] = [];

  for (const requested of REQUESTED_ARTWORKS) {
    const result = await resolveArtwork(requested);

    if ("externalId" in result) {
      succeeded.push(result);
      console.log(`OK  ${result.title} — ${result.artist} (id ${result.externalId})`);
    } else {
      failed.push(result);
      console.warn(
        `FAIL ${result.requested.title} — ${result.requested.artist}: ${result.reason}`,
      );
    }
  }

  const outputPath = path.join(process.cwd(), "supabase", "seed-artworks.sql");
  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, renderSql(succeeded, failed), "utf8");

  console.log("");
  console.log(`Wrote ${outputPath}`);
  console.log(`Succeeded: ${succeeded.length}`);
  console.log(`Failed: ${failed.length}`);

  if (failed.length > 0) {
    for (const item of failed) {
      console.log(`- ${item.requested.title} — ${item.requested.artist}: ${item.reason}`);
    }
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
