/**
 * Combined Korean domestic catalog generator.
 * Uses official MMCA KCISA, e뮤지엄 Open API, and 국가유산청 XML.
 * Writes supabase/seed-korean-domestic-artworks.sql only.
 *
 * Run: npm run import:korean-domestic
 * Does not write to Supabase, does not run SQL, and does not use OpenAI.
 */

import { loadLocalEnvFiles } from "./lib/local-env.ts";
import type { ArtworkSeedRow, SkippedRecord } from "./lib/artwork-import.ts";
import {
  CANDIDATE_FETCH_LIMIT,
  collectChaMuseumHoldings,
  writeDomesticSeed,
} from "./lib/korean-domestic-import.ts";
import { collectEmuseumImport } from "./import-emuseum-artworks.ts";
import { collectMmcaImport } from "./import-mmca-artworks.ts";

async function main(): Promise<void> {
  console.log("Starting Korean domestic import...");
  await loadLocalEnvFiles();
  const existing = new Set<string>();
  const skipped: SkippedRecord[] = [];

  const mmca = await collectMmcaImport({ includeCha: false });
  const emuseum = await collectEmuseumImport({ includeCha: false });
  skipped.push(...mmca.skipped, ...emuseum.skipped);

  const rows: ArtworkSeedRow[] = [];
  let duplicateCount = mmca.duplicateCount + emuseum.duplicateCount;
  for (const row of [...mmca.rows, ...emuseum.rows]) {
    const key = `${row.external_source}:${row.external_id}`;
    if (existing.has(key)) {
      duplicateCount += 1;
      continue;
    }
    existing.add(key);
    rows.push(row);
  }

  console.log("Collecting 국가유산청 museum holdings...");
  const cha = await collectChaMuseumHoldings({
    skipped,
    existing,
    limit: CANDIDATE_FETCH_LIMIT,
  });
  rows.push(...cha.rows);
  duplicateCount += cha.duplicateCount;

  await writeDomesticSeed({
    generator: "scripts/import-korean-domestic-artworks.ts",
    sourceLabel:
      "MMCA KCISA get20150041, verified MMCA collection pages, e뮤지엄 Open API, and 국가유산청 SearchKind/SearchImage Open API for high-quality designated works",
    collected: {
      rows,
      skipped,
      fetchedCount: mmca.fetchedCount + emuseum.fetchedCount + cha.fetchedCount,
      duplicateCount,
    },
  });
}

if (
  process.argv[1]
    ?.replaceAll("\\", "/")
    .endsWith("import-korean-domestic-artworks.ts")
) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
}
