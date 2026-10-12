import { createClient } from "@supabase/supabase-js";
import { type Artwork, parseArtworkRow } from "@/lib/artwork";
import { dedupeExactDiscoveryArtworks } from "@/lib/artwork-discovery";
import {
  buildExploreIndexedCatalog,
  filterExploreIndexedArtworks,
} from "@/lib/explore-index";
import {
  ARTIST_SEARCH_RANK,
  ARTWORK_SEARCH_RANK,
  buildExploreArtistSearchIndex,
  buildExploreArtworkSearchIndex,
  searchExploreArtists,
  searchExploreArtworks,
  shouldLeadWithArtists,
} from "@/lib/explore-search";
import { parseArtistProfileRow, type ArtistProfile } from "@/lib/exhibition";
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

function profile(
  partial: Partial<ArtistProfile> & Pick<ArtistProfile, "id" | "canonical_name">,
): ArtistProfile {
  return {
    name_ko: null,
    name_en: null,
    birth_year: null,
    death_year: null,
    nationality: null,
    movement: null,
    short_bio: null,
    short_bio_ko: null,
    image_url: null,
    source_url: null,
    ...partial,
  };
}

const starryNight = artwork({
  id: "starry-night",
  title: "The Starry Night",
  title_ko: "별이 빛나는 밤",
  artist: "Vincent van Gogh",
  artist_ko: "빈센트 반 고흐",
  museum: "Museum of Modern Art",
  movement: "Post-Impressionism",
  medium: "Oil on canvas",
});

const sunflowers = artwork({
  id: "sunflowers",
  title: "Sunflowers",
  title_ko: "해바라기",
  artist: "Vincent van Gogh",
  artist_ko: "빈센트 반 고흐",
  museum: "National Gallery",
});

const nightCafe = artwork({
  id: "night-cafe",
  title: "The Night Café",
  title_ko: "밤의 카페",
  artist: "Vincent van Gogh",
  artist_ko: "빈센트 반 고흐",
  museum: "Yale University Art Gallery",
});

const monaLisa = artwork({
  id: "mona-lisa",
  title: "Mona Lisa",
  title_ko: "모나리자",
  artist: "Leonardo da Vinci",
  artist_ko: "레오나르도 다 빈치",
  museum: "Musée du Louvre",
});

const greatWave = artwork({
  id: "great-wave",
  title: "Under the Wave off Kanagawa",
  title_ko: "가나가와 앞바다의 파도",
  artist: "Katsushika Hokusai",
  artist_ko: "가쓰시카 호쿠사이",
  museum: "Metropolitan Museum of Art",
});

const koreanWork = artwork({
  id: "hojakdo",
  title: "호작도",
  artist: "작자 미상",
  museum: "국립중앙박물관",
  external_source: "cha",
});

const vanGoghProfile = profile({
  id: "artist-van-gogh",
  canonical_name: "Vincent van Gogh",
  name_ko: "빈센트 반 고흐",
  name_en: "Vincent van Gogh",
  birth_year: 1853,
  death_year: 1890,
  nationality: "Dutch",
});

const leonardoProfile = profile({
  id: "artist-leonardo",
  canonical_name: "Leonardo da Vinci",
  name_ko: "레오나르도 다 빈치",
  name_en: "Leonardo da Vinci",
  birth_year: 1452,
  death_year: 1519,
  nationality: "Italian",
});

const hokusaiProfile = profile({
  id: "artist-hokusai",
  canonical_name: "Katsushika Hokusai",
  name_ko: "가쓰시카 호쿠사이",
  name_en: "Katsushika Hokusai",
  birth_year: 1760,
  death_year: 1849,
  nationality: "Japanese",
});

const unknownProfile = profile({
  id: "artist-unknown",
  canonical_name: "작가 미상",
  name_ko: "작가 미상",
});

