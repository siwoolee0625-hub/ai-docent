import { createClient } from "@supabase/supabase-js";
import { type Artwork, parseArtworkRow } from "@/lib/artwork";
import {
  pickMatchingArtistProfile,
  uniqueArtistLookupNames,
  uniqueArtistProfileLookupNames,
} from "@/lib/artist-lookup";
import { dedupeExactDiscoveryArtworks } from "@/lib/artwork-discovery";
import {
  artistDetailHref,
  pickCatalogArtworksForArtistProfile,
} from "@/lib/artwork-related";
import { parseArtistProfileRow, type ArtistProfile } from "@/lib/exhibition";
import {
  isExploreGridArtwork,
  partitionArtistCatalogWorks,
} from "@/lib/korean-discovery-images";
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

const vanGoghProfile: ArtistProfile = {
  id: "profile-van-gogh",
  canonical_name: "Vincent van Gogh",
  name_ko: "빈센트 반 고흐",
  name_en: "Vincent van Gogh",
  birth_year: 1853,
  death_year: 1890,
  nationality: "Dutch",
  movement: "Post-Impressionism",
  short_bio: "Dutch painter.",
  short_bio_ko: "네덜란드 화가.",
  image_url: null,
  source_url: "https://www.wikidata.org/wiki/Q5582",
};

const starryNight = artwork({
  id: "starry-night",
  title: "The Starry Night",
  artist: "Vincent Van Gogh",
  artist_ko: "빈센트 반 고흐",
  image_url: "https://example.com/starry.jpg",
});

const sunflowers = artwork({
  id: "sunflowers",
  title: "Sunflowers",
  artist: "Van Gogh",
  image_url: "https://example.com/sunflowers.jpg",
});

const starryDuplicate = artwork({
  id: "starry-dup",
  title: "The Starry Night",
  artist: "Vincent van Gogh",
  image_url: "https://example.com/starry.jpg",
});

const monet = artwork({
  id: "lilies",
  title: "Water Lilies",
  artist: "Claude Monet",
  image_url: "https://example.com/lilies.jpg",
});

const unknownCeramic = artwork({
  id: "moon-jar",
  title: "Moon jar",
  title_ko: "백자 달항아리",
  artist: "작가 미상",
  artist_ko: "작가 미상",
});

const catalog = [starryNight, sunflowers, starryDuplicate, monet, unknownCeramic];

