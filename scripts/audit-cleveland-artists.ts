/**
 * Dry-run audit of stored Cleveland artist fields against the museum API.
 * Reads Supabase. Does not write, and does not print credentials.
 *
 * Run: npm run audit:cleveland-artists
 */

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { ARTIST_NAME_ALIAS_GROUPS } from "@/data/artist-name-aliases";
import { normalizeArtistLookupKey } from "@/lib/artist-lookup";
import { hasHangul, isPlaceholderArtistName } from "@/lib/localized-text";
import {
  clevelandArtistFromRecord,
  type ClevelandArtistSource,
} from "./lib/cleveland-artist.ts";
import { loadLocalEnvFiles } from "./lib/local-env.ts";

const CMA_API = "https://openaccess-api.clevelandart.org/api/artworks/";
const OUTPUT = path.join("docs", "cleveland-artist-audit.md");
const CONCURRENCY = 4;
const REQUEST_GAP_MS = 120;

type StoredRow = {
  id: string;
  external_id: string | null;
  title: string | null;
  artist: string | null;
  artist_ko: string | null;
  source_url: string | null;
};

type AuditStatus = "correct" | "incorrect" | "genuinely_unknown" | "manual_review";

type AuditRow = {
  status: AuditStatus;
  id: string;
  externalId: string;
  title: string;
  currentArtist: string;
  currentArtistKo: string;
  proposedArtist: string | null;
  proposedArtistKo: string | null;
  sourceUrl: string;
  reason: string;
};

type ClevelandPayload = {
  data?: ClevelandArtistSource & {
    id?: number;
    title?: string | null;
    url?: string | null;
    accession_number?: string | null;
  };
};

