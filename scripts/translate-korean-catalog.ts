/**
 * Offline Korean catalog translation pipeline.
 *
 * Translates remaining foreign-language catalog text into Korean display
 * fields. Generates SQL only. Never writes to Supabase. Never runs inside
 * the Next.js app.
 *
 * Dry-run (default, no paid API):
 *   npm run translate:korean:dry
 *
 * Paid translation (explicit):
 *   npm run translate:korean
 *
 * Requires OPENAI_API_KEY only for the paid step. The key must never be
 * exposed with a NEXT_PUBLIC_ prefix.
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { countryDisplayName } from "../data/country-labels.ts";
import { normalizeMediumLabel } from "../data/medium-normalization.ts";
import { normalizeMovementLabel } from "../data/movement-normalization.ts";
import { hasHangul, trimText } from "../lib/localized-text.ts";
import { museumDisplayName } from "../lib/museum-labels.ts";
import {
  sleep,
  sqlLiteral,
  writeSeedFile,
} from "./lib/artwork-import.ts";
import { loadLocalEnvFiles } from "./lib/local-env.ts";

const OUTPUT_SQL = "supabase/fill-korean-translations.sql";
const OUTPUT_REPORT = "data/korean-translation-pipeline-report.md";
const OUTPUT_QUEUE = "data/korean-translation-queue.json";
const CACHE_PATH = "data/korean-translation-cache.json";

const PAGE_SIZE = 200;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const OPENAI_CHAT_URL = "https://api.openai.com/v1/chat/completions";
const DEFAULT_MODEL = "gpt-4o-mini";
const REQUEST_GAP_MS = 400;
const REQUEST_TIMEOUT_MS = 60_000;
const MAX_BATCH_ITEMS = 5;
const MAX_BATCH_CHARS = 6_000;
const SOLO_CHAR_THRESHOLD = 2_500;
const MAX_RETRIES = 4;
const MAX_RETRY_WAIT_MS = 30_000;
const BILLING_QUOTA_CODES = new Set([
  "credit_balance_exhausted",
  "organization_usage_limit_exceeded",
  "organization_spend_limit_exceeded",
  "project_spend_limit_exceeded",
]);
const BILLING_QUOTA_MESSAGE =
  "OpenAI 결제/쿼터 문제입니다. 크레딧 잔액이 없거나 조직·프로젝트 사용 한도를 초과했습니다. 재시도해도 해결되지 않으니 OpenAI 결제 및 한도를 확인하세요.";

/** Estimated gpt-4o-mini list prices. Update if the billed model changes. */
const ESTIMATE_INPUT_USD_PER_MILLION = 0.15;
const ESTIMATE_OUTPUT_USD_PER_MILLION = 0.6;

const TRANSLATION_SYSTEM_PROMPT = `당신은 미술관 전시 해설문을 한국어로 옮기는 전문 번역가입니다.
AI Docent 앱의 작품 설명, 역사적 맥락, 작가 소개, 전시 소개를 번역합니다.

규칙:
- 원문의 사실을 정확하게 옮기세요. 해석, 감상, 상징, 작가 의도를 보태지 마세요.
- 요약하지 마세요. 원문이 짧은 경우에만 짧게 두세요.
- 원문에 없는 연도, 인용, 사건, 프로비넌스, 역사적 배경을 만들지 마세요.
- 작품 제목, 작가명, 박물관명, 재료, 사조, 지명은 제공된 용어집을 그대로 쓰세요.
- 용어집에 없는 고유명사는 원문 표기를 유지하세요. 새로운 한글 표기를 지어내지 마세요.
- 날짜, 수량, 재료, 박물관 이름을 바꾸지 마세요.
- 직역투를 피하고, 미술관 벽 설명문처럼 자연스러운 한국어로 쓰세요.
- 번역문만 작성하세요. 해설이나 주석을 붙이지 마세요.

응답은 JSON 객체 하나만 출력하세요:
{"translations":[{"cacheKey":"string","korean":"string"}]}`;

type ArtworkRow = {
  id: string;
  title: string | null;
  title_ko: string | null;
  artist: string | null;
  artist_ko: string | null;
  museum: string | null;
  movement: string | null;
  medium: string | null;
  country: string | null;
  short_description: string | null;
  short_description_ko: string | null;
  historical_context: string | null;
  historical_context_ko: string | null;
};

type ArtistRow = {
  id: string;
  canonical_name: string;
  short_bio: string | null;
  short_bio_ko: string | null;
};

type ExhibitionRow = {
  id: string;
  title: string | null;
  description: string | null;
  description_ko: string | null;
};

type CatalogTable = "artworks" | "artist_profiles" | "exhibitions";

type TargetColumn =
  | "short_description_ko"
  | "historical_context_ko"
  | "short_bio_ko"
  | "description_ko";

type JobKind =
  | "artwork_description"
  | "historical_context"
  | "artist_bio"
  | "exhibition_intro";

type GlossaryEntry = {
  source: string;
  korean: string;
};

type TranslationJob = {
  cacheKey: string;
  sourceHash: string;
  table: CatalogTable;
  column: TargetColumn;
  kind: JobKind;
  id: string;
  label: string;
  source: string;
  glossary: GlossaryEntry[];
};

type CacheEntry = {
  sourceHash: string;
  translation: string;
  updatedAt: string;
};

type TranslationCache = {
  version: 1;
  model: string;
  entries: Record<string, CacheEntry>;
};

type CliOptions = {
  execute: boolean;
  limit: number | null;
};

type CoverageBucket = {
  kind: JobKind;
  title: string;
  jobs: TranslationJob[];
};

