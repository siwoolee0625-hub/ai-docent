import type { Artwork } from "@/lib/artwork";
import type { Exhibition, ExhibitionArtist } from "@/lib/exhibition";
import {
  exhibitionHasReusableImage,
  exhibitionPosterUrl,
} from "@/lib/exhibition";
import { buildExhibitionIntro } from "@/lib/exhibition-intro";
import {
  ARTWORK_AND_SAVED_EXHIBITION_SUBTITLE,
  CATALOG_EXHIBITION_SUBTITLE,
  PERSONALIZED_EXHIBITION_SUBTITLE,
  SAVED_EXHIBITION_SUBTITLE,
  exhibitionRecommendationSubtitle,
  recommendExhibitions,
  recommendationSignalsUsed,
} from "@/lib/exhibition-recommendations";
import { exhibitionsInSavedOrder } from "@/lib/exhibition-saves";
import { artistsMentionedInExhibitionTitle } from "@/lib/exhibition-title-artists";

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

function artist(name: string, nameKo = name): ExhibitionArtist {
  return {
    artist_name: name,
    artist_name_ko: nameKo,
    artist_id: null,
    role: null,
    display_order: 0,
    profile: null,
    majorWorks: [],
  };
}

function exhibition(
  partial: Partial<Exhibition> & Pick<Exhibition, "id" | "title" | "venue">,
): Exhibition {
  return {
    external_source: null,
    external_id: null,
    city: null,
    address: null,
    start_date: "2026-09-01",
    end_date: "2026-11-30",
    description: null,
    description_ko: null,
    image_url: null,
    image_source_url: null,
    image_license: null,
    image_reuse_status: null,
    official_url: null,
    ticket_url: null,
    description_source_url: null,
    artists: [],
    tags: [],
    exhibitionWorks: [],
    ...partial,
  };
}

const leeungnoKim = exhibition({
  id: "leeungno-kim",
  title: "이응노·김창열 기획전",
  venue: "서울시립미술관",
});

check(
  "title parse: 이응노·김창열 기획전",
  JSON.stringify(artistsMentionedInExhibitionTitle("이응노·김창열 기획전")) ===
    JSON.stringify(["이응노", "김창열"]),
);

check(
  "title parse: catalog title with venue prefix",
  JSON.stringify(
    artistsMentionedInExhibitionTitle("2026 이응노미술관 기획전 이응노·김창열"),
  ) === JSON.stringify(["이응노", "김창열"]),
);

check(
  "title parse: middle-dot variant",
  JSON.stringify(artistsMentionedInExhibitionTitle("이응노ㆍ김창열")) ===
    JSON.stringify(["이응노", "김창열"]),
);

check(
  "title parse: comma",
  JSON.stringify(artistsMentionedInExhibitionTitle("이응노, 김창열")) ===
    JSON.stringify(["이응노", "김창열"]),
);

check(
  "title parse: solo title is not guessed",
  artistsMentionedInExhibitionTitle("서도호").length === 0,
);

check(
  "title parse: colon subtitle is not guessed",
  artistsMentionedInExhibitionTitle(
    "이대원: 당신을 슬프게 하는 것은 하나도 없다",
  ).length === 0,
);

check(
  "title parse: brand collaboration is not guessed",
  artistsMentionedInExhibitionTitle("MMCA×LG OLED 시리즈 2026").length === 0,
);

check(
  "title parse: 한·일 is not treated as artists",
  artistsMentionedInExhibitionTitle("로드 무비: 1945년 이후 한·일 미술")
    .length === 0,
);

const factual = buildExhibitionIntro(leeungnoKim);
check(
  "intro fallback uses venue and dates only",
  factual.kind === "factual" &&
    factual.text.includes(
      "서울시립미술관에서 열리는 이 전시는 2026년 9월 1일부터 11월 30일까지 진행됩니다.",
    ) &&
    factual.text.includes("전시명에는 이응노와 김창열이 언급되어 있습니다.") &&
    !/의도|주제|관계|상징/.test(factual.text),
  factual.text,
);

const official = buildExhibitionIntro(
  exhibition({
    id: "official",
    title: "이응노·김창열 기획전",
    venue: "서울시립미술관",
    description_ko: "공식 소개문입니다.",
  }),
);
check(
  "official description is kept unchanged",
  official.kind === "official" && official.text === "공식 소개문입니다.",
);

const verifiedIntro = buildExhibitionIntro(
  exhibition({
    id: "verified",
    title: "이응노·김창열 기획전",
    venue: "대전 이응노미술관",
    artists: [artist("이응노"), artist("김창열")],
  }),
);
check(
  "verified artists take priority in intro over title-only wording",
  verifiedIntro.text.includes("참여 작가로 기록되어 있습니다.") &&
    !verifiedIntro.text.includes("전시명에는"),
);

check(
  "personalized subtitle",
  exhibitionRecommendationSubtitle(true) === PERSONALIZED_EXHIBITION_SUBTITLE,
);

