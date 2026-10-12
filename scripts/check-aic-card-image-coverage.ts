/**
 * Dev-only runtime AIC card coverage check.
 * Runs the same getArtworkImageUrls() function ArtworkCard uses.
 *
 * Run: npm run images:aic-runtime
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { ARTWORK_IMAGE_FALLBACKS } from "../data/artwork-image-fallbacks.ts";
import {
  artworkCardVisualSource,
  getArtworkImageUrls,
  type ArtworkImageLookup,
} from "../lib/artwork-image.ts";
import { loadLocalEnvFiles } from "./lib/local-env.ts";

const PAGE_SIZE = 200;
const CARD_SELECT =
  "id, external_source, external_id, title, title_ko, artist, artist_ko, year_text, movement, period, medium, museum, country, image_url, source_url, is_public_domain";
const SLIM_WITHOUT_LOOKUP =
  "id, title, title_ko, artist, artist_ko, year_text, movement, period, medium, museum, country, image_url, source_url, is_public_domain";

type CardRow = ArtworkImageLookup & {
  title?: string | null;
};

type CoverageCounts = {
  total: number;
  commons: number;
  lqip: number;
  typography: number;
};

async function main(): Promise<void> {
  await loadLocalEnvFiles();

  const mappingCoverage = coverageForLookups(
    ARTWORK_IMAGE_FALLBACKS.map((record) => ({
      id: record.artwork_id,
      external_source: record.external_source,
      external_id: record.external_id,
      image_url: null,
    })),
  );

  console.log("AIC runtime card image coverage");
  console.log(`mapping records: ${ARTWORK_IMAGE_FALLBACKS.length}`);
  printCoverage("mapping keys (UUID + aic:external_id)", mappingCoverage);

  const mappingLqipMissing = ARTWORK_IMAGE_FALLBACKS.filter((record) => {
    if (record.match !== "aic_lqip" && !record.lqip_data_uri) {
      return false;
    }
    const urls = getArtworkImageUrls(
      {
        id: record.artwork_id,
        external_source: "aic",
        external_id: record.external_id,
      },
      "card",
    );
    return record.lqip_data_uri ? !urls.lqip : false;
  });
  console.log(
    `LQIP mapping records not reaching getArtworkImageUrls(): ${mappingLqipMissing.length}`,
  );

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !publishableKey) {
    console.log("");
    console.log("Supabase env missing; skipped live card-row check.");
    if (mappingCoverage.typography > 0) {
      process.exitCode = 1;
    }
    return;
  }

  const supabase = createClient(supabaseUrl, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const rawRows = await loadAicRows(supabase, CARD_SELECT);
  const slimRows = await loadAicRows(supabase, SLIM_WITHOUT_LOOKUP);

  const numberTyped = rawRows.filter((row) => typeof row.external_id === "number").length;
  const missingSource = rawRows.filter(
    (row) => !lookupText(row.external_source),
  ).length;
  const missingExternalId = rawRows.filter(
    (row) => !lookupText(row.external_id),
  ).length;
  const missingImageUrl = rawRows.filter((row) => !lookupText(row.image_url)).length;

  const parsed = rawRows.map(parseCardLookup);
  const parsedOld = rawRows.map(parseCardLookupOld);
  const parsedSlim = slimRows.map(parseCardLookup);
  const uuidMismatchNumeric = rawRows.map((row) => ({
    id: "00000000-0000-4000-8000-000000000000",
    external_source: asNullableString(row.external_source) ?? "aic",
    external_id: toNumericId(row.external_id),
    image_url: asNullableString(row.image_url),
    title: asNullableString(row.title),
  }));
  const uuidMismatchDropped = uuidMismatchNumeric.map((row) => ({
    ...row,
    external_id: oldAsNullableString(row.external_id),
  }));

  const liveCoverage = coverageForLookups(parsed);
  const oldParseCoverage = coverageForLookups(parsedOld);
  const slimCoverage = coverageForLookups(parsedSlim);
  const uuidMismatchNumericCoverage = coverageForLookups(uuidMismatchNumeric);
  const uuidMismatchDroppedCoverage = coverageForLookups(uuidMismatchDropped);

  const lookupFailLive = parsed.filter((row) => {
    const urls = getArtworkImageUrls(row, "card");
    return !urls.commons && !urls.lqip;
  }).length;
  const lookupFailUuidOnly = parsed.filter((row) => {
    const urls = getArtworkImageUrls(
      { id: row.id, image_url: row.image_url },
      "card",
    );
    return !urls.commons && !urls.lqip;
  }).length;
  const lookupFailExternalOnly = parsed.filter((row) => {
    const urls = getArtworkImageUrls(
      {
        external_source: row.external_source,
        external_id: row.external_id,
        image_url: row.image_url,
      },
      "card",
    );
    return !urls.commons && !urls.lqip;
  }).length;

  console.log("");
  console.log(`live AIC card rows: ${rawRows.length}`);
  console.log(`raw external_id typeof number: ${numberTyped}`);
  console.log(`card rows missing external_source: ${missingSource}`);
  console.log(`card rows missing external_id: ${missingExternalId}`);
  console.log(`card rows missing image_url: ${missingImageUrl}`);
  printCoverage("live card rows + getArtworkImageUrls()", liveCoverage);
  printCoverage("legacy parseArtworkRow (drop non-string ids)", oldParseCoverage);
  printCoverage("slim select without external_source/external_id", slimCoverage);
  printCoverage(
    "UUID mismatch + numeric external_id (current lookup)",
    uuidMismatchNumericCoverage,
  );
  printCoverage(
    "UUID mismatch + numeric external_id dropped",
    uuidMismatchDroppedCoverage,
  );
  console.log(`runtime lookup failures (no Commons and no LQIP): ${lookupFailLive}`);
  console.log(`UUID-only lookup failures: ${lookupFailUuidOnly}`);
  console.log(`aic:external_id-only lookup failures: ${lookupFailExternalOnly}`);

  const missingQueryFields = Math.max(
    0,
    slimCoverage.typography - liveCoverage.typography,
  );
  const lookupKeyMismatch = Math.max(
    0,
    uuidMismatchDroppedCoverage.typography - uuidMismatchNumericCoverage.typography,
  );
  const missingRuntimeLqip = ARTWORK_IMAGE_FALLBACKS.filter(
    (record) => record.match === "aic_lqip" && !record.lqip_data_uri,
  ).length;

  console.log("");
  console.log("Cause counts (runtime, not offline audit)");
  console.log(`missing query fields: ${missingQueryFields}`);
  console.log(`lookup-key mismatch (number/string): ${lookupKeyMismatch}`);
  console.log(`missing runtime LQIP in mapping: ${missingRuntimeLqip}`);
  console.log(
    `final runtime AIC coverage: ${liveCoverage.total - liveCoverage.typography}/${liveCoverage.total} visual (typography-only ${liveCoverage.typography})`,
  );

  if (liveCoverage.typography > 0) {
    const examples = parsed
      .filter((row) => artworkCardVisualSource(row) === "typography")
      .slice(0, 8);
    console.log("");
    console.log("typography-only examples:");
    for (const row of examples) {
      console.log(
        `- ${String(row.title ?? row.id)} id=${String(row.id ?? "")} aic:${String(row.external_id ?? "")}`,
      );
    }
    process.exitCode = 1;
  }
}

async function loadAicRows(
  supabase: SupabaseClient,
  columns: string,
): Promise<CardRow[]> {
  const rows: CardRow[] = [];
  let from = 0;

  while (true) {
    const { data, error } = await supabase
      .from("artworks")
      .select(columns)
      .eq("external_source", "aic")
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);

    if (error) {
      throw new Error(`Could not load AIC artworks: ${error.message}`);
    }

    const page = (data ?? []) as CardRow[];
    rows.push(...page);
    if (page.length < PAGE_SIZE) {
      break;
    }
    from += PAGE_SIZE;
  }

  return rows;
}

function coverageForLookups(rows: ArtworkImageLookup[]): CoverageCounts {
  const counts: CoverageCounts = {
    total: rows.length,
    commons: 0,
    lqip: 0,
    typography: 0,
  };
  for (const row of rows) {
    const visual = artworkCardVisualSource(row);
    counts[visual] += 1;
  }
  return counts;
}

function printCoverage(label: string, counts: CoverageCounts): void {
  console.log(
    `${label}: Commons-resolvable ${counts.commons}, LQIP-resolvable ${counts.lqip}, typography-only ${counts.typography}`,
  );
}

function parseCardLookup(row: CardRow): ArtworkImageLookup & { title?: string | null } {
  return {
    id: asNullableString(row.id),
    external_source: asNullableString(row.external_source),
    external_id: asNullableString(row.external_id),
    image_url: asNullableString(row.image_url),
    title: asNullableString(row.title),
  };
}

function parseCardLookupOld(row: CardRow): ArtworkImageLookup & { title?: string | null } {
  return {
    id: oldAsNullableString(row.id),
    external_source: oldAsNullableString(row.external_source),
    external_id: oldAsNullableString(row.external_id),
    image_url: oldAsNullableString(row.image_url),
    title: oldAsNullableString(row.title),
  };
}

function asNullableString(value: unknown): string | null {
  if (value == null) {
    return null;
  }
  if (typeof value === "number") {
    return Number.isFinite(value) ? String(value) : null;
  }
  if (typeof value === "bigint") {
    return String(value);
  }
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function oldAsNullableString(value: unknown): string | null {
  if (value == null || typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function lookupText(value: unknown): string {
  if (value == null) {
    return "";
  }
  if (typeof value === "number") {
    return Number.isFinite(value) ? String(value) : "";
  }
  if (typeof value === "string") {
    return value.trim();
  }
  return "";
}

function toNumericId(value: unknown): number | null {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  const text = lookupText(value);
  if (!text) {
    return null;
  }
  const parsed = Number(text);
  return Number.isFinite(parsed) ? parsed : null;
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