type UsageEstimate = {
  model: string;
  jobs: number;
  characters: number;
  batches: number;
  inputTokens: number;
  outputTokens: number;
  usd: number;
};

type OpenAiChatResponse = {
  choices?: Array<{ message?: { content?: string | null } }>;
  error?: { message?: string; type?: string; code?: string };
};

type OpenAiFailureDetails = {
  status: number | null;
  type: string | null;
  code: string | null;
  message: string | null;
  retryAfter: string | null;
  requestId: string | null;
};

class OpenAiBillingQuotaError extends Error {
  readonly details: OpenAiFailureDetails;

  constructor(details: OpenAiFailureDetails) {
    super(BILLING_QUOTA_MESSAGE);
    this.name = "OpenAiBillingQuotaError";
    this.details = details;
  }
}

class OpenAiRequestError extends Error {
  readonly retryable: boolean;
  readonly details: OpenAiFailureDetails | null;

  constructor(
    message: string,
    retryable: boolean,
    details: OpenAiFailureDetails | null = null,
  ) {
    super(message);
    this.name = "OpenAiRequestError";
    this.retryable = retryable;
    this.details = details;
  }
}

async function main(): Promise<void> {
  await loadLocalEnvFiles();
  const options = parseArgs(process.argv.slice(2));
  const model =
    process.env.OPENAI_TRANSLATE_MODEL?.trim() ||
    process.env.OPENAI_DOCENT_MODEL?.trim() ||
    DEFAULT_MODEL;

  if (process.env.NEXT_PUBLIC_OPENAI_API_KEY) {
    throw new Error(
      "NEXT_PUBLIC_OPENAI_API_KEY is set. Remove it so OpenAI keys are never exposed to the browser.",
    );
  }
  if (process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY is set. Remove it so the service-role key is never exposed to the browser.",
    );
  }

  const catalog = await loadLiveCatalog();
  const glossary = buildCatalogGlossary(catalog);
  const allJobs = collectJobs(catalog, glossary);
  const copyJobs = allJobs.filter((job) => hasHangul(job.source));
  const translateJobs = allJobs.filter((job) => !hasHangul(job.source));
  const limitedJobs =
    options.limit == null ? translateJobs : translateJobs.slice(0, options.limit);

  const cache = await loadCache(model);
  const cachedHits = limitedJobs.filter((job) => cacheHit(cache, job));
  const pendingJobs = limitedJobs.filter((job) => !cacheHit(cache, job));
  const estimate = estimateUsage(pendingJobs, model);

  printEstimate({
    execute: options.execute,
    catalogCounts: catalog,
    copyJobs,
    translateJobs,
    limitedJobs,
    cachedHits,
    pendingJobs,
    estimate,
  });

  let translatedThisRun = 0;
  if (options.execute) {
    const apiKey = process.env.OPENAI_API_KEY?.trim();
    if (!apiKey) {
      throw new Error(
        "OPENAI_API_KEY is required for npm run translate:korean. Dry-run with npm run translate:korean:dry.",
      );
    }
    translatedThisRun = await translatePendingJobs(
      pendingJobs,
      cache,
      model,
      apiKey,
    );
  }

  const sqlJobs = [
    ...copyJobs,
    ...limitedJobs.filter((job) => cacheHit(cache, job)),
  ];
  const sqlByKey = new Map<string, TranslationJob>();
  for (const job of sqlJobs) {
    sqlByKey.set(job.cacheKey, job);
  }

  const sqlPath = await writeSeedFile(
    OUTPUT_SQL,
    renderSql({
      execute: options.execute,
      translatedThisRun,
      copyJobs,
      translateJobs: limitedJobs,
      pendingJobs: limitedJobs.filter((job) => !cacheHit(cache, job)),
      readyJobs: [...sqlByKey.values()],
      cache,
      estimate,
    }),
  );
  const reportPath = await writeSeedFile(
    OUTPUT_REPORT,
    renderReport({
      execute: options.execute,
      translatedThisRun,
      catalog,
      copyJobs,
      translateJobs,
      limitedJobs,
      pendingJobs: limitedJobs.filter((job) => !cacheHit(cache, job)),
      cachedHits: limitedJobs.filter((job) => cacheHit(cache, job)),
      estimate,
      sqlPath,
    }),
  );
  const queuePath = await writeSeedFile(
    OUTPUT_QUEUE,
    `${JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        dryRun: !options.execute,
        model: estimate.model,
        jobs: limitedJobs.map((job) => ({
          cacheKey: job.cacheKey,
          table: job.table,
          column: job.column,
          kind: job.kind,
          id: job.id,
          label: job.label,
          characters: charCount(job.source),
          cached: cacheHit(cache, job),
        })),
      },
      null,
      2,
    )}\n`,
  );

  console.log(`output SQL path: ${sqlPath}`);
  console.log(`coverage report path: ${reportPath}`);
  console.log(`translation queue path: ${queuePath}`);
  console.log(`translation cache path: ${path.join(process.cwd(), CACHE_PATH)}`);
}

function parseArgs(argv: string[]): CliOptions {
  let execute = false;
  let limit: number | null = null;
  for (const arg of argv) {
    if (arg === "--dry-run") {
      execute = false;
    } else if (arg === "--execute") {
      execute = true;
    } else if (arg.startsWith("--limit=")) {
      const parsed = Number.parseInt(arg.slice("--limit=".length), 10);
      if (Number.isFinite(parsed) && parsed > 0) {
        limit = parsed;
      }
    }
  }
  if (argv.includes("--dry-run")) {
    execute = false;
  }
  return { execute, limit };
}

