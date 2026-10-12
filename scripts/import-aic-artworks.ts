/**
 * Fetches public-domain AIC artworks and writes supabase/seed-aic-artworks.sql.
 * Does not write to Supabase and does not use a service-role key.
 *
 * Run: npm run import:aic
 */

import { normalizeMovementLabel } from "../data/movement-normalization.ts";
import {
  countMissingArtist,
  countMissingImage,
  fetchJson,
  isNamedArtist,
  isUsableImageUrl,
  nullableText,
  printImportSummary,
  renderArtworkSeedSql,
  RequestThrottle,
  stripHtml,
  writeSeedFile,
  type ArtworkSeedRow,
  type SkippedRecord,
} from "./lib/artwork-import.ts";

const TARGET_COUNT = 250;
const AIC_API_BASE = "https://api.artic.edu/api/v1";
const AIC_IIIF_BASE = "https://www.artic.edu/iiif/2";
const MUSEUM_NAME = "Art Institute of Chicago";
const EXTERNAL_SOURCE = "aic";
const IMAGE_LICENSE =
  "CC0 1.0 Universal (Art Institute of Chicago Open Access)";
const REQUEST_GAP_MS = 350;
const BATCH_PAUSE_MS = 1200;
const BATCH_SIZE = 8;

const ARTWORK_FIELD_LIST = [
  "id",
  "title",
  "artist_title",
  "date_display",
  "medium_display",
  "place_of_origin",
  "style_title",
  "style_titles",
  "classification_title",
  "description",
  "short_description",
  "image_id",
  "is_public_domain",
];
const ARTWORK_FIELDS = ARTWORK_FIELD_LIST.join(",");
const AIC_SEARCH_URL = `${AIC_API_BASE}/artworks/search`;

type RequestedArtwork = {
  title: string;
  artist: string;
  titleAliases?: string[];
};

type AicArtwork = {
  id?: number;
  title?: string | null;
  artist_title?: string | null;
  date_display?: string | null;
  medium_display?: string | null;
  place_of_origin?: string | null;
  style_title?: string | null;
  style_titles?: string[] | null;
  classification_title?: string | null;
  description?: string | null;
  short_description?: string | null;
  image_id?: string | null;
  is_public_domain?: boolean | null;
};

type AicSearchResponse = {
  data?: AicArtwork[];
  config?: {
    iiif_url?: string;
  };
};

type AicDetailResponse = {
  data?: AicArtwork;
  config?: {
    iiif_url?: string;
  };
};