const catalog = buildExploreIndexedCatalog([
  koreanWork,
  starryNight,
  sunflowers,
  nightCafe,
  monaLisa,
  greatWave,
  artwork({
    id: "starry-night-dup",
    title: "The Starry Night",
    title_ko: "별이 빛나는 밤",
    artist: "Vincent van Gogh",
    artist_ko: "빈센트 반 고흐",
    museum: "Museum of Modern Art",
  }),
]);

const artworkIndex = buildExploreArtworkSearchIndex(catalog.items);
const artistIndex = buildExploreArtistSearchIndex([
  vanGoghProfile,
  leonardoProfile,
  hokusaiProfile,
  unknownProfile,
]);

function runArtistTests() {
  for (const query of ["고흐", "반 고흐", "Van Gogh", "Vincent van Gogh"]) {
    const hits = searchExploreArtists(artistIndex, query);
    check(
      `artist query ${JSON.stringify(query)} resolves to Van Gogh`,
      hits.length === 1 && hits[0]?.id === "artist-van-gogh",
      hits.map((hit) => `${hit.displayName}:${hit.rank}`).join(", ") || "none",
    );
  }

  check(
    "고흐 is a name/alias/prefix/substring artist match",
    (searchExploreArtists(artistIndex, "고흐")[0]?.rank ?? 99) <=
      ARTIST_SEARCH_RANK.substring,
  );

  check(
    "Van Gogh ranks as an exact official name",
    searchExploreArtists(artistIndex, "Vincent van Gogh")[0]?.rank ===
      ARTIST_SEARCH_RANK.exactName,
  );

  for (const query of ["다빈치", "Leonardo", "레오나르도 다 빈치"]) {
    const hits = searchExploreArtists(artistIndex, query);
    check(
      `artist query ${JSON.stringify(query)} resolves to Leonardo`,
      hits.length === 1 && hits[0]?.id === "artist-leonardo",
      hits.map((hit) => `${hit.displayName}:${hit.rank}`).join(", ") || "none",
    );
  }

  for (const query of ["호쿠사이", "Hokusai"]) {
    const hits = searchExploreArtists(artistIndex, query);
    check(
      `artist query ${JSON.stringify(query)} resolves to Hokusai`,
      hits.length === 1 && hits[0]?.id === "artist-hokusai",
      hits.map((hit) => `${hit.displayName}:${hit.rank}`).join(", ") || "none",
    );
  }

  check(
    "unknown artist profiles are not returned",
    searchExploreArtists(artistIndex, "작가 미상").length === 0 &&
      searchExploreArtists(artistIndex, "미상").every(
        (hit) => hit.displayName !== "작가 미상",
      ),
  );

  check(
    "duplicate English name is omitted from display fields",
    artistIndex.find((item) => item.id === "artist-van-gogh")?.originalName ===
      "Vincent van Gogh" &&
      buildExploreArtistSearchIndex([
        profile({
          id: "kim",
          canonical_name: "김환기",
          name_ko: "김환기",
          name_en: "김환기",
        }),
      ])[0]?.originalName === null,
  );

  check(
    "missing lifespan or nationality is omitted",
    buildExploreArtistSearchIndex([
      profile({
        id: "no-dates",
        canonical_name: "Claude Monet",
        name_ko: "클로드 모네",
        name_en: "Claude Monet",
      }),
    ])[0]?.lifespan === null,
  );

  const crowded = buildExploreArtistSearchIndex(
    Array.from({ length: 8 }, (_, index) =>
      profile({
        id: `artist-gogh-${index}`,
        canonical_name: `Vincent van Gogh ${index}`,
        name_ko: `빈센트 반 고흐 ${index}`,
        name_en: `Vincent van Gogh ${index}`,
      }),
    ),
  );
  check(
    "artist results cap at 5",
    searchExploreArtists(crowded, "고흐").length === 5,
  );
}

