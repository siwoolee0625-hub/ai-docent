/**
 * Pre-generates static Met card thumbnails in Supabase Storage.
 * Reads originals from artwork-images/met/ and writes
 * artwork-thumbs/met/<id>-480.jpg. Originals are never modified.
 *
 * Runtime /render/image is ~910ms; these public objects skip that transform.
 * 900px hero copies are off by default: stored originals already average ~100KB.
 *
 * Local one-off script. Uses SUPABASE_SERVICE_ROLE_KEY from the environment only.
 * Never run this in the browser. Never uses OpenAI. Does not change the database.
 *
 * Run:
 *   npm run images:thumbs
 *   npm run images:thumbs -- --dry-run
 *   npm run images:thumbs -- --include-hero
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  ARTWORK_IMAGE_BUCKET,
  ARTWORK_IMAGE_CARD_WIDTH,
  ARTWORK_IMAGE_HERO_WIDTH,
  ARTWORK_THUMB_PREFIX,
  metOriginalIdFromObjectKey,
  metThumbnailObjectKey,
} from "../lib/artwork-image.ts";
import { loadLocalEnvFiles } from "./lib/local-env.ts";

const LIST_PAGE_SIZE = 1000;
const DEFAULT_CONCURRENCY = 4;
const RETRY_ATTEMPTS = 4;
const RETRY_BASE_MS = 700;
const MAX_BYTES = 8 * 1024 * 1024;
const RENDER_QUALITY = 75;

type Counts = {
  originals: number;
  skippedExisting: number;
  generated: number;
  failed: number;
};

function parseArgs(argv: string[]): {
  dryRun: boolean;
  includeHero: boolean;
  concurrency: number;
  limit: number | null;
} {
  let dryRun = false;
  let includeHero = false;
  let concurrency = DEFAULT_CONCURRENCY;
  let limit: number | null = null;

  for (const arg of argv) {
    if (arg === "--dry-run") {
      dryRun = true;
      continue;
    }
    if (arg === "--include-hero") {
      includeHero = true;
      continue;
    }
    if (arg.startsWith("--concurrency=")) {
      const value = Number(arg.slice("--concurrency=".length));
      if (!Number.isInteger(value) || value < 1 || value > 8) {
        throw new Error("--concurrency must be an integer from 1 to 8");
      }
      concurrency = value;
      continue;
    }
    if (arg.startsWith("--limit=")) {
      const value = Number(arg.slice("--limit=".length));
      if (!Number.isInteger(value) || value < 1) {
        throw new Error("--limit must be a positive integer");
      }
      limit = value;
      continue;
    }
    throw new Error(`Unknown argument: ${arg}`);
  }

  return { dryRun, includeHero, concurrency, limit };
}

async function main(): Promise<void> {
  await loadLocalEnvFiles();

  const options = parseArgs(process.argv.slice(2));
  const supabaseUrl = requiredEnv("NEXT_PUBLIC_SUPABASE_URL").replace(/\/$/, "");
  const serviceRoleKey = requiredServiceRoleKey();
  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const originals = await listOriginalMetKeys(supabase);
  const existingThumbs = await listExistingThumbKeys(supabase);
  const widths = options.includeHero
    ? [ARTWORK_IMAGE_CARD_WIDTH, ARTWORK_IMAGE_HERO_WIDTH]
    : [ARTWORK_IMAGE_CARD_WIDTH];

  const jobs = buildJobs(originals, existingThumbs, widths, options.limit);
  const pending = jobs.filter((job) => !job.exists);
  const skipped = jobs.length - pending.length;

  console.log(`Met originals: ${originals.length}`);
  console.log(`Existing thumbnails: ${existingThumbs.size}`);
  console.log(`Widths: ${widths.join(", ")}px`);
  console.log(`Jobs: ${jobs.length} (${skipped} already present, ${pending.length} to generate)`);
  if (!options.includeHero) {
    console.log(
      "Skipping 900px hero copies (originals are already ~100KB). Pass --include-hero to generate them.",
    );
  }
  if (options.dryRun) {
    console.log("Dry run. No uploads.");
    for (const job of pending.slice(0, 20)) {
      console.log(`  would generate ${job.thumbKey} ← ${job.originalKey}`);
    }
    if (pending.length > 20) {
      console.log(`  … ${pending.length - 20} more`);
    }
    return;
  }

  if (pending.length === 0) {
    console.log("Nothing to generate.");
    return;
  }

  const counts: Counts = {
    originals: originals.length,
    skippedExisting: skipped,
    generated: 0,
    failed: 0,
  };

  let completed = 0;
  const tasks = pending.map((job) => async () => {
    const result = await generateThumbnail(supabase, supabaseUrl, job);
    completed += 1;
    if (result.status === "generated") {
      counts.generated += 1;
      console.log(
        `[${completed}/${pending.length}] generated ${job.thumbKey} (${formatBytes(result.bytes)})`,
      );
    } else if (result.status === "skipped") {
      counts.skippedExisting += 1;
      console.log(`[${completed}/${pending.length}] skipped ${job.thumbKey} (already exists)`);
    } else {
      counts.failed += 1;
      console.error(`[${completed}/${pending.length}] FAIL ${job.thumbKey}: ${result.reason}`);
    }
  });

  await runPool(tasks, options.concurrency);

  console.log("");
  console.log(`originals: ${counts.originals}`);
  console.log(`skipped existing: ${counts.skippedExisting}`);
  console.log(`generated: ${counts.generated}`);
  console.log(`failed: ${counts.failed}`);
}

type ThumbJob = {
  originalKey: string;
  thumbKey: string;
  width: number;
  exists: boolean;
};

function buildJobs(
  originals: string[],
  existingThumbs: Set<string>,
  widths: number[],
  limit: number | null,
): ThumbJob[] {
  const jobs: ThumbJob[] = [];
  const selected =
    limit === null ? originals : originals.slice(0, limit);

  for (const originalKey of selected) {
    const metId = metOriginalIdFromObjectKey(originalKey);
    if (!metId) {
      continue;
    }

    for (const width of widths) {
      const thumbKey = metThumbnailObjectKey(metId, width);
      if (!thumbKey) {
        continue;
      }
      jobs.push({
        originalKey,
        thumbKey,
        width,
        exists: existingThumbs.has(thumbKey),
      });
    }
  }

  return jobs;
}

async function generateThumbnail(
  supabase: SupabaseClient,
  supabaseUrl: string,
  job: ThumbJob,
): Promise<
  | { status: "generated"; bytes: number }
  | { status: "skipped" }
  | { status: "failed"; reason: string }
> {
  if (await objectExists(supabase, job.thumbKey)) {
    return { status: "skipped" };
  }

  const rendered = await downloadRenderedJpeg(supabaseUrl, job.originalKey, job.width);
  if (!rendered.ok) {
    return { status: "failed", reason: rendered.reason };
  }

  const uploaded = await uploadThumbnail(supabase, job.thumbKey, rendered.bytes);
  if (uploaded.status === "skipped") {
    return { status: "skipped" };
  }
  if (uploaded.status === "failed") {
    return uploaded;
  }

  return { status: "generated", bytes: rendered.bytes.byteLength };
}

async function downloadRenderedJpeg(
  supabaseUrl: string,
  originalKey: string,
  width: number,
): Promise<
  | { ok: true; bytes: Uint8Array }
  | { ok: false; reason: string }
> {
  const encoded = originalKey
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");
  const renderUrl =
    `${supabaseUrl}/storage/v1/render/image/public/${ARTWORK_IMAGE_BUCKET}/${encoded}` +
    `?width=${width}&resize=contain&quality=${RENDER_QUALITY}`;

  let lastReason = "render download failed";

  for (let attempt = 1; attempt <= RETRY_ATTEMPTS; attempt += 1) {
    try {
      const response = await fetch(renderUrl, {
        redirect: "follow",
        headers: { Accept: "image/jpeg,image/*,*/*;q=0.8" },
      });

      if (
        response.status === 408 ||
        response.status === 429 ||
        response.status >= 500
      ) {
        lastReason = `HTTP ${response.status}`;
        await sleep(RETRY_BASE_MS * attempt);
        continue;
      }

      if (!response.ok) {
        return { ok: false, reason: `HTTP ${response.status}` };
      }

      const bytes = new Uint8Array(await response.arrayBuffer());
      if (bytes.byteLength === 0) {
        return { ok: false, reason: "empty file" };
      }
      if (bytes.byteLength > MAX_BYTES) {
        return { ok: false, reason: `file too large (${bytes.byteLength} bytes)` };
      }
      if (!isJpeg(bytes)) {
        return { ok: false, reason: "render response is not JPEG" };
      }

      return { ok: true, bytes };
    } catch (error) {
      lastReason = error instanceof Error ? error.message : String(error);
      await sleep(RETRY_BASE_MS * attempt);
    }
  }

  return { ok: false, reason: lastReason };
}

