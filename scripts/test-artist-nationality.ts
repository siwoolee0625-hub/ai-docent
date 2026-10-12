import { countryDisplayName, nationalityDisplayName } from "@/data/country-labels";
import {
  artistNameLookupCandidates,
  normalizeArtistLookupKey,
  pickMatchingArtistProfile,
  uniqueArtistLookupNames,
} from "@/lib/artist-lookup";
import { artistDisplayNationality } from "@/lib/exhibition";

type TestResult = { name: string; ok: boolean; detail?: string };

const tests: TestResult[] = [];

function check(name: string, ok: boolean, detail?: string) {
  tests.push({ name, ok, detail });
  const mark = ok ? "ok" : "FAIL";
  console.log(`${mark}  ${name}${detail ? ` — ${detail}` : ""}`);
}

function includesNormalized(names: string[], expected: string): boolean {
  const needle = normalizeArtistLookupKey(expected);
  return names.some((name) => normalizeArtistLookupKey(name) === needle);
}

function runDisplayTests() {
  check(
    "Dutch nationality displays as 네덜란드",
    nationalityDisplayName("Dutch") === "네덜란드",
  );
  check(
    "Italian nationality displays as 이탈리아",
    nationalityDisplayName("Italian") === "이탈리아",
  );
  check(
    "French nationality displays as 프랑스",
    nationalityDisplayName("French") === "프랑스",
  );
  check(
    "Japanese nationality displays as 일본",
    nationalityDisplayName("Japanese") === "일본",
  );
  check(
    "Korean nationality displays as 한국",
    nationalityDisplayName("Korean") === "한국" &&
      nationalityDisplayName("대한민국") === "한국",
  );
  check(
    "artwork country Korea still displays as 대한민국",
    countryDisplayName("Korea") === "대한민국" &&
      countryDisplayName("대한민국") === "대한민국",
  );
  check(
    "missing nationality is hidden",
    nationalityDisplayName(null) === null &&
      nationalityDisplayName("  ") === null &&
      artistDisplayNationality(null) === null,
  );
  check(
    "artist nationality never uses artwork country fallback",
    artistDisplayNationality({
      id: "1",
      canonical_name: "Vincent van Gogh",
      name_ko: "빈센트 반 고흐",
      name_en: "Vincent van Gogh",
      birth_year: 1853,
      death_year: 1890,
      nationality: null,
      movement: null,
      short_bio: null,
      short_bio_ko: null,
      image_url: null,
      source_url: "https://www.wikidata.org/wiki/Q5582",
    }) === null,
  );
}

function runMatchingTests() {
  const louvreLeonardo = uniqueArtistLookupNames({
    artist:
      "Léonard de Vinci (Leonardo di ser Piero da Vinci, dit Leonardo da Vinci)",
    artist_ko: null,
  });
  check(
    "Louvre Leonardo name extracts Leonardo da Vinci",
    includesNormalized(louvreLeonardo, "Leonardo da Vinci") &&
      includesNormalized(louvreLeonardo, "Léonard de Vinci") &&
      louvreLeonardo.includes("Leonardo da Vinci"),
    louvreLeonardo.join(" | "),
  );

  const vanGogh = uniqueArtistLookupNames({
    artist: "Vincent van Gogh",
    artist_ko: "빈센트 반 고흐",
  });
  check(
    "Van Gogh lookup includes Korean and English names",
    includesNormalized(vanGogh, "Vincent van Gogh") &&
      includesNormalized(vanGogh, "빈센트 반 고흐"),
  );

  const hokusai = uniqueArtistLookupNames({
    artist: "Katsushika Hokusai",
    artist_ko: "가쓰시카 호쿠사이",
  });
  check(
    "Hokusai lookup includes short and Korean aliases",
    includesNormalized(hokusai, "Katsushika Hokusai") &&
      includesNormalized(hokusai, "Hokusai") &&
      includesNormalized(hokusai, "가쓰시카 호쿠사이"),
  );

  const kim = uniqueArtistLookupNames({
    artist: "Kim Whanki",
    artist_ko: "김환기",
  });
  check(
    "Korean artist lookup matches 김환기 and Kim Whanki",
    includesNormalized(kim, "김환기") && includesNormalized(kim, "Kim Whanki"),
  );

  const kimEnglishOnly = uniqueArtistLookupNames({
    artist: "Kim Whanki",
    artist_ko: null,
  });
  check(
    "Kim Whanki without artist_ko still resolves to 김환기",
    includesNormalized(kimEnglishOnly, "김환기"),
  );

  const profiles = [
    {
      canonical_name: "클로드 모네",
      name_ko: "클로드 모네",
      name_en: null,
    },
    {
      canonical_name: "Leonardo da Vinci",
      name_ko: "레오나르도 다 빈치",
      name_en: "Leonardo da Vinci",
    },
    {
      canonical_name: "Vincent van Gogh",
      name_ko: "빈센트 반 고흐",
      name_en: "Vincent van Gogh",
    },
    {
      canonical_name: "Katsushika Hokusai",
      name_ko: "가쓰시카 호쿠사이",
      name_en: "Katsushika Hokusai",
    },
    {
      canonical_name: "김환기",
      name_ko: "김환기",
      name_en: null,
    },
  ];

  check(
    "Leonardo Louvre string resolves to Leonardo profile",
    pickMatchingArtistProfile(profiles, louvreLeonardo)?.canonical_name ===
      "Leonardo da Vinci",
  );
  check(
    "Vincent van Gogh resolves to Van Gogh profile",
    pickMatchingArtistProfile(profiles, vanGogh)?.canonical_name ===
      "Vincent van Gogh",
  );
  check(
    "Hokusai resolves to Hokusai profile",
    pickMatchingArtistProfile(profiles, hokusai)?.canonical_name ===
      "Katsushika Hokusai",
  );
  check(
    "김환기 resolves to 김환기 profile",
    pickMatchingArtistProfile(profiles, kim)?.canonical_name === "김환기",
  );
  check(
    "Claude Monet English name resolves to 클로드 모네 profile",
    pickMatchingArtistProfile(
      profiles,
      artistNameLookupCandidates("Claude Monet"),
    )?.canonical_name === "클로드 모네",
  );
}

runDisplayTests();
runMatchingTests();

const failed = tests.filter((test) => !test.ok);
console.log("");
console.log(`${tests.length - failed.length}/${tests.length} passed`);
if (failed.length > 0) {
  process.exitCode = 1;
}