async function loadLiveCatalog(): Promise<{
  artworks: ArtworkRow[];
  artists: ArtistRow[];
  exhibitions: ExhibitionRow[];
}> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key || url.includes("your-project-url")) {
    throw new Error(
      "Live Supabase catalog is required so generated SQL can update rows by UUID.",
    );
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const [artworks, artists, exhibitions] = await Promise.all([
    loadArtworks(supabase),
    loadArtists(supabase),
    loadExhibitions(supabase),
  ]);

  return { artworks, artists, exhibitions };
}

async function loadArtworks(supabase: SupabaseClient): Promise<ArtworkRow[]> {
  const columnSets = [
    "id, title, title_ko, artist, artist_ko, museum, movement, medium, country, short_description, short_description_ko, historical_context, historical_context_ko",
    "id, title, title_ko, artist, artist_ko, museum, movement, medium, country, short_description, historical_context",
    "id, title, title_ko, artist, artist_ko, museum, short_description, historical_context",
  ];
  const rows = await selectPaged(supabase, "artworks", columnSets);
  return rows
    .map(mapArtworkRecord)
    .filter((row): row is ArtworkRow => Boolean(row));
}

async function loadArtists(supabase: SupabaseClient): Promise<ArtistRow[]> {
  const columnSets = [
    "id, canonical_name, short_bio, short_bio_ko",
    "id, canonical_name, short_bio",
  ];
  const rows = await selectPaged(supabase, "artist_profiles", columnSets);
  return rows
    .map(mapArtistRecord)
    .filter((row): row is ArtistRow => Boolean(row));
}

async function loadExhibitions(supabase: SupabaseClient): Promise<ExhibitionRow[]> {
  const columnSets = [
    "id, title, description, description_ko",
    "id, title, description",
  ];
  const rows = await selectPaged(supabase, "exhibitions", columnSets);
  return rows
    .map(mapExhibitionRecord)
    .filter((row): row is ExhibitionRow => Boolean(row));
}

async function selectPaged(
  supabase: SupabaseClient,
  table: "artworks" | "artist_profiles" | "exhibitions",
  columnSets: string[],
): Promise<Array<Record<string, unknown>>> {
  let lastMissing: unknown = null;
  for (const columns of columnSets) {
    try {
      return await paginateTable(supabase, table, columns);
    } catch (error) {
      if (isMissingRelation(error)) {
        return [];
      }
      if (isMissingColumn(error)) {
        lastMissing = error;
        continue;
      }
      throw error;
    }
  }
  if (lastMissing) {
    throw lastMissing instanceof Error
      ? lastMissing
      : new Error(`${table} query failed`);
  }
  return [];
}

async function paginateTable(
  supabase: SupabaseClient,
  table: "artworks" | "artist_profiles" | "exhibitions",
  columns: string,
): Promise<Array<Record<string, unknown>>> {
  const rows: Array<Record<string, unknown>> = [];
  let from = 0;
  while (true) {
    const { data, error } = await supabase
      .from(table)
      .select(columns)
      .range(from, from + PAGE_SIZE - 1);
    if (error) {
      throw error;
    }
    const page = Array.isArray(data) ? data : [];
    for (const row of page) {
      if (row && typeof row === "object") {
        rows.push(row as Record<string, unknown>);
      }
    }
    if (page.length < PAGE_SIZE) {
      return rows;
    }
    from += PAGE_SIZE;
  }
}

function collectJobs(
  catalog: {
    artworks: ArtworkRow[];
    artists: ArtistRow[];
    exhibitions: ExhibitionRow[];
  },
  glossary: Map<string, string>,
): TranslationJob[] {
  const jobs: TranslationJob[] = [];

  for (const row of catalog.artworks) {
    const rowGlossary = rowGlossaryEntries(row, glossary);
    addJob(jobs, {
      table: "artworks",
      column: "short_description_ko",
      kind: "artwork_description",
      id: row.id,
      label: artworkLabel(row),
      source: row.short_description,
      localized: row.short_description_ko,
      glossary: pickGlossaryForText(
        row.short_description,
        rowGlossary,
        glossary,
      ),
    });
    addJob(jobs, {
      table: "artworks",
      column: "historical_context_ko",
      kind: "historical_context",
      id: row.id,
      label: artworkLabel(row),
      source: row.historical_context,
      localized: row.historical_context_ko,
      glossary: pickGlossaryForText(
        row.historical_context,
        rowGlossary,
        glossary,
      ),
    });
  }

  for (const row of catalog.artists) {
    addJob(jobs, {
      table: "artist_profiles",
      column: "short_bio_ko",
      kind: "artist_bio",
      id: row.id,
      label: row.canonical_name,
      source: row.short_bio,
      localized: row.short_bio_ko,
      glossary: pickGlossaryForText(
        row.short_bio,
        artistGlossary(row, glossary),
        glossary,
      ),
    });
  }

  for (const row of catalog.exhibitions) {
    addJob(jobs, {
      table: "exhibitions",
      column: "description_ko",
      kind: "exhibition_intro",
      id: row.id,
      label: row.title ?? row.id,
      source: row.description,
      localized: row.description_ko,
      glossary: pickGlossaryForText(row.description, [], glossary),
    });
  }

  return jobs;
}

function addJob(
  jobs: TranslationJob[],
  input: {
    table: CatalogTable;
    column: TargetColumn;
    kind: JobKind;
    id: string;
    label: string;
    source: string | null;
    localized: string | null;
    glossary: GlossaryEntry[];
  },
): void {
  const source = trimText(input.source);
  const localized = trimText(input.localized);
  if (!source || localized) {
    return;
  }
  jobs.push({
    cacheKey: `${input.table}:${input.id}:${input.column}`,
    sourceHash: sha256(source),
    table: input.table,
    column: input.column,
    kind: input.kind,
    id: input.id,
    label: input.label,
    source,
    glossary: input.glossary,
  });
}

