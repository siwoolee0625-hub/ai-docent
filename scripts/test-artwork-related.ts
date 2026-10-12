import { createClient } from "@supabase/supabase-js";
import { type Artwork, parseArtworkRow } from "@/lib/artwork";
import { dedupeExactDiscoveryArtworks } from "@/lib/artwork-discovery";
import {
  isSameArtist,
  pickRelatedArtworkSections,
  pickRelatedArtworks,
  pickSameArtistArtworks,
  pickSimilarArtworks,
  relatedArtworkKind,
} from "@/lib/artwork-related";
import { loadLocalEnvFiles } from "./lib/local-env.ts";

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

const starryNight = artwork({
  id: "starry-night",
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
  image_url: "https://example.com/starry.jpg",
});

const sunflowers = artwork({
  id: "sunflowers",
  title: "Sunflowers",
  title_ko: "해바라기",
  artist: "Van Gogh",
  artist_ko: "빈센트 반고흐",
  year_text: "1888",
  movement: "Post-Impressionism",
  period: "19th century",
  medium: "Oil on canvas",
  museum: "National Gallery",
  country: "Netherlands",
  image_url: "https://example.com/sunflowers.jpg",
});

const bedroom = artwork({
  id: "bedroom",
  title: "The Bedroom",
  title_ko: "아를의 침실",
  artist: "Vincent van Gogh",
  year_text: "1888",
  movement: "Post-Impressionism",
  medium: "Oil on canvas",
  country: "Netherlands",
  image_url: "https://example.com/bedroom.jpg",
});

const starryDuplicate = artwork({
  id: "starry-night-dup",
  title: "The Starry Night",
  title_ko: "별이 빛나는 밤",
  artist: "Vincent van Gogh",
  artist_ko: "빈센트 반 고흐",
  year_text: "1889",
  museum: "Museum of Modern Art",
  medium: "Oil on canvas",
  image_url: "https://example.com/starry.jpg",
});

const seurat = artwork({
  id: "grande-jatte",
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
  image_url: "https://example.com/jatte.jpg",
});

const monet = artwork({
  id: "water-lilies",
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
  image_url: "https://example.com/lilies.jpg",
});

const moonJar = artwork({
  id: "moon-jar",
  title: "White porcelain moon jar",
  title_ko: "백자 달항아리",
  artist: "작가 미상",
  artist_ko: "작가 미상",
  year_text: "18th century",
  period: "조선",
  medium: "White porcelain",
  museum: "국립중앙박물관",
  country: "Korea",
  image_url: "https://example.com/moonjar.jpg",
});

const celadonPrunus = artwork({
  id: "celadon-vase",
  title: "Celadon prunus vase",
  title_ko: "청자 매병",
  year_text: "12th century",
  period: "고려",
  medium: "Celadon",
  museum: "국립중앙박물관",
  country: "대한민국",
  image_url: "https://example.com/celadon.jpg",
});

const porcelainBottle = artwork({
  id: "porcelain-bottle",
  title: "White porcelain bottle",
  title_ko: "백자 병",
  artist: "작가 미상",
  artist_ko: "작가 미상",
  year_text: "18th century",
  period: "조선",
  medium: "Porcelain",
  museum: "리움",
  country: "Korea",
  image_url: "https://example.com/bottle.jpg",
});

const bronzeBuddha = artwork({
  id: "bronze-buddha",
  title: "Gilt-bronze Buddha",
  title_ko: "금동불상",
  medium: "Bronze",
  country: "Korea",
  period: "통일신라",
  year_text: "8th century",
  image_url: "https://example.com/buddha.jpg",
});

const rosesInAVase = artwork({
  id: "roses-in-a-vase",
  title: "Roses in a Vase",
  title_ko: "꽃병의 장미",
  artist: "Vincent van Gogh",
  year_text: "1890",
  movement: "Post-Impressionism",
  medium: "Oil on canvas",
  country: "Netherlands",
  image_url: "https://example.com/roses.jpg",
});

const unknownArtistPrint = artwork({
  id: "unknown-print",
  title: "Landscape print",
  medium: "Woodblock print",
  country: "Japan",
});

const catalog = [
  starryNight,
  sunflowers,
  bedroom,
  starryDuplicate,
  seurat,
  monet,
  moonJar,
  celadonPrunus,
  porcelainBottle,
  bronzeBuddha,
  rosesInAVase,
  unknownArtistPrint,
];

function idsOf(artworks: Artwork[]): string[] {
  return artworks.map((item) => item.id);
}

