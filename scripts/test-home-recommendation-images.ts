import {
  artworkImageHostKind,
  isArtworkCardPreviewSrc,
  orderHomeRecommendationImageCandidates,
  type ArtworkImageCandidate,
} from "@/lib/artwork-image";

type TestResult = { name: string; ok: boolean; detail?: string };

const tests: TestResult[] = [];

function check(name: string, ok: boolean, detail?: string) {
  tests.push({ name, ok, detail });
  console.log(`${ok ? "ok" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

const aic: ArtworkImageCandidate = {
  url: "https://www.artic.edu/iiif/2/example/full/400,/0/default.jpg",
  stage: "optimized",
};
const aicOriginal: ArtworkImageCandidate = {
  url: "https://www.artic.edu/iiif/2/example/full/843,/0/default.jpg",
  stage: "original",
};
const commons: ArtworkImageCandidate = {
  url: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/example.jpg/500px-example.jpg",
  stage: "fallback",
};
const blur: ArtworkImageCandidate = {
  url: "data:image/jpeg;base64,aaaa",
  stage: "fallback",
};

const ordered = orderHomeRecommendationImageCandidates([
  aic,
  aicOriginal,
  commons,
  blur,
]);

check(
  "home rail tries a known-good image before AIC",
  ordered[0]?.url === commons.url &&
    ordered.slice(1).every((item) => artworkImageHostKind(item.url) === "aic"),
);
check(
  "home rail keeps the AIC candidates after the fallback",
  ordered.filter((item) => artworkImageHostKind(item.url) === "aic").length === 2,
);
check(
  "home rail does not treat a blur preview as a finished image",
  ordered.every((item) => !isArtworkCardPreviewSrc(item.url)),
);
check(
  "AIC-only chain stays available when there is no reusable fallback",
  orderHomeRecommendationImageCandidates([aic, blur])[0]?.url === aic.url &&
    orderHomeRecommendationImageCandidates([aic, blur]).length === 1,
);

const failed = tests.filter((test) => !test.ok);
console.log("");
console.log(`${tests.length - failed.length}/${tests.length} passed`);
if (failed.length > 0) {
  process.exitCode = 1;
}
