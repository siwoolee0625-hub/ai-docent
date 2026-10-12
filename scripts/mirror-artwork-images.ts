/**
 * Mirrors Met public-domain artwork images into Supabase Storage.
 * AIC rows keep their official IIIF image_url and are never downloaded.
 * Local one-off script. Uses SUPABASE_SERVICE_ROLE_KEY from the environment only.
 * Never run this in the browser. Never uses OpenAI.
 *
 * Run: npm run images:mirror
 */

import { readFile } from "node:fs/promises";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseArtworkImageUrl } from "../lib/artwork-image.ts";
import {
  formatError,
  isUsableImageUrl,
  RequestThrottle,
  sleep,
} from "./lib/artwork-import.ts";

const BUCKET = "artwork-images";
const PAGE_SIZE = 200;
const LIST_PAGE_SIZE = 1000;
const MAX_BYTES = 12 * 1024 * 1024;
const REQUEST_GAP_MS = 450;
const RETRY_ATTEMPTS = 4;
const RETRY_BASE_MS = 800;
const BROWSER_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36";

type ArtworkRow = {
  id: string;
  title: string | null;
  image_url: string | null;
  external_source: string | null;
  external_id: string | null;
};

type Counts = {
  skippedAic: number;
  alreadyMirrored: number;
  newlyMirrored: number;
  failedMet: number;
};

const throttle = new RequestThrottle(REQUEST_GAP_MS);

async function main(): Promise<void> {
  await loadLocalEnvFiles();

  const supabaseUrl = requiredEnv("NEXT_PUBLIC_SUPABASE_URL");
  const serviceRoleKey = requiredServiceRoleKey();
  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  await ensurePublicBucket(supabase);

  const rows = await loadArtworkRows(supabase);
  const existingMetKeys = await listExistingMetObjectKeys(supabase);
  const counts: Counts = {
    skippedAic: 0,
    alreadyMirrored: 0,
    newlyMirrored: 0,
    failedMet: 0,
  };

  console.log(`Loaded ${rows.length} artwork rows.`);
  console.log(`Found ${existingMetKeys.size} existing Met objects in ${BUCKET}.`);

  for (const row of rows) {
    const source = row.external_source?.trim().toLowerCase() ?? "";

    if (source === "aic") {
      counts.skippedAic += 1;
      continue;
    }

    if (source !== "met") {
      logFailure(row, `unsupported external_source "${row.external_source ?? ""}"`);
      counts.failedMet += 1;
      continue;
    }

    const result = await processMetArtwork(
      supabase,
      supabaseUrl,
      row,
      existingMetKeys,
    );
    counts[result] += 1;
  }

  console.log("");
  console.log(`total rows: ${rows.length}`);
  console.log(`skipped AIC: ${counts.skippedAic}`);
  console.log(`already mirrored Met: ${counts.alreadyMirrored}`);
  console.log(`newly mirrored Met: ${counts.newlyMirrored}`);
  console.log(`failed Met: ${counts.failedMet}`);
}

async function processMetArtwork(
  supabase: SupabaseClient,
  supabaseUrl: string,
  row: ArtworkRow,
  existingMetKeys: Set<string>,
): Promise<"alreadyMirrored" | "newlyMirrored" | "failedMet"> {
  const objectKey = metStorageObjectKey(row.external_id);
  if (!objectKey) {
    logFailure(row, "missing or invalid Met external_id");
    return "failedMet";
  }

  const publicUrl = publicObjectUrl(supabaseUrl, objectKey);
  const exists =
    existingMetKeys.has(objectKey) || (await objectExists(supabase, objectKey));

  if (exists) {
    existingMetKeys.add(objectKey);
    const linked = await ensureMetImageUrl(supabase, row, publicUrl);
    return linked ? "alreadyMirrored" : "failedMet";
  }

  const sourceUrl = row.image_url?.trim() ?? "";

  if (isSupabaseArtworkImageUrl(sourceUrl) || sourceUrl.split("?")[0] === publicUrl) {
    logFailure(row, "image_url points at Storage but the object is missing");
    return "failedMet";
  }

  if (!isUsableImageUrl(sourceUrl)) {
    logFailure(row, "no http(s) image_url to download");
    return "failedMet";
  }

  const downloaded = await downloadImage(sourceUrl);
  if (!downloaded.ok) {
    logFailure(row, downloaded.reason);
    return "failedMet";
  }

  const uploaded = await uploadImage(
    supabase,
    objectKey,
    downloaded.bytes,
    downloaded.contentType,
  );
  if (!uploaded.ok) {
    logFailure(row, uploaded.reason);
    return "failedMet";
  }

  existingMetKeys.add(objectKey);

  const linked = await ensureMetImageUrl(supabase, row, publicUrl);
  if (!linked) {
    logFailure(row, "upload succeeded but image_url update failed");
    return "failedMet";
  }

  console.log(`mirrored ${objectKey} ← ${artworkLabel(row)}`);
  return "newlyMirrored";
}