async function uploadThumbnail(
  supabase: SupabaseClient,
  objectKey: string,
  bytes: Uint8Array,
): Promise<{ status: "uploaded" } | { status: "skipped" } | { status: "failed"; reason: string }> {
  if (objectKey.startsWith("met/")) {
    return { status: "failed", reason: "refusing to write into original met/ prefix" };
  }
  if (!objectKey.startsWith(`${ARTWORK_THUMB_PREFIX}/met/`)) {
    return { status: "failed", reason: `refusing unexpected thumb key ${objectKey}` };
  }

  const { error } = await supabase.storage.from(ARTWORK_IMAGE_BUCKET).upload(
    objectKey,
    bytes,
    {
      contentType: "image/jpeg",
      upsert: false,
      cacheControl: "31536000",
    },
  );

  if (error) {
    if (/already exists|duplicate|409/i.test(error.message)) {
      return { status: "skipped" };
    }
    return { status: "failed", reason: `upload failed: ${error.message}` };
  }

  return { status: "uploaded" };
}

async function listOriginalMetKeys(supabase: SupabaseClient): Promise<string[]> {
  const keys: string[] = [];
  let offset = 0;

  while (true) {
    const { data, error } = await supabase.storage
      .from(ARTWORK_IMAGE_BUCKET)
      .list("met", { limit: LIST_PAGE_SIZE, offset });

    if (error) {
      throw new Error(`Could not list ${ARTWORK_IMAGE_BUCKET}/met: ${error.message}`);
    }

    const items = data ?? [];
    for (const item of items) {
      const name = item.name?.trim();
      if (!name || name.endsWith("/") || item.id === null) {
        continue;
      }
      const objectKey = `met/${name}`;
      if (metOriginalIdFromObjectKey(objectKey)) {
        keys.push(objectKey);
      }
    }

    if (items.length < LIST_PAGE_SIZE) {
      break;
    }
    offset += items.length;
  }

  keys.sort();
  return keys;
}