const REQUESTED_ARTWORKS: RequestedArtwork[] = [
  { title: "The Bedroom", artist: "Vincent van Gogh" },
  {
    title: "A Sunday on La Grande Jatte — 1884",
    artist: "Georges Seurat",
    titleAliases: [
      "A Sunday on La Grande Jatte",
      "Sunday Afternoon on the Island of La Grande Jatte",
    ],
  },
  { title: "Paris Street; Rainy Day", artist: "Gustave Caillebotte" },
  { title: "The Child's Bath", artist: "Mary Cassatt" },
  { title: "The Basket of Apples", artist: "Paul Cézanne" },
  {
    title: "Two Sisters (On the Terrace)",
    artist: "Pierre-Auguste Renoir",
    titleAliases: ["Two Sisters", "On the Terrace"],
  },
  { title: "At the Moulin Rouge", artist: "Henri de Toulouse-Lautrec" },
  { title: "Woman at Her Toilette", artist: "Berthe Morisot" },
  { title: "Self-Portrait", artist: "Vincent van Gogh" },
  {
    title: "Arrival of the Normandy Train, Gare Saint-Lazare",
    artist: "Claude Monet",
    titleAliases: ["Arrival of the Normandy Train", "Gare Saint-Lazare"],
  },
  { title: "Cliff Walk at Pourville", artist: "Claude Monet" },
  {
    title: "Stacks of Wheat (End of Summer)",
    artist: "Claude Monet",
    titleAliases: ["Stacks of Wheat", "Haystacks"],
  },
  { title: "Water Lilies", artist: "Claude Monet" },
  { title: "The Herring Net", artist: "Winslow Homer" },
  {
    title: "The Bay of Marseille, Seen from L'Estaque",
    artist: "Paul Cézanne",
    titleAliases: ["Bay of Marseille", "L'Estaque"],
  },
  { title: "Young Woman Sewing", artist: "Pierre-Auguste Renoir" },
  {
    title: "The Assumption of the Virgin",
    artist: "El Greco",
    titleAliases: ["Assumption of the Virgin"],
  },
  {
    title: "The Great Wave",
    artist: "Katsushika Hokusai",
    titleAliases: ["Under the Wave off Kanagawa", "The Great Wave off Kanagawa"],
  },
  { title: "The Song of the Lark", artist: "Jules Breton" },
  { title: "American Gothic", artist: "Grant Wood" },
  { title: "Nighthawks", artist: "Edward Hopper" },
  { title: "Portrait of Madame X", artist: "John Singer Sargent" },
  { title: "The Artist's Father, Reading L'Événement", artist: "Paul Cézanne" },
  { title: "Woman with a Parasol", artist: "Claude Monet" },
  { title: "The Millinery Shop", artist: "Edgar Degas" },
  { title: "Ballet at the Paris Opéra", artist: "Edgar Degas" },
  { title: "The House of Cards", artist: "Jean Siméon Chardin" },
  { title: "Old Man with a Gold Chain", artist: "Rembrandt van Rijn" },
  { title: "Young Woman at Her Toilette", artist: "Giovanni Bellini" },
  { title: "Saint John in the Wilderness", artist: "Titian" },
  { title: "The Crucifixion", artist: "Francisco de Zurbarán" },
  { title: "Virgin and Child", artist: "Sandro Botticelli" },
  { title: "The Adoration of the Shepherds", artist: "Jacob Jordaens" },
  { title: "The Mocking of Christ", artist: "Édouard Manet" },
  { title: "Jesus Mocked by the Soldiers", artist: "Édouard Manet" },
  { title: "Landscape with St. John on Patmos", artist: "Nicolas Poussin" },
  { title: "Equestrian Portrait of the Count-Duke of Olivares", artist: "Diego Velázquez" },
  { title: "The Golden Age", artist: "Lucas Cranach" },
  { title: "Still Life with Game Fowl", artist: "Juan Sánchez Cotán" },
  { title: "The Fountain of Youth", artist: "Lucas Cranach" },
  { title: "Bathers by a River", artist: "Henri Matisse" },
  { title: "The Old Guitarist", artist: "Pablo Picasso" },
  { title: "Nightlife", artist: "Archibald Motley" },
  { title: "Into the World There Came a Soul Called Ida", artist: "Ivan Albright" },
  { title: "Nepalese Vishnu as Vamana", artist: "Unknown" },
  { title: "Buddha Shakyamuni Seated in Meditation", artist: "Unknown" },
  { title: "The Poet's Garden", artist: "Vincent van Gogh" },
  { title: "Madame Cézanne in a Yellow Chair", artist: "Paul Cézanne" },
  { title: "Woman Reading", artist: "Henri Matisse" },
  { title: "The Beach at Sainte-Adresse", artist: "Claude Monet" },
  { title: "On the Bank of the Seine, Bennecourt", artist: "Claude Monet" },
  { title: "Frieze of Dancers", artist: "Edgar Degas" },
  { title: "Mother and Child", artist: "Mary Cassatt" },
  { title: "The Gulf Stream", artist: "Winslow Homer" },
  { title: "Croquet Scene", artist: "Winslow Homer" },
  { title: "The Rock", artist: "Peter Blume" },
];