function runFixtureTests() {
  check(
    "Van Gogh aliases match across artist / artist_ko",
    isSameArtist(starryNight, sunflowers) && isSameArtist(starryNight, bedroom),
  );

  const vanGoghSections = pickRelatedArtworkSections(starryNight, catalog);
  check(
    "Van Gogh work recommends other Van Gogh works",
    vanGoghSections.sameArtistWorks.some((item) => item.id === "sunflowers") &&
      vanGoghSections.sameArtistWorks.some((item) => item.id === "bedroom"),
    idsOf(vanGoghSections.sameArtistWorks).join(","),
  );
  check(
    "current artwork is never recommended",
    !idsOf([
      ...vanGoghSections.sameArtistWorks,
      ...vanGoghSections.similarWorks,
    ]).includes("starry-night"),
  );
  check(
    "exact duplicate of current artwork is excluded",
    !idsOf([
      ...vanGoghSections.sameArtistWorks,
      ...vanGoghSections.similarWorks,
    ]).includes("starry-night-dup"),
  );
  check(
    "same-artist and similar sections do not share cards",
    vanGoghSections.sameArtistWorks.every(
      (item) => !vanGoghSections.similarWorks.some((similar) => similar.id === item.id),
    ),
    `${idsOf(vanGoghSections.sameArtistWorks).join("|")} / ${idsOf(vanGoghSections.similarWorks).join("|")}`,
  );

  const paintingSimilar = pickSimilarArtworks(starryNight, catalog, {
    excludeIds: vanGoghSections.sameArtistWorks.map((item) => item.id),
  });
  check(
    "painting similar works stay paintings, not ceramics/objects",
    paintingSimilar.length > 0 &&
      paintingSimilar.every((item) => relatedArtworkKind(item) !== "object") &&
      !idsOf(paintingSimilar).includes("moon-jar"),
    idsOf(paintingSimilar).join(","),
  );

  const ceramicSections = pickRelatedArtworkSections(moonJar, catalog);
  check(
    "unknown-artist ceramic hides same-artist section",
    ceramicSections.sameArtistWorks.length === 0,
  );
  check(
    "Korean ceramic similar works stay objects, not random paintings",
    ceramicSections.similarWorks.length > 0 &&
      ceramicSections.similarWorks.every((item) => relatedArtworkKind(item) !== "painting") &&
      !/roses in a vase/i.test(
        ceramicSections.similarWorks.map((item) => item.title).join(" "),
      ) &&
      ceramicSections.similarWorks.some((item) =>
        ["celadon-vase", "porcelain-bottle"].includes(item.id),
      ) &&
      !ceramicSections.similarWorks.some((item) =>
        ["starry-night", "sunflowers", "grande-jatte", "bronze-buddha", "roses-in-a-vase"].includes(item.id),
      ),
    idsOf(ceramicSections.similarWorks).join(","),
  );

  const lonely = artwork({
    id: "lonely",
    title: "Untitled fragment",
  });
  const empty = pickRelatedArtworkSections(lonely, catalog);
  check(
    "empty sections stay empty when there is no metadata overlap",
    empty.sameArtistWorks.length === 0 && empty.similarWorks.length === 0,
  );

  const demoRelated = pickRelatedArtworks(starryNight, catalog);
  check(
    "demo related-rail helper still returns same-artist neighbors",
    demoRelated.some((item) => item.id === "sunflowers"),
    idsOf(demoRelated).join(","),
  );

  const sameArtist = pickSameArtistArtworks(starryNight, catalog, 4);
  check(
    "same-artist picker caps at the requested limit after extras",
    sameArtist.length <= 8 && sameArtist.length >= 2,
    String(sameArtist.length),
  );
}

async function loadCatalog(): Promise<Artwork[]> {
  await loadLocalEnvFiles();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!supabaseUrl || !supabaseKey) {
    return [];
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const pageSize = 500;
  const rows: Artwork[] = [];
  for (let from = 0; from < 20_000; from += pageSize) {
    const { data, error } = await supabase
      .from("artworks")
      .select(
        "id, external_source, external_id, title, title_ko, artist, artist_ko, year_text, movement, period, medium, museum, country, image_url, source_url, is_public_domain",
      )
      .range(from, from + pageSize - 1);
    if (error) {
      throw new Error(error.message);
    }
    const page = (data ?? []).flatMap((row) => {
      const parsed = parseArtworkRow(row);
      return parsed ? [parsed] : [];
    });
    rows.push(...page);
    if (page.length < pageSize) {
      break;
    }
  }
  return dedupeExactDiscoveryArtworks(rows);
}

