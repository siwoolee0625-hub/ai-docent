/**
 * Fetches currently running and upcoming Korean exhibitions from official
 * museum and public-data sources, then writes supabase/seed-korean-exhibitions.sql.
 *
 * Run: npm run import:exhibitions
 * Does not write to Supabase, does not run SQL, and does not use OpenAI.
 */

import { loadLocalEnvFiles } from "./lib/local-env.ts";
import {
  collectKoreanExhibitions,
  writeExhibitionSeed,
} from "./lib/korean-exhibition-import.ts";
import { koreaTodayIso } from "../lib/exhibitions.ts";

async function main(): Promise<void> {
  console.log("Starting Korean exhibition import...");
  await loadLocalEnvFiles();

  const collected = await collectKoreanExhibitions();
  const today = koreaTodayIso();
  const currentCount = collected.rows.filter(
    (row) => row.start_date <= today && today <= row.end_date,
  ).length;
  const upcomingCount = collected.rows.filter(
    (row) => today < row.start_date,
  ).length;

  const outputPath = await writeExhibitionSeed({
    generator: "scripts/import-korean-exhibitions.ts",
    sourceLabel:
      "Official MMCA AjaxExhibitionList JSON, SeMA Whatson lists, Leeum exhibition list, SAC dataList (전시장), DDP exhibition board, and 문화포털 전시 listings / Open API when a service key is configured",
    rows: collected.rows,
    skipped: collected.skipped,
  });

  console.log("");
  console.log(`fetched: ${collected.fetchedCount}`);
  console.log(`valid: ${collected.rows.length}`);
  console.log(`current: ${currentCount}`);
  console.log(`upcoming: ${upcomingCount}`);
  console.log(`skipped: ${collected.skipped.length}`);
  console.log(`duplicates: ${collected.duplicateCount}`);
  console.log(
    `with artists: ${collected.rows.filter((row) => row.artists.length > 0).length}`,
  );
  console.log(
    `with image_url: ${collected.rows.filter((row) => row.image_url).length}`,
  );
  console.log(`output SQL path: ${outputPath}`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
