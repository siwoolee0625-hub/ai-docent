import type { Artwork } from "@/lib/artwork";
import {
  DAILY_ARTWORK_FALLBACK_LIMIT,
  DAILY_ARTWORK_REPEAT_DAYS,
  dailyArtworkCandidates,
  dailyArtworkImageCandidates,
  dailyArtworkKind,
  dailyArtworkRingKey,
  dailyArtworksShareSubject,
  displayedDailyArtwork,
  isDeferredDailyArtwork,
  selectDailyArtwork,
  selectDailyArtworkCalendar,
  selectDailyArtworkSequence,
} from "@/lib/daily-artwork";
import { koreaTodayIso } from "@/lib/exhibitions";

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
    external_source: partial.external_source ?? "met",
    external_id: partial.external_id ?? partial.id,
    title_ko: null,
    artist: "Test Artist",
    artist_ko: "테스트 작가",
    year_text: "1900",
    movement: null,
    period: null,
    medium: null,
    museum: "The Metropolitan Museum of Art",
    country: null,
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

const catalog = [
  artwork({ id: "ccc", title: "Third" }),
  artwork({ id: "aaa", title: "First" }),
  artwork({
    id: "imageless",
    title: "No Image",
    image_url: "   ",
  }),
  artwork({
    id: "personal-upload",
    title: "Personal",
    external_source: "personal",
  }),
  artwork({ id: "bbb", title: "Second" }),
];

const morning = new Date("2026-09-24T01:00:00.000Z");
const late = new Date("2026-09-24T14:59:59.000Z");
const midnight = new Date("2026-09-24T15:00:00.000Z");

const morningDate = koreaTodayIso(morning);
const lateDate = koreaTodayIso(late);
const midnightDate = koreaTodayIso(midnight);

check(
  "2026-09-24 10:00 KST is 2026-09-24",
  morningDate === "2026-09-24",
  morningDate,
);
check(
  "2026-09-24 23:59:59 KST is still 2026-09-24",
  lateDate === "2026-09-24",
  lateDate,
);
check(
  "2026-09-25 00:00:00 KST is 2026-09-25",
  midnightDate === "2026-09-25",
  midnightDate,
);
check(
  "2026-09-24T15:00:00Z counts as 2026-09-25 in Korea",
  koreaTodayIso(new Date("2026-09-24T15:00:00.000Z")) === "2026-09-25",
);

const morningPick = selectDailyArtwork(catalog, morningDate);
const morningAgain = selectDailyArtwork(catalog, koreaTodayIso(morning));
const latePick = selectDailyArtwork(catalog, lateDate);
const nextPick = selectDailyArtwork(catalog, midnightDate);
const otherUser = selectDailyArtwork([...catalog], morningDate);
const shuffled = selectDailyArtwork([...catalog].reverse(), morningDate);

check(
  "repeated calls on 2026-09-24 10:00 KST return the same artwork",
  morningPick?.id != null && morningPick.id === morningAgain?.id,
  morningPick?.id,
);
check(
  "2026-09-24 23:59:59 KST matches earlier the same day",
  latePick?.id === morningPick?.id,
  latePick?.id,
);
check(
  "2026-09-25 00:00:00 KST selects a different artwork",
  nextPick?.id != null && nextPick.id !== morningPick?.id,
  `${morningPick?.id} -> ${nextPick?.id}`,
);
check(
  "the same Korean date selects the same artwork for different users",
  otherUser?.id === morningPick?.id,
);
check(
  "image-less candidates are never selected",
  morningPick?.id !== "imageless" &&
    latePick?.id !== "imageless" &&
    nextPick?.id !== "imageless" &&
    dailyArtworkCandidates(catalog).every((item) => item.id !== "imageless"),
);
check(
  "personal artworks are never selected",
  dailyArtworkCandidates(catalog).every((item) => item.id !== "personal-upload"),
);
check(
  "candidate input order does not change the result",
  shuffled?.id === morningPick?.id,
  shuffled?.id,
);
check(
  "eligible candidates follow the stable id hash, not input order",
  dailyArtworkCandidates(catalog)
    .map((item) => item.id)
    .join(",") ===
    ["aaa", "bbb", "ccc"]
      .sort((left, right) => {
        const diff = dailyArtworkRingKey(left) - dailyArtworkRingKey(right);
        return diff !== 0 ? diff : left.localeCompare(right);
      })
      .join(","),
);
check(
  "a Grande Jatte study shares a subject with the finished painting",
  dailyArtworksShareSubject(
    artwork({ id: "gj-finished", title: "그랑자트 섬의 일요일 오후" }),
    artwork({
      id: "gj-study",
      title: "그랑자트 섬의 일요일 오후를 위한 습작",
    }),
  ),
);
check(
  "unrelated titles do not share a subject",
  !dailyArtworksShareSubject(
    artwork({ id: "night", title: "별이 빛나는 밤" }),
    artwork({ id: "flowers", title: "해바라기" }),
  ),
);

