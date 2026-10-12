/**
 * Fetches MMCA collection metadata from the official KCISA Open API when a
 * service key is available, plus MMCA-held designated works from 국가유산청.
 *
 * Run: npm run import:mmca
 * Does not write to Supabase and does not use OpenAI.
 */

import { loadLocalEnvFiles } from "./lib/local-env.ts";
import type { SkippedRecord } from "./lib/artwork-import.ts";
import {
  collectChaMuseumHoldings,
  collectMmcaKcisaRows,
  collectVerifiedMmcaChecklistRows,
  TARGET_COUNT,
  writeDomesticSeed,
  type CollectorResult,
} from "./lib/korean-domestic-import.ts";

export async function collectMmcaImport(options?: {
  includeCha?: boolean;
}): Promise<CollectorResult> {
  const skipped: SkippedRecord[] = [];
  const existing = new Set<string>();
  const verified = collectVerifiedMmcaChecklistRows({ skipped, existing });
  const kcisa = await collectMmcaKcisaRows({
    skipped,
    existing,
    limit: TARGET_COUNT,
  });
  if (options?.includeCha === false) {
    return {
      rows: [...verified.rows, ...kcisa.rows],
      skipped,
      fetchedCount: verified.fetchedCount + kcisa.fetchedCount,
      duplicateCount: verified.duplicateCount + kcisa.duplicateCount,
    };
  }

  const remaining = Math.max(0, TARGET_COUNT - verified.rows.length - kcisa.rows.length);
  const cha = remaining
    ? await collectChaMuseumHoldings({
        skipped,
        existing,
        limit: remaining,
      })
    : { rows: [], skipped, fetchedCount: 0, duplicateCount: 0 };

  const chaMmca = cha.rows.filter((row) => row.museum === "국립현대미술관");
  return {
    rows: [...verified.rows, ...kcisa.rows, ...chaMmca],
    skipped,
    fetchedCount: verified.fetchedCount + kcisa.fetchedCount + cha.fetchedCount,
    duplicateCount: verified.duplicateCount + kcisa.duplicateCount + cha.duplicateCount,
  };
}

async function main(): Promise<void> {
  await loadLocalEnvFiles();
  const collected = await collectMmcaImport();
  await writeDomesticSeed({
    generator: "scripts/import-mmca-artworks.ts",
    sourceLabel:
      "MMCA KCISA API (api.kcisa.kr .../get20150041) and 국가유산청 Open API for MMCA-held designated works",
    collected,
  });
}

if (process.argv[1]?.replaceAll("\\", "/").endsWith("import-mmca-artworks.ts")) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
}