function runArtworkTests() {
  const goghWorks = searchExploreArtworks(artworkIndex, "고흐");
  check(
    "고흐 returns Van Gogh catalog works",
    goghWorks.some((hit) => hit.artwork.id === "starry-night") &&
      goghWorks.some((hit) => hit.artwork.id === "sunflowers") &&
      goghWorks.every((hit) => hit.artwork.artist === "Vincent van Gogh"),
    goghWorks.map((hit) => hit.artwork.id).join(", "),
  );

  const starry = searchExploreArtworks(artworkIndex, "별이 빛나는 밤");
  check(
    "별이 빛나는 밤 ranks Starry Night near the top",
    starry[0]?.artwork.id === "starry-night" &&
      starry[0]?.rank === ARTWORK_SEARCH_RANK.exactTitle,
    starry.map((hit) => `${hit.artwork.id}:${hit.rank}`).join(", "),
  );

  const domestic = filterExploreIndexedArtworks(catalog.items, {
    query: "",
    location: "국내",
    museum: "전체",
    movement: "전체",
    period: "전체",
  });
  const globalMona = searchExploreArtworks(artworkIndex, "모나리자");
  check(
    "국내 browse does not include Mona Lisa",
    domestic.every((item) => item.id !== "mona-lisa"),
  );
  check(
    "모나리자 search is global even if 국내 is selected",
    globalMona.some((hit) => hit.artwork.id === "mona-lisa") &&
      globalMona[0]?.rank === ARTWORK_SEARCH_RANK.exactTitle,
    globalMona.map((hit) => `${hit.artwork.id}:${hit.rank}`).join(", "),
  );

  const hokusaiWorks = searchExploreArtworks(artworkIndex, "호쿠사이");
  check(
    "호쿠사이 returns Hokusai artworks",
    hokusaiWorks.some((hit) => hit.artwork.id === "great-wave"),
    hokusaiWorks.map((hit) => hit.artwork.id).join(", "),
  );

  check(
    "unknown query returns no artwork or artist hits",
    searchExploreArtworks(artworkIndex, "존재하지않는작품xyz").length === 0 &&
      searchExploreArtists(artistIndex, "존재하지않는작품xyz").length === 0,
  );

  check(
    "search results are exact-deduped by artwork id",
    new Set(goghWorks.map((hit) => hit.artwork.id)).size === goghWorks.length,
  );

  const goghArtists = searchExploreArtists(artistIndex, "고흐");
  check(
    "고흐 leads with the artist section",
    shouldLeadWithArtists(goghArtists, goghWorks) === true,
  );
  check(
    "모나리자 keeps artworks first because the title match is stronger",
    shouldLeadWithArtists(
      searchExploreArtists(artistIndex, "모나리자"),
      globalMona,
    ) === false,
  );

  const museumHits = searchExploreArtworks(artworkIndex, "루브르");
  check(
    "museum display aliases are searchable",
    museumHits.some((hit) => hit.artwork.id === "mona-lisa") &&
      museumHits[0]?.rank === ARTWORK_SEARCH_RANK.meta,
    museumHits.map((hit) => `${hit.artwork.id}:${hit.rank}`).join(", "),
  );
}

runArtistTests();
runArtworkTests();

await runLiveCatalogTests();

const failed = tests.filter((test) => !test.ok);
console.log("");
console.log(`${tests.length - failed.length}/${tests.length} passed`);
if (failed.length > 0) {
  process.exitCode = 1;
}