const blankUrl = artwork({ id: "blank-url", title: "Blank", image_url: "" });
const nullUrl = artwork({ id: "null-url", title: "Null", image_url: null });
const whitespaceUrl = artwork({
  id: "whitespace-url",
  title: "Whitespace",
  image_url: " \n\t ",
});
const htmlUrl = artwork({
  id: "html-url",
  title: "Collection page",
  image_url: "https://www.moma.org/collection/works/79802",
});
const nonImageUrl = artwork({
  id: "non-image-url",
  title: "Not an image",
  image_url: "https://example.com/artwork",
});
const aicOnly = artwork({
  id: "aic-only",
  title: "Great Wave",
  external_source: "aic",
  external_id: "not-a-mapped-fallback",
  image_url:
    "https://www.artic.edu/iiif/2/2fa24f36-cc26-41b6-4b49-12bba2a6c1c8/full/843,/0/default.jpg",
});
const rejected = [
  blankUrl,
  nullUrl,
  whitespaceUrl,
  htmlUrl,
  nonImageUrl,
  aicOnly,
];
check(
  "blank image URL is never eligible",
  !dailyArtworkCandidates([blankUrl]).some((item) => item.id === "blank-url"),
);
check(
  "null image URL is never eligible",
  !dailyArtworkCandidates([nullUrl]).some((item) => item.id === "null-url"),
);
check(
  "whitespace image URL is never eligible",
  !dailyArtworkCandidates([whitespaceUrl]).some(
    (item) => item.id === "whitespace-url",
  ),
);
check(
  "known non-image URLs are never eligible",
  dailyArtworkCandidates(rejected).length === 0,
  dailyArtworkCandidates(rejected)
    .map((item) => item.id)
    .join(","),
);
check(
  "an Art Institute URL without another image is never eligible",
  !dailyArtworkCandidates([aicOnly, ...catalog]).some(
    (item) => item.id === "aic-only",
  ),
);

const metWork = artwork({
  id: "met-work",
  title: "Met portrait",
  image_url: "https://images.metmuseum.org/CRDImages/ep/original/DT123.jpg",
});
const metCandidates = dailyArtworkImageCandidates(metWork);
check(
  "primary URL failure still has later image candidates",
  metCandidates.length > 1 &&
    metCandidates.every((url) => !url.startsWith("data:")),
  metCandidates.join(" | "),
);
check(
  "blur preview is not treated as a loaded daily image",
  dailyArtworkImageCandidates(aicOnly).every((url) => !url.startsWith("data:")),
);

