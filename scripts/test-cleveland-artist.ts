import { clevelandArtistFromRecord } from "./lib/cleveland-artist.ts";

type TestResult = { name: string; ok: boolean; detail?: string };

const tests: TestResult[] = [];

function check(name: string, ok: boolean, detail?: string) {
  tests.push({ name, ok, detail });
  const mark = ok ? "ok" : "FAIL";
  console.log(`${mark}  ${name}${detail ? ` — ${detail}` : ""}`);
}

const monet = clevelandArtistFromRecord({
  creators: [
    {
      role: "artist",
      qualifier: null,
      description: "Claude Monet (French, 1840–1926)",
      use_in_caption: true,
    },
  ],
});
check(
  "known artist uses creators description",
  monet.artist === "Claude Monet" && !monet.needsReview,
  monet.artist ?? "null",
);

const unknown = clevelandArtistFromRecord({
  creators: [
    {
      role: "artist",
      description: "Unknown",
      qualifier: null,
    },
  ],
});
check(
  "unknown creator stays empty",
  unknown.artist === null && !unknown.needsReview,
);

const missing = clevelandArtistFromRecord({});
check(
  "missing creator metadata stays empty",
  missing.artist === null && !missing.needsReview,
);

const emptyCreators = clevelandArtistFromRecord({ creators: [], artists: [] });
check(
  "empty creator arrays stay empty",
  emptyCreators.artist === null && !emptyCreators.needsReview,
);

const qualified = clevelandArtistFromRecord({
  creators: [
    {
      role: "artist",
      qualifier: "attributed to",
      description: "Workshop of Athens 894 (Greek, Attic, Late Geometric llb)",
      use_in_caption: true,
    },
  ],
});
check(
  "qualified attribution keeps the qualifier",
  qualified.artist === "attributed to Workshop of Athens 894" && !qualified.needsReview,
  qualified.artist ?? "null",
);

const multiple = clevelandArtistFromRecord({
  creators: [
    {
      role: null,
      qualifier: "attributed to",
      description: "Berlin Painter (Greek, Attic, active c. 505–460 BC)",
      extent: "shoulder",
      use_in_caption: true,
    },
    {
      role: null,
      qualifier: "attributed to",
      description: "Painter of Goluchow 37 (Greek, Attic, active c. 490–460 BC)",
      extent: "body",
      use_in_caption: true,
    },
  ],
});
check(
  "multiple creators stay separate and need review",
  multiple.needsReview &&
    multiple.reviewReason === "multiple creators" &&
    multiple.artist ===
      "attributed to Berlin Painter (shoulder); attributed to Painter of Goluchow 37 (body)",
  multiple.artist ?? "null",
);

const workshop = clevelandArtistFromRecord({
  creators: [
    {
      role: "artist",
      qualifier: null,
      description: "Peter Paul Rubens (Flemish, 1577–1640)",
      use_in_caption: true,
    },
    {
      role: "artist",
      qualifier: "and",
      description: "Workshop",
      use_in_caption: true,
    },
  ],
});
check(
  "and-workshop stays attached to the named artist",
  workshop.artist === "Peter Paul Rubens and Workshop" && !workshop.needsReview,
  workshop.artist ?? "null",
);

const legacy = clevelandArtistFromRecord({
  artists: [{ role: "artist", name: "Claude Monet" }],
});
check(
  "legacy artists name is used only when creators are absent",
  legacy.artist === "Claude Monet" && !legacy.needsReview,
);

const creatorsWin = clevelandArtistFromRecord({
  artists: [{ role: "artist", name: "Wrong Name" }],
  creators: [
    {
      role: "artist",
      description: "Claude Monet (French, 1840–1926)",
    },
  ],
});
check(
  "creators description wins over artists name",
  creatorsWin.artist === "Claude Monet",
);

const flipped = clevelandArtistFromRecord({
  creators: [
    {
      role: "artist",
      description: "Monet, Claude (French, 1840-1926)",
    },
  ],
});
check(
  "last-comma-first names are flipped after the life dates are removed",
  flipped.artist === "Claude Monet",
  flipped.artist ?? "null",
);

const nestedDates = clevelandArtistFromRecord({
  creators: [
    {
      role: "manufacturer",
      description: "Maw & Co. (British (modern), 1850–1969)",
    },
  ],
});
check(
  "a comma inside nested life dates is not treated as Last, First",
  nestedDates.artist === "Maw & Co." && nestedDates.needsReview === false,
  nestedDates.artist ?? "null",
);

const failed = tests.filter((test) => !test.ok);
console.log(`${tests.length - failed.length}/${tests.length} passed`);
if (failed.length > 0) {
  process.exitCode = 1;
}
