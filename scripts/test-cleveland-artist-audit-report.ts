import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { artworkDisplayArtist, type Artwork } from "../lib/artwork.ts";
import { hasHangul } from "../lib/localized-text.ts";
import {
  buildRollbackSql,
  parseClevelandAuditReport,
} from "./lib/cleveland-artist-corrections.ts";

const markdown = await readFile("docs/cleveland-artist-audit.md", "utf8");
const report = parseClevelandAuditReport(markdown);

assert.equal(report.corrections.length, 151);
assert.equal(report.unknown.length, 263);
assert.equal(report.review.length, 10);
assert.equal(report.correct.length, 1);
assert.equal(report.correct[0]?.externalId, "2020.259");
assert.equal(report.correct[0]?.artist, "Chae Yongshin");

const ids = new Set([
  ...report.corrections.map((row) => row.id),
  ...report.unknown.map((row) => row.id),
  ...report.review.map((row) => row.id),
]);
assert.equal(ids.size, 151 + 263 + 10);

const expected = new Map([
  ["136510", "Claude Monet"],
  ["135382", "Claude Monet"],
  ["130391", "Claude Monet"],
  ["95272", "Claude Monet"],
  ["125234", "Claude Monet"],
  ["120286", "Pierre-Auguste Renoir"],
]);
for (const [externalId, artist] of expected) {
  const row = report.corrections.find((correction) => correction.externalId === externalId);
  assert.ok(row, externalId);
  assert.equal(row?.proposedArtist, artist);
  assert.equal(row?.currentArtist, "Unknown");
  assert.equal(row?.currentArtistKo, "작가 미상");
}

for (const row of report.corrections) {
  assert.equal(row.currentArtist, "Unknown", row.externalId);
  assert.equal(row.currentArtistKo, "작가 미상", row.externalId);
  assert.notEqual(row.proposedArtist, "Unknown");
  assert.notEqual(row.proposedArtist, "작가 미상");
  if (row.proposedArtistKo) {
    assert.equal(hasHangul(row.proposedArtistKo), true, row.externalId);
  }
  const display = artworkDisplayArtist({
    artist: row.proposedArtist,
    artist_ko: row.proposedArtistKo,
    external_source: "cleveland",
    external_id: row.externalId,
  } as Artwork);
  if (row.proposedArtistKo) {
    assert.equal(display, row.proposedArtistKo, row.externalId);
  } else {
    assert.equal(display, row.proposedArtist, `${row.externalId} display`);
  }
}

assert.equal(
  report.corrections.some((row) => row.proposedArtist.startsWith("attributed to ")),
  true,
);
assert.equal(
  report.corrections.some((row) => row.proposedArtist.startsWith("studio of ")),
  true,
);

const rollback = buildRollbackSql(
  report.corrections.map((row) => ({
    ...row,
    currentArtistKo: row.currentArtistKo,
  })),
);
assert.equal(rollback.includes("begin;"), true);
assert.equal(rollback.includes("commit;"), true);
assert.equal(rollback.includes("rollback incomplete"), true);
assert.equal(
  rollback.split("update public.artworks").length - 1,
  151,
);

console.log("cleveland audit report parser: 151 corrections, rollback SQL ok");