const sequence = selectDailyArtworkSequence(catalog, morningDate);
const sequenceAgain = selectDailyArtworkSequence(catalog, morningDate);
const nextSequence = selectDailyArtworkSequence(catalog, midnightDate);
check(
  "same KST date still begins with the same primary artwork",
  sequence[0]?.id != null &&
    sequence[0].id === sequenceAgain[0]?.id &&
    sequence[0].id === morningPick?.id,
  sequence[0]?.id,
);
check(
  "KST midnight changes the primary artwork",
  nextSequence[0]?.id != null && nextSequence[0].id !== sequence[0]?.id,
  `${sequence[0]?.id} -> ${nextSequence[0]?.id}`,
);
check(
  "fallback list stays within the deterministic limit",
  sequence.length > 1 &&
    sequence.length <= DAILY_ARTWORK_FALLBACK_LIMIT &&
    new Set(sequence.map((item) => item.id)).size === sequence.length,
  String(sequence.length),
);
check(
  "all image candidates failing chooses the next eligible artwork",
  displayedDailyArtwork(sequence, new Set([sequence[0]!.id]))?.id ===
    sequence[1]?.id,
  displayedDailyArtwork(sequence, new Set([sequence[0]!.id]))?.id,
);
check(
  "failed primary does not change the day's starting artwork",
  sequence[0]?.id === selectDailyArtwork(catalog, morningDate)?.id,
);
const exhausted = displayedDailyArtwork(
  sequence,
  new Set(sequence.map((item) => item.id)),
);
check(
  "no infinite retry after every fallback artwork fails",
  exhausted == null &&
    displayedDailyArtwork(
      sequence,
      new Set(sequence.map((item) => item.id)),
    ) == null,
);

const variedCatalog = [
  ...Array.from({ length: 80 }, (_, index) =>
    artwork({
      id: `work-${String(index).padStart(3, "0")}`,
      title: `서로 다른 풍경 ${index}`,
    }),
  ),
  artwork({ id: "gj-0", title: "그랑자트 섬의 일요일 오후" }),
  artwork({ id: "gj-1", title: "그랑자트 섬의 일요일 오후를 위한 습작" }),
  artwork({ id: "gj-2", title: "그랑자트 섬의 일요일 오후 유화 습작" }),
  artwork({
    id: "gj-en",
    title: "A Sunday on La Grande Jatte",
    title_ko: "그랑자트 섬의 일요일 오후",
  }),
];

const month = selectDailyArtworkCalendar(variedCatalog, "2026-10-12", 30);
const year = selectDailyArtworkCalendar(variedCatalog, "2026-10-12", 365);
const monthIds = month.map((row) => row.artwork.id);
const monthAgain = selectDailyArtworkCalendar(
  [...variedCatalog].reverse(),
  "2026-10-12",
  30,
);

check(
  "30 Korean days from the varied catalog are 30 different artworks",
  new Set(monthIds).size === 30,
  String(new Set(monthIds).size),
);
check(
  "the same 30 dates stay identical when the input order changes",
  month.every((row, index) => row.artwork.id === monthAgain[index]?.artwork.id),
);
check(
  "a single-day pick matches the calendar for that date",
  selectDailyArtwork(variedCatalog, "2026-10-12")?.id === month[0]?.artwork.id,
);
check(
  "similar subjects are not chosen on consecutive days",
  month.every((row, index) => {
    const previous = month[index - 1]?.artwork;
    return !previous || !dailyArtworksShareSubject(previous, row.artwork);
  }),
);
check(
  "no artwork repeats inside any 30-day span of the next year",
  !year.some((row, index) => {
    const prior = year
      .slice(Math.max(0, index - (DAILY_ARTWORK_REPEAT_DAYS - 1)), index)
      .some((earlier) => earlier.artwork.id === row.artwork.id);
    return prior;
  }),
);

const stableCatalog = Array.from({ length: 400 }, (_, index) =>
  artwork({
    id: `stable-${String(index).padStart(3, "0")}`,
    title: `독립된 작품 ${index}`,
  }),
);
const added = artwork({ id: "added-still-life", title: "새로 들어온 정물" });
const afterAdd = selectDailyArtworkCalendar(
  [...stableCatalog, added],
  "2026-10-12",
  60,
);
const beforeAdd = selectDailyArtworkCalendar(stableCatalog, "2026-10-12", 60);
const changedByAdd = beforeAdd.filter(
  (row, index) => row.artwork.id !== afterAdd[index]?.artwork.id,
).length;
check(
  "adding one artwork does not reshuffle most of the next 60 days",
  changedByAdd < 20,
  `${changedByAdd}/60`,
);