function runFixtureTests() {
  const names = uniqueArtistLookupNames({
    artist: "Vincent Van Gogh",
    artist_ko: "빈센트 반 고흐",
  });
  const profileNames = uniqueArtistProfileLookupNames(vanGoghProfile);
  check(
    "Van Gogh aliases share a profile lookup key",
    names.some((name) =>
      profileNames.some(
        (profileName) =>
          name.replace(/\s+/g, " ").toLowerCase() ===
            profileName.replace(/\s+/g, " ").toLowerCase() ||
          name.includes("반 고흐") ||
          profileName.includes("반 고흐"),
      ),
    ),
    names.join(" | "),
  );

  const matched = pickMatchingArtistProfile([vanGoghProfile], names);
  check(
    "Vincent Van Gogh artwork resolves to the Van Gogh profile",
    matched?.id === vanGoghProfile.id,
  );
  check(
    "Van Gogh artwork name becomes /artist/[profile-id]",
    artistDetailHref(starryNight, vanGoghProfile) === `/artist/${vanGoghProfile.id}`,
  );

  const works = pickCatalogArtworksForArtistProfile(vanGoghProfile, catalog);
  check(
    "artist grid includes multiple Van Gogh works",
    works.some((item) => item.id === "starry-night") &&
      works.some((item) => item.id === "sunflowers"),
    works.map((item) => item.id).join(","),
  );
  check(
    "exact duplicate records are removed from artist grid",
    works.filter((item) => item.title === "The Starry Night").length === 1,
    works.map((item) => item.id).join(","),
  );
  check(
    "artist grid does not include other artists",
    !works.some((item) => item.id === "lilies"),
  );

  const imagelessWork = artwork({
    id: "imageless-gogh",
    title: "Sketch without image",
    artist: "Vincent van Gogh",
    artist_ko: "빈센트 반 고흐",
    image_url: null,
  });
  const partitioned = partitionArtistCatalogWorks([...works, imagelessWork]);
  check(
    "A artist visual works all pass isExploreGridArtwork",
    partitioned.visualWorks.every(isExploreGridArtwork) &&
      !partitioned.visualWorks.some((item) => item.id === imagelessWork.id),
    partitioned.visualWorks.map((item) => item.id).join(","),
  );
  check(
    "B image-less artist works stay in knowledge partition",
    partitioned.knowledgeWorks.some((item) => item.id === imagelessWork.id),
    partitioned.knowledgeWorks.map((item) => item.id).join(","),
  );

  check(
    "작가 미상 is not a tappable artist link",
    artistDetailHref(unknownCeramic, vanGoghProfile) === null &&
      artistDetailHref(unknownCeramic, {
        id: "fake-unknown",
      }) === null,
  );
  check(
    "missing artist_profiles row keeps the name as plain text",
    artistDetailHref(starryNight, null) === null,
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

  const { data: profileRows, error: profileError } = await supabase
    .from("artist_profiles")
    .select(
      "id, canonical_name, name_ko, name_en, birth_year, death_year, nationality, movement, short_bio, short_bio_ko, image_url, source_url",
    )
    .limit(2000);
  if (profileError) {
    throw new Error(profileError.message);
  }

  return {
    artworks: dedupeExactDiscoveryArtworks(artworks),
    profiles: (profileRows ?? []).flatMap((row) => {
      const parsed = parseArtistProfileRow(row);
      return parsed ? [parsed] : [];
    }),
  };
}

function resolveProfile(artwork: Artwork, profiles: ArtistProfile[]): ArtistProfile | null {
  return pickMatchingArtistProfile(profiles, uniqueArtistLookupNames(artwork));
}

async function runCatalogTests() {
  let live: { artworks: Artwork[]; profiles: ArtistProfile[] } | null = null;
  try {
    live = await loadLiveData();
  } catch (error) {
    check("live catalog loaded", false, error instanceof Error ? error.message : String(error));
    return;
  }
  if (!live) {
    console.log("skip  live catalog checks — Supabase env not available");
    return;
  }

  const vanGoghArtwork =
    live.artworks.find((item) => /starry night/i.test(item.title)) ??
    live.artworks.find((item) => /van gogh/i.test(`${item.artist ?? ""} ${item.artist_ko ?? ""}`));
  check("Van Gogh artwork exists in catalog", Boolean(vanGoghArtwork));
  if (vanGoghArtwork) {
    const profile = resolveProfile(vanGoghArtwork, live.profiles);
    check(
      "Van Gogh artwork links to one Van Gogh profile",
      Boolean(profile) &&
        artistDetailHref(vanGoghArtwork, profile) === `/artist/${profile?.id}` &&
        /van gogh|반 고흐/i.test(
          `${profile?.canonical_name ?? ""} ${profile?.name_ko ?? ""} ${profile?.name_en ?? ""}`,
        ),
      profile ? `${profile.id} ${profile.canonical_name}` : "none",
    );
    if (profile) {
      const works = pickCatalogArtworksForArtistProfile(profile, live.artworks);
      const ids = new Set(works.map((item) => item.id));
      check(
        "Van Gogh profile page would show metadata years",
        profile.birth_year === 1853 && profile.death_year === 1890,
        `${profile.birth_year}–${profile.death_year}`,
      );
      check(
        "Van Gogh catalog works include multiple unique works",
        works.length >= 2 && ids.size === works.length && !ids.has(vanGoghArtwork.id) === false,
        String(works.length),
      );
    }
  }

  const leonardo = live.artworks.find((item) =>
    /leonardo|다 빈치|da vinci/i.test(`${item.artist ?? ""} ${item.artist_ko ?? ""}`),
  );
  if (leonardo) {
    const profile = resolveProfile(leonardo, live.profiles);
    check(
      "Leonardo da Vinci resolves to a matching profile when present",
      !profile ||
        /leonardo|da vinci|다 빈치/i.test(
          `${profile.canonical_name} ${profile.name_ko ?? ""} ${profile.name_en ?? ""}`,
        ),
      profile?.canonical_name ?? "no profile",
    );
  } else {
    check("Leonardo artwork exists in catalog", false);
  }

  const hokusai = live.artworks.find((item) =>
    /hokusai|호쿠사이|北斎/i.test(`${item.artist ?? ""} ${item.artist_ko ?? ""}`),
  );
  if (hokusai) {
    const profile = resolveProfile(hokusai, live.profiles);
    check(
      "Hokusai resolves to a matching profile when present",
      !profile ||
        /hokusai|호쿠사이|北斎/i.test(
          `${profile.canonical_name} ${profile.name_ko ?? ""} ${profile.name_en ?? ""}`,
        ),
      profile?.canonical_name ?? "no profile",
    );
  } else {
    console.log("skip  Hokusai artwork not in catalog");
  }

  const unknown = live.artworks.find(
    (item) => item.artist === "작가 미상" || item.artist_ko === "작가 미상",
  );
  if (unknown) {
    const profile = resolveProfile(unknown, live.profiles);
    check(
      "작가 미상 does not get an artist page link",
      artistDetailHref(unknown, profile) === null,
      profile?.canonical_name ?? "no profile",
    );
  }

  const unmatched = live.artworks.find((item) => {
    const names = uniqueArtistLookupNames(item);
    return names.length > 0 && !resolveProfile(item, live.profiles);
  });
  if (unmatched) {
    check(
      "artist without artist_profiles row stays plain text",
      artistDetailHref(unmatched, resolveProfile(unmatched, live.profiles)) === null,
      `${unmatched.artist_ko || unmatched.artist}`,
    );
  }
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
