/**
 * Builds a smaller, source-grounded Korean exhibition catalog and writes
 * supabase/seed-korean-exhibitions-v2.sql plus a data-quality report.
 *
 * Run: npm run import:exhibitions-v2
 * Does not write to Supabase, does not run SQL, and does not use OpenAI.
 */

import { loadLocalEnvFiles } from "./lib/local-env.ts";
import {
  buildKoreanExhibitionV2,
  writeExhibitionV2Outputs,
} from "./lib/korean-exhibition-v2.ts";

async function main(): Promise<void> {
  console.log("Starting Korean exhibition v2 import...");
  await loadLocalEnvFiles();

  const built = await buildKoreanExhibitionV2();
  const output = await writeExhibitionV2Outputs(built);

  console.log("");
  console.log(`retained: ${built.report.retained}`);
  console.log(`dropped: ${built.report.dropped}`);
  console.log(`with official image: ${built.report.withOfficialImage}`);
  console.log(`with artist profiles: ${built.report.withArtistProfiles}`);
  console.log(`with artist major works: ${built.report.withArtistMajorWorks}`);
  console.log(
    `with confirmed exhibition works: ${built.report.withConfirmedExhibitionWorks}`,
  );
  console.log(`with official introduction: ${built.report.withOfficialIntroduction}`);
  console.log(`artist profiles: ${built.profiles.length}`);
  console.log(`source distribution: ${JSON.stringify(built.report.sourceDistribution)}`);
  console.log(`output SQL path: ${output.sqlPath}`);
  console.log(`quality report path: ${output.reportPath}`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