check(
  "fallback subtitle does not claim personalization",
  exhibitionRecommendationSubtitle(false) === CATALOG_EXHIBITION_SUBTITLE &&
    !CATALOG_EXHIBITION_SUBTITLE.includes("저장한"),
);

const saved = [
  artwork({ id: "a1", title: "수화", artist_ko: "이응노", artist: "Lee Ungno" }),
  artwork({ id: "a2", title: "문자추상", artist_ko: "이응노", artist: "Lee Ungno" }),
  artwork({ id: "a3", title: "군상", artist_ko: "이응노", artist: "Lee Ungno" }),
];

const recommended = recommendExhibitions(
  saved,
  [
    exhibition({
      id: "leeungno-show",
      title: "이응노",
      venue: "국립현대미술관 서울",
      artists: [artist("Lee Ungno", "이응노")],
    }),
    exhibition({
      id: "other-show",
      title: "다른 전시",
      venue: "리움미술관",
    }),
  ],
  { today: "2026-09-21", limit: 5 },
);

check(
  "scoring stays personalized when saved artworks match an exhibition artist",
  recommended[0]?.personalized === true &&
    recommended[0]?.exhibition.id === "leeungno-show",
  recommended[0]?.reason ?? "no reason",
);

const tooFew = recommendExhibitions(
  saved.slice(0, 2),
  [
    exhibition({
      id: "leeungno-show",
      title: "이응노",
      venue: "국립현대미술관 서울",
      artists: [artist("Lee Ungno", "이응노")],
    }),
  ],
  { today: "2026-09-21", limit: 5 },
);

check(
  "insufficient saves are not called personalized",
  tooFew.every((item) => item.personalized === false),
);

const reusable = exhibition({
  id: "poster",
  title: "포스터 있는 전시",
  venue: "서울시립미술관",
  image_url: "https://data.seoul.go.kr/poster.jpg",
  image_reuse_status: "kogl_type1",
});
const none = exhibition({
  id: "no-poster",
  title: "포스터 없는 전시",
  venue: "리움미술관",
  image_reuse_status: "none",
});

check(
  "verified reusable poster URL is exposed",
  exhibitionHasReusableImage(reusable) &&
    exhibitionPosterUrl(reusable) === "https://data.seoul.go.kr/poster.jpg",
);

check(
  "unlicensed image is not treated as a poster",
  !exhibitionHasReusableImage(none) && exhibitionPosterUrl(none) === null,
);

const first = exhibition({ id: "ex-a", title: "A", venue: "서울시립미술관" });
const second = exhibition({ id: "ex-b", title: "B", venue: "리움미술관" });
const third = exhibition({ id: "ex-c", title: "C", venue: "국립현대미술관" });
const savedOrder = exhibitionsInSavedOrder(
  [first, second, third],
  ["ex-c", "ex-a", "ex-c", "missing"],
);

check(
  "saved exhibitions keep most-recent-first order without duplicates",
  savedOrder.map((item) => item.id).join(",") === "ex-c,ex-a",
);

check(
  "saved list ignores ids that are not in the loaded catalog",
  savedOrder.length === 2 && !savedOrder.some((item) => item.id === "ex-b"),
);

const leeungnoShow = exhibition({
  id: "leeungno-show",
  title: "이응노",
  venue: "국립현대미술관 서울",
  artists: [artist("Lee Ungno", "이응노")],
});
const kimSaved = exhibition({
  id: "kim-saved",
  title: "김창열",
  venue: "부산시립미술관",
  artists: [artist("Kim Tschang-Yeul", "김창열")],
});
const kimOther = exhibition({
  id: "kim-other",
  title: "김창열 회고전",
  venue: "리움미술관",
  artists: [artist("Kim Tschang-Yeul", "김창열")],
});
const unrelatedShow = exhibition({
  id: "unrelated-show",
  title: "다른 전시",
  venue: "아모레퍼시픽미술관",
});

const artworkOnly = recommendExhibitions(
  saved,
  [leeungnoShow, kimOther, unrelatedShow],
  { today: "2026-09-21", limit: 5 },
);
check(
  "A: artwork favorites only use artwork subtitle",
  exhibitionRecommendationSubtitle(recommendationSignalsUsed(artworkOnly)) ===
    PERSONALIZED_EXHIBITION_SUBTITLE &&
    artworkOnly.some((item) => item.signals.usedArtwork) &&
    artworkOnly.every((item) => !item.signals.usedSavedExhibition),
  exhibitionRecommendationSubtitle(recommendationSignalsUsed(artworkOnly)),
);

