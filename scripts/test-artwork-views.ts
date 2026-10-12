import { type Artwork } from "@/lib/artwork";
import {
  ARTWORK_VIEWS_HOME_LIMIT,
  orderArtworksByIds,
  selectHomeRecentlyViewedVisualArtworks,
} from "@/lib/artwork-views";
import { isExploreGridArtwork } from "@/lib/korean-discovery-images";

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

const a = artwork({
  id: "a",
  title: "Artwork A",
  image_url: "https://example.com/a.jpg",
  external_source: "met",
  external_id: "a",
  is_public_domain: true,
});
const b = artwork({
  id: "b",
  title: "Artwork B",
  image_url: "https://example.com/b.jpg",
  external_source: "met",
  external_id: "b",
  is_public_domain: true,
});
const c = artwork({
  id: "c",
  title: "Artwork C",
  image_url: "https://example.com/c.jpg",
  external_source: "met",
  external_id: "c",
  is_public_domain: true,
});
const imageless = artwork({
  id: "imageless",
  title: "Image-less",
  image_url: null,
  external_source: "mmca",
  external_id: "imageless",
});

function runOrderTests() {
  const firstVisit = orderArtworksByIds([a, b, c], ["c", "b", "a"]);
  check(
    "Home order is most recently viewed first",
    firstVisit.map((item) => item.id).join(",") === "c,b,a",
  );

  const revisitedA = orderArtworksByIds([a, b, c], ["a", "c", "b"]);
  check(
    "revisiting A moves it to the front without duplicating",
    revisitedA.map((item) => item.id).join(",") === "a,c,b",
  );

  check(
    "unresolved ids are omitted",
    orderArtworksByIds([a, c], ["c", "missing", "a"]).map((item) => item.id).join(",") ===
      "c,a",
  );

  check(
    "duplicate ids in the view list collapse",
    orderArtworksByIds([a, b], ["a", "a", "b"]).map((item) => item.id).join(",") ===
      "a,b",
  );
}

function runHomeVisualRailTests() {
  const ordered = [imageless, a, b, c];
  const selected = selectHomeRecentlyViewedVisualArtworks(
    ordered,
    ARTWORK_VIEWS_HOME_LIMIT,
  );
  check(
    "home recent visual rail excludes image-less before limit",
    selected.every(isExploreGridArtwork) &&
      !selected.some((item) => item.id === imageless.id) &&
      selected.map((item) => item.id).join(",") === "a,b,c",
    selected.map((item) => item.id).join(","),
  );
  check(
    "home recent visual rail can return fewer than the limit",
    selectHomeRecentlyViewedVisualArtworks([imageless, a], 6).length === 1,
  );
}

runOrderTests();
runHomeVisualRailTests();

const failed = tests.filter((test) => !test.ok);
console.log("");
console.log(`${tests.length - failed.length}/${tests.length} passed`);
if (failed.length > 0) {
  process.exitCode = 1;
}
