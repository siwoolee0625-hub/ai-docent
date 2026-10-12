/**
 * Offline Korean catalog enrichment.
 * Copies already-Korean source text into Korean display fields.
 * Never overwrites existing Korean translations.
 * Does not call OpenAI, does not write to Supabase, and does not invent translations.
 *
 * Run: npm run enrich:korean
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  sqlLiteral,
  writeSeedFile,
} from "./lib/artwork-import.ts";
import { loadLocalEnvFiles } from "./lib/local-env.ts";

const HANGUL = /[\uAC00-\uD7A3]/;
const OUTPUT_SQL = "supabase/enrich-korean-translations.sql";
const OUTPUT_REPORT = "data/korean-translation-coverage-report.md";
const ARTWORK_SEEDS = [
  "seed-korean-domestic-artworks.sql",
  "seed-korean-priority-overseas.sql",
  "seed-aic-artworks.sql",
  "seed-met-artworks.sql",
  "seed-artworks.sql",
];
const EXHIBITION_SEEDS = [
  "seed-korean-exhibitions-v2.sql",
  "seed-korean-exhibitions.sql",
];

type ArtworkRow = {
  id: string | null;
  external_source: string | null;
  external_id: string | null;
  title: string | null;
  title_ko: string | null;
  artist: string | null;
  artist_ko: string | null;
  short_description: string | null;
  short_description_ko: string | null;
  historical_context: string | null;
  historical_context_ko: string | null;
  recommendation_text: string | null;
  recommendation_text_ko: string | null;
};

type ArtistRow = {
  id: string | null;
  canonical_name: string;
  short_bio: string | null;
  short_bio_ko: string | null;
};

type ExhibitionRow = {
  id: string | null;
  external_source: string | null;
  external_id: string | null;
  title: string | null;
  description: string | null;
  description_ko: string | null;
};

type PlannedCopy = {
  table: "artworks" | "artist_profiles" | "exhibitions";
  field: string;
  value: string;
  where: string;
  label: string;
};

type MissingField = {
  table: string;
  field: string;
  label: string;
  preview: string;
};

type Coverage = {
  total: number;
  withOriginal: number;
  withKorean: number;
  fallbackEnglish: number;
};

async function main(): Promise<void> {
  await loadLocalEnvFiles();

  const fromSeeds = await loadSeedCatalog();
  const fromSupabase = await loadSupabaseCatalog();
  const artworks = mergeArtworks(fromSupabase.artworks, fromSeeds.artworks);
  const artists = mergeArtists(fromSupabase.artists, fromSeeds.artists);
  const exhibitions = mergeExhibitions(
    fromSupabase.exhibitions,
    fromSeeds.exhibitions,
  );

  const planned: PlannedCopy[] = [];
  const missing: MissingField[] = [];

  for (const row of artworks) {
    planFieldCopy(planned, missing, {
      table: "artworks",
      field: "short_description_ko",
      originalField: "short_description",
      original: row.short_description,
      localized: row.short_description_ko,
      where: artworkWhere(row),
      label: artworkLabel(row),
    });
    planFieldCopy(planned, missing, {
      table: "artworks",
      field: "historical_context_ko",
      originalField: "historical_context",
      original: row.historical_context,
      localized: row.historical_context_ko,
      where: artworkWhere(row),
      label: artworkLabel(row),
    });
    planFieldCopy(planned, missing, {
      table: "artworks",
      field: "recommendation_text_ko",
      originalField: "recommendation_text",
      original: row.recommendation_text,
      localized: row.recommendation_text_ko,
      where: artworkWhere(row),
      label: artworkLabel(row),
    });
  }

  for (const row of artists) {
    planFieldCopy(planned, missing, {
      table: "artist_profiles",
      field: "short_bio_ko",
      originalField: "short_bio",
      original: row.short_bio,
      localized: row.short_bio_ko,
      where: artistWhere(row),
      label: row.canonical_name,
    });
  }

  for (const row of exhibitions) {
    planFieldCopy(planned, missing, {
      table: "exhibitions",
      field: "description_ko",
      originalField: "description",
      original: row.description,
      localized: row.description_ko,
      where: exhibitionWhere(row),
      label: row.title ?? exhibitionKey(row),
    });
  }

  const coverage = {
    short_description: coverageFor(
      artworks,
      (row) => row.short_description,
      (row) => row.short_description_ko,
    ),
    historical_context: coverageFor(
      artworks,
      (row) => row.historical_context,
      (row) => row.historical_context_ko,
    ),
    short_bio: coverageFor(
      artists,
      (row) => row.short_bio,
      (row) => row.short_bio_ko,
    ),
    description: coverageFor(
      exhibitions,
      (row) => row.description,
      (row) => row.description_ko,
    ),
  };

  const sqlPath = await writeSeedFile(
    OUTPUT_SQL,
    renderSql(planned, coverage, missing, fromSupabase.ok),
  );
  const reportPath = await writeSeedFile(
    OUTPUT_REPORT,
    renderReport(planned, coverage, missing, fromSupabase.ok, artworks.length),
  );

  console.log(`artworks checked: ${artworks.length}`);
  console.log(`artist profiles checked: ${artists.length}`);
  console.log(`exhibitions checked: ${exhibitions.length}`);
  console.log(`korean copies planned: ${planned.length}`);
  console.log(`english/original fallbacks remaining: ${missing.length}`);
  console.log(`supabase live catalog: ${fromSupabase.ok ? "yes" : "no"}`);
  console.log(`output SQL path: ${sqlPath}`);
  console.log(`coverage report path: ${reportPath}`);
}

function planFieldCopy(
  planned: PlannedCopy[],
  missing: MissingField[],
  options: {
    table: PlannedCopy["table"];
    field: string;
    originalField: string;
    original: string | null;
    localized: string | null;
    where: string | null;
    label: string;
  },
): void {
  if (trimText(options.localized)) {
    return;
  }

  const original = trimText(options.original);
  if (!original) {
    return;
  }

  if (hasHangul(original)) {
    if (options.where) {
      planned.push({
        table: options.table,
        field: options.field,
        value: original,
        where: options.where,
        label: options.label,
      });
    }
    return;
  }

  missing.push({
    table: options.table,
    field: options.originalField,
    label: options.label,
    preview: preview(original),
  });
}

function coverageFor<T>(
  rows: T[],
  originalOf: (row: T) => string | null,
  localizedOf: (row: T) => string | null,
): Coverage {
  let withOriginal = 0;
  let withKorean = 0;
  let fallbackEnglish = 0;

  for (const row of rows) {
    const original = trimText(originalOf(row));
    const localized = trimText(localizedOf(row));
    if (!original && !localized) {
      continue;
    }
    withOriginal += 1;
    if (localized || (original && hasHangul(original))) {
      withKorean += 1;
    } else {
      fallbackEnglish += 1;
    }
  }

  return {
    total: rows.length,
    withOriginal,
    withKorean,
    fallbackEnglish,
  };
}

function renderSql(
  planned: PlannedCopy[],
  coverage: Record<string, Coverage>,
  missing: MissingField[],
  usedSupabase: boolean,
): string {
  const lines = [
    "-- Generated by scripts/enrich-korean-translations.ts",
    `-- Generated at: ${new Date().toISOString()}`,
    "-- Copies already-Korean source text into Korean display fields.",
    "-- Never overwrites existing Korean translations.",
    "-- Does not call OpenAI and does not invent translations.",
    `-- Live Supabase catalog: ${usedSupabase ? "yes" : "no (local seed files only)"}`,
    "-- Paste into the Supabase SQL Editor after supabase/korean-display-fields.sql.",
    "-- This file does not modify schema and does not write via service-role keys.",
    "",
    `-- short_description Korean-ready: ${coverage.short_description.withKorean}/${coverage.short_description.withOriginal}`,
    `-- historical_context Korean-ready: ${coverage.historical_context.withKorean}/${coverage.historical_context.withOriginal}`,
    `-- artist short_bio Korean-ready: ${coverage.short_bio.withKorean}/${coverage.short_bio.withOriginal}`,
    `-- exhibition description Korean-ready: ${coverage.description.withKorean}/${coverage.description.withOriginal}`,
    `-- planned copies: ${planned.length}`,
    `-- remaining original-language fallbacks: ${missing.length}`,
    "",
  ];

  if (planned.length === 0) {
    lines.push("-- No Korean source text was copied.");
    lines.push(
      "-- Machine translation was not used. Remaining English/French/other originals are listed in data/korean-translation-coverage-report.md.",
    );
    lines.push("");
    return lines.join("\n");
  }

  for (const item of planned) {
    lines.push(`-- ${item.table}: ${item.label.replace(/\s+/g, " ").slice(0, 120)}`);
    lines.push(`UPDATE public.${item.table}`);
    lines.push(`SET ${item.field} = ${sqlLiteral(item.value)}`);
    lines.push(`WHERE ${item.where}`);
    lines.push(`  AND (${item.field} IS NULL OR btrim(${item.field}) = '');`);
    lines.push("");
  }

  return lines.join("\n");
}

function renderReport(
  planned: PlannedCopy[],
  coverage: Record<string, Coverage>,
  missing: MissingField[],
  usedSupabase: boolean,
  artworkCount: number,
): string {
  const lines = [
    "# Korean catalog coverage",
    "",
    `Generated at ${new Date().toISOString()}.`,
    usedSupabase
      ? "Source: live Supabase catalog, merged with local seed files."
      : "Source: local seed SQL files only. Live Supabase catalog was not available.",
    "",
    "Machine translation was not used. Existing Korean source text can be copied into `_ko` fields. Original-language fields are left unchanged.",
    "",
    "## Coverage",
    "",
    coverageLine("Artwork descriptions (`short_description`)", coverage.short_description, artworkCount),
    coverageLine("Historical context (`historical_context`)", coverage.historical_context, artworkCount),
    coverageLine("Artist bios (`short_bio`)", coverage.short_bio),
    coverageLine("Exhibition introductions (`description`)", coverage.description),
    "",
    `Korean copies planned: ${planned.length}`,
    `Fields that still fall back to original-language text: ${missing.length}`,
    "",
    "## Remaining original-language fallbacks",
    "",
  ];

  if (missing.length === 0) {
    lines.push("None. Every stored description, bio, and exhibition introduction is already Korean or empty.");
    lines.push("");
    return lines.join("\n");
  }

  lines.push("These rows have original text without Hangul and no Korean display field. The app falls back to the original field.");
  lines.push("");

  const grouped = new Map<string, MissingField[]>();
  for (const item of missing) {
    const key = `${item.table}.${item.field}`;
    const list = grouped.get(key) ?? [];
    list.push(item);
    grouped.set(key, list);
  }

  for (const [key, items] of grouped) {
    lines.push(`### ${key} (${items.length})`);
    lines.push("");
    for (const item of items.slice(0, 40)) {
      lines.push(`- ${item.label}: ${item.preview}`);
    }
    if (items.length > 40) {
      lines.push(`- … ${items.length - 40} more`);
    }
    lines.push("");
  }

  return lines.join("\n");
}

function coverageLine(label: string, coverage: Coverage, catalogTotal?: number): string {
  const catalog = catalogTotal != null ? ` / catalog ${catalogTotal}` : "";
  return `- ${label}: Korean-ready ${coverage.withKorean}/${coverage.withOriginal} stored texts${catalog}; original-language fallback ${coverage.fallbackEnglish}`;
}

async function loadSeedCatalog(): Promise<{
  artworks: ArtworkRow[];
  artists: ArtistRow[];
  exhibitions: ExhibitionRow[];
}> {
  const artworks: ArtworkRow[] = [];
  const seenArtworks = new Set<string>();
  for (const file of ARTWORK_SEEDS) {
    for (const row of parseArtworkSeed(await readSql(file))) {
      const key = artworkKey(row);
      if (!key || seenArtworks.has(key)) {
        continue;
      }
      seenArtworks.add(key);
      artworks.push(row);
    }
  }

  const artists: ArtistRow[] = [];
  const seenArtists = new Set<string>();
  const exhibitions: ExhibitionRow[] = [];
  const seenExhibitions = new Set<string>();

  for (const file of EXHIBITION_SEEDS) {
    const sql = await readSql(file);
    for (const row of parseArtistSeed(sql)) {
      const key = row.canonical_name.trim().toLowerCase();
      if (seenArtists.has(key)) {
        continue;
      }
      seenArtists.add(key);
      artists.push(row);
    }
    for (const row of parseExhibitionSeed(sql)) {
      const key = exhibitionKey(row);
      if (seenExhibitions.has(key)) {
        continue;
      }
      seenExhibitions.add(key);
      exhibitions.push(row);
    }
  }

  return { artworks, artists, exhibitions };
}

async function loadSupabaseCatalog(): Promise<{
  ok: boolean;
  artworks: ArtworkRow[];
  artists: ArtistRow[];
  exhibitions: ExhibitionRow[];
}> {
  const empty = { ok: false, artworks: [], artists: [], exhibitions: [] };
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key || url.includes("your-project-url")) {
    return empty;
  }
  if (process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY is set. Remove it so the service-role key is never exposed to the browser.",
    );
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    const [artworks, artists, exhibitions] = await Promise.all([
      loadSupabaseArtworks(supabase),
      loadSupabaseArtists(supabase),
      loadSupabaseExhibitions(supabase),
    ]);
    return { ok: true, artworks, artists, exhibitions };
  } catch (error) {
    console.warn(
      `Supabase catalog unavailable (${error instanceof Error ? error.message : "unknown"}). Using local seed files.`,
    );
    return empty;
  }
}

async function loadSupabaseArtworks(supabase: SupabaseClient): Promise<ArtworkRow[]> {
  const localized =
    "id, external_source, external_id, title, title_ko, artist, artist_ko, short_description, short_description_ko, historical_context, historical_context_ko, recommendation_text, recommendation_text_ko";
  const withContext =
    "id, external_source, external_id, title, title_ko, artist, artist_ko, short_description, historical_context";
  const base =
    "id, external_source, external_id, title, title_ko, artist, artist_ko, short_description";

  for (const columns of [localized, withContext, base]) {
    const { data, error } = await supabase
      .from("artworks")
      .select(columns)
      .limit(2000);
    if (!error && Array.isArray(data)) {
      return data.map(mapArtworkRecord).filter((row): row is ArtworkRow => Boolean(row));
    }
    if (!isMissingColumn(error)) {
      throw error ?? new Error("artworks query failed");
    }
  }
  return [];
}

async function loadSupabaseArtists(supabase: SupabaseClient): Promise<ArtistRow[]> {
  const localized = "id, canonical_name, short_bio, short_bio_ko";
  const base = "id, canonical_name, short_bio";
  for (const columns of [localized, base]) {
    const { data, error } = await supabase.from("artist_profiles").select(columns).limit(2000);
    if (!error && Array.isArray(data)) {
      return data
        .map((row) => mapArtistRecord(row))
        .filter((row): row is ArtistRow => Boolean(row));
    }
    if (!isMissingColumn(error) && !isMissingRelation(error)) {
      throw error ?? new Error("artist_profiles query failed");
    }
    if (isMissingRelation(error)) {
      return [];
    }
  }
  return [];
}

async function loadSupabaseExhibitions(supabase: SupabaseClient): Promise<ExhibitionRow[]> {
  const localized =
    "id, external_source, external_id, title, description, description_ko";
  const base = "id, external_source, external_id, title, description";
  for (const columns of [localized, base]) {
    const { data, error } = await supabase.from("exhibitions").select(columns).limit(2000);
    if (!error && Array.isArray(data)) {
      return data
        .map((row) => mapExhibitionRecord(row))
        .filter((row): row is ExhibitionRow => Boolean(row));
    }
    if (!isMissingColumn(error) && !isMissingRelation(error)) {
      throw error ?? new Error("exhibitions query failed");
    }
    if (isMissingRelation(error)) {
      return [];
    }
  }
  return [];
}

function mergeArtworks(primary: ArtworkRow[], extra: ArtworkRow[]): ArtworkRow[] {
  const byKey = new Map<string, ArtworkRow>();
  for (const row of [...extra, ...primary]) {
    const key = artworkKey(row);
    if (!key) {
      continue;
    }
    const existing = byKey.get(key);
    byKey.set(key, existing ? { ...existing, ...compact(row) } : row);
  }
  return [...byKey.values()];
}

function mergeArtists(primary: ArtistRow[], extra: ArtistRow[]): ArtistRow[] {
  const byKey = new Map<string, ArtistRow>();
  for (const row of [...extra, ...primary]) {
    const key = row.canonical_name.trim().toLowerCase();
    const existing = byKey.get(key);
    byKey.set(key, existing ? { ...existing, ...compact(row) } : row);
  }
  return [...byKey.values()];
}

function mergeExhibitions(
  primary: ExhibitionRow[],
  extra: ExhibitionRow[],
): ExhibitionRow[] {
  const byKey = new Map<string, ExhibitionRow>();
  for (const row of [...extra, ...primary]) {
    const key = exhibitionKey(row);
    const existing = byKey.get(key);
    byKey.set(key, existing ? { ...existing, ...compact(row) } : row);
  }
  return [...byKey.values()];
}

function compact<T extends object>(row: T): Partial<T> {
  const next: Partial<T> = {};
  for (const [key, value] of Object.entries(row) as Array<[keyof T, T[keyof T]]>) {
    if (value != null && value !== "") {
      next[key] = value;
    }
  }
  return next;
}

function parseArtworkSeed(sql: string): ArtworkRow[] {
  return parseInserts(sql, "artworks").map((record) => ({
    id: null,
    external_source: record.external_source ?? null,
    external_id: record.external_id ?? null,
    title: record.title ?? null,
    title_ko: record.title_ko ?? null,
    artist: record.artist ?? null,
    artist_ko: record.artist_ko ?? null,
    short_description: record.short_description ?? null,
    short_description_ko: record.short_description_ko ?? null,
    historical_context: record.historical_context ?? null,
    historical_context_ko: record.historical_context_ko ?? null,
    recommendation_text: record.recommendation_text ?? null,
    recommendation_text_ko: record.recommendation_text_ko ?? null,
  }));
}

function parseArtistSeed(sql: string): ArtistRow[] {
  const rows: ArtistRow[] = [];
  for (const record of parseInserts(sql, "artist_profiles")) {
    const canonical = record.canonical_name;
    if (!canonical) {
      continue;
    }
    rows.push({
      id: null,
      canonical_name: canonical,
      short_bio: record.short_bio ?? null,
      short_bio_ko: record.short_bio_ko ?? null,
    });
  }
  return rows;
}

function parseExhibitionSeed(sql: string): ExhibitionRow[] {
  return parseInserts(sql, "exhibitions").map((record) => ({
    id: null,
    external_source: record.external_source ?? null,
    external_id: record.external_id ?? null,
    title: record.title ?? null,
    description: record.description ?? null,
    description_ko: record.description_ko ?? null,
  }));
}

function parseInserts(
  sql: string,
  table: string,
): Array<Record<string, string | null>> {
  const rows: Array<Record<string, string | null>> = [];
  const pattern = new RegExp(
    `INSERT INTO public\\.${table} \\(([^)]+)\\)\\s*VALUES\\s*\\(`,
    "gi",
  );
  let match: RegExpExecArray | null = pattern.exec(sql);
  while (match) {
    const columns = match[1]
      .split(",")
      .map((column) => column.trim())
      .filter(Boolean);
    const values = parseSqlValueList(sql.slice((match.index ?? 0) + match[0].length - 1));
    const record: Record<string, string | null> = {};
    columns.forEach((column, index) => {
      record[column] = trimText(values[index] ?? null);
    });
    rows.push(record);
    match = pattern.exec(sql);
  }
  return rows;
}

function parseSqlValueList(chunk: string): Array<string | null> {
  const start = chunk.indexOf("(");
  if (start < 0) {
    return [];
  }

  const values: Array<string | null> = [];
  let index = start + 1;
  while (index < chunk.length) {
    while (index < chunk.length && /[\s,]/.test(chunk[index] ?? "")) {
      index += 1;
    }
    const char = chunk[index];
    if (char === ")" || char === undefined) {
      break;
    }
    if (chunk.startsWith("NULL", index)) {
      values.push(null);
      index += 4;
      continue;
    }
    if (chunk.startsWith("TRUE", index) || chunk.startsWith("FALSE", index)) {
      values.push(chunk.startsWith("TRUE", index) ? "TRUE" : "FALSE");
      index += chunk.startsWith("TRUE", index) ? 4 : 5;
      continue;
    }
    if (char === "'") {
      let value = "";
      index += 1;
      while (index < chunk.length) {
        const current = chunk[index];
        if (current === "'" && chunk[index + 1] === "'") {
          value += "'";
          index += 2;
          continue;
        }
        if (current === "'") {
          index += 1;
          break;
        }
        value += current;
        index += 1;
      }
      values.push(value);
      continue;
    }
    const token = chunk.slice(index).match(/^-?\d+(?:\.\d+)?/);
    if (token) {
      values.push(token[0]);
      index += token[0].length;
      continue;
    }
    break;
  }
  return values;
}

function mapArtworkRecord(row: unknown): ArtworkRow | null {
  if (!row || typeof row !== "object") {
    return null;
  }
  const record = row as Record<string, unknown>;
  return {
    id: asText(record.id),
    external_source: asText(record.external_source),
    external_id: asText(record.external_id),
    title: asText(record.title),
    title_ko: asText(record.title_ko),
    artist: asText(record.artist),
    artist_ko: asText(record.artist_ko),
    short_description: asText(record.short_description),
    short_description_ko: asText(record.short_description_ko),
    historical_context: asText(record.historical_context),
    historical_context_ko: asText(record.historical_context_ko),
    recommendation_text: asText(record.recommendation_text),
    recommendation_text_ko: asText(record.recommendation_text_ko),
  };
}

function mapArtistRecord(row: unknown): ArtistRow | null {
  if (!row || typeof row !== "object") {
    return null;
  }
  const record = row as Record<string, unknown>;
  const canonical = asText(record.canonical_name);
  if (!canonical) {
    return null;
  }
  return {
    id: asText(record.id),
    canonical_name: canonical,
    short_bio: asText(record.short_bio),
    short_bio_ko: asText(record.short_bio_ko),
  };
}

function mapExhibitionRecord(row: unknown): ExhibitionRow | null {
  if (!row || typeof row !== "object") {
    return null;
  }
  const record = row as Record<string, unknown>;
  return {
    id: asText(record.id),
    external_source: asText(record.external_source),
    external_id: asText(record.external_id),
    title: asText(record.title),
    description: asText(record.description),
    description_ko: asText(record.description_ko),
  };
}

function artworkWhere(row: ArtworkRow): string | null {
  if (row.id) {
    return `id = ${sqlLiteral(row.id)}`;
  }
  if (row.external_source && row.external_id) {
    return `external_source = ${sqlLiteral(row.external_source)} AND external_id = ${sqlLiteral(row.external_id)}`;
  }
  return null;
}

function artistWhere(row: ArtistRow): string | null {
  if (row.id) {
    return `id = ${sqlLiteral(row.id)}`;
  }
  if (row.canonical_name) {
    return `canonical_name = ${sqlLiteral(row.canonical_name)}`;
  }
  return null;
}

function exhibitionWhere(row: ExhibitionRow): string | null {
  if (row.id) {
    return `id = ${sqlLiteral(row.id)}`;
  }
  if (row.external_source && row.external_id) {
    return `external_source = ${sqlLiteral(row.external_source)} AND external_id = ${sqlLiteral(row.external_id)}`;
  }
  return null;
}

function artworkKey(row: ArtworkRow): string | null {
  if (row.external_source && row.external_id) {
    return `${row.external_source}:${row.external_id}`.toLowerCase();
  }
  return row.id;
}

function exhibitionKey(row: ExhibitionRow): string {
  if (row.external_source && row.external_id) {
    return `${row.external_source}:${row.external_id}`.toLowerCase();
  }
  return row.id ?? row.title ?? "unknown";
}

function artworkLabel(row: ArtworkRow): string {
  return row.title_ko || row.title || artworkKey(row) || "untitled";
}

async function readSql(file: string): Promise<string> {
  const absolute = path.join(process.cwd(), "supabase", file);
  try {
    return await readFile(absolute, "utf8");
  } catch {
    return "";
  }
}

function hasHangul(value: string): boolean {
  return HANGUL.test(value);
}

function trimText(value: string | null | undefined): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.replace(/\u0000/g, "").trim();
  return trimmed.length > 0 ? trimmed : null;
}

function asText(value: unknown): string | null {
  return typeof value === "string" ? trimText(value) : null;
}

function preview(value: string): string {
  return value.replace(/\s+/g, " ").slice(0, 140);
}

function isMissingColumn(error: unknown): boolean {
  const message = errorMessage(error);
  const code = errorCode(error);
  return (
    code === "42703" ||
    code === "PGRST204" ||
    /column .* does not exist|could not find the .* column/i.test(message)
  );
}

function isMissingRelation(error: unknown): boolean {
  const message = errorMessage(error);
  const code = errorCode(error);
  return code === "PGRST205" || /could not find the table/i.test(message);
}

function errorMessage(error: unknown): string {
  if (error && typeof error === "object" && "message" in error) {
    return String((error as { message?: unknown }).message ?? "");
  }
  return error instanceof Error ? error.message : "";
}

function errorCode(error: unknown): string {
  if (error && typeof error === "object" && "code" in error) {
    return String((error as { code?: unknown }).code ?? "").toUpperCase();
  }
  return "";
}

void main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