await loadLocalEnvFiles();
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
if (!supabaseUrl || !supabaseKey) {
  console.error("Supabase URL or publishable key is missing.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const stored = await loadClevelandRows();
console.log(`loaded ${stored.length} Cleveland rows`);
const audited = await mapPool(stored, CONCURRENCY, auditRow);
const counts = countStatuses(audited);
const markdown = renderReport(audited, counts);
await mkdir(path.dirname(OUTPUT), { recursive: true });
await writeFile(OUTPUT, markdown, "utf8");
console.log(
  [
    `total ${counts.total}`,
    `correct ${counts.correct}`,
    `incorrect ${counts.incorrect}`,
    `unknown ${counts.genuinely_unknown}`,
    `review ${counts.manual_review}`,
  ].join(" | "),
);
console.log(`wrote ${OUTPUT}`);

async function loadClevelandRows(): Promise<StoredRow[]> {
  const rows: StoredRow[] = [];
  for (let from = 0; from < 5000; from += 500) {
    const { data, error } = await supabase
      .from("artworks")
      .select("id, external_id, title, artist, artist_ko, source_url")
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

async function auditRow(row: StoredRow): Promise<AuditRow> {
  const externalId = row.external_id?.trim() || "";
  const title = row.title?.trim() || "(untitled)";
  const sourceUrl =
    row.source_url?.trim() ||
    (externalId ? `https://clevelandart.org/art/${externalId}` : "");
  const base = {
    id: row.id,
    externalId,
    title,
    currentArtist: row.artist?.trim() || "",
    currentArtistKo: row.artist_ko?.trim() || "",
    proposedArtist: null,
    proposedArtistKo: null,
    sourceUrl,
  };
  if (!externalId) {
    return {
      ...base,
      status: "manual_review",
      reason: "Stored row has no Cleveland external id, so the official record cannot be retrieved.",
    };
  }

  const official = await fetchOfficial(externalId);
  if (!official.ok) {
    return {
      ...base,
      status: "manual_review",
      reason: `Official Cleveland record could not be retrieved (${official.reason}).`,
    };
  }

  const parsed = clevelandArtistFromRecord(official.record);
  const storedUnknown = isStoredUnknown(row.artist, row.artist_ko);
  const storedName = row.artist?.trim() || "";

  if (!storedUnknown) {
    if (parsed.artist && sameArtistName(storedName, parsed.artist) && !parsed.needsReview) {
      return {
        ...base,
        status: "correct",
        reason: "Stored artist matches the official Cleveland creator.",
      };
    }
    return {
      ...base,
      status: "manual_review",
      proposedArtist: parsed.artist,
      reason: parsed.artist
        ? "Stored artist is already filled and differs from the official creator. It was not proposed for overwrite."
        : "Stored artist is filled, but the official record has no creator. It was not proposed for erasure.",
    };
  }

  if (!parsed.artist) {
    return {
      ...base,
      status: "genuinely_unknown",
      reason: "The official Cleveland record has no usable creator.",
    };
  }

  if (parsed.needsReview) {
    return {
      ...base,
      status: "manual_review",
      proposedArtist: parsed.artist,
      proposedArtistKo: verifiedKoreanArtistName(parsed.artist),
      reason: parsed.reviewReason ?? "Official creator metadata needs review.",
    };
  }

  return {
    ...base,
    status: "incorrect",
    proposedArtist: parsed.artist,
    proposedArtistKo: verifiedKoreanArtistName(parsed.artist),
    reason:
      "Stored artist is unknown, and the official creators field has one clear creator that the importer did not read.",
  };
}

async function fetchOfficial(
  externalId: string,
): Promise<{ ok: true; record: ClevelandArtistSource } | { ok: false; reason: string }> {
  const url = `${CMA_API}${encodeURIComponent(externalId)}`;
  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) {
      return { ok: false, reason: `HTTP ${response.status}` };
    }
    const payload = (await response.json()) as ClevelandPayload;
    if (!payload.data) {
      return { ok: false, reason: "empty payload" };
    }
    return { ok: true, record: payload.data };
  } catch (error) {
    return {
      ok: false,
      reason: error instanceof Error ? error.name : "request failed",
    };
  }
}

function isStoredUnknown(artist: string | null, artistKo: string | null): boolean {
  const values = [artist, artistKo]
    .map((value) => value?.trim() || "")
    .filter((value) => value.length > 0);
  return values.length === 0 || values.every((value) => isPlaceholderArtistName(value));
}

function sameArtistName(left: string, right: string): boolean {
  return normalizeArtistLookupKey(left) === normalizeArtistLookupKey(right);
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

function countStatuses(rows: AuditRow[]) {
  return {
    total: rows.length,
    correct: rows.filter((row) => row.status === "correct").length,
    incorrect: rows.filter((row) => row.status === "incorrect").length,
    genuinely_unknown: rows.filter((row) => row.status === "genuinely_unknown").length,
    manual_review: rows.filter((row) => row.status === "manual_review").length,
  };
}

function renderReport(
  rows: AuditRow[],
  counts: ReturnType<typeof countStatuses>,
): string {
  const corrections = rows
    .filter((row) => row.status === "incorrect")
    .sort((left, right) => left.title.localeCompare(right.title));
  const reviews = rows
    .filter((row) => row.status === "manual_review")
    .sort((left, right) => left.title.localeCompare(right.title));
  const unknown = rows
    .filter((row) => row.status === "genuinely_unknown")
    .sort((left, right) => left.externalId.localeCompare(right.externalId));
  const correct = rows.filter((row) => row.status === "correct");

  return [
    "# Cleveland artist metadata audit",
    "",
    "Dry run only. No Supabase rows were updated.",
    "",
    `Generated: ${new Date().toISOString()}`,
    "",
    "## Counts",
    "",
    `- Total Cleveland artworks audited: ${counts.total}`,
    `- Correct artist metadata: ${counts.correct}`,
    `- Incorrect or missing artist metadata: ${counts.incorrect}`,
    `- Genuinely marked unknown: ${counts.genuinely_unknown}`,
    `- Requiring manual review: ${counts.manual_review}`,
    "",
    "Stored values were read from Supabase before the application fallback. Official creators come from the Cleveland Open Access `creators` field. Titles and descriptions were not used to guess an artist.",
    "",
    "## Correct stored artists",
    "",
    correct.length === 0
      ? "None."
      : correct
          .map(
            (row) =>
              `- ${row.title} (\`${row.externalId}\`) stored as ${row.currentArtist || "(empty)"}`,
          )
          .join("\n"),
    "",
    "## Proposed corrections",
    "",
    corrections.length === 0 ? "None." : corrections.map(renderCorrection).join("\n\n"),
    "",
    "## Manual review",
    "",
    reviews.length === 0 ? "None." : reviews.map(renderReview).join("\n\n"),
    "",
    "## Genuinely unknown creators",
    "",
    unknown.length === 0
      ? "None."
      : unknown
          .map((row) => `- ${row.externalId} · ${row.title} · ${row.id}`)
          .join("\n"),
    "",
  ].join("\n");
}

function renderCorrection(row: AuditRow): string {
  return [
    `### ${row.title}`,
    "",
    `- Artwork UUID: \`${row.id}\``,
    `- Cleveland external ID: \`${row.externalId}\``,
    `- Artwork title: ${row.title}`,
    `- Current artist name: ${row.currentArtist || "(empty)"}`,
    `- Current Korean artist name: ${row.currentArtistKo || "(empty)"}`,
    `- Proposed artist name: ${row.proposedArtist}`,
    `- Proposed Korean artist name: ${row.proposedArtistKo || "(none verified)"}`,
    `- Official source URL: ${row.sourceUrl}`,
    `- Reason: ${row.reason}`,
  ].join("\n");
}

function renderReview(row: AuditRow): string {
  return [
    `### ${row.title}`,
    "",
    `- Artwork UUID: \`${row.id}\``,
    `- Cleveland external ID: \`${row.externalId}\``,
    `- Current artist name: ${row.currentArtist || "(empty)"}`,
    `- Official creator text: ${row.proposedArtist || "(none)"}`,
    `- Official source URL: ${row.sourceUrl}`,
    `- Reason: ${row.reason}`,
  ].join("\n");
}

async function mapPool<T, R>(
  items: T[],
  concurrency: number,
  worker: (item: T) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;
  async function run() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await worker(items[index]);
      if (index % 25 === 0) {
        console.log(`audited ${index + 1}/${items.length}`);
      }
      await delay(REQUEST_GAP_MS);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, () => run()));
  return results;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
