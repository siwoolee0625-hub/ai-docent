import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export const USER_AGENT =
  "AI-Docent-Import/1.0 (educational MVP; local SQL generator; no service-role writes)";

const DEFAULT_RETRY_ATTEMPTS = 4;
const DEFAULT_RETRY_BASE_MS = 750;

export type ArtworkSeedRow = {
  external_source: string;
  external_id: string;
  title: string;
  title_ko: string | null;
  artist: string;
  artist_ko: string | null;
  year_text: string | null;
  movement: string | null;
  period: string | null;
  medium: string | null;
  museum: string;
  country: string | null;
  short_description: string | null;
  historical_context: string | null;
  image_url: string | null;
  source_url: string | null;
  image_license: string | null;
  is_public_domain: boolean;
};

export type SkippedRecord = {
  identifier: string;
  reason: string;
};

export type ImportSummary = {
  fetchedCount: number;
  validCount: number;
  skippedCount: number;
  duplicateCount: number;
  missingArtistCount: number;
  missingImageCount: number;
  sqlRowCount: number;
  outputPath: string;
};

const UPSERT_COLUMNS = [
  "external_source",
  "external_id",
  "title",
  "title_ko",
  "artist",
  "artist_ko",
  "year_text",
  "movement",
  "period",
  "medium",
  "museum",
  "country",
  "short_description",
  "historical_context",
  "image_url",
  "source_url",
  "image_license",
  "is_public_domain",
] as const;

const COALESCE_ON_CONFLICT = new Set([
  "title_ko",
  "artist_ko",
  "short_description",
  "historical_context",
  "movement",
  "period",
]);

export function nullableText(value: string | null | undefined): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.replace(/\u0000/g, "").trim();
  return trimmed.length > 0 ? trimmed : null;
}

const PLACEHOLDER_ARTIST =
  /^(unknown|unidentified|anonymous|n\/a|none|not known|artist unknown)(\s+artist)?$/i;
const CULTURE_AS_ARTIST =
  /^(ancient|roman|greek|egyptian|etruscan|byzantine|islamic|chinese|japanese|korean|persian|indian|african|oceanic|pre[- ]columbian)\b/i;

export function isNamedArtist(value: string): boolean {
  const trimmed = value.trim();
  return !PLACEHOLDER_ARTIST.test(trimmed) && !CULTURE_AS_ARTIST.test(trimmed);
}

export function isUsableImageUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      (url.protocol === "https:" || url.protocol === "http:") &&
      url.hostname.length > 0
    );
  } catch {
    return false;
  }
}

export function countMissingArtist(skipped: SkippedRecord[]): number {
  return skipped.filter((item) => /missing artist/i.test(item.reason)).length;
}

export function countMissingImage(skipped: SkippedRecord[]): number {
  return skipped.filter((item) =>
    /missing image|image_id is missing|primaryImage|invalid image url/i.test(
      item.reason,
    ),
  ).length;
}

export function stripHtml(value: string | null | undefined): string | null {
  const text = nullableText(value);
  if (!text) {
    return null;
  }

  return nullableText(
    text
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/p>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/g, "'")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .replace(/[ \t]{2,}/g, " "),
  );
}

export function sqlLiteral(value: string | boolean | null): string {
  if (value === null) {
    return "NULL";
  }

  if (typeof value === "boolean") {
    return value ? "TRUE" : "FALSE";
  }

  return `'${value.replace(/'/g, "''")}'`;
}