const shown = new Set(beforeAdd.map((row) => row.artwork.id));
const unused = stableCatalog.find((item) => !shown.has(item.id));
const withoutUnused = unused
  ? stableCatalog.filter((item) => item.id !== unused.id)
  : stableCatalog;
const afterUnusedRemoval = selectDailyArtworkCalendar(
  withoutUnused,
  "2026-10-12",
  60,
);
check(
  "removing an artwork that was not selected leaves those 60 days unchanged",
  unused != null &&
    beforeAdd.every(
      (row, index) => row.artwork.id === afterUnusedRemoval[index]?.artwork.id,
    ),
  unused?.id,
);

const removedId = beforeAdd[0]?.artwork.id;
const withoutShown = stableCatalog.filter((item) => item.id !== removedId);
const afterShownRemoval = selectDailyArtworkCalendar(
  withoutShown,
  "2026-10-12",
  60,
);
const changedByRemoval = beforeAdd.filter(
  (row, index) => row.artwork.id !== afterShownRemoval[index]?.artwork.id,
).length;
check(
  "removing the selected artwork changes that day without reshuffling the whole window",
  afterShownRemoval[0]?.artwork.id !== removedId && changedByRemoval < 20,
  `${changedByRemoval}/60`,
);

const widePool = Array.from({ length: 20 }, (_, index) =>
  artwork({
    id: `wide-${String(index).padStart(2, "0")}`,
    title: `다른 초상 ${index}`,
  }),
);
const wideSequence = selectDailyArtworkSequence(widePool, "2026-10-12");
check(
  "image fallbacks are eight distinct works from the full eligible pool",
  wideSequence.length === DAILY_ARTWORK_FALLBACK_LIMIT &&
    new Set(wideSequence.map((item) => item.id)).size === wideSequence.length &&
    wideSequence.every((item) =>
      widePool.some((candidate) => candidate.id === item.id),
    ),
  wideSequence.map((item) => item.id).join(","),
);

const lid = artwork({
  id: "lid-only",
  title: "참외모양 주자 뚜껑",
  medium: "도자기",
});
const burner = artwork({
  id: "burner",
  title: "청자 사자형뚜껑 향로",
  medium: "청자",
  artist: "작가 미상",
  artist_ko: "작가 미상",
});
const sparseFlower = artwork({
  id: "flower-fragment",
  title: "꽃",
  medium: null,
  year_text: null,
  museum: null,
});
const anonMoonJar = artwork({
  id: "moon-jar",
  title: "백자 달항아리",
  artist: "작가 미상",
  artist_ko: "작가 미상",
  medium: "백자",
  museum: "국립중앙박물관",
});
check(
  "a standalone lid is deferred from the home hero",
  isDeferredDailyArtwork(lid),
);
check(
  "a named pedestal is deferred even when the title continues after it",
  isDeferredDailyArtwork(
    artwork({
      id: "pedestal",
      title:
        "클리블랜드 아폴로의 받침대: 아폴로 사우로크토노스(도마뱀 죽이는 자)",
      medium: "대리석",
    }),
  ),
);
check(
  "a complete incense burner is not deferred because its title mentions a lid",
  !isDeferredDailyArtwork(burner),
);
check(
  "an overly short title without supporting facts is deferred",
  isDeferredDailyArtwork(sparseFlower),
);
check(
  "an unknown artist remains eligible when the object and facts are complete",
  !isDeferredDailyArtwork(anonMoonJar) && dailyArtworkKind(anonMoonJar) === "공예",
);
check(
  "a painting title is classified as painting",
  dailyArtworkKind(
    artwork({ id: "oil", title: "수련", medium: "Oil on canvas" }),
  ) === "회화",
);