function buildCatalogGlossary(catalog: {
  artworks: ArtworkRow[];
}): Map<string, string> {
  const glossary = new Map<string, string>();
  for (const row of catalog.artworks) {
    addGlossaryPair(glossary, row.title, row.title_ko);
    addGlossaryPair(glossary, row.artist, row.artist_ko);
    addMappedPair(glossary, row.museum, museumDisplayName(row.museum));
    addMappedPair(glossary, row.movement, normalizeMovementLabel(row.movement));
    addMappedPair(glossary, row.medium, normalizeMediumLabel(row.medium));
    addMappedPair(glossary, row.country, countryDisplayName(row.country));
  }
  return glossary;
}

function addGlossaryPair(
  glossary: Map<string, string>,
  source: string | null,
  korean: string | null,
): void {
  const from = trimText(source);
  const to = trimText(korean);
  if (!from || !to || !hasHangul(to) || from === to) {
    return;
  }
  const key = from.toLowerCase();
  if (!glossary.has(key)) {
    glossary.set(key, to);
  }
}

function addMappedPair(
  glossary: Map<string, string>,
  source: string | null,
  mapped: string | null,
): void {
  addGlossaryPair(glossary, source, mapped);
}

function rowGlossaryEntries(
  row: ArtworkRow,
  catalogGlossary: Map<string, string>,
): GlossaryEntry[] {
  const entries: GlossaryEntry[] = [];
  pushGlossary(entries, row.title, row.title_ko ?? catalogGlossary.get(row.title?.toLowerCase() ?? ""));
  pushGlossary(entries, row.artist, row.artist_ko ?? catalogGlossary.get(row.artist?.toLowerCase() ?? ""));
  pushGlossary(entries, row.museum, museumDisplayName(row.museum));
  pushGlossary(entries, row.movement, normalizeMovementLabel(row.movement));
  pushGlossary(entries, row.medium, normalizeMediumLabel(row.medium));
  pushGlossary(entries, row.country, countryDisplayName(row.country));
  return uniqueGlossary(entries);
}

function artistGlossary(
  row: ArtistRow,
  catalogGlossary: Map<string, string>,
): GlossaryEntry[] {
  const mapped = catalogGlossary.get(row.canonical_name.toLowerCase());
  const entries: GlossaryEntry[] = [];
  pushGlossary(entries, row.canonical_name, mapped ?? row.canonical_name);
  return uniqueGlossary(entries);
}

function pickGlossaryForText(
  source: string | null,
  preferred: GlossaryEntry[],
  catalogGlossary: Map<string, string>,
): GlossaryEntry[] {
  const text = source ?? "";
  const extras: GlossaryEntry[] = [];
  const keys = [...catalogGlossary.keys()].sort((a, b) => b.length - a.length);
  for (const key of keys) {
    if (key.length < 3) {
      continue;
    }
    if (text.toLowerCase().includes(key)) {
      const korean = catalogGlossary.get(key);
      if (korean) {
        extras.push({ source: key, korean });
      }
    }
    if (preferred.length + extras.length >= 40) {
      break;
    }
  }
  return uniqueGlossary([...preferred, ...extras]).slice(0, 40);
}

function pushGlossary(
  entries: GlossaryEntry[],
  source: string | null | undefined,
  korean: string | null | undefined,
): void {
  const from = trimText(source);
  const to = trimText(korean);
  if (!from || !to || !hasHangul(to) || from === to) {
    return;
  }
  entries.push({ source: from, korean: to });
}

function uniqueGlossary(entries: GlossaryEntry[]): GlossaryEntry[] {
  const seen = new Set<string>();
  const unique: GlossaryEntry[] = [];
  for (const entry of entries) {
    const key = entry.source.toLowerCase();
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    unique.push(entry);
  }
  return unique;
}

function estimateUsage(jobs: TranslationJob[], model: string): UsageEstimate {
  const batches = planBatches(jobs);
  const systemTokens = estimateTokens(TRANSLATION_SYSTEM_PROMPT);
  const inputTokens =
    batches.length * (systemTokens + 80) +
    jobs.reduce((sum, job) => sum + estimateTokens(promptForJobs([job])), 0);
  const outputTokens = jobs.reduce(
    (sum, job) => sum + Math.ceil(estimateTokens(job.source) * 1.15) + 40,
    0,
  );
  const usd =
    (inputTokens / 1_000_000) * ESTIMATE_INPUT_USD_PER_MILLION +
    (outputTokens / 1_000_000) * ESTIMATE_OUTPUT_USD_PER_MILLION;
  return {
    model,
    jobs: jobs.length,
    characters: jobs.reduce((sum, job) => sum + charCount(job.source), 0),
    batches: batches.length,
    inputTokens,
    outputTokens,
    usd,
  };
}

function planBatches(jobs: TranslationJob[]): TranslationJob[][] {
  const batches: TranslationJob[][] = [];
  let current: TranslationJob[] = [];
  let currentChars = 0;
  for (const job of jobs) {
    const size = charCount(job.source);
    const shouldFlush =
      current.length > 0 &&
      (size >= SOLO_CHAR_THRESHOLD ||
        current.length >= MAX_BATCH_ITEMS ||
        currentChars + size > MAX_BATCH_CHARS);
    if (shouldFlush) {
      batches.push(current);
      current = [];
      currentChars = 0;
    }
    current.push(job);
    currentChars += size;
    if (size >= SOLO_CHAR_THRESHOLD) {
      batches.push(current);
      current = [];
      currentChars = 0;
    }
  }
  if (current.length > 0) {
    batches.push(current);
  }
  return batches;
}

