/**
 * Applies the 151 verified Cleveland artist corrections from
 * docs/cleveland-artist-audit.md.
 *
 * Reads every Cleveland row, writes a backup and rollback SQL, then updates
 * only rows that still have placeholder artist metadata. Any mismatch restores
 * the rows already written and stops. Does not print credentials.
 *
 * Run: npm run apply:cleveland-artists
 */

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { ARTIST_NAME_ALIAS_GROUPS } from "@/data/artist-name-aliases";
import { normalizeArtistLookupKey } from "@/lib/artist-lookup";
import { artworkDisplayArtist, type Artwork } from "@/lib/artwork";
import { hasHangul, isPlaceholderArtistName } from "@/lib/localized-text";
import {
  buildRollbackSql,
  parseClevelandAuditReport,
  type ArtistCorrection,
} from "./lib/cleveland-artist-corrections.ts";
import { loadLocalEnvFiles } from "./lib/local-env.ts";
import { readFile } from "node:fs/promises";

const REPORT_PATH = path.join("docs", "cleveland-artist-audit.md");
const BACKUP_PATH = path.join("docs", "cleveland-artist-correction-backup.json");
const ROLLBACK_PATH = path.join("docs", "cleveland-artist-correction-rollback.sql");

type StoredRow = {
  id: string;
  external_source: string | null;
  external_id: string | null;
  title: string | null;
  artist: string | null;
  artist_ko: string | null;
  source_url: string | null;
};

type PlannedCorrection = ArtistCorrection & {
  storedArtist: string | null;
  storedArtistKo: string | null;
};

type ProtectedSnapshot = {
  id: string;
  externalId: string;
  bucket: "unknown" | "review" | "correct";
  artist: string | null;
  artistKo: string | null;
};

const SIX = new Map([
  ["136510", { artist: "Claude Monet", artistKo: "클로드 모네" }],
  ["135382", { artist: "Claude Monet", artistKo: "클로드 모네" }],
  ["130391", { artist: "Claude Monet", artistKo: "클로드 모네" }],
  ["95272", { artist: "Claude Monet", artistKo: "클로드 모네" }],
  ["125234", { artist: "Claude Monet", artistKo: "클로드 모네" }],
  ["120286", { artist: "Pierre-Auguste Renoir", artistKo: "피에르 오귀스트 르누아르" }],
]);