async function runLiveCatalogTests() {
  let live: { artworks: Artwork[]; profiles: ArtistProfile[] } | null = null;
  try {
    live = await loadLiveData();
  } catch (error) {
    check(
      "live catalog loaded",
      false,
      error instanceof Error ? error.message : String(error),
    );
    return;
  }
  if (!live) {
    console.log("skip  live catalog checks — Supabase env not available");
    return;
  }

  const unique = dedupeExactDiscoveryArtworks(live.artworks);
  const catalogItems = buildExploreIndexedCatalog(unique).items;
  const liveArtworkIndex = buildExploreArtworkSearchIndex(catalogItems);
  const liveArtistIndex = buildExploreArtistSearchIndex(live.profiles);

  check("live catalog loaded", unique.length > 0 && live.profiles.length > 0, `${unique.length} works, ${live.profiles.length} artists`);

  const goghArtists = searchExploreArtists(liveArtistIndex, "고흐");
  const goghWorks = searchExploreArtworks(liveArtworkIndex, "고흐");
  check(
    "live 고흐 returns Van Gogh artist",
    goghArtists[0]?.displayName.includes("고흐") === true,
    goghArtists.map((hit) => hit.displayName).join(", ") || "none",
  );
  check(
    "live 고흐 returns Van Gogh artworks",
    goghWorks.some((hit) => /gogh|고흐/i.test(`${hit.artwork.artist} ${hit.artwork.artist_ko}`)),
    goghWorks.slice(0, 5).map((hit) => hit.artwork.title).join(" | ") || "none",
  );

  const starry = searchExploreArtworks(liveArtworkIndex, "별이 빛나는 밤");
  check(
    "live 별이 빛나는 밤 ranks Starry Night near the top",
    /starry night/i.test(starry[0]?.artwork.title ?? ""),
    starry.slice(0, 3).map((hit) => `${hit.artwork.title}:${hit.rank}`).join(" | ") || "none",
  );

  const domestic = filterExploreIndexedArtworks(catalogItems, {
    query: "",
    location: "국내",
    museum: "전체",
    movement: "전체",
    period: "전체",
  });
  const mona = searchExploreArtworks(liveArtworkIndex, "모나리자");
  const monaTitle = `${mona[0]?.artwork.title ?? ""} ${mona[0]?.artwork.title_ko ?? ""}`;
  check(
    "live 모나리자 is global while 국내 browse excludes it",
    /mona lisa|monna lisa|joconde|모나리자/i.test(monaTitle) &&
      domestic.every(
        (item) =>
          !/mona lisa|monna lisa|joconde|모나리자/i.test(
            `${item.title} ${item.title_ko ?? ""}`,
          ),
      ),
    mona[0]?.artwork.title ?? "none",
  );

  const hokusaiArtists = searchExploreArtists(liveArtistIndex, "호쿠사이");
  const hokusaiWorks = searchExploreArtworks(liveArtworkIndex, "호쿠사이");
  check(
    "live 호쿠사이 returns Hokusai artist and artworks",
    /hokusai|호쿠사이/i.test(hokusaiArtists[0]?.displayName ?? "") &&
      hokusaiWorks.some((hit) => /hokusai|호쿠사이/i.test(`${hit.artwork.artist} ${hit.artwork.artist_ko}`)),
    `${hokusaiArtists[0]?.displayName ?? "none"} / ${hokusaiWorks[0]?.artwork.title ?? "none"}`,
  );

  check(
    "live unknown query is empty",
    searchExploreArtworks(liveArtworkIndex, "존재하지않는작품xyz").length === 0 &&
      searchExploreArtists(liveArtistIndex, "존재하지않는작품xyz").length === 0,
  );
}

async function loadLiveData(): Promise<{
  artworks: Artwork[];
  profiles: ArtistProfile[];
} | null> {
  await loadLocalEnvFiles();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!supabaseUrl || !supabaseKey) {
    return null;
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
      .range(from, from + 499);
    if (error) {
      throw new Error(error.message);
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

  const profiles: ArtistProfile[] = [];
  for (let from = 0; from < 5_000; from += 500) {
    const { data, error } = await supabase
      .from("artist_profiles")
      .select(
        "id, canonical_name, name_ko, name_en, birth_year, death_year, nationality, movement, short_bio, short_bio_ko, image_url, source_url",
      )
      .range(from, from + 499);
    if (error) {
      throw new Error(error.message);
    }
    profiles.push(
      ...(data ?? []).flatMap((row) => {
        const parsed = parseArtistProfileRow(row);
        return parsed ? [parsed] : [];
      }),
    );
    if (!data || data.length < 500) {
      break;
    }
  }

  return { artworks, profiles };
}
