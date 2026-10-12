/**
 * Fetches National Museum / e뮤지엄 records from the official Open API when a
 * service key is available, plus 국립박물관-held designated works from 국가유산청.
 *
 * Run: npm run import:emuseum
 * Does not write to Supabase and does not use OpenAI.
 */

import { loadLocalEnvFiles } from "./lib/local-env.ts";
import type { SkippedRecord } from "./lib/artwork-import.ts";
import {
  NATIONAL_MUSEUM_PATTERN,
  collectChaMuseumHoldings,
  collectEmuseumApiRows,
  TARGET_COUNT,
  writeDomesticSeed,
  type CollectorResult,
} from "./lib/korean-domestic-import.ts";

export async function collectEmuseumImport(options?: {
  includeCha?: boolean;
}): Promise<CollectorResult> {
  const skipped: SkippedRecord[] = [];
  const existing = new Set<string>();
  const api = await collectEmuseumApiRows({
    skipped,
    existing,
    limit: TARGET_COUNT,
  });
  if (options?.includeCha === false) {
    return api;
  }

  const remaining = Math.max(0, TARGET_COUNT - api.rows.length);
  const cha = remaining
    ? await collectChaMuseumHoldings({
        skipped,
        existing,
        limit: remaining,
      })
    : { rows: [], skipped, fetchedCount: 0, duplicateCount: 0 };

  const chaNational = cha.rows.filter(
    (row) => NATIONAL_MUSEUM_PATTERN.test(row.museum) || row.museum === "국립현대미술관",
  );

  return {
    rows: [...api.rows, ...chaNational],
    skipped,
    fetchedCount: api.fetchedCount + cha.fetchedCount,
    duplicateCount: api.duplicateCount + cha.duplicateCount,
  };
}

async function main(): Promise<void> {
  await loadLocalEnvFiles();
  const collected = await collectEmuseumImport();
  await writeDomesticSeed({
    generator: "scripts/import-emuseum-artworks.ts",
    sourceLabel:
      "e뮤지엄 Open API (emuseum.go.kr/openapi) and 국가유산청 Open API for national-museum holdings",
    collected,
  });
}

if (process.argv[1]?.replaceAll("\\", "/").endsWith("import-emuseum-artworks.ts")) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
}