async function translatePendingJobs(
  jobs: TranslationJob[],
  cache: TranslationCache,
  model: string,
  apiKey: string,
): Promise<number> {
  let translated = 0;
  const batches = planBatches(jobs);
  for (const [index, batch] of batches.entries()) {
    console.log(
      `translating batch ${index + 1}/${batches.length} (${batch.length} texts)`,
    );
    const results = await translateBatchWithRetry(batch, model, apiKey);
    for (const job of batch) {
      const korean = results.get(job.cacheKey);
      if (!korean) {
        console.warn(`missing translation for ${job.cacheKey} (${job.label})`);
        continue;
      }
      cache.entries[job.cacheKey] = {
        sourceHash: job.sourceHash,
        translation: korean,
        updatedAt: new Date().toISOString(),
      };
      translated += 1;
    }
    await saveCache(cache);
    await sleep(REQUEST_GAP_MS);
  }
  return translated;
}

async function translateBatchWithRetry(
  batch: TranslationJob[],
  model: string,
  apiKey: string,
): Promise<Map<string, string>> {
  try {
    return await requestTranslations(batch, model, apiKey);
  } catch (error) {
    if (error instanceof OpenAiBillingQuotaError || batch.length === 1) {
      throw error;
    }
    console.warn(
      `batch failed (${error instanceof Error ? error.message : "unknown"}); retrying one by one`,
    );
    const recovered = new Map<string, string>();
    for (const job of batch) {
      const single = await requestTranslations([job], model, apiKey);
      for (const [key, value] of single) {
        recovered.set(key, value);
      }
      await sleep(REQUEST_GAP_MS);
    }
    return recovered;
  }
}

async function requestTranslations(
  batch: TranslationJob[],
  model: string,
  apiKey: string,
): Promise<Map<string, string>> {
  const prompt = promptForJobs(batch);
  const maxTokens = Math.min(
    4_000,
    Math.max(
      400,
      batch.reduce((sum, job) => sum + Math.ceil(charCount(job.source) * 0.9) + 80, 0),
    ),
  );
  let lastError: Error = new Error("translation request failed");

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const response = await fetch(OPENAI_CHAT_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        signal: controller.signal,
        body: JSON.stringify({
          model,
          temperature: 0.2,
          max_tokens: maxTokens,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: TRANSLATION_SYSTEM_PROMPT },
            { role: "user", content: prompt },
          ],
        }),
      });
      const raw = redactSecrets(await response.text());
      if (!response.ok) {
        const details = parseOpenAiHttpError(response, raw);
        printOpenAiFailure(details);
        if (isBillingQuotaError(details.code)) {
          console.error(BILLING_QUOTA_MESSAGE);
          throw new OpenAiBillingQuotaError(details);
        }
        const retryable = response.status === 429 || response.status >= 500;
        lastError = new OpenAiRequestError(
          formatOpenAiFailure(details),
          retryable,
          details,
        );
        if (!retryable || attempt === MAX_RETRIES) {
          throw lastError;
        }
        const waitMs = waitMsForRetry(
          response.status === 429 ? details.retryAfter : null,
          attempt,
        );
        console.error(
          `temporary ${response.status === 429 ? "rate limit" : "server error"}; retrying in ${waitMs}ms (attempt ${attempt}/${MAX_RETRIES})`,
        );
        await sleep(waitMs);
        continue;
      }
      const payload = JSON.parse(raw) as OpenAiChatResponse;
      const content = payload.choices?.[0]?.message?.content?.trim();
      if (!content) {
        throw new OpenAiRequestError(
          payload.error?.message ?? "empty translation response",
          true,
        );
      }
      return parseTranslationPayload(batch, content);
    } catch (error) {
      if (error instanceof OpenAiBillingQuotaError) {
        throw error;
      }
      if (error instanceof OpenAiRequestError && !error.retryable) {
        throw error;
      }
      lastError =
        error instanceof Error ? error : new Error("translation request failed");
      if (isAbortError(error) || error instanceof TypeError) {
        printOpenAiFailure({
          status: null,
          type: isAbortError(error) ? "timeout" : "network_error",
          code: error instanceof Error ? error.name : null,
          message: redactSecrets(
            error instanceof Error ? error.message : String(error),
          ),
          retryAfter: null,
          requestId: null,
        });
      }
      if (attempt === MAX_RETRIES) {
        throw lastError;
      }
      const waitMs = exponentialBackoffMs(attempt);
      console.error(
        `retrying in ${waitMs}ms (attempt ${attempt}/${MAX_RETRIES})`,
      );
      await sleep(waitMs);
    } finally {
      clearTimeout(timeout);
    }
  }

  throw lastError;
}

function promptForJobs(jobs: TranslationJob[]): string {
  const blocks = jobs.map((job) => {
    const glossary =
      job.glossary.length === 0
        ? "(none)"
        : job.glossary
            .map((entry) => `- ${entry.source} → ${entry.korean}`)
            .join("\n");
    return [
      `cacheKey: ${job.cacheKey}`,
      `field: ${job.column}`,
      `label: ${job.label}`,
      "glossary:",
      glossary,
      "source:",
      job.source,
    ].join("\n");
  });
  return `다음 항목을 한국어로 번역하세요. cacheKey를 그대로 돌려주세요.\n\n${blocks.join("\n\n---\n\n")}`;
}