const artworkAndSaved = recommendExhibitions(
  saved,
  [leeungnoShow, kimSaved, kimOther, unrelatedShow],
  {
    today: "2026-09-21",
    limit: 5,
    savedExhibitions: [kimSaved],
  },
);
check(
  "B: artwork + saved exhibition signals use combined subtitle",
  exhibitionRecommendationSubtitle(recommendationSignalsUsed(artworkAndSaved)) ===
    ARTWORK_AND_SAVED_EXHIBITION_SUBTITLE &&
    artworkAndSaved.some((item) => item.signals.usedArtwork) &&
    artworkAndSaved.some((item) => item.signals.usedSavedExhibition),
  exhibitionRecommendationSubtitle(recommendationSignalsUsed(artworkAndSaved)),
);
check(
  "B: artwork artist match still ranks above saved-exhibition artist match",
  artworkAndSaved[0]?.exhibition.id === "leeungno-show",
  artworkAndSaved.map((item) => item.exhibition.id).join(","),
);

const savedOnly = recommendExhibitions(
  [],
  [leeungnoShow, kimSaved, kimOther, unrelatedShow],
  {
    today: "2026-09-21",
    limit: 5,
    savedExhibitions: [kimSaved],
  },
);
check(
  "C: saved exhibitions only use saved subtitle when they affect scoring",
  exhibitionRecommendationSubtitle(recommendationSignalsUsed(savedOnly)) ===
    SAVED_EXHIBITION_SUBTITLE &&
    savedOnly.some((item) => item.signals.usedSavedExhibition) &&
    savedOnly.every((item) => !item.signals.usedArtwork) &&
    savedOnly[0]?.exhibition.id === "kim-other" &&
    savedOnly[0]?.reason === "저장한 전시에서 관심을 보인 작가와 연결돼요",
  exhibitionRecommendationSubtitle(recommendationSignalsUsed(savedOnly)),
);

const noSignals = recommendExhibitions([], [unrelatedShow, leeungnoShow], {
  today: "2026-09-21",
  limit: 5,
});
check(
  "D: no personal signals keep fallback subtitle",
  exhibitionRecommendationSubtitle(recommendationSignalsUsed(noSignals)) ===
    CATALOG_EXHIBITION_SUBTITLE &&
    noSignals.every((item) => item.personalized === false),
);

check(
  "E: already-saved exhibition is excluded from 추천",
  !artworkAndSaved.some((item) => item.exhibition.id === "kim-saved") &&
    !savedOnly.some((item) => item.exhibition.id === "kim-saved"),
);

const beforeSave = recommendExhibitions([], [kimSaved, kimOther, unrelatedShow], {
  today: "2026-09-21",
  limit: 5,
});
const afterSave = recommendExhibitions([], [kimSaved, kimOther, unrelatedShow], {
  today: "2026-09-21",
  limit: 5,
  savedExhibitions: [kimSaved],
});
check(
  "F: saving an exhibition can change unseen ranking",
  beforeSave[0]?.exhibition.id !== "kim-other" &&
    afterSave[0]?.exhibition.id === "kim-other",
  `before=${beforeSave[0]?.exhibition.id} after=${afterSave[0]?.exhibition.id}`,
);

const savedVenueShow = exhibition({
  id: "sema-saved",
  title: "저장한 전시",
  venue: "서울시립미술관",
});
const sameVenueShows = [1, 2, 3, 4, 5, 6].map((index) =>
  exhibition({
    id: `sema-${index}`,
    title: `서울시립 ${index}`,
    venue: "서울시립미술관",
  }),
);
const otherVenueShows = ["리움미술관", "국립현대미술관", "부산시립미술관", "아모레퍼시픽미술관"].map(
  (venue, index) =>
    exhibition({
      id: `other-venue-${index}`,
      title: `${venue} 전시`,
      venue,
    }),
);
const venueFlood = recommendExhibitions(
  [],
  [savedVenueShow, ...sameVenueShows, ...otherVenueShows],
  {
    today: "2026-09-21",
    limit: 8,
    savedExhibitions: [savedVenueShow],
  },
);
const semaCount = venueFlood.filter(
  (item) => item.exhibition.venue === "서울시립미술관",
).length;
check(
  "G: one saved venue does not flood the recommendation list",
  venueFlood.length >= 4 &&
    semaCount <= 2 &&
    venueFlood.some((item) => item.exhibition.venue !== "서울시립미술관") &&
    !venueFlood.some((item) => item.exhibition.id === "sema-saved"),
  `sema=${semaCount} ids=${venueFlood.map((item) => item.exhibition.id).join(",")}`,
);

check(
  "saved-only copy is not claimed when saves cannot score",
  exhibitionRecommendationSubtitle(
    recommendationSignalsUsed(
      recommendExhibitions([], [unrelatedShow], {
        today: "2026-09-21",
        limit: 5,
        savedExhibitions: [unrelatedShow],
      }),
    ),
  ) === CATALOG_EXHIBITION_SUBTITLE,
);

const failed = tests.filter((test) => !test.ok);
console.log("");
console.log(`${tests.length - failed.length}/${tests.length} passed`);
if (failed.length > 0) {
  process.exitCode = 1;
}