const heroPool = [
  ...Array.from({ length: 40 }, (_, index) =>
    artwork({
      id: `hero-${String(index).padStart(2, "0")}`,
      title: `독립된 초상 ${index}`,
      artist: `Artist ${index}`,
      artist_ko: null,
      medium: index % 5 === 0 ? "Marble" : index % 2 === 0 ? "Porcelain" : "Oil on canvas",
    }),
  ),
  lid,
];
const heroMonth = selectDailyArtworkCalendar(heroPool, "2026-10-12", 30);
check(
  "deferred parts stay behind complete works for the next 30 days",
  heroMonth.every((row) => row.artwork.id !== lid.id),
);
check(
  "the same named artist does not appear on consecutive days when others are available",
  heroMonth.every((row, index) => {
    const previous = heroMonth[index - 1]?.artwork;
    if (!previous) {
      return true;
    }
    return previous.artist !== row.artwork.artist;
  }),
);

const englishPool = Array.from({ length: 40 }, (_, index) =>
  artwork({
    id: `en-${String(index).padStart(2, "0")}`,
    title: `English Landscape ${index}`,
    artist_ko: null,
  }),
);
const koreanPool = [
  artwork({ id: "ko-a", title: "수련 연못" }),
  artwork({ id: "ko-b", title: "해바라기" }),
  artwork({ id: "ko-c", title: "별이 빛나는 밤" }),
];
const mixedMonth = selectDailyArtworkCalendar(
  [...englishPool, ...koreanPool],
  "2026-10-12",
  30,
);
check(
  "works without a Korean title stay out of the next 30 days",
  mixedMonth.length === 30 &&
    mixedMonth.every((row) => row.artwork.id.startsWith("ko-")),
  mixedMonth
    .filter((row) => !row.artwork.id.startsWith("ko-"))
    .map((row) => row.artwork.id)
    .join(","),
);
check(
  "a catalog with no Korean titles still selects a daily artwork",
  selectDailyArtwork(englishPool, "2026-10-12") != null,
);
const beforeKoreanTitle = selectDailyArtworkCalendar(
  [...englishPool, ...koreanPool],
  "2026-10-12",
  30,
);
const afterKoreanTitle = selectDailyArtworkCalendar(
  [
    ...englishPool.map((item) =>
      item.id === "en-00"
        ? artwork({
            id: item.id,
            title: item.title,
            title_ko: "새로 확인한 풍경",
            artist_ko: null,
          })
        : item,
    ),
    ...koreanPool,
  ],
  "2026-10-12",
  30,
);
check(
  "a newly added Korean title joins the daily pool",
  beforeKoreanTitle.every((row) => row.artwork.id !== "en-00") &&
    afterKoreanTitle.some((row) => row.artwork.id === "en-00"),
);

const shortPreferred = Array.from({ length: 10 }, (_, index) =>
  artwork({
    id: `pref-${String(index).padStart(2, "0")}`,
    title: `완전한 풍경 ${index}`,
    medium: "유채",
  }),
);
const deferredKorean = Array.from({ length: 25 }, (_, index) =>
  artwork({
    id: `def-${String(index).padStart(2, "0")}`,
    title: `항아리 뚜껑 ${index}`,
    medium: "도자기",
  }),
);
const widenedMonth = selectDailyArtworkCalendar(
  [...shortPreferred, ...deferredKorean, ...englishPool],
  "2026-10-12",
  30,
);
check(
  "deferred Korean works fill a short preferred pool without using English titles",
  widenedMonth.length === 30 &&
    new Set(widenedMonth.map((row) => row.artwork.id)).size === 30 &&
    widenedMonth.every((row) => !row.artwork.id.startsWith("en-")) &&
    widenedMonth.some((row) => row.artwork.id.startsWith("def-")),
  `${new Set(widenedMonth.map((row) => row.artwork.id)).size}`,
);

const failed = tests.filter((test) => !test.ok);
console.log("");
console.log(`${tests.length - failed.length}/${tests.length} passed`);
if (failed.length > 0) {
  process.exitCode = 1;
}