async function ensureMetImageUrl(
  supabase: SupabaseClient,
  row: ArtworkRow,
  publicUrl: string,
): Promise<boolean> {
  const current = row.image_url?.trim() ?? "";
  if (current === publicUrl || current.split("?")[0] === publicUrl) {
    return true;
  }

  const updated = await updateImageUrl(supabase, row.id, publicUrl);
  if (!updated) {
    logFailure(row, "storage object exists but image_url update failed");
    return false;
  }

  row.image_url = publicUrl;
  console.log(`linked existing ${metStorageObjectKey(row.external_id)} ← ${artworkLabel(row)}`);
  return true;
}

async function loadArtworkRows(supabase: SupabaseClient): Promise<ArtworkRow[]> {
  const rows: ArtworkRow[] = [];
  let from = 0;

  while (true) {
    const to = from + PAGE_SIZE - 1;
    const { data, error } = await supabase
      .from("artworks")
      .select("id, title, image_url, external_source, external_id")
      .order("id", { ascending: true })
      .range(from, to);

    if (error) {
      throw new Error(`Failed to read artworks: ${error.message}`);
    }

    const page = (data ?? []) as ArtworkRow[];
    rows.push(...page);

    if (page.length < PAGE_SIZE) {
      break;
    }

    from += PAGE_SIZE;
  }

  return rows;
}

async function listExistingMetObjectKeys(
  supabase: SupabaseClient,
): Promise<Set<string>> {
  const keys = new Set<string>();
  let offset = 0;

  while (true) {
    const { data, error } = await supabase.storage.from(BUCKET).list("met", {
      limit: LIST_PAGE_SIZE,
      offset,
    });

    if (error) {
      throw new Error(`Could not list existing Met images: ${error.message}`);
    }

    const items = data ?? [];
    for (const item of items) {
      const name = item.name?.trim();
      if (!name || name.endsWith("/")) {
        continue;
      }
      keys.add(`met/${name}`);
    }

    if (items.length < LIST_PAGE_SIZE) {
      break;
    }

    offset += LIST_PAGE_SIZE;
  }

  return keys;
}

async function ensurePublicBucket(supabase: SupabaseClient): Promise<void> {
  const { data: buckets, error: listError } = await supabase.storage.listBuckets();
  if (listError) {
    throw new Error(`Could not list storage buckets: ${listError.message}`);
  }

  const existing = buckets?.find((bucket) => bucket.name === BUCKET);
  if (existing) {
    if (!existing.public) {
      const { error } = await supabase.storage.updateBucket(BUCKET, {
        public: true,
        fileSizeLimit: `${MAX_BYTES}`,
        allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"],
      });
      if (error) {
        throw new Error(`Could not mark ${BUCKET} public: ${error.message}`);
      }
    }
    return;
  }

  const { error } = await supabase.storage.createBucket(BUCKET, {
    public: true,
    fileSizeLimit: `${MAX_BYTES}`,
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"],
  });

  if (error) {
    throw new Error(
      `Could not create bucket ${BUCKET}: ${error.message}. Create a public bucket named "${BUCKET}" in the Supabase dashboard, then rerun.`,
    );
  }

  console.log(`Created public storage bucket: ${BUCKET}`);
}

async function objectExists(
  supabase: SupabaseClient,
  objectKey: string,
): Promise<boolean> {
  const { data, error } = await supabase.storage.from(BUCKET).exists(objectKey);
  if (error) {
    return false;
  }
  return data === true;
}

async function downloadImage(
  url: string,
): Promise<
  | { ok: true; bytes: Uint8Array; contentType: string }
  | { ok: false; reason: string }
