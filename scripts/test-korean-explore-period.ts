import { type Artwork } from "@/lib/artwork";
import { artworkPeriodFilterBucket } from "@/lib/artwork-period-filter";
import {
  buildExploreIndexedCatalog,
  filterExploreIndexedArtworks,
  filterExploreIndexedArtworksByScope,
} from "@/lib/explore-index";
import { classifyKoreanExplorePeriod } from "@/lib/korean-explore-period";

type TestResult = { name: string; ok: boolean; detail?: string };
const tests: TestResult[] = [];

function check(name: string, ok: boolean, detail?: string) {
  tests.push({ name, ok, detail });
  console.log(`${ok ? "ok" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

function expectBucket(
  label: string,
  period: string | null,
  expected: string | null,
  country = "대한민국",
  yearText: string | null = period,
) {
  const actual = classifyKoreanExplorePeriod(period, yearText, country);
  check(label, actual === expected, `got ${actual ?? "null"}`);
}

const catalogLabels: Array<[string | null, string | null]> = [
  [null, null],
  ["고려시대(12세기)", "고려"],
  ["삼국시대", "삼국시대"],
  ["통일신라시대", "통일신라"],
  ["고려시대", "고려"],
  ["백제시대", "삼국시대"],
  ["신라시대", "삼국시대"],
  ["신라시대(5세기)", "삼국시대"],
  ["고려시대(12세기 전반)", "고려"],
  ["고려시대(13세기)", "고려"],
  ["삼국시대말  ~ 통일신라", "통일신라"],
  ["조선시대(15세기)", "조선"],
  ["조선시대(18세기)", "조선"],
  ["19세기", "조선"],
  ["백제시대(7세기 초)", "삼국시대"],
  ["조선시대(16세기)", "조선"],
  ["조선시대(18세기 전반)", "조선"],
  ["통일신라시대 초기", "통일신라"],
  ["1468년", "조선"],
  ["14세기 후반~15세기 초", "고려"],
  ["17~18세기", "조선"],
  ["1776년(조선 영조 52년)", "조선"],
  ["18세기 말～19세기 초", "조선"],
  ["1915년", "일제강점기"],
  ["1926년", "일제강점기"],
  ["1928년", "일제강점기"],
  ["1938년경", "일제강점기"],
  ["1939년", "일제강점기"],
  ["1988", "근현대"],
  ["7세기 말", "통일신라"],
  ["가야(5세기)", "삼국시대"],
  ["고려 12세기 후반", "고려"],
  ["고려 충목왕 4년(1348)", "고려"],
  ["고려 충숙왕 6년(1319)", "고려"],
  ["고려시대 12세기", "고려"],
  ["고려시대(12~13세기)", "고려"],
  ["고려시대(12세기 후반)", "고려"],
  ["고려시대(13세기 전반)", "고려"],
  ["낙랑시대(1,2세기)", "선사·고대"],
  ["낙랑", "선사·고대"],
  ["미상", null],
  ["백제시대(5세기)", "삼국시대"],
  ["백제시대(6∼7세기)", "삼국시대"],
  ["삼국말~통일초(7세기중엽)", "통일신라"],
  ["삼국시대 8세기", "삼국시대"],
  ["삼국시대(5세기)", "삼국시대"],
  ["삼국시대(고구려 6세기)", "삼국시대"],
  ["삼국시대(백제 말기)", "삼국시대"],
  ["조선 세종 28년(1446)", "조선"],
  ["조선 숙종 36년(1710)", "조선"],
  ["조선 영조 10년(1734)", "조선"],
  ["조선 영조 27년(1751)", "조선"],
  ["조선 전기", "조선"],
  ["조선 헌종 10년(1844)", "조선"],
  ["조선 효종 2년(1651)", "조선"],
  ["조선시대", "조선"],
  ["조선시대(15세기 전반)", "조선"],
  ["조선시대(15세기 후반)", "조선"],
  ["조선시대(17~18세기)", "조선"],
  ["조선시대(1805년)", "조선"],
  ["조선시대(18세기말∼19세기초)", "조선"],
  ["통일신라 8세기", "통일신라"],
  ["통일신라 성덕왕 18년(719년)", "통일신라"],
  ["통일신라 혜공왕 7년(771)", "통일신라"],
  ["통일신라(8세기 중엽～8세기 말 경)", "통일신라"],
  ["통일신라시대 8세기", "통일신라"],
  ["통일신라시대 후기", "통일신라"],
];

for (const [period, expected] of catalogLabels) {
  expectBucket(period ?? "(empty)", period, expected);
}

expectBucket("기원전 100년", "기원전 100년", "선사·고대");
expectBucket("기원전 57년", "기원전 57년", "삼국시대");
expectBucket("667년", "667년", "삼국시대");
expectBucket("668년", "668년", "통일신라");
expectBucket("917년", "917년", "통일신라");
expectBucket("918년", "918년", "고려");
expectBucket("1391년", "1391년", "고려");
expectBucket("1392년", "1392년", "조선");
expectBucket("1875년", "1875년", "조선");
expectBucket("1876년", "1876년", "개항기·대한제국");
expectBucket("1910년", "1910년", "일제강점기");
expectBucket("1944년", "1944년", "일제강점기");
expectBucket("1945년", "1945년", "근현대");
expectBucket(
  "explicit 조선 wins over 1880",
  "조선시대(1880년)",
  "조선",
);
expectBucket("대한제국", "대한제국(1897년)", "개항기·대한제국");
expectBucket(
  "Joseon dynasty label",
  "Korea, Joseon dynasty (1392–1910)",
  "조선",
  "Korea",
);
expectBucket(
  "Goryeo dynasty label",
  "Korea, Goryeo dynasty (918–1392)",
  "고려",
  "Korea",
);

expectBucket(
  "French 1884 is not a Korean period",
  "19th century",
  null,
  "France",
  "1884",
);
expectBucket(
  "Italian Renaissance is not a Korean period",
  "High Renaissance",
  null,
  "Italy",
  "1503",
);
expectBucket(
  "US 1800 is not Joseon",
  "19th century",
  null,
  "United States",
  "1800",
);
expectBucket("undated Korean work", null, null, "대한민국", null);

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

const kimHongdo = artwork({
  id: "kim-hongdo",
  title: "김홍도 필 추성부도",
  year_text: "조선시대(1805년)",
  period: "조선시대(1805년)",
  country: "대한민국",
  museum: "국립중앙박물관",
  external_source: "cha",
});
const selfPortrait = artwork({
  id: "self-portrait-1915",
  title: "부채를 든 자화상",
  year_text: "1915년",
  period: "1915년",
  country: "대한민국",
  museum: "국립현대미술관",
  external_source: "cha",
});
const dada = artwork({
  id: "dada",
  title: "다다익선",
  year_text: "1988",
  period: "1988",
  country: "대한민국",
  museum: "국립현대미술관",
  external_source: "mmca",
});
const imported = artwork({
  id: "imported-landscape",
  title: "Imported landscape",
  year_text: "1884",
  period: "19th century",
  country: "France",
  museum: "국립현대미술관",
  external_source: "mmca",
});
const seurat = artwork({
  id: "seurat",
  title: "A Sunday on La Grande Jatte — 1884",
  year_text: "1884",
  period: "19th century",
  country: "France",
  museum: "Art Institute of Chicago",
  external_source: "aic",
});

const catalog = buildExploreIndexedCatalog([
  kimHongdo,
  selfPortrait,
  dada,
  imported,
  seurat,
]);

check(
  "western bucket for 1805 stays 19세기",
  artworkPeriodFilterBucket(kimHongdo) === "19세기",
  artworkPeriodFilterBucket(kimHongdo) ?? "null",
);
check(
  "French work has no Korean bucket",
  catalog.items.find((item) => item.artwork.id === "imported-landscape")
    ?.koreanPeriodBucket === null,
);
check(
  "Seurat keeps the Western 19세기 bucket",
  catalog.items.find((item) => item.artwork.id === "seurat")?.periodBucket ===
    "19세기",
);

function ids(
  location: "국내" | "해외",
  period: string,
): string[] {
  return filterExploreIndexedArtworks(catalog.items, {
    query: "",
    location,
    museum: "전체",
    movement: "전체",
    period,
  }).map((item) => item.id);
}

check(
  "국내 조선 includes Kim Hong-do only",
  ids("국내", "조선").join(",") === "kim-hongdo",
  ids("국내", "조선").join(","),
);
check(
  "국내 일제강점기 includes the 1915 portrait",
  ids("국내", "일제강점기").join(",") === "self-portrait-1915",
  ids("국내", "일제강점기").join(","),
);
check(
  "국내 근현대 includes 다다익선",
  ids("국내", "근현대").join(",") === "dada",
  ids("국내", "근현대").join(","),
);
check(
  "국내 개항기 does not include the French 1884 import",
  !ids("국내", "개항기·대한제국").includes("imported-landscape"),
);
check(
  "국내 전체 still includes the French work held in Korea",
  ids("국내", "전체").includes("imported-landscape") &&
    ids("국내", "전체").includes("kim-hongdo"),
);
check(
  "해외 19세기 still includes Seurat",
  ids("해외", "19세기").includes("seurat"),
  ids("해외", "19세기").join(","),
);
check(
  "해외 조선 does not use the Korean bucket",
  !ids("해외", "조선").includes("kim-hongdo"),
);

const demoHits = filterExploreIndexedArtworksByScope(catalog.items, {
  query: "",
  museumScope: "한국",
  museum: "전체",
  movement: "전체",
  period: "19세기",
});
check(
  "demo scope keeps the Western 19세기 bucket",
  demoHits.some((item) => item.id === "kim-hongdo") &&
    demoHits.some((item) => item.id === "imported-landscape") &&
    !demoHits.some((item) => item.id === "dada"),
  demoHits.map((item) => item.id).join(","),
);

const imagelessModern = artwork({
  id: "imageless-modern",
  title: "빈 근현대",
  year_text: "1988",
  period: "1988",
  country: "대한민국",
  museum: "국립현대미술관",
  external_source: "mmca",
  image_url: "   ",
});
const joseonImage = artwork({
  id: "joseon-image",
  title: "조선 초상",
  year_text: "조선시대(1805년)",
  period: "조선시대(1805년)",
  country: "대한민국",
  museum: "국립중앙박물관",
  external_source: "cha",
  image_url: "https://example.com/joseon.jpg",
});
const century21 = artwork({
  id: "century-21",
  title: "Le Lys Noir",
  year_text: "2001",
  period: "2001",
  country: "France",
  museum: "Louvre",
  external_source: "wikimedia",
  image_url: "https://upload.wikimedia.org/wikipedia/commons/example.jpg",
});
const periodMeta = buildExploreIndexedCatalog([
  imagelessModern,
  joseonImage,
  century21,
]);
check(
  "image index hides 근현대 when no image-backed work exists",
  !periodMeta.filterMeta.koreaPeriods.includes("근현대") &&
    periodMeta.filterMeta.koreaPeriods.includes("조선") &&
    periodMeta.filterMeta.koreaPeriods.includes("전체"),
  periodMeta.filterMeta.koreaPeriods.join(","),
);
const knowledgeMeta = buildExploreIndexedCatalog(
  [imagelessModern, joseonImage, century21],
  { keepImagelessKoreanModernPeriod: true },
);
check(
  "국내 근현대 stays discoverable when only image-restricted works exist",
  knowledgeMeta.filterMeta.koreaPeriods.includes("근현대") &&
    knowledgeMeta.filterMeta.koreaPeriods.includes("조선") &&
    knowledgeMeta.filterMeta.koreaPeriods.includes("전체"),
  knowledgeMeta.filterMeta.koreaPeriods.join(","),
);
check(
  "해외 21세기 stays visible when an image-backed work exists",
  periodMeta.filterMeta.overseasPeriods.includes("21세기"),
  periodMeta.filterMeta.overseasPeriods.join(","),
);

const failed = tests.filter((test) => !test.ok);
console.log("");
console.log(`${tests.length - failed.length}/${tests.length} passed`);
if (failed.length > 0) {
  process.exitCode = 1;
}
