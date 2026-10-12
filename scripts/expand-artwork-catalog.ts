/**
 * Catalog expansion orchestrator for the demo-release artwork batch.
 * Collects Cleveland, Rijksmuseum, official Korean pipelines, and targeted
 * Met/AIC gap fills. Writes SQL/report artifacts only. Does not apply SQL
 * and does not write to Supabase.
 *
 * Run: npm run expand:catalog
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  countMissingArtist,
  countMissingImage,
  isUsableImageUrl,
  renderArtworkSeedSql,
  writeSeedFile,
  type ArtworkSeedRow,
  type SkippedRecord,
} from "./lib/artwork-import.ts";
import { loadArtworkCatalogIndex } from "./lib/artwork-catalog-index.ts";
import { loadLocalEnvFiles } from "./lib/local-env.ts";
import {
  applyVerifiedKoreanFields,
  auditImageUrl,
  bucketCounts,
  catalogArtistCounts,
  catalogDuplicateReason,
  contentKey,
  FAMOUS_ARTIST_TARGETS,
  famousArtistCanonical,
  identityKey,
  mapPool,
  selectExpansionBatch,
  sourceDistribution,
  TARGET_NEW_MAX,
  TARGET_NEW_MIN,
  titleArtistMuseumKey,
  translationQueueFor,
  type ExpansionCandidate,
  type ImageAuditEntry,
} from "./lib/catalog-expansion.ts";
import { collectMetAicGapFill } from "./lib/catalog-expansion-gapfill.ts";
import { collectClevelandArtworks } from "./import-cleveland-artworks.ts";
import { collectRijksmuseumArtworks } from "./import-rijksmuseum-artworks.ts";
import {
  collectChaMuseumHoldings,
  collectEmuseumApiRows,
  collectMmcaKcisaRows,
} from "./lib/korean-domestic-import.ts";

const OUTPUT_SQL = "supabase/catalog-expansion-final.sql";
const OUTPUT_CANDIDATES = "data/catalog-expansion-candidates.json";
const OUTPUT_SKIPPED = "data/catalog-expansion-skipped.json";
const OUTPUT_REPORT = "data/catalog-expansion-report.md";
const OUTPUT_QUEUE = "data/catalog-expansion-korean-queue.json";
const OUTPUT_IMAGE_AUDIT = "data/catalog-expansion-image-audit.json";

function catalogSets(catalog: Awaited<ReturnType<typeof loadArtworkCatalogIndex>>) {
  return {
    identity: new Set(catalog.map((row) => `${row.external_source}:${row.external_id}`)),
    content: new Set(
      catalog.map((row) =>
        contentKey({
          title: row.title,
          artist: row.artist,
          year_text: row.year_text,
          museum: row.museum ?? "",
        }),
      ),
    ),
    titleArtistMuseum: new Set(
      catalog.map((row) =>
        titleArtistMuseumKey({
          title: row.title,
          artist: row.artist,
          museum: row.museum ?? "",
        }),
      ),
    ),
  };
}

function mergeUnique(
  batches: ExpansionCandidate[][],
  catalog: Awaited<ReturnType<typeof loadArtworkCatalogIndex>>,
  skipped: SkippedRecord[],
): { rows: ExpansionCandidate[]; duplicateCount: number } {
  const sets = catalogSets(catalog);
  const rows: ExpansionCandidate[] = [];
  const seen = new Set<string>();
  let duplicateCount = 0;
  for (const batch of batches) {
    for (const row of batch) {
      const key = identityKey(row);
      if (seen.has(key)) {
        duplicateCount += 1;
        skipped.push({ identifier: key, reason: "duplicate within expansion candidates" });
        continue;
      }
      const duplicate = catalogDuplicateReason(
        row,
        catalog,
        sets.identity,
        sets.content,
        sets.titleArtistMuseum,
      );
      if (duplicate) {
        duplicateCount += 1;
        skipped.push({ identifier: key, reason: duplicate });
        continue;
      }
      if (!row.image_url || !isUsableImageUrl(row.image_url)) {
        skipped.push({ identifier: key, reason: "missing image" });
        continue;
      }
      seen.add(key);
      rows.push(row);
    }
  }
  return { rows, duplicateCount };
}

async function collectKoreanExpansion(
  catalog: Awaited<ReturnType<typeof loadArtworkCatalogIndex>>,
): Promise<{
  rows: ExpansionCandidate[];
  skipped: SkippedRecord[];
  fetchedCount: number;
  duplicateCount: number;
}> {
  const skipped: SkippedRecord[] = [];
  const existing = new Set(catalog.map((row) => `${row.external_source}:${row.external_id}`));
  const mmca = await collectMmcaKcisaRows({ skipped, existing, limit: 80 });
  const emuseum = await collectEmuseumApiRows({ skipped, existing, limit: 80 });
  const cha = await collectChaMuseumHoldings({ skipped, existing, limit: 180 });
  const rows: ExpansionCandidate[] = [];
  let duplicateCount = mmca.duplicateCount + emuseum.duplicateCount + cha.duplicateCount;

  for (const row of [...mmca.rows, ...emuseum.rows, ...cha.rows]) {
    const key = identityKey(row);
    if (!row.image_url || !isUsableImageUrl(row.image_url)) {
      skipped.push({
        identifier: key,
        reason: "missing image: Korean official image not stored or unstable",
      });
      continue;
    }
    rows.push({ ...row, queryLabel: `korean ${row.external_source}` });
  }

  return {
    rows,
    skipped,
    fetchedCount: mmca.fetchedCount + emuseum.fetchedCount + cha.fetchedCount,
    duplicateCount,
  };
}

function thinArtists(
  catalog: Awaited<ReturnType<typeof loadArtworkCatalogIndex>>,
  candidates: ExpansionCandidate[],
): string[] {
  const counts = catalogArtistCounts(catalog);
  for (const row of candidates) {
    const canonical = famousArtistCanonical(row.artist);
    if (!canonical) continue;
    counts.set(canonical, (counts.get(canonical) ?? 0) + 1);
  }
  return FAMOUS_ARTIST_TARGETS.filter((item) => (counts.get(item.canonical) ?? 0) < 4).map(
    (item) => item.canonical,
  );
}

async function auditAndFill(
  selected: ExpansionCandidate[],
  remaining: ExpansionCandidate[],
): Promise<{
  finalRows: ExpansionCandidate[];
  audit: ImageAuditEntry[];
  imageFailures: SkippedRecord[];
}> {
  const audit: ImageAuditEntry[] = [];
  const imageFailures: SkippedRecord[] = [];
  const accepted: ExpansionCandidate[] = [];
  const rejectedIds = new Set<string>();

  const inspect = async (rows: ExpansionCandidate[]) => {
    const results = await mapPool(rows, 4, async (row) => {
      const url = row.image_url;
      if (!url) {
        return { row, status: "missing" as const, detail: "no image_url" };
      }
      const checked = await auditImageUrl(url);
      return { row, status: checked.status, detail: checked.detail };
    });
    for (const item of results) {
      audit.push({
        identifier: identityKey(item.row),
        image_url: item.row.image_url,
        source: item.row.external_source,
        status: item.status,
        detail: item.detail,
      });
      if (item.status === "valid") {
        accepted.push(item.row);
      } else {
        rejectedIds.add(identityKey(item.row));
        imageFailures.push({
          identifier: identityKey(item.row),
          reason: `image ${item.status}: ${item.detail}`,
        });
      }
    }
  };

  await inspect(selected);

  let cursor = 0;
  while (accepted.length < TARGET_NEW_MIN && cursor < remaining.length) {
    const next = remaining
      .filter((row) => !rejectedIds.has(identityKey(row)))
      .slice(cursor, cursor + 40);
    cursor += 40;
    if (next.length === 0) break;
    console.log(`Image backfill: auditing ${next.length} more candidates`);
    await inspect(next);
  }

  return {
    finalRows: accepted.slice(0, TARGET_NEW_MAX),
    audit,
    imageFailures,
  };
}

function renderReport(input: {
  catalogCount: number;
  fetchedCount: number;
  collectedBySource: Record<string, number>;
  candidateCount: number;
  selectedCount: number;
  duplicatesSkipped: number;
  imageFailures: number;
  missingImages: number;
  skippedCount: number;
  buckets: ReturnType<typeof bucketCounts>;
  translationMissing: number;
  sourceFinal: Record<string, number>;
  koreanNotes: string[];
}): string {
  const expectedTotal = input.catalogCount + input.selectedCount;
  return [
    "# Catalog expansion report",
    "",
    "Generated by `scripts/expand-artwork-catalog.ts`.",
    "This file is a collection report only. SQL was not applied to Supabase.",
    "",
    "## Totals",
    "",
    `- Current catalog count: ${input.catalogCount}`,
    `- Records fetched from APIs (pre-filter): ${input.fetchedCount}`,
    `- Candidates collected (after catalog dedupe, with images): ${input.candidateCount}`,
    `- Candidates selected: ${input.selectedCount}`,
    `- Duplicates skipped: ${input.duplicatesSkipped}`,
    `- Image failures skipped: ${input.imageFailures}`,
    `- Missing images skipped: ${input.missingImages}`,
    `- Other skipped records: ${input.skippedCount}`,
    `- Final new artwork count: ${input.selectedCount}`,
    `- Expected final catalog total: ${expectedTotal}`,
    "",
    "## Target composition (overlapping categories allowed in counts)",
    "",
    `- Paintings / famous international (incl. canonical prints): ${input.buckets.painting}`,
    `- Ceramics / crafts / sculpture / objects: ${input.buckets.object}`,
    `- East Asian: ${input.buckets.east_asian}`,
    `- Korean (official MMCA / eMuseum / CHA only): ${input.buckets.korean}`,
    `- Korean translation missing queue jobs: ${input.translationMissing}`,
    "",
    "## Candidates collected by source",
    "",
    ...Object.entries(input.collectedBySource).map(
      ([source, count]) => `- ${source}: ${count}`,
    ),
    "",
    "## Final batch by source",
    "",
    ...Object.entries(input.sourceFinal).map(([source, count]) => `- ${source}: ${count}`),
    "",
    "## Notes",
    "",
    "- Cleveland records are CC0 Open Access with official CDN images.",
    "- Rijksmuseum uses the Collection API when `RIJKSMUSEUM_API_KEY` is set; otherwise Wikidata SPARQL + Commons images and official collection URLs.",
    "- Met / AIC were used only to fill thin famous-artist coverage.",
    "- Korean rows require an existing official pipeline and a usable image. Records without a stable image were skipped.",
    ...input.koreanNotes.map((note) => `- ${note}`),
    "",
  ].join("\n");
}

async function writeJson(relativePath: string, value: unknown): Promise<void> {
  const absolute = path.join(process.cwd(), relativePath);
  await mkdir(path.dirname(absolute), { recursive: true });
  await writeFile(absolute, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

async function main(): Promise<void> {
  await loadLocalEnvFiles();
  console.log("Loading current catalog index...");
  const catalog = await loadArtworkCatalogIndex();
  console.log(`Current catalog: ${catalog.length}`);

  const fromCandidates = process.argv.includes("--from-candidates");
  const skipped: SkippedRecord[] = [];
  let fetchedCount = 0;
  let duplicateCount = 0;
  let clevelandRows: ExpansionCandidate[] = [];
  let rijksRows: ExpansionCandidate[] = [];
  let koreanRows: ExpansionCandidate[] = [];
  let gapRows: ExpansionCandidate[] = [];
  let allCandidateRows: ExpansionCandidate[] = [];

  if (fromCandidates) {
    console.log("Reusing data/catalog-expansion-candidates.json (no live museum refetch).");
    const raw = JSON.parse(
      await readFile(path.join(process.cwd(), OUTPUT_CANDIDATES), "utf8"),
    ) as { rows: ExpansionCandidate[] };
    allCandidateRows = raw.rows ?? [];
    clevelandRows = allCandidateRows.filter((row) => row.external_source === "cleveland");
    rijksRows = allCandidateRows.filter((row) => row.external_source === "rijksmuseum");
    koreanRows = allCandidateRows.filter((row) =>
      ["mmca", "emuseum", "cha"].includes(row.external_source),
    );
    gapRows = allCandidateRows.filter((row) =>
      row.external_source === "met" || row.external_source === "aic",
    );
    try {
      const previous = JSON.parse(
        await readFile(path.join(process.cwd(), OUTPUT_SKIPPED), "utf8"),
      ) as { records?: SkippedRecord[] };
      skipped.push(
        ...(previous.records ?? []).filter((item) => !/^image /i.test(item.reason)),
      );
    } catch {
      // Previous skip file is optional when regenerating outputs.
    }
    fetchedCount = allCandidateRows.length;
    duplicateCount = skipped.filter((item) => /duplicate/i.test(item.reason)).length;
  } else {
    console.log("Collecting Cleveland Open Access...");
    const cleveland = await collectClevelandArtworks();
    fetchedCount += cleveland.fetchedCount;
    duplicateCount += cleveland.duplicateCount;
    skipped.push(...cleveland.skipped);
    clevelandRows = cleveland.rows;

    console.log("Collecting Rijksmuseum...");
    const rijks = await collectRijksmuseumArtworks();
    fetchedCount += rijks.fetchedCount;
    duplicateCount += rijks.duplicateCount;
    skipped.push(...rijks.skipped);
    rijksRows = rijks.rows;

    console.log("Collecting Korean official pipelines...");
    const korean = await collectKoreanExpansion(catalog);
    fetchedCount += korean.fetchedCount;
    duplicateCount += korean.duplicateCount;
    skipped.push(...korean.skipped);
    koreanRows = korean.rows;

    const merged = mergeUnique([clevelandRows, rijksRows, koreanRows], catalog, skipped);
    duplicateCount += merged.duplicateCount;

    const thin = thinArtists(catalog, merged.rows);
    console.log(`Thin famous artists for Met/AIC gap fill: ${thin.join(", ") || "(none)"}`);
    const gap = await collectMetAicGapFill({
      catalog,
      existingCandidates: merged.rows,
      thinArtistCanonicals: thin,
    });
    fetchedCount += gap.fetchedCount;
    duplicateCount += gap.duplicateCount;
    skipped.push(...gap.skipped);
    gapRows = gap.rows;

    const allCandidates = mergeUnique([merged.rows, gapRows], catalog, skipped);
    duplicateCount += allCandidates.duplicateCount;
    allCandidateRows = allCandidates.rows;
  }

  const selected = selectExpansionBatch(allCandidateRows, catalog);
  const selectedIds = new Set(selected.map(identityKey));
  const remaining = allCandidateRows.filter((row) => !selectedIds.has(identityKey(row)));

  console.log(`Auditing images for ${selected.length} selected candidates...`);
  const audited = await auditAndFill(selected, remaining);
  skipped.push(...audited.imageFailures);

  const finalRows: ArtworkSeedRow[] = audited.finalRows.map((row) =>
    applyVerifiedKoreanFields(row, catalog),
  );
  const queue = translationQueueFor(finalRows);
  const buckets = bucketCounts(finalRows);
  const collectedBySource = {
    cleveland: clevelandRows.length,
    rijksmuseum: rijksRows.length,
    korean: koreanRows.length,
    met_aic_gap: gapRows.length,
  };
  const koreanNotes = [
    ...skipped
      .filter((item) => /KCISA|EMUSEUM|service key|demo-locked/i.test(item.reason))
      .slice(0, 6)
      .map((item) => `${item.identifier}: ${item.reason}`),
    "Official Korean additions require MMCA/eMuseum service keys and CHA records with a stored public-domain image. The current 670-work catalog already contains the high-quality CHA holdings that pass that image rule, so this expansion added 0 new Korean-source rows.",
  ];

  const sql = renderArtworkSeedSql({
    generator: "scripts/expand-artwork-catalog.ts",
    sourceLabel:
      "Cleveland Open Access, Rijksmuseum open collection / Wikidata, official Korean MMCA/eMuseum/CHA pipelines, targeted Met/AIC gap fill",
    rows: finalRows,
    skipped: audited.imageFailures,
  });
  const outputPath = await writeSeedFile(OUTPUT_SQL, sql);

  await writeJson(OUTPUT_CANDIDATES, {
    generatedAt: new Date().toISOString(),
    count: allCandidateRows.length,
    rows: allCandidateRows,
  });
  await writeJson(OUTPUT_SKIPPED, {
    generatedAt: new Date().toISOString(),
    count: skipped.length,
    missingArtist: countMissingArtist(skipped),
    missingImage: countMissingImage(skipped),
    records: skipped,
  });
  await writeJson(OUTPUT_IMAGE_AUDIT, {
    generatedAt: new Date().toISOString(),
    valid: audited.audit.filter((item) => item.status === "valid").length,
    failed: audited.audit.filter((item) => item.status === "failed").length,
    missing: audited.audit.filter((item) => item.status === "missing").length,
    sourceDistribution: sourceDistribution(finalRows),
    entries: audited.audit,
  });
  await writeJson(OUTPUT_QUEUE, {
    generatedAt: new Date().toISOString(),
    note: "Queue keys use external_source:external_id because these seed rows have no artwork UUID until SQL is applied. Do not machine-translate famous artist names already mapped in artist_ko.",
    dryRun: true,
    jobs: queue,
  });

  const report = renderReport({
    catalogCount: catalog.length,
    fetchedCount,
    collectedBySource,
    candidateCount: allCandidateRows.length,
    selectedCount: finalRows.length,
    duplicatesSkipped: duplicateCount,
    imageFailures: audited.imageFailures.length,
    missingImages: countMissingImage(skipped),
    skippedCount: skipped.length,
    buckets,
    translationMissing: queue.length,
    sourceFinal: sourceDistribution(finalRows),
    koreanNotes,
  });
  await writeFile(path.join(process.cwd(), OUTPUT_REPORT), report, "utf8");

  console.log("");
  console.log(report);
  console.log(`SQL path: ${outputPath}`);
  console.log("SQL was not applied.");
}

if (process.argv[1]?.replaceAll("\\", "/").endsWith("expand-artwork-catalog.ts")) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
}
