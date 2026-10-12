/**
 * Splits supabase/catalog-expansion-final-ko.sql into SQL Editor-safe chunks.
 * Does not change artwork data, IDs, translations, or conflict logic.
 */

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const SOURCE = "supabase/catalog-expansion-final-ko.sql";
const CHUNK_COUNT = 8;

async function main(): Promise<void> {
  const sourcePath = path.join(process.cwd(), SOURCE);
  const sql = await readFile(sourcePath, "utf8");
  const insertStart = sql.search(/^INSERT INTO public\.artworks /m);
  if (insertStart < 0) {
    throw new Error("no INSERT statements found");
  }

  const header = sql.slice(0, insertStart).trimEnd();
  const statements = sql
    .slice(insertStart)
    .split(/(?=^INSERT INTO public\.artworks )/m)
    .map((chunk) => chunk.trim())
    .filter(Boolean);

  if (
    !statements.every(
      (item) =>
        item.startsWith("INSERT INTO public.artworks ") && item.endsWith(";"),
    )
  ) {
    throw new Error("a statement was split incorrectly");
  }

  const keys = statements.map((statement) => {
    const match = statement.match(/VALUES \(\s*'([^']+)',\s*'([^']+)'/);
    if (!match) {
      throw new Error("could not parse identity from statement");
    }
    return `${match[1]}:${match[2]}`;
  });
  if (keys.length !== 537) {
    throw new Error(`expected 537 statements, got ${keys.length}`);
  }
  if (new Set(keys).size !== keys.length) {
    throw new Error("duplicate identities in source");
  }

  const base = Math.floor(statements.length / CHUNK_COUNT);
  const extra = statements.length % CHUNK_COUNT;
  const sizes = Array.from(
    { length: CHUNK_COUNT },
    (_, index) => base + (index < extra ? 1 : 0),
  );

  let offset = 0;
  const manifest: Array<{
    file: string;
    start: number;
    end: number;
    count: number;
    keys: string[];
  }> = [];

  for (let index = 0; index < CHUNK_COUNT; index += 1) {
    const size = sizes[index] ?? 0;
    const slice = statements.slice(offset, offset + size);
    const part = String(index + 1).padStart(2, "0");
    const filename = `catalog-expansion-final-ko-${part}.sql`;
    const contents = [
      header,
      "-- Split from catalog-expansion-final-ko.sql for Supabase SQL Editor.",
      `-- Chunk ${index + 1} of ${CHUNK_COUNT}: artworks ${offset + 1}-${offset + size} (${size} rows).`,
      "-- Run chunks in order. Do not skip or reorder.",
      "",
      ...slice,
      "",
    ].join("\n");
    await writeFile(path.join(process.cwd(), "supabase", filename), contents, "utf8");
    manifest.push({
      file: `supabase/${filename}`,
      start: offset + 1,
      end: offset + size,
      count: size,
      keys: keys.slice(offset, offset + size),
    });
    offset += size;
  }

  const allKeys = manifest.flatMap((item) => item.keys);
  if (allKeys.length !== 537) {
    throw new Error(`chunk total ${allKeys.length}`);
  }
  if (new Set(allKeys).size !== 537) {
    throw new Error("duplicate identities across chunks");
  }
  if (allKeys.join("|") !== keys.join("|")) {
    throw new Error("chunk order does not match source order");
  }

  const readme = [
    "# Catalog expansion Korean SQL chunks",
    "",
    "Split from `supabase/catalog-expansion-final-ko.sql` for the Supabase SQL Editor.",
    "Artwork data, IDs, translations, and `ON CONFLICT` logic are unchanged.",
    "Do not apply these files automatically; paste them in order.",
    "",
    "## Execution order",
    "",
    ...manifest.map(
      (item, index) =>
        `${index + 1}. \`${item.file}\` (${item.count} artworks, rows ${item.start}–${item.end})`,
    ),
    "",
    "## Counts",
    "",
    ...manifest.map(
      (item) =>
        `- \`${item.file.replace("supabase/", "")}\`: ${item.count} artworks`,
    ),
    "- **Total artworks across chunks:** 537",
    "- **Expected final catalog total:** 1,207 (current 670 + 537 new)",
    "",
    "## Notes",
    "",
    "- Each chunk is a sequence of complete `INSERT ... ON CONFLICT (external_source, external_id) DO UPDATE` statements.",
    "- Each artwork appears in exactly one chunk.",
    "- The original unsplit file remains at `supabase/catalog-expansion-final-ko.sql`.",
    "- The untranslated backup remains at `supabase/catalog-expansion-final.sql`.",
    "",
  ].join("\n");

  await writeFile(
    path.join(process.cwd(), "supabase", "catalog-expansion-final-ko-README.md"),
    readme,
    "utf8",
  );

  for (const item of manifest) {
    console.log(`${item.file}: ${item.count} artworks (rows ${item.start}-${item.end})`);
  }
  console.log(`total ${allKeys.length} unique ${new Set(allKeys).size}`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
