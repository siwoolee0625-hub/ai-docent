import {
  hasDuplicateVisitItem,
  isActiveVisit,
  parseExhibitionVisit,
  parseExhibitionVisitItem,
  parseVisitTarget,
  personalVisitDisplayArtist,
  personalVisitDisplayTitle,
  summarizeVisitCounts,
  visitItemIdentityKey,
  visitLaunchLabel,
} from "@/lib/exhibition-visits";
import { PERSONAL_ARTWORK_DEFAULT_TITLE } from "@/lib/artwork-identify-types";
import {
  artworkHrefForVisit,
  parseVisitId,
  scanHrefForVisit,
  withVisitQuery,
} from "@/lib/visit-context";
import { isExhibitionVisitPath, isProtectedAppPath } from "@/lib/auth-paths";

type TestResult = { name: string; ok: boolean; detail?: string };

const tests: TestResult[] = [];

function check(name: string, ok: boolean, detail?: string) {
  tests.push({ name, ok, detail });
  const mark = ok ? "ok" : "FAIL";
  console.log(`${mark}  ${name}${detail ? ` — ${detail}` : ""}`);
}

const visitId = "11111111-1111-4111-8111-111111111111";
const exhibitionId = "22222222-2222-4222-8222-222222222222";
const artworkId = "33333333-3333-4333-8333-333333333333";
const personalId = "44444444-4444-4444-8444-444444444444";

function runVisitContextTests() {
  check(
    "scan preserves visit query",
    scanHrefForVisit(visitId) === `/scan?visit=${visitId}`,
  );
  check(
    "artwork href keeps visit and tab",
    artworkHrefForVisit(artworkId, visitId, "chat") ===
      `/artwork/${artworkId}?tab=chat&visit=${visitId}`,
  );
  check(
    "withVisitQuery does not alter href without a visit",
    withVisitQuery("/scan", null) === "/scan",
  );
  check("parseVisitId accepts uuid", parseVisitId(visitId) === visitId);
  check("parseVisitId rejects junk", parseVisitId("not-a-visit") === null);
  check(
    "parseVisitId reads first array value",
    parseVisitId([visitId, "other"]) === visitId,
  );
}

function runVisitModelTests() {
  const catalogTarget = parseVisitTarget({ artworkId });
  const personalTarget = parseVisitTarget({ personalArtworkId: personalId });
  check(
    "catalog target uses only artwork_id",
    catalogTarget.artworkId === artworkId &&
      catalogTarget.personalArtworkId === null,
  );
  check(
    "personal target uses only personal_artwork_id",
    personalTarget.personalArtworkId === personalId &&
      personalTarget.artworkId === null,
  );

  let bothRejected = false;
  try {
    parseVisitTarget({ artworkId, personalArtworkId: personalId });
  } catch {
    bothRejected = true;
  }
  check("exactly one target is required", bothRejected);

  const items = [
    { artwork_id: artworkId, personal_artwork_id: null },
    { artwork_id: null, personal_artwork_id: personalId },
  ];
  check(
    "duplicate catalog artwork is detected",
    hasDuplicateVisitItem(items, { artworkId }),
  );
  check(
    "new catalog artwork is not a duplicate",
    !hasDuplicateVisitItem(items, {
      artworkId: "55555555-5555-4555-8555-555555555555",
    }),
  );
  check(
    "identity key distinguishes catalog and personal",
    visitItemIdentityKey({ artwork_id: artworkId }) === `catalog:${artworkId}` &&
      visitItemIdentityKey({ personal_artwork_id: personalId }) ===
        `personal:${personalId}`,
  );

  check(
    "active visit has no ended_at",
    isActiveVisit({ ended_at: null }) &&
      !isActiveVisit({ ended_at: "2026-09-21T01:00:00.000Z" }),
  );
  check(
    "launch label continues an active visit",
    visitLaunchLabel(true) === "관람 계속하기" &&
      visitLaunchLabel(false) === "관람 시작",
  );

  const visit = parseExhibitionVisit({
    id: visitId,
    user_id: "66666666-6666-4666-8666-666666666666",
    exhibition_id: exhibitionId,
    started_at: "2026-09-21T01:00:00.000Z",
    ended_at: null,
    created_at: "2026-09-21T01:00:00.000Z",
  });
  check("visit row parses", Boolean(visit && visit.id === visitId));

  const invalidItem = parseExhibitionVisitItem({
    id: visitId,
    visit_id: visitId,
    artwork_id: artworkId,
    personal_artwork_id: personalId,
    added_at: "2026-09-21T01:00:00.000Z",
  });
  check("item with both targets is rejected", invalidItem === null);

  const catalogItem = parseExhibitionVisitItem({
    id: visitId,
    visit_id: visitId,
    artwork_id: artworkId,
    personal_artwork_id: null,
    added_at: "2026-09-21T01:00:00.000Z",
  });
  check("catalog item parses", catalogItem?.artwork_id === artworkId);
}

function runDisplayTests() {
  check(
    "personal title prefers user-supplied name",
    personalVisitDisplayTitle({
      user_title: "별이 빛나는 밤",
      title: "ignored",
    }) === "별이 빛나는 밤",
  );
  check(
    "personal title falls back to default",
    personalVisitDisplayTitle({}) === PERSONAL_ARTWORK_DEFAULT_TITLE,
  );
  check(
    "unidentified personal artist stays empty",
    personalVisitDisplayArtist({}) === null,
  );
  check(
    "user-supplied artist is kept",
    personalVisitDisplayArtist({ user_artist: "반 고흐" }) === "반 고흐",
  );

  const counts = summarizeVisitCounts({
    items: [
      { hasReflection: true, saved: true },
      { hasReflection: false, saved: false },
      { hasReflection: true, saved: true },
    ],
    favoritesKnown: true,
  });
  check(
    "summary counts artworks, reflections, and saves",
    counts.artworkCount === 3 &&
      counts.reflectionCount === 2 &&
      counts.savedCount === 2,
  );

  const unknownSaves = summarizeVisitCounts({
    items: [{ hasReflection: false, saved: false }],
    favoritesKnown: false,
  });
  check(
    "saved count is omitted when favorites cannot be derived",
    unknownSaves.savedCount === null,
  );
}

function runAuthPathTests() {
  check("visits history is protected", isProtectedAppPath("/visits"));
  check(
    "visit detail is protected",
    isProtectedAppPath(`/visits/${visitId}`),
  );
  check(
    "exhibition visit mode is protected",
    isExhibitionVisitPath(`/exhibitions/${exhibitionId}/visit`) &&
      isProtectedAppPath(`/exhibitions/${exhibitionId}/visit`),
  );
  check(
    "exhibition catalog stays public",
    !isProtectedAppPath(`/exhibitions/${exhibitionId}`),
  );
}

runVisitContextTests();
runVisitModelTests();
runDisplayTests();
runAuthPathTests();

const failed = tests.filter((test) => !test.ok);
console.log("");
console.log(`${tests.length - failed.length}/${tests.length} passed`);
if (failed.length > 0) {
  process.exitCode = 1;
}