const FILL_QUERIES = [
  "Vincent van Gogh",
  "Claude Monet",
  "Paul Cézanne",
  "Pierre-Auguste Renoir",
  "Edgar Degas",
  "Mary Cassatt",
  "Winslow Homer",
  "Katsushika Hokusai",
  "Rembrandt",
  "El Greco",
  "Gustave Caillebotte",
  "Georges Seurat",
  "Berthe Morisot",
  "James McNeill Whistler",
  "Jean-Baptiste-Camille Corot",
  "Camille Pissarro",
  "Alfred Sisley",
  "Gustave Courbet",
  "Eugène Delacroix",
  "Jean-Auguste-Dominique Ingres",
  "Francisco Goya",
  "Peter Paul Rubens",
  "Frans Hals",
  "Canaletto",
  "Anthony van Dyck",
  "Jacob van Ruisdael",
  "Jean-François Millet",
  "William-Adolphe Bouguereau",
  "Édouard Manet",
  "Henri Matisse",
  "Pablo Picasso",
  "John Singer Sargent",
  "Edward Hopper",
  "Grant Wood",
  "Titian",
  "Sandro Botticelli",
  "Diego Velázquez",
  "Francisco de Zurbarán",
  "Nicolas Poussin",
  "Lucas Cranach",
  "Jean Siméon Chardin",
  "Giovanni Bellini",
  "Paul Gauguin",
  "Henri de Toulouse-Lautrec",
  "Odilon Redon",
  "James Ensor",
  "Édouard Vuillard",
  "Pierre Bonnard",
  "George Bellows",
  "Childe Hassam",
  "John Constable",
  "J. M. W. Turner",
  "painting",
  "portrait",
  "landscape",
];

const FILL_PAGE_SIZE = 20;
const FILL_MAX_PAGES = 12;
const MAX_PER_FILL_QUERY = 12;

const throttle = new RequestThrottle(REQUEST_GAP_MS);

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function artistMatches(requestedArtist: string, artwork: AicArtwork): boolean {
  const requested = normalize(requestedArtist);
  const lastName = requested.split(" ").filter(Boolean).at(-1);
  const haystack = normalize(artwork.artist_title ?? "");

  if (!haystack || !lastName) {
    return false;
  }

  if (haystack.includes(requested) || haystack.includes(lastName)) {
    return true;
  }

  if (requestedArtist === "Vincent van Gogh") {
    return haystack.includes("van gogh") || haystack.includes("gogh");
  }

  if (requestedArtist === "Henri de Toulouse-Lautrec") {
    return haystack.includes("toulouse") && haystack.includes("lautrec");
  }

  return false;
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
    }
  }

  return best;
}

function searchUrl(query: string): string {
  const params = new URLSearchParams({
    q: query,
    limit: "8",
    fields: ARTWORK_FIELDS,
  });
  return `${AIC_SEARCH_URL}?${params.toString()}`;
}