function parseTranslationPayload(
  batch: TranslationJob[],
  content: string,
): Map<string, string> {
  const parsed = JSON.parse(content) as {
    translations?: unknown;
  };
  const rows = Array.isArray(parsed.translations) ? parsed.translations : [];
  const byKey = new Map<string, string>();
  for (const row of rows) {
    if (!row || typeof row !== "object") {
      continue;
    }
    const record = row as { cacheKey?: unknown; korean?: unknown };
    const cacheKey = typeof record.cacheKey === "string" ? record.cacheKey : "";
    const korean = trimText(typeof record.korean === "string" ? record.korean : null);
    if (!cacheKey || !korean) {
      continue;
    }
    byKey.set(cacheKey, korean);
  }

  const results = new Map<string, string>();
  for (const job of batch) {
    const korean = byKey.get(job.cacheKey);
    if (!korean || !hasHangul(korean)) {
      throw new Error(`invalid translation for ${job.cacheKey}`);
    }
    if (korean === job.source) {
      throw new Error(`untranslated source returned for ${job.cacheKey}`);
    }
    const ratio = charCount(korean) / Math.max(1, charCount(job.source));
    if (charCount(job.source) > 80 && ratio < 0.28) {
      throw new Error(`translation looks summarized for ${job.cacheKey}`);
    }
    results.set(job.cacheKey, korean);
  }
  return results;
}

function printEstimate(input: {
  execute: boolean;
  catalogCounts: {
    artworks: ArtworkRow[];
    artists: ArtistRow[];
    exhibitions: ExhibitionRow[];
  };
  copyJobs: TranslationJob[];
  translateJobs: TranslationJob[];
  limitedJobs: TranslationJob[];
  cachedHits: TranslationJob[];
  pendingJobs: TranslationJob[];
  estimate: UsageEstimate;
}): void {
  const buckets = coverageBuckets(input.translateJobs);
  console.log(input.execute ? "=== Korean translation execute ===" : "=== Korean translation dry-run ===");
  console.log(`live catalog artworks: ${input.catalogCounts.artworks.length}`);
  console.log(`live catalog artists: ${input.catalogCounts.artists.length}`);
  console.log(`live catalog exhibitions: ${input.catalogCounts.exhibitions.length}`);
  for (const bucket of buckets) {
    console.log(
      `${bucket.title}: ${bucket.jobs.length} rows, ${totalChars(bucket.jobs)} characters`,
    );
  }
  console.log(`copyable Korean source leftovers: ${input.copyJobs.length}`);
  console.log(`jobs needing translation: ${input.translateJobs.length}`);
  if (input.limitedJobs.length !== input.translateJobs.length) {
    console.log(`limited this run: ${input.limitedJobs.length}`);
  }
  console.log(`cached already: ${input.cachedHits.length}`);
  console.log(`remaining to translate: ${input.pendingJobs.length}`);
  console.log(`total characters requiring translation: ${totalChars(input.translateJobs)}`);
  console.log(`estimated model: ${input.estimate.model}`);
  console.log(`estimated batches: ${input.estimate.batches}`);
  console.log(`estimated input tokens: ${input.estimate.inputTokens}`);
  console.log(`estimated output tokens: ${input.estimate.outputTokens}`);
  console.log(`estimated API cost USD: ${input.estimate.usd.toFixed(4)}`);
  console.log(
    input.execute
      ? "paid API: enabled for remaining uncached jobs"
      : "paid API: not called (dry-run)",
  );
}

function renderSql(input: {
  execute: boolean;
  translatedThisRun: number;
  copyJobs: TranslationJob[];
  translateJobs: TranslationJob[];
  pendingJobs: TranslationJob[];
  readyJobs: TranslationJob[];
  cache: TranslationCache;
  estimate: UsageEstimate;
}): string {
  const generatedAt = new Date().toISOString();
  const header = [
    "-- Fill remaining Korean display fields for AI Docent.",
    `-- Generated at: ${generatedAt}`,
    `-- Mode: ${input.execute ? "execute" : "dry-run"}`,
    `-- Paid translations this run: ${input.translatedThisRun}`,
    `-- Pending paid translations: ${input.pendingJobs.length}`,
    `-- Estimated model: ${input.estimate.model}`,
    `-- Estimated remaining cost USD: ${input.estimate.usd.toFixed(4)}`,
    "-- Updates rows by UUID only. Existing Korean values are never overwritten.",
    "-- Paste into the Supabase SQL Editor. This file does not write via service-role keys.",
    "",
  ];

  const copies = input.copyJobs.map((job) => renderUpdate(job, job.source));
  const translated = input.readyJobs
    .filter((job) => !hasHangul(job.source))
    .map((job) => {
      const cached = input.cache.entries[job.cacheKey];
      return cached ? renderUpdate(job, cached.translation) : null;
    })
    .filter((statement): statement is string => Boolean(statement));

  const pendingComments = input.pendingJobs.map(
    (job) =>
      `-- PENDING ${job.table}.${job.column} ${job.id} ${job.label.replace(/\s+/g, " ").slice(0, 80)} (${charCount(job.source)} chars)`,
  );

  const body =
    copies.length + translated.length === 0 && pendingComments.length === 0
      ? ["-- No Korean display fields needed filling from the live catalog.", ""]
      : [
          copies.length > 0 ? "-- Korean source text copied into empty _ko fields." : "",
          ...copies,
          translated.length > 0 ? "-- Cached or newly translated Korean display text." : "",
          ...translated,
          pendingComments.length > 0
            ? "-- Remaining foreign-language fields. Run npm run translate:korean to generate UPDATE statements."
            : "",
          ...pendingComments,
          "",
        ];

  return [...header, ...body.filter((line, index, lines) => line !== "" || lines[index - 1] !== "")].join(
    "\n",
  );
}