async function listExistingThumbKeys(supabase: SupabaseClient): Promise<Set<string>> {
  const keys = new Set<string>();
  let offset = 0;

  while (true) {
    const { data, error } = await supabase.storage
      .from(ARTWORK_IMAGE_BUCKET)
      .list(`${ARTWORK_THUMB_PREFIX}/met`, { limit: LIST_PAGE_SIZE, offset });

    if (error) {
      const message = error.message.toLowerCase();
      if (message.includes("not found") || message.includes("does not exist")) {
        return keys;
      }
      throw new Error(
        `Could not list ${ARTWORK_IMAGE_BUCKET}/${ARTWORK_THUMB_PREFIX}/met: ${error.message}`,
      );
    }

    const items = data ?? [];
    for (const item of items) {
      const name = item.name?.trim();
      if (!name || name.endsWith("/") || item.id === null) {
        continue;
      }
      keys.add(`${ARTWORK_THUMB_PREFIX}/met/${name}`);
    }

    if (items.length < LIST_PAGE_SIZE) {
      break;
    }
    offset += items.length;
  }

  return keys;
}

async function objectExists(
  supabase: SupabaseClient,
  objectKey: string,
): Promise<boolean> {
  const { data, error } = await supabase.storage
    .from(ARTWORK_IMAGE_BUCKET)
    .exists(objectKey);
  if (error) {
    return false;
  }
  return data === true;
}

async function runPool(
  tasks: Array<() => Promise<void>>,
  concurrency: number,
): Promise<void> {
  let index = 0;
  async function worker() {
    while (index < tasks.length) {
      const current = index;
      index += 1;
      await tasks[current]?.();
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(concurrency, Math.max(tasks.length, 1)) }, () =>
      worker(),
    ),
  );
}

function isJpeg(bytes: Uint8Array): boolean {
  return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes}B`;
  }
  return `${(bytes / 1024).toFixed(1)}KB`;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing ${name}.`);
  }
  return value;
}

function requiredServiceRoleKey(): string {
  const value = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!value) {
    throw new Error(
      "Missing SUPABASE_SERVICE_ROLE_KEY. Set it in .env.local for this local script only. Never prefix it with NEXT_PUBLIC_.",
    );
  }
  if (process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY is set. Remove it so the service-role key is never exposed to the browser.",
    );
  }
  return value;
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