async function searchAic(
  body: Record<string, unknown>,
): Promise<AicSearchResponse | { error: string }> {
  const result = await fetchJson<AicSearchResponse>(AIC_SEARCH_URL, {
    throttle,
    init: {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  });

  if (!result.ok) {
    return { error: result.error };
  }

  return result.data;
}

function detailUrl(id: number): string {
  const params = new URLSearchParams({ fields: ARTWORK_FIELDS });
  return `${AIC_API_BASE}/artworks/${id}?${params.toString()}`;
}

function buildImageUrl(iiifBase: string, imageId: string): string {
  return `${iiifBase.replace(/\/$/, "")}/${imageId}/full/843,/0/default.jpg`;
}

function movementFrom(artwork: AicArtwork): string | null {
  const explicit =
    nullableText(artwork.style_title) ??
    nullableText(artwork.style_titles?.find((value) => nullableText(value)));
  return normalizeMovementLabel(explicit);
}

function toSeedRow(
  artwork: AicArtwork,
  iiifBase: string,
): ArtworkSeedRow | { error: string } {
  if (artwork.is_public_domain !== true) {
    return { error: "is_public_domain is not true" };
  }

  const imageId = nullableText(artwork.image_id);
  if (!imageId) {
    return { error: "missing image" };
  }

  const title = nullableText(artwork.title);
  if (!title) {
    return { error: "title is missing" };
  }

  const artist = nullableText(artwork.artist_title);
  if (!artist || !isNamedArtist(artist)) {
    return { error: "missing artist" };
  }

  if (typeof artwork.id !== "number") {
    return { error: "id is missing" };
  }

  const imageUrl = buildImageUrl(iiifBase, imageId);
  if (!isUsableImageUrl(imageUrl)) {
    return { error: "invalid image URL" };
  }

  return {
    external_source: EXTERNAL_SOURCE,
    external_id: String(artwork.id),
    title,
    title_ko: null,
    artist,
    artist_ko: null,
    year_text: nullableText(artwork.date_display),
    movement: movementFrom(artwork),
    period: null,
    medium: nullableText(artwork.medium_display),
    museum: MUSEUM_NAME,
    country: nullableText(artwork.place_of_origin),
    short_description: stripHtml(artwork.short_description),
    historical_context: stripHtml(artwork.description),
    image_url: imageUrl,
    source_url: `https://www.artic.edu/artworks/${artwork.id}`,
    image_license: IMAGE_LICENSE,
    is_public_domain: true,
  };
}

async function fetchArtworkById(
  id: number,
): Promise<AicDetailResponse | { error: string }> {
  const result = await fetchJson<AicDetailResponse>(detailUrl(id), { throttle });
  if (!result.ok) {
    return { error: result.error };
  }
  return result.data;
}

function pickBestCandidate(
  requested: RequestedArtwork,
  candidates: AicArtwork[],
): AicArtwork | null {
  const ranked = candidates
    .filter((candidate) => {
      if (!candidate.title || typeof candidate.id !== "number") {
        return false;
      }
      return (
        artistMatches(requested.artist, candidate) &&
        titleScore(requested, candidate.title) >= 60
      );
    })
    .map((candidate) => ({
      candidate,
      score: titleScore(requested, candidate.title ?? ""),
    }))
    .sort((a, b) => b.score - a.score);

  return ranked[0]?.candidate ?? null;
}

async function resolveRequested(
  requested: RequestedArtwork,
): Promise<ArtworkSeedRow | SkippedRecord> {
  const queries = [
    `"${requested.title}" ${requested.artist}`,
    `${requested.title} ${requested.artist}`,
  ];
  let lastReason = "no confident title + artist match";

  for (const query of queries) {
    const search = await fetchJson<AicSearchResponse>(searchUrl(query), {
      throttle,
    });

    if (!search.ok) {
      lastReason = search.error;
      continue;
    }

    const candidate = pickBestCandidate(requested, search.data.data ?? []);
    if (!candidate?.id) {
      lastReason = "no confident title + artist match";
      continue;
    }

    const detail = await fetchArtworkById(candidate.id);
    if ("error" in detail) {
      lastReason = detail.error;
      continue;
    }

    const artwork = detail.data;
    if (!artwork) {
      lastReason = "detail request returned no artwork";
      continue;
    }

    const iiifBase = detail.config?.iiif_url ?? AIC_IIIF_BASE;
    const seed = toSeedRow(artwork, iiifBase);
    if ("error" in seed) {
      lastReason = seed.error;
      continue;
    }

    return seed;
  }

  return {
    identifier: `${requested.title} — ${requested.artist}`,
    reason: lastReason,
  };
}

async function collectFillRows(
  existingIds: Set<string>,
  needed: number,
  skipped: SkippedRecord[],
): Promise<{ rows: ArtworkSeedRow[]; fetched: number; duplicates: number }> {
  const rows: ArtworkSeedRow[] = [];
  let fetched = 0;
  let duplicates = 0;

  for (const query of FILL_QUERIES) {
    if (rows.length >= needed) {
      break;
    }

    let acceptedForQuery = 0;

    for (let page = 0; page < FILL_MAX_PAGES; page += 1) {
      if (rows.length >= needed || acceptedForQuery >= MAX_PER_FILL_QUERY) {
        break;
      }

      const from = page * FILL_PAGE_SIZE;
      const search = await searchAic({
        q: query,
        from,
        size: FILL_PAGE_SIZE,
        fields: ARTWORK_FIELD_LIST,
        query: {
          bool: {
            filter: [
              { term: { is_public_domain: true } },
              { exists: { field: "image_id" } },
              { exists: { field: "artist_title" } },
            ],
          },
        },
      });

      if ("error" in search) {
        skipped.push({
          identifier: `fill query ${query} from=${from}`,
          reason: search.error,
        });
        continue;
      }

      const hits = search.data ?? [];
      if (hits.length === 0) {
        break;
      }

      for (const candidate of hits) {
        if (rows.length >= needed || acceptedForQuery >= MAX_PER_FILL_QUERY) {
          break;
        }

        if (typeof candidate.id !== "number") {
          skipped.push({ identifier: query, reason: "search hit missing id" });
          continue;
        }

        const externalId = String(candidate.id);
        if (existingIds.has(externalId)) {
          duplicates += 1;
          continue;
        }

        fetched += 1;
        let seed = toSeedRow(
          candidate,
          search.config?.iiif_url ?? AIC_IIIF_BASE,
        );

        if ("error" in seed) {
          const detail = await fetchArtworkById(candidate.id);
          if ("error" in detail) {
            skipped.push({
              identifier: `aic:${externalId}`,
              reason: detail.error,
            });
            continue;
          }

          const artwork = detail.data;
          if (!artwork) {
            skipped.push({
              identifier: `aic:${externalId}`,
              reason: "detail request returned no artwork",
            });
            continue;
          }

          seed = toSeedRow(
            artwork,
            detail.config?.iiif_url ?? AIC_IIIF_BASE,
          );
        }

        if ("error" in seed) {
          skipped.push({ identifier: `aic:${externalId}`, reason: seed.error });
          continue;
        }

        existingIds.add(externalId);
        rows.push(seed);
        acceptedForQuery += 1;
        console.log(
          `OK  ${seed.title} — ${seed.artist} (id ${seed.external_id})`,
        );
      }

      if (hits.length < FILL_PAGE_SIZE) {
        break;
      }
    }
  }

  return { rows, fetched, duplicates };
}

async function main(): Promise<void> {
  const rows: ArtworkSeedRow[] = [];
  const skipped: SkippedRecord[] = [];
  const seenIds = new Set<string>();
  let fetchedCount = 0;
  let duplicateCount = 0;

  for (const [index, requested] of REQUESTED_ARTWORKS.entries()) {
    if (rows.length >= TARGET_COUNT) {
      break;
    }

    fetchedCount += 1;
    const result = await resolveRequested(requested);

    if (!("external_id" in result)) {
      skipped.push(result);
      console.warn(`SKIP ${result.identifier}: ${result.reason}`);
    } else if (seenIds.has(result.external_id)) {
      duplicateCount += 1;
      skipped.push({
        identifier: `${result.title} — ${result.artist}`,
        reason: `duplicate external_id ${result.external_id}`,
      });
      console.warn(`DUP  ${result.title} (id ${result.external_id})`);
    } else {
      seenIds.add(result.external_id);
      rows.push(result);
      console.log(
        `OK  ${result.title} — ${result.artist} (id ${result.external_id})`,
      );
    }

    if ((index + 1) % BATCH_SIZE === 0) {
      await new Promise((resolve) => setTimeout(resolve, BATCH_PAUSE_MS));
    }
  }

  if (rows.length < TARGET_COUNT) {
    const fillers = await collectFillRows(
      seenIds,
      TARGET_COUNT - rows.length,
      skipped,
    );
    fetchedCount += fillers.fetched;
    duplicateCount += fillers.duplicates;
    rows.push(...fillers.rows);
  }

  if (rows.length < TARGET_COUNT) {
    console.warn(
      `Reached only ${rows.length} valid AIC artworks (target ${TARGET_COUNT}).`,
    );
  }

  const sql = renderArtworkSeedSql({
    generator: "scripts/import-aic-artworks.ts",
    sourceLabel:
      "Art Institute of Chicago public API (https://api.artic.edu/api/v1)",
    rows,
    skipped,
  });
  const outputPath = await writeSeedFile(
    pathJoin("supabase", "seed-aic-artworks.sql"),
    sql,
  );

  printImportSummary({
    fetchedCount,
    validCount: rows.length,
    skippedCount: skipped.length,
    duplicateCount,
    missingArtistCount: countMissingArtist(skipped),
    missingImageCount: countMissingImage(skipped),
    sqlRowCount: (sql.match(/^INSERT INTO public\.artworks /gm) ?? []).length,
    outputPath,
  });
}

function pathJoin(...parts: string[]): string {
  return parts.join("/");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