> {
  let lastReason = "download failed";

  for (let attempt = 1; attempt <= RETRY_ATTEMPTS; attempt += 1) {
    try {
      await throttle.wait();

      const response = await fetch(url, {
        redirect: "follow",
        referrerPolicy: "no-referrer",
        headers: {
          Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
          "User-Agent": BROWSER_USER_AGENT,
        },
      });

      if (
        response.status === 403 ||
        response.status === 408 ||
        response.status === 429 ||
        response.status >= 500
      ) {
        lastReason = `HTTP ${response.status}`;
        await sleep(RETRY_BASE_MS * attempt * (response.status === 403 ? 3 : 1));
        continue;
      }

      if (!response.ok) {
        return { ok: false, reason: `HTTP ${response.status}` };
      }

      const buffer = new Uint8Array(await response.arrayBuffer());
      if (buffer.byteLength === 0) {
        return { ok: false, reason: "empty file" };
      }
      if (buffer.byteLength > MAX_BYTES) {
        return { ok: false, reason: `file too large (${buffer.byteLength} bytes)` };
      }

      const sniffed = sniffImage(buffer, response.headers.get("content-type"));
      if (!sniffed) {
        return { ok: false, reason: "response is not a valid image" };
      }

      return { ok: true, bytes: buffer, contentType: sniffed };
    } catch (error) {
      lastReason = formatError(error);
      await sleep(RETRY_BASE_MS * attempt);
    }
  }

  return { ok: false, reason: lastReason };
}

async function uploadImage(
  supabase: SupabaseClient,
  objectKey: string,
  bytes: Uint8Array,
  contentType: string,
): Promise<{ ok: true } | { ok: false; reason: string }> {
  const { error } = await supabase.storage.from(BUCKET).upload(objectKey, bytes, {
    contentType,
    upsert: true,
    cacheControl: "31536000",
  });

  if (error) {
    return { ok: false, reason: `upload failed: ${error.message}` };
  }

  return { ok: true };
}

async function updateImageUrl(
  supabase: SupabaseClient,
  id: string,
  imageUrl: string,
): Promise<boolean> {
  const { error } = await supabase
    .from("artworks")
    .update({ image_url: imageUrl })
    .eq("id", id);

  return !error;
}

function sniffImage(
  bytes: Uint8Array,
  headerType: string | null,
): string | null {
  if (looksLikeHtml(bytes)) {
    return null;
  }

  const magicType = magicImageType(bytes);
  if (!magicType) {
    return null;
  }

  const declared = headerType?.split(";")[0]?.trim().toLowerCase() ?? "";
  if (
    declared &&
    declared !== "application/octet-stream" &&
    declared !== "binary/octet-stream" &&
    !declared.startsWith("image/")
  ) {
    return null;
  }

  return magicType;
}

function magicImageType(bytes: Uint8Array): string | null {
  if (bytes.length < 12) {
    return null;
  }

  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }

  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return "image/png";
  }

  if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) {
    return "image/gif";
  }

  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }

  return null;
}

function looksLikeHtml(bytes: Uint8Array): boolean {
  const prefix = new TextDecoder("utf-8", { fatal: false })
    .decode(bytes.slice(0, 80))
    .trimStart()
    .toLowerCase();
  return (
    prefix.startsWith("<!doctype html") ||
    prefix.startsWith("<html") ||
    prefix.startsWith("<head") ||
    prefix.startsWith("<?xml")
  );
}

function metStorageObjectKey(externalId: string | null): string | null {
  const normalizedId = externalId?.trim() ?? "";
  if (!/^[a-zA-Z0-9._-]+$/.test(normalizedId)) {
    return null;
  }
  return `met/${normalizedId}.jpg`;
}

function publicObjectUrl(supabaseUrl: string, objectKey: string): string {
  const encoded = objectKey
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");
  return `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/${BUCKET}/${encoded}`;
}

function artworkLabel(row: ArtworkRow): string {
  const title = row.title?.trim() || "(untitled)";
  return `${row.id} · ${title}`;
}

function logFailure(row: ArtworkRow, reason: string): void {
  console.error(`FAIL ${artworkLabel(row)}: ${reason}`);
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

async function loadLocalEnvFiles(): Promise<void> {
  const files = [".env.local", ".env"];
  for (const file of files) {
    const absolute = path.join(process.cwd(), file);
    let text: string;
    try {
      text = await readFile(absolute, "utf8");
    } catch (error) {
      if (isNotFound(error)) {
        continue;
      }
      throw error;
    }
    applyEnvText(text);
  }
}

function applyEnvText(text: string): void {
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) {
      continue;
    }

    const eq = line.indexOf("=");
    if (eq <= 0) {
      continue;
    }

    const key = line.slice(0, eq).trim();
    if (!key || Object.prototype.hasOwnProperty.call(process.env, key)) {
      continue;
    }

    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    process.env[key] = value;
  }
}

function isNotFound(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "ENOENT"
  );
}

main().catch((error) => {
  console.error(formatError(error));
  process.exitCode = 1;
});