function renderUpdate(job: TranslationJob, value: string): string {
  return [
    `-- ${job.table}: ${job.label.replace(/\s+/g, " ").slice(0, 80)}`,
    `UPDATE public.${job.table}`,
    `SET ${job.column} = ${sqlLiteral(value)}`,
    `WHERE id = ${sqlLiteral(job.id)}`,
    `  AND (${job.column} IS NULL OR btrim(${job.column}) = '');`,
    "",
  ].join("\n");
}

function renderReport(input: {
  execute: boolean;
  translatedThisRun: number;
  catalog: {
    artworks: ArtworkRow[];
    artists: ArtistRow[];
    exhibitions: ExhibitionRow[];
  };
  copyJobs: TranslationJob[];
  translateJobs: TranslationJob[];
  limitedJobs: TranslationJob[];
  pendingJobs: TranslationJob[];
  cachedHits: TranslationJob[];
  estimate: UsageEstimate;
  sqlPath: string;
}): string {
  const generatedAt = new Date().toISOString();
  const buckets = coverageBuckets(input.translateJobs);
  const lines = [
    "# Korean translation pipeline",
    "",
    `Generated at ${generatedAt}.`,
    `Mode: ${input.execute ? "execute" : "dry-run (no paid API)"}`,
    "Source: live Supabase catalog, UUID-backed rows only.",
    "Runtime translation is not used. OpenAI is called only from this offline script when `--execute` is passed.",
    "",
    `Live catalog: ${input.catalog.artworks.length} artworks, ${input.catalog.artists.length} artist profiles, ${input.catalog.exhibitions.length} exhibitions.`,
    "",
    "## Coverage remaining",
    "",
  ];

  for (const bucket of buckets) {
    lines.push(
      `- ${bucket.title}: ${bucket.jobs.length} untranslated / ${charCountLabel(totalChars(bucket.jobs))}`,
    );
  }
  lines.push(
    `- Copyable Korean source leftovers: ${input.copyJobs.length}`,
    `- Total foreign-language fields: ${input.translateJobs.length}`,
    `- Total characters requiring translation: ${totalChars(input.translateJobs)}`,
    `- Cached translations reused: ${input.cachedHits.length}`,
    `- Remaining paid translations: ${input.pendingJobs.length}`,
    `- Jobs included in this run: ${input.limitedJobs.length}`,
    "",
    "## Estimated API usage",
    "",
    `- Model: ${input.estimate.model}`,
    `- Batches: ${input.estimate.batches}`,
    `- Estimated input tokens: ${input.estimate.inputTokens}`,
    `- Estimated output tokens: ${input.estimate.outputTokens}`,
    `- Estimated cost: $${input.estimate.usd.toFixed(4)} (list-price estimate, not a bill)`,
    `- Paid translations this run: ${input.translatedThisRun}`,
    "",
    "## Generated files",
    "",
    `- \`${OUTPUT_SQL}\` (${input.sqlPath})`,
    `- \`${OUTPUT_REPORT}\``,
    `- \`${OUTPUT_QUEUE}\``,
    `- \`${CACHE_PATH}\` (local resume cache; gitignored)`,
    "",
  );

  for (const bucket of buckets) {
    lines.push(`## ${bucket.title}`, "");
    if (bucket.jobs.length === 0) {
      lines.push("None.", "");
      continue;
    }
    for (const job of bucket.jobs) {
      lines.push(
        `- ${job.label.replace(/\s+/g, " ")} (${charCount(job.source)} chars, ${job.id})`,
      );
    }
    lines.push("");
  }

  lines.push(
    "## Commands",
    "",
    "- Dry-run: `npm run translate:korean:dry`",
    "- Paid translation: `npm run translate:korean`",
    "",
  );
  return `${lines.join("\n")}\n`;
}

function coverageBuckets(jobs: TranslationJob[]): CoverageBucket[] {
  return [
    {
      kind: "artwork_description",
      title: "Untranslated artwork descriptions",
      jobs: jobs.filter((job) => job.kind === "artwork_description"),
    },
    {
      kind: "historical_context",
      title: "Untranslated historical contexts",
      jobs: jobs.filter((job) => job.kind === "historical_context"),
    },
    {
      kind: "artist_bio",
      title: "Untranslated artist bios",
      jobs: jobs.filter((job) => job.kind === "artist_bio"),
    },
    {
      kind: "exhibition_intro",
      title: "Untranslated exhibition introductions",
      jobs: jobs.filter((job) => job.kind === "exhibition_intro"),
    },
  ];
}

async function loadCache(model: string): Promise<TranslationCache> {
  const absolute = path.join(process.cwd(), CACHE_PATH);
  try {
    const parsed = JSON.parse(await readFile(absolute, "utf8")) as Partial<TranslationCache>;
    if (parsed && parsed.entries && typeof parsed.entries === "object") {
      return {
        version: 1,
        model: typeof parsed.model === "string" ? parsed.model : model,
        entries: parsed.entries,
      };
    }
  } catch (error) {
    if (!isNotFound(error)) {
      console.warn("translation cache unreadable; starting empty");
    }
  }
  return { version: 1, model, entries: {} };
}

async function saveCache(cache: TranslationCache): Promise<void> {
  await writeSeedFile(CACHE_PATH, `${JSON.stringify(cache, null, 2)}\n`);
}

function cacheHit(cache: TranslationCache, job: TranslationJob): boolean {
  const entry = cache.entries[job.cacheKey];
  return Boolean(
    entry &&
      entry.sourceHash === job.sourceHash &&
      trimText(entry.translation) &&
      hasHangul(entry.translation),
  );
}