function findCatalogArtwork(
  catalogRows: Artwork[],
  match: (artwork: Artwork) => boolean,
): Artwork | null {
  return catalogRows.find(match) ?? null;
}

async function runCatalogTests() {
  let catalogRows: Artwork[] = [];
  try {
    catalogRows = await loadCatalog();
  } catch (error) {
    check(
      "live catalog loaded",
      false,
      error instanceof Error ? error.message : String(error),
    );
    return;
  }

  if (catalogRows.length === 0) {
    console.log("skip  live catalog checks — Supabase env not available");
    return;
  }

  check(
    "live catalog has the expected unique artwork range",
    catalogRows.length >= 1000 && catalogRows.length <= 1400,
    String(catalogRows.length),
  );

  const vanGogh =
    findCatalogArtwork(
      catalogRows,
      (item) =>
        /starry night|별이 빛나는 밤/i.test(`${item.title} ${item.title_ko ?? ""}`) &&
        isSameArtist(item, { ...item, artist: "Vincent van Gogh", artist_ko: "빈센트 반 고흐" }),
    ) ??
    findCatalogArtwork(catalogRows, (item) =>
      isSameArtist(item, {
        ...item,
        artist: "Vincent van Gogh",
        artist_ko: "빈센트 반 고흐",
      }),
    );

  if (!vanGogh) {
    check("Van Gogh artwork exists in catalog", false);
    return;
  }

  const vanGoghSections = pickRelatedArtworkSections(vanGogh, catalogRows);
  check(
    "catalog Van Gogh work shows other Van Gogh works",
    vanGoghSections.sameArtistWorks.length > 0 &&
      vanGoghSections.sameArtistWorks.every((item) => isSameArtist(vanGogh, item)) &&
      !idsOf(vanGoghSections.sameArtistWorks).includes(vanGogh.id),
    `${vanGogh.title} → ${vanGoghSections.sameArtistWorks.map((item) => item.title).join(" | ")}`,
  );
  check(
    "catalog Van Gogh current work is not in either section",
    !idsOf([
      ...vanGoghSections.sameArtistWorks,
      ...vanGoghSections.similarWorks,
    ]).includes(vanGogh.id),
  );
  check(
    "catalog sections do not share duplicate cards",
    vanGoghSections.sameArtistWorks.every(
      (item) => !vanGoghSections.similarWorks.some((similar) => similar.id === item.id),
    ),
  );

  const painting =
    findCatalogArtwork(
      catalogRows,
      (item) =>
        relatedArtworkKind(item) === "painting" &&
        Boolean(item.movement?.trim()) &&
        item.id !== vanGogh.id,
    ) ?? vanGogh;
  const paintingSections = pickRelatedArtworkSections(painting, catalogRows);
  check(
    "catalog painting similar works are not objects",
    paintingSections.similarWorks.every((item) => relatedArtworkKind(item) !== "object"),
    paintingSections.similarWorks
      .map((item) => `${item.title} (${relatedArtworkKind(item)})`)
      .join(" | "),
  );

  const ceramic =
    findCatalogArtwork(
      catalogRows,
      (item) =>
        /달항아리|백자|청자/.test(`${item.title} ${item.title_ko ?? ""} ${item.medium ?? ""}`) &&
        relatedArtworkKind(item) !== "painting",
    ) ??
    findCatalogArtwork(
      catalogRows,
      (item) =>
        relatedArtworkKind(item) === "object" &&
        /한국|대한민국|korea/i.test(`${item.country ?? ""} ${item.museum ?? ""}`) &&
        /도자기|청자|백자|항아리|ceramic|porcelain|celadon/i.test(
          `${item.title} ${item.title_ko ?? ""} ${item.medium ?? ""}`,
        ),
    );
  if (!ceramic) {
    check("Korean ceramic/object exists in catalog", false);
    return;
  }

  const ceramicSections = pickRelatedArtworkSections(ceramic, catalogRows);
  check(
    "catalog ceramic similar works stay objects",
    ceramicSections.similarWorks.length > 0 &&
      ceramicSections.similarWorks.every((item) => relatedArtworkKind(item) !== "painting"),
    `${ceramic.title} → ${ceramicSections.similarWorks.map((item) => item.title).join(" | ")}`,
  );
}

async function main() {
  runFixtureTests();
  await runCatalogTests();

  const passed = tests.filter((test) => test.ok).length;
  console.log("");
  console.log(`${passed}/${tests.length} passed`);
  if (passed !== tests.length) {
    process.exitCode = 1;
  }
}

await main();