await loadLocalEnvFiles();
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
if (process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Remove NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY. No rows were updated.");
  process.exit(1);
}
if (!supabaseUrl || !serviceRoleKey) {
  console.error("Supabase URL or service-role key is missing. No rows were updated.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const report = parseClevelandAuditReport(await readFile(REPORT_PATH, "utf8"));
const stored = await loadClevelandRows(supabase);
const plan = validatePlan(report, stored);

await mkdir(path.dirname(BACKUP_PATH), { recursive: true });
await writeFile(
  BACKUP_PATH,
  `${JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      source: "docs/cleveland-artist-audit.md",
      corrections: plan.corrections.map((row) => ({
        id: row.id,
        external_source: "cleveland",
        external_id: row.externalId,
        title: row.title,
        source_url: row.sourceUrl,
        artist: row.storedArtist,
        artist_ko: row.storedArtistKo,
        proposed_artist: row.proposedArtist,
        proposed_artist_ko: row.proposedArtistKo,
      })),
      unchanged: plan.protectedRows,
    },
    null,
    2,
  )}\n`,
  "utf8",
);
await writeFile(
  ROLLBACK_PATH,
  buildRollbackSql(
    plan.corrections.map((row) => ({
      id: row.id,
      externalId: row.externalId,
      currentArtist: row.storedArtist ?? "",
      currentArtistKo: row.storedArtistKo,
      proposedArtist: row.proposedArtist,
      proposedArtistKo: row.proposedArtistKo,
    })),
  ),
  "utf8",
);
console.log(`backup ${BACKUP_PATH}`);
console.log(`rollback ${ROLLBACK_PATH}`);

const applied: PlannedCorrection[] = [];
try {
  for (const correction of plan.corrections) {
    const updated = await applyCorrection(supabase, correction);
    if (updated !== 1) {
      throw new Error(
        `Expected 1 updated row for ${correction.externalId}, got ${updated}.`,
      );
    }
    applied.push(correction);
  }
} catch (error) {
  const restored = await restoreApplied(supabase, applied);
  console.error(error instanceof Error ? error.message : "Update failed.");
  console.error(`Restored ${restored} of ${applied.length} rows written before the failure.`);
  console.error(`No further updates were attempted. Rollback file: ${ROLLBACK_PATH}`);
  process.exit(1);
}

if (applied.length !== 151) {
  const restored = await restoreApplied(supabase, applied);
  console.error(`Updated ${applied.length} rows, expected 151. Restored ${restored}.`);
  process.exit(1);
}

const after = await loadClevelandRows(supabase);
const displayFailures = verifyApplied(plan, after);
if (displayFailures.length > 0) {
  const restored = await restoreApplied(supabase, applied);
  console.error(displayFailures.slice(0, 12).join("\n"));
  console.error(`Verification failed. Restored ${restored} of ${applied.length} rows.`);
  process.exit(1);
}

console.log("updated 151");
console.log("skipped 0");
console.log("protected unchanged 274");
console.log("display checks passed");

function validatePlan(
  parsed: ReturnType<typeof parseClevelandAuditReport>,
  rows: StoredRow[],
): { corrections: PlannedCorrection[]; protectedRows: ProtectedSnapshot[] } {
  if (parsed.corrections.length !== 151) {
    throw new Error(`Expected 151 corrections, found ${parsed.corrections.length}.`);
  }
  if (parsed.unknown.length !== 263 || parsed.review.length !== 10 || parsed.correct.length !== 1) {
    throw new Error("Audit section counts do not match 263 unknown, 10 review, and 1 correct.");
  }
  if (rows.length !== 425) {
    throw new Error(`Expected 425 Cleveland rows, found ${rows.length}.`);
  }

  const byId = new Map<string, StoredRow>();
  for (const row of rows) {
    if (byId.has(row.id)) {
      throw new Error(`Duplicate stored artwork id ${row.id}.`);
    }
    if (row.external_source?.trim().toLowerCase() !== "cleveland") {
      throw new Error(`Row ${row.id} is not a Cleveland record.`);
    }
    byId.set(row.id, row);
  }

  const correctionIds = new Set(parsed.corrections.map((row) => row.id));
  const unknownIds = new Set(parsed.unknown.map((row) => row.id));
  const reviewIds = new Set(parsed.review.map((row) => row.id));
  if (
    correctionIds.size !== 151 ||
    unknownIds.size !== 263 ||
    reviewIds.size !== 10
  ) {
    throw new Error("A Cleveland artwork id is duplicated in the audit report.");
  }

  const accounted = new Set<string>([...correctionIds, ...unknownIds, ...reviewIds]);
  const correctRow = rows.find(
    (row) =>
      row.external_id?.trim() === parsed.correct[0]?.externalId &&
      row.artist?.trim() === parsed.correct[0]?.artist,
  );
  if (!correctRow) {
    throw new Error("The already-correct Chae Yongshin record was not found.");
  }
  if (accounted.has(correctRow.id)) {
    throw new Error("The already-correct record is also listed for update.");
  }
  accounted.add(correctRow.id);
  if (accounted.size !== 425 || rows.some((row) => !accounted.has(row.id))) {
    throw new Error("Cleveland rows do not match the audit partition.");
  }

  const corrections: PlannedCorrection[] = parsed.corrections.map((correction) => {
    const row = byId.get(correction.id);
    if (!row) {
      throw new Error(`Missing stored row ${correction.id}.`);
    }
    if (row.external_id?.trim() !== correction.externalId) {
      throw new Error(`External id mismatch for ${correction.id}.`);
    }
    if ((row.title?.trim() || "") !== correction.title) {
      throw new Error(`Title mismatch for ${correction.externalId}.`);
    }
    if ((row.source_url?.trim() || "") !== correction.sourceUrl) {
      throw new Error(`Source URL mismatch for ${correction.externalId}.`);
    }
    if (!isPlaceholderArtist(row.artist, row.artist_ko)) {
      throw new Error(`Artist is no longer a placeholder for ${correction.externalId}.`);
    }
    if ((row.artist?.trim() || "") !== correction.currentArtist) {
      throw new Error(`Current artist mismatch for ${correction.externalId}.`);
    }
    if ((row.artist_ko?.trim() || "") !== correction.currentArtistKo) {
      throw new Error(`Current Korean artist mismatch for ${correction.externalId}.`);
    }
    if (isPlaceholderArtistName(correction.proposedArtist)) {
      throw new Error(`Proposed artist is a placeholder for ${correction.externalId}.`);
    }
    const verifiedKo = verifiedKoreanArtistName(correction.proposedArtist);
    if ((verifiedKo ?? null) !== correction.proposedArtistKo) {
      throw new Error(`Korean alias mismatch for ${correction.externalId}.`);
    }
    if (correction.proposedArtistKo && !hasHangul(correction.proposedArtistKo)) {
      throw new Error(`Korean alias is not hangul for ${correction.externalId}.`);
    }
    return {
      ...correction,
      storedArtist: row.artist,
      storedArtistKo: row.artist_ko,
    };
  });

  const protectedRows: ProtectedSnapshot[] = [
    ...parsed.unknown.map((row) => snapshot(byId, row.id, row.externalId, "unknown")),
    ...parsed.review.map((row) => snapshot(byId, row.id, row.externalId, "review")),
    {
      id: correctRow.id,
      externalId: correctRow.external_id?.trim() || "",
      bucket: "correct" as const,
      artist: correctRow.artist,
      artistKo: correctRow.artist_ko,
    },
  ];

  return { corrections, protectedRows };
}

function snapshot(
  byId: Map<string, StoredRow>,
  id: string,
  externalId: string,
  bucket: ProtectedSnapshot["bucket"],
): ProtectedSnapshot {
  const row = byId.get(id);
  if (!row || row.external_id?.trim() !== externalId) {
    throw new Error(`Protected row mismatch for ${externalId}.`);
  }
  return {
    id,
    externalId,
    bucket,
    artist: row.artist,
    artistKo: row.artist_ko,
  };
}

async function applyCorrection(
  client: SupabaseClient,
  correction: PlannedCorrection,
): Promise<number> {
  let query = client
    .from("artworks")
    .update({
      artist: correction.proposedArtist,
      artist_ko: correction.proposedArtistKo,
    })
    .eq("id", correction.id)
    .eq("external_source", "cleveland")
    .eq("external_id", correction.externalId)
    .eq("artist", correction.storedArtist);
  query =
    correction.storedArtistKo == null
      ? query.is("artist_ko", null)
      : query.eq("artist_ko", correction.storedArtistKo);
  const { data, error } = await query.select("id");
  if (error) {
    throw new Error(`Update failed for ${correction.externalId}: ${error.message}`);
  }
  return data?.length ?? 0;
}

async function restoreApplied(
  client: SupabaseClient,
  applied: PlannedCorrection[],
): Promise<number> {
  let restored = 0;
  for (const correction of applied) {
    let query = client
      .from("artworks")
      .update({
        artist: correction.storedArtist,
        artist_ko: correction.storedArtistKo,
      })
      .eq("id", correction.id)
      .eq("external_source", "cleveland")
      .eq("external_id", correction.externalId)
      .eq("artist", correction.proposedArtist);
    query =
      correction.proposedArtistKo == null
        ? query.is("artist_ko", null)
        : query.eq("artist_ko", correction.proposedArtistKo);
    const { data, error } = await query.select("id");
    if (!error && data?.length === 1) {
      restored += 1;
    }
  }
  return restored;
}

function verifyApplied(
  plan: { corrections: PlannedCorrection[]; protectedRows: ProtectedSnapshot[] },
  rows: StoredRow[],
): string[] {
  const failures: string[] = [];
  if (rows.length !== 425) {
    failures.push(`Read back ${rows.length} Cleveland rows, expected 425.`);
  }
  const byId = new Map(rows.map((row) => [row.id, row]));
  let matched = 0;
  for (const correction of plan.corrections) {
    const row = byId.get(correction.id);
    if (!row) {
      failures.push(`Missing ${correction.externalId} after update.`);
      continue;
    }
    if (row.external_id?.trim() !== correction.externalId) {
      failures.push(`External id changed for ${correction.externalId}.`);
    }
    if (row.artist !== correction.proposedArtist) {
      failures.push(`Artist mismatch after update for ${correction.externalId}.`);
      continue;
    }
    if ((row.artist_ko ?? null) !== correction.proposedArtistKo) {
      failures.push(`Korean artist mismatch after update for ${correction.externalId}.`);
      continue;
    }
    matched += 1;
    const display = artworkDisplayArtist({
      artist: row.artist,
      artist_ko: row.artist_ko,
      external_source: "cleveland",
      external_id: row.external_id,
    } as Artwork);
    if (display === "작가 미상") {
      failures.push(`Display still unknown for ${correction.externalId}.`);
    } else if (correction.proposedArtistKo && display !== correction.proposedArtistKo) {
      failures.push(`Korean display mismatch for ${correction.externalId}.`);
    } else if (!correction.proposedArtistKo && display !== correction.proposedArtist) {
      failures.push(`English display fallback mismatch for ${correction.externalId}.`);
    }
    const six = SIX.get(correction.externalId);
    if (six && (row.artist !== six.artist || row.artist_ko !== six.artistKo || display !== six.artistKo)) {
      failures.push(`Six-record check failed for ${correction.externalId}.`);
    }
  }
  if (matched !== 151) {
    failures.push(`Verified ${matched} corrections, expected 151.`);
  }

  for (const protectedRow of plan.protectedRows) {
    const row = byId.get(protectedRow.id);
    if (!row) {
      failures.push(`Missing protected row ${protectedRow.externalId}.`);
      continue;
    }
    if (row.artist !== protectedRow.artist || row.artist_ko !== protectedRow.artistKo) {
      failures.push(`Protected ${protectedRow.bucket} row changed: ${protectedRow.externalId}.`);
    }
  }

  return failures;
}

function isPlaceholderArtist(artist: string | null, artistKo: string | null): boolean {
  const values = [artist, artistKo]
    .map((value) => value?.trim() || "")
    .filter((value) => value.length > 0);
  return values.length === 0 || values.every((value) => isPlaceholderArtistName(value));
}

function verifiedKoreanArtistName(artist: string): string | null {
  const key = normalizeArtistLookupKey(artist);
  if (!key) {
    return null;
  }
  for (const group of ARTIST_NAME_ALIAS_GROUPS) {
    if (!group.some((alias) => normalizeArtistLookupKey(alias) === key)) {
      continue;
    }
    const korean = group.find((alias) => hasHangul(alias) && !isPlaceholderArtistName(alias));
    return korean?.trim() || null;
  }
  return null;
}

async function loadClevelandRows(client: SupabaseClient): Promise<StoredRow[]> {
  const rows: StoredRow[] = [];
  for (let from = 0; from < 5000; from += 500) {
    const { data, error } = await client
      .from("artworks")
      .select("id, external_source, external_id, title, artist, artist_ko, source_url")
      .eq("external_source", "cleveland")
      .range(from, from + 499);
    if (error) {
      throw new Error(error.message);
    }
    rows.push(...((data ?? []) as StoredRow[]));
    if (!data || data.length < 500) {
      break;
    }
  }
  return rows;
}
