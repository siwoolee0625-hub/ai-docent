/**
 * Verifies Commons licenses for data/korean-priority-overseas-images.ts
 * and regenerates supabase/seed-korean-priority-overseas.sql image fields.
 * Does not call Louvre/NG/MoMA APIs and does not write to Supabase.
 *
 * Run: npm run images:overseas
 */

import { readFileSync } from "node:fs";
import {
  KOREAN_PRIORITY_OVERSEAS_IMAGES,
  type OverseasReusableImage,
} from "../data/korean-priority-overseas-images.ts";
import {
  USER_AGENT,
  fetchJson,
  printImportSummary,
  renderArtworkSeedSql,
  RequestThrottle,
  sleep,
  writeSeedFile,
  type ArtworkSeedRow,
  type SkippedRecord,
} from "./lib/artwork-import.ts";

const INPUT_SQL = "supabase/seed-korean-priority-overseas.sql";
const OUTPUT_SQL = "supabase/seed-korean-priority-overseas.sql";
const throttle = new RequestThrottle(1200);

type ImageInfo = {
  url?: string;
  thumburl?: string;
  descriptionurl?: string;
  width?: number;
  height?: number;
  extmetadata?: Record<string, { value?: string }>;
};

function stripTags(value: string): string {
  return value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function cleanUrl(url: string): string {
  try {
    const parsed = new URL(url);
    parsed.search = "";
    return parsed.toString();
  } catch {
    return url.split("?")[0] ?? url;
  }
}

function licenseOk(
  licenseShort: string | null,
  usageTerms: string | null,
): { ok: boolean; label: string | null; reason: string } {
  const blob = `${licenseShort ?? ""} ${usageTerms ?? ""}`.toLowerCase();
  if (/\bfair use\b|\bnon-free\b|\bcc-by-nc\b|\bnoncommercial\b|\bno derivatives\b|\bcc-by-nd\b/.test(blob)) {
    return { ok: false, label: licenseShort, reason: "restricted license" };
  }
  if (/\bcc0\b/.test(blob)) {
    return { ok: true, label: "CC0 1.0 (Wikimedia Commons)", reason: "verified" };
  }
  if (/\bpublic domain\b/.test(blob)) {
    return { ok: true, label: "Public Domain (Wikimedia Commons)", reason: "verified" };
  }
  if (/\bcc-by-sa\b|\bcc by-sa/.test(blob)) {
    return {
      ok: true,
      label: `${licenseShort ?? "CC BY-SA"} (Wikimedia Commons)`,
      reason: "verified",
    };
  }
  if ((/\bcc-by\b|\bcc by /.test(blob)) && !/by-nc|by-nd/.test(blob)) {
    return {
      ok: true,
      label: `${licenseShort ?? "CC BY"} (Wikimedia Commons)`,
      reason: "verified",
    };
  }
  return { ok: false, label: licenseShort, reason: `unaccepted: ${licenseShort}` };
}

async function commonsInfo(fileTitle: string): Promise<ImageInfo | { error: string }> {
  const api = new URL("https://commons.wikimedia.org/w/api.php");
  api.searchParams.set("action", "query");
  api.searchParams.set("format", "json");
  api.searchParams.set("titles", `File:${fileTitle}`);
  api.searchParams.set("prop", "imageinfo");
  api.searchParams.set("iiprop", "url|size|extmetadata|mime");
  api.searchParams.set("iiurlwidth", "1600");

  for (let attempt = 1; attempt <= 5; attempt += 1) {
    await throttle.wait();
    const result = await fetchJson<{
      query?: {
        pages?: Record<string, { missing?: boolean; imageinfo?: ImageInfo[] }>;
      };
    }>(api.toString(), {
      attempts: 1,
      init: {
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "application/json",
        },
      },
    });
    if (!result.ok) {
      if (result.status === 429 || /429/.test(result.error)) {
        await sleep(2500 * attempt);
        continue;
      }
      return { error: result.error };
    }
    const page = Object.values(result.data.query?.pages ?? {})[0];
    if (!page || page.missing || !page.imageinfo?.[0]) {
      return { error: "file missing on Commons" };
    }
    return page.imageinfo[0];
  }
  return { error: "rate limited" };
}