export function formatError(error: unknown): string {
  if (!(error instanceof Error)) {
    return "unknown error";
  }

  const cause = "cause" in error && error.cause ? String(error.cause) : "";
  return cause ? `${error.message}: ${cause}` : error.message;
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class RequestThrottle {
  private lastRequestAt = 0;
  private readonly gapMs: number;

  constructor(gapMs: number) {
    this.gapMs = gapMs;
  }

  async wait(): Promise<void> {
    const elapsed = Date.now() - this.lastRequestAt;
    const waitFor = this.gapMs - elapsed;

    if (waitFor > 0) {
      await sleep(waitFor);
    }

    this.lastRequestAt = Date.now();
  }
}

type FetchJsonSuccess<T> = {
  ok: true;
  status: number;
  data: T;
};

type FetchJsonFailure = {
  ok: false;
  status: number | null;
  error: string;
};

export async function fetchJson<T>(
  url: string,
  options?: {
    throttle?: RequestThrottle;
    init?: RequestInit;
    attempts?: number;
  },
): Promise<FetchJsonSuccess<T> | FetchJsonFailure> {
  const attempts = options?.attempts ?? DEFAULT_RETRY_ATTEMPTS;
  let lastError = "request failed";
  let lastStatus: number | null = null;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      await options?.throttle?.wait();

      const response = await fetch(url, {
        ...options?.init,
        headers: {
          Accept: "application/json",
          "User-Agent": USER_AGENT,
          ...(options?.init?.headers ?? {}),
        },
      });

      lastStatus = response.status;

      if (response.status === 403 || response.status === 429 || response.status >= 500) {
        lastError = `HTTP ${response.status} for ${url}`;
        await sleep(DEFAULT_RETRY_BASE_MS * attempt * (response.status === 403 ? 3 : 1));
        continue;
      }

      if (!response.ok) {
        return {
          ok: false,
          status: response.status,
          error: `HTTP ${response.status} for ${url}`,
        };
      }

      return {
        ok: true,
        status: response.status,
        data: (await response.json()) as T,
      };
    } catch (error) {
      lastError = formatError(error);
      await sleep(DEFAULT_RETRY_BASE_MS * attempt);
    }
  }

  return { ok: false, status: lastStatus, error: lastError };
}

function assignmentFor(column: (typeof UPSERT_COLUMNS)[number]): string {
  if (COALESCE_ON_CONFLICT.has(column)) {
    return `  ${column} = COALESCE(EXCLUDED.${column}, public.artworks.${column})`;
  }

  return `  ${column} = EXCLUDED.${column}`;
}

export function renderArtworkSeedSql(options: {
  generator: string;
  sourceLabel: string;
  rows: ArtworkSeedRow[];
  skipped: SkippedRecord[];
}): string {
  const generatedAt = new Date().toISOString();
  const header = [
    `-- Generated by ${options.generator}`,
    `-- Generated at: ${generatedAt}`,
    `-- Source: ${options.sourceLabel}`,
    `-- Valid artworks: ${options.rows.length}`,
    `-- Skipped records: ${options.skipped.length}`,
    "-- Paste into the Supabase SQL Editor.",
    "-- This file does not modify schema and does not write via service-role keys.",
    "",
  ];

  const skipComments = options.skipped.map(
    (item) => `-- SKIPPED: ${item.identifier} (${item.reason.replace(/\s+/g, " ")})`,
  );

  const statements = options.rows.map((row) => {
    const values = [
      sqlLiteral(row.external_source),
      sqlLiteral(row.external_id),
      sqlLiteral(row.title),
      sqlLiteral(row.title_ko),
      sqlLiteral(row.artist),
      sqlLiteral(row.artist_ko),
      sqlLiteral(row.year_text),
      sqlLiteral(row.movement),
      sqlLiteral(row.period),
      sqlLiteral(row.medium),
      sqlLiteral(row.museum),
      sqlLiteral(row.country),
      sqlLiteral(row.short_description),
      sqlLiteral(row.historical_context),
      sqlLiteral(row.image_url),
      sqlLiteral(row.source_url),
      sqlLiteral(row.image_license),
      sqlLiteral(row.is_public_domain),
    ];

    const updateAssignments = UPSERT_COLUMNS.filter(
      (column) => column !== "external_source" && column !== "external_id",
    )
      .map(assignmentFor)
      .join(",\n");

    return [
      `INSERT INTO public.artworks (${UPSERT_COLUMNS.join(", ")})`,
      "VALUES (",
      `  ${values.join(",\n  ")}`,
      ")",
      "ON CONFLICT (external_source, external_id)",
      "DO UPDATE SET",
      updateAssignments,
      ";",
    ].join("\n");
  });

  return [...header, ...skipComments, "", ...statements, ""].join("\n");
}

export async function writeSeedFile(
  relativePath: string,
  contents: string,
): Promise<string> {
  const outputPath = path.join(process.cwd(), relativePath);
  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, contents, "utf8");
  return outputPath;
}

export function printImportSummary(summary: ImportSummary): void {
  console.log("");
  console.log(`fetched: ${summary.fetchedCount}`);
  console.log(`valid: ${summary.validCount}`);
  console.log(`skipped: ${summary.skippedCount}`);
  console.log(`duplicates: ${summary.duplicateCount}`);
  console.log(`missing artist: ${summary.missingArtistCount}`);
  console.log(`missing image: ${summary.missingImageCount}`);
  console.log(`output SQL row count: ${summary.sqlRowCount}`);
  console.log(`output SQL path: ${summary.outputPath}`);
}