function mapArtworkRecord(row: Record<string, unknown>): ArtworkRow | null {
  const id = asUuid(row.id);
  if (!id) {
    return null;
  }
  return {
    id,
    title: asText(row.title),
    title_ko: asText(row.title_ko),
    artist: asText(row.artist),
    artist_ko: asText(row.artist_ko),
    museum: asText(row.museum),
    movement: asText(row.movement),
    medium: asText(row.medium),
    country: asText(row.country),
    short_description: asText(row.short_description),
    short_description_ko: asText(row.short_description_ko),
    historical_context: asText(row.historical_context),
    historical_context_ko: asText(row.historical_context_ko),
  };
}

function mapArtistRecord(row: Record<string, unknown>): ArtistRow | null {
  const id = asUuid(row.id);
  const canonical = asText(row.canonical_name);
  if (!id || !canonical) {
    return null;
  }
  return {
    id,
    canonical_name: canonical,
    short_bio: asText(row.short_bio),
    short_bio_ko: asText(row.short_bio_ko),
  };
}

function mapExhibitionRecord(row: Record<string, unknown>): ExhibitionRow | null {
  const id = asUuid(row.id);
  if (!id) {
    return null;
  }
  return {
    id,
    title: asText(row.title),
    description: asText(row.description),
    description_ko: asText(row.description_ko),
  };
}

function artworkLabel(row: ArtworkRow): string {
  return row.title_ko || row.title || row.id;
}

function asUuid(value: unknown): string | null {
  const text = asText(value);
  return text && UUID_PATTERN.test(text) ? text : null;
}

function asText(value: unknown): string | null {
  return typeof value === "string" ? trimText(value) : null;
}

function charCount(value: string): number {
  return Array.from(value).length;
}

function totalChars(jobs: TranslationJob[]): number {
  return jobs.reduce((sum, job) => sum + charCount(job.source), 0);
}

function charCountLabel(count: number): string {
  return `${count} characters`;
}

function estimateTokens(text: string): number {
  const hangul = (text.match(/[\uAC00-\uD7A3]/g) ?? []).length;
  const rest = Math.max(0, text.length - hangul);
  return Math.max(1, Math.ceil(hangul / 1.6 + rest / 4));
}

function sha256(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function parseOpenAiHttpError(
  response: Response,
  raw: string,
): OpenAiFailureDetails {
  let type: string | null = null;
  let code: string | null = null;
  let message: string | null = null;
  try {
    const parsed = JSON.parse(raw) as {
      error?: { message?: unknown; type?: unknown; code?: unknown };
      message?: unknown;
    };
    type = stringifyUnknown(parsed.error?.type);
    code = stringifyUnknown(parsed.error?.code);
    message =
      stringifyUnknown(parsed.error?.message) ?? stringifyUnknown(parsed.message);
  } catch {
    const fallback = raw.trim();
    message = fallback ? fallback.slice(0, 500) : null;
  }

  return {
    status: response.status,
    type,
    code,
    message: message ? redactSecrets(message) : null,
    retryAfter: response.headers.get("retry-after"),
    requestId:
      response.headers.get("x-request-id") ??
      response.headers.get("openai-request-id") ??
      response.headers.get("x-openai-request-id"),
  };
}

function printOpenAiFailure(details: OpenAiFailureDetails): void {
  console.error("OpenAI request failed");
  console.error(`- HTTP status: ${details.status ?? "(none)"}`);
  console.error(`- error.type: ${details.type ?? "(none)"}`);
  console.error(`- error.code: ${details.code ?? "(none)"}`);
  console.error(`- error.message: ${details.message ?? "(none)"}`);
  console.error(`- retry-after: ${details.retryAfter ?? "(none)"}`);
  console.error(`- request id: ${details.requestId ?? "(none)"}`);
}

function formatOpenAiFailure(details: OpenAiFailureDetails): string {
  return [
    `HTTP ${details.status ?? "n/a"}`,
    `type=${details.type ?? "n/a"}`,
    `code=${details.code ?? "n/a"}`,
    `message=${details.message ?? "n/a"}`,
    `retry-after=${details.retryAfter ?? "n/a"}`,
    `request-id=${details.requestId ?? "n/a"}`,
  ].join("; ");
}

function isBillingQuotaError(code: string | null): boolean {
  return Boolean(code && BILLING_QUOTA_CODES.has(code.trim().toLowerCase()));
}

function waitMsForRetry(retryAfter: string | null, attempt: number): number {
  const fromHeader = parseRetryAfterMs(retryAfter);
  if (fromHeader != null) {
    return fromHeader;
  }
  return exponentialBackoffMs(attempt);
}

function parseRetryAfterMs(value: string | null): number | null {
  const trimmed = value?.trim();
  if (!trimmed) {
    return null;
  }
  const seconds = Number(trimmed);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.round(seconds * 1000);
  }
  const dateMs = Date.parse(trimmed);
  if (Number.isFinite(dateMs)) {
    return Math.max(0, dateMs - Date.now());
  }
  return null;
}

function exponentialBackoffMs(attempt: number): number {
  const base = Math.min(MAX_RETRY_WAIT_MS, 750 * 2 ** (attempt - 1));
  const jitter = Math.random() * base * 0.5;
  return Math.round(base + jitter);
}

function stringifyUnknown(value: unknown): string | null {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return null;
}

function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException && error.name === "AbortError") ||
    (error instanceof Error && error.name === "AbortError")
  );
}

function redactSecrets(text: string): string {
  return text
    .replace(/sk-[a-zA-Z0-9_-]+/g, "[redacted]")
    .replace(/Bearer\s+\S+/gi, "Bearer [redacted]");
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

function isNotFound(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "ENOENT"
  );
}

void main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