function parseSeedRows(sql: string): ArtworkSeedRow[] {
  const rows: ArtworkSeedRow[] = [];
  const blockRe =
    /INSERT INTO public\.artworks \([^)]+\)\s*VALUES\s*\(([\s\S]*?)\)\s*ON CONFLICT/g;
  let match: RegExpExecArray | null;
  while ((match = blockRe.exec(sql)) !== null) {
    const valuesSql = match[1];
    const values: Array<string | boolean | null> = [];
    let i = 0;
    while (i < valuesSql.length) {
      while (i < valuesSql.length && /[\s,]/.test(valuesSql[i]!)) {
        i += 1;
      }
      if (i >= valuesSql.length) {
        break;
      }
      if (valuesSql.startsWith("NULL", i)) {
        values.push(null);
        i += 4;
        continue;
      }
      if (valuesSql.startsWith("TRUE", i)) {
        values.push(true);
        i += 4;
        continue;
      }
      if (valuesSql.startsWith("FALSE", i)) {
        values.push(false);
        i += 5;
        continue;
      }
      if (valuesSql[i] === "'") {
        i += 1;
        let text = "";
        while (i < valuesSql.length) {
          const ch = valuesSql[i]!;
          if (ch === "'" && valuesSql[i + 1] === "'") {
            text += "'";
            i += 2;
            continue;
          }
          if (ch === "'") {
            i += 1;
            break;
          }
          text += ch;
          i += 1;
        }
        values.push(text);
        continue;
      }
      throw new Error(`Unable to parse SQL value near: ${valuesSql.slice(i, i + 40)}`);
    }

    if (values.length !== 18) {
      throw new Error(`Expected 18 values, got ${values.length}`);
    }

    rows.push({
      external_source: String(values[0]),
      external_id: String(values[1]),
      title: String(values[2]),
      title_ko: values[3] === null ? null : String(values[3]),
      artist: String(values[4]),
      artist_ko: values[5] === null ? null : String(values[5]),
      year_text: values[6] === null ? null : String(values[6]),
      movement: values[7] === null ? null : String(values[7]),
      period: values[8] === null ? null : String(values[8]),
      medium: values[9] === null ? null : String(values[9]),
      museum: String(values[10]),
      country: values[11] === null ? null : String(values[11]),
      short_description: values[12] === null ? null : String(values[12]),
      historical_context: values[13] === null ? null : String(values[13]),
      image_url: values[14] === null ? null : String(values[14]),
      source_url: values[15] === null ? null : String(values[15]),
      image_license: values[16] === null ? null : String(values[16]),
      is_public_domain: Boolean(values[17]),
    });
  }
  return rows;
}

async function verifyReusable(
  item: OverseasReusableImage,
): Promise<{ ok: true; url: string; license: string; filePage: string } | { ok: false; reason: string }> {
  const info = await commonsInfo(item.commonsFile);
  if ("error" in info) {
    return { ok: false, reason: info.error };
  }
  const licenseShort = info.extmetadata?.LicenseShortName?.value
    ? stripTags(info.extmetadata.LicenseShortName.value)
    : null;
  const usageTerms = info.extmetadata?.UsageTerms?.value
    ? stripTags(info.extmetadata.UsageTerms.value)
    : null;
  const usable = licenseOk(licenseShort, usageTerms);
  if (!usable.ok) {
    return { ok: false, reason: usable.reason };
  }
  const width = info.width ?? 0;
  const height = info.height ?? 0;
  if (Math.max(width, height) < 800) {
    return { ok: false, reason: `low resolution ${width}x${height}` };
  }
  const chosen =
    info.thumburl && Math.max(width, height) > 2000 ? info.thumburl : info.url;
  if (!chosen) {
    return { ok: false, reason: "missing image URL" };
  }
  return {
    ok: true,
    url: cleanUrl(chosen),
    license: usable.label ?? item.imageLicense,
    filePage: info.descriptionurl ?? item.commonsFilePage,
  };
}

async function main(): Promise<void> {
  const sql = readFileSync(INPUT_SQL, "utf8");
  const rows = parseSeedRows(sql);
  if (rows.length !== 18) {
    throw new Error(`Expected 18 seed rows, parsed ${rows.length}`);
  }

  const skipped: SkippedRecord[] = [];
  let imageCount = 0;

  for (const row of rows) {
    const key = `${row.external_source}:${row.external_id}`;
    const planned = KOREAN_PRIORITY_OVERSEAS_IMAGES.find(
      (item) =>
        item.external_source === row.external_source &&
        item.external_id === row.external_id,
    );
    if (!planned) {
      skipped.push({ identifier: key, reason: "missing from image map" });
      row.image_url = null;
      continue;
    }
    if (planned.status === "image_unavailable") {
      row.image_url = null;
      row.image_license = row.image_license?.startsWith("Images not stored")
        ? row.image_license
        : `Image unavailable: ${planned.reason}`;
      skipped.push({ identifier: key, reason: planned.reason });
      continue;
    }

    const verified = await verifyReusable(planned);
    if (!verified.ok) {
      row.image_url = null;
      skipped.push({ identifier: key, reason: verified.reason });
      continue;
    }

    row.image_url = verified.url;
    row.image_license = `${verified.license}; file: ${verified.filePage}`;
    imageCount += 1;
  }

  const output = renderArtworkSeedSql({
    generator: "scripts/apply-overseas-images.ts",
    sourceLabel:
      "Existing overseas metadata + verified Wikimedia Commons Public Domain / CC0 images (museum open images preferred when available; Commons used when museum reuse is restricted)",
    rows,
    skipped,
  });

  // Keep SQL comments informative about image coverage.
  const withCoverage = output.replace(
    `-- Valid artworks: ${rows.length}`,
    `-- Valid artworks: ${rows.length}\n-- Reusable images attached: ${imageCount}\n-- Metadata-only (no safe image): ${rows.length - imageCount}`,
  );

  const outputPath = await writeSeedFile(OUTPUT_SQL, withCoverage);
  printImportSummary({
    fetchedCount: rows.length,
    validCount: rows.length,
    skippedCount: skipped.length,
    duplicateCount: 0,
    missingArtistCount: 0,
    missingImageCount: rows.length - imageCount,
    sqlRowCount: rows.length,
    outputPath,
  });
  console.log(`image coverage: ${imageCount}/${rows.length}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
