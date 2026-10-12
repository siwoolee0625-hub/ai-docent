/**
 * Audits artwork image URLs and Supabase Storage links.
 * Does not write to the database. Prints a report and may write
 * supabase/repair-artwork-image-urls.sql for safe URL repairs only.
 *
 * Run: node --experimental-strip-types scripts/audit-artwork-images.ts
 */

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  artworkImageHostKind,
  artworkImageSrcChain,
  canonicalArtworkImageUrl,
  isSupabaseArtworkImageUrl,
  isUsableArtworkImageUrl,
  metStorageObjectKey,
  preferredArtworkImageSrc,
  resizeArtworkImageUrl,
  supabaseArtworkObjectKey,
} from "../lib/artwork-image.ts";
import { loadLocalEnvFiles } from "./lib/local-env.ts";

const BUCKET = "artwork-images";
const PAGE_SIZE = 200;
const LIST_PAGE_SIZE = 1000;
const PROBE_TIMEOUT_MS = 12_000;
const PROBE_CONCURRENCY = 8;
const BROWSER_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36";

type ArtworkRow = {
  id: string;
  title: string | null;
  image_url: string | null;
  external_source: string | null;
  external_id: string | null;
  image_license: string | null;
  is_public_domain: boolean | null;
};

type ProbeResult = {
  ok: boolean;
  ms: number;
  status: number;
  contentType: string | null;
};

type FailureClass =
  | "working"
  | "optimized_fails_original_works"
  | "both_fail"
  | "image_url_missing"
  | "rights_unusable"
  | "storage_wrong_url";

type ClassifiedRow = {
  id: string;
  title: string;
  source: string;
  hostKind: string;
  class: FailureClass;
  imageUrl: string | null;
  note: string;
};

type TimingBucket = {
  count: number;
  totalMs: number;
  maxMs: number;
  fail: number;
};

const probeCache = new Map<string, ProbeResult>();

async function main(): Promise<void> {
  await loadLocalEnvFiles();

  const supabaseUrl = requiredEnv("NEXT_PUBLIC_SUPABASE_URL");
  const publishableKey = requiredEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";

  const readClient = createClient(supabaseUrl, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const storageClient = serviceRoleKey
    ? createClient(supabaseUrl, serviceRoleKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;

  const rows = await loadArtworkRows(readClient);
  const storageKeys = storageClient
    ? await listStorageKeys(storageClient)
    : new Set<string>();

  console.log(`Loaded ${rows.length} artwork rows.`);
  if (storageClient) {
    console.log(`Listed ${storageKeys.size} files in ${BUCKET}.`);
  } else {
    console.log("SUPABASE_SERVICE_ROLE_KEY missing — skipped Storage listing.");
  }

  const classified: ClassifiedRow[] = [];
  const timings = new Map<string, TimingBucket>();
  const repairs: string[] = [];
  const mirrorCandidates: ClassifiedRow[] = [];
  let transformOk = 0;
  let transformFailOriginalOk = 0;
  let transformBothFail = 0;
  let transformSamples = 0;

  const tasks = rows.map((row) => async () => {
    const result = await classifyRow(row, supabaseUrl, storageKeys, timings);
    classified.push(result.classified);
    repairs.push(...result.repairs);
    if (result.mirrorCandidate) {
      mirrorCandidates.push(result.classified);
    }
    transformOk += result.transform.ok;
    transformFailOriginalOk += result.transform.failOriginalOk;
    transformBothFail += result.transform.bothFail;
    transformSamples += result.transform.sampled;
  });

  await runPool(tasks, PROBE_CONCURRENCY);

  const byClass = countBy(classified, (row) => row.class);
  const broken = classified.filter((row) => row.class !== "working");
  const brokenBySource = countBy(broken, (row) => row.source);
  const brokenByHost = countBy(broken, (row) => row.hostKind);
  const slowest = [...timings.entries()]
    .filter(([, bucket]) => bucket.count > 0)
    .sort((a, b) => average(b[1]) - average(a[1]));

  console.log("\n=== Image audit ===");
  console.log(`total checked: ${classified.length}`);
  console.log(`broken/missing: ${broken.length}`);
  console.log("by class:");
  for (const [key, count] of Object.entries(byClass)) {
    console.log(`  ${key}: ${count}`);
  }
  console.log("broken by external_source:");
  for (const [key, count] of Object.entries(brokenBySource)) {
    console.log(`  ${key}: ${count}`);
  }
  console.log("broken by image host:");
  for (const [key, count] of Object.entries(brokenByHost)) {
    console.log(`  ${key}: ${count}`);
  }
  console.log("source latency (successful probes, avg ms):");
  for (const [kind, bucket] of slowest) {
    console.log(
      `  ${kind}: avg ${Math.round(average(bucket))}ms max ${bucket.maxMs}ms ok ${bucket.count} fail ${bucket.fail}`,
    );
  }
  console.log(
    `480px transforms sampled: ${transformSamples} working ${transformOk} optimized-fail-original-ok ${transformFailOriginalOk} both-fail ${transformBothFail}`,
  );

  printFailures("optimized URL fails but original works", classified, "optimized_fails_original_works");
  printFailures("both fail", classified, "both_fail");
  printFailures("image_url missing", classified, "image_url_missing");
  printFailures("intentionally unusable because of rights", classified, "rights_unusable");
  printFailures("Storage exists but DB points to wrong URL", classified, "storage_wrong_url");

  const referencedKeys = new Set<string>();
  for (const row of rows) {
    const key = supabaseArtworkObjectKey(row.image_url) ?? metStorageObjectKey(row.external_id);
    if (key) {
      referencedKeys.add(key);
    }
  }
  const orphans = [...storageKeys].filter((key) => !referencedKeys.has(key));
  if (orphans.length > 0) {
    console.log(`\nOrphaned Storage files: ${orphans.length}`);
    for (const key of orphans.slice(0, 30)) {
      console.log(`  ${key}`);
    }
    if (orphans.length > 30) {
      console.log(`  … ${orphans.length - 30} more`);
    }
  }

  console.log(`\nSafe mirroring candidates (public-domain/reusable, not yet in Storage): ${mirrorCandidates.length}`);
  for (const row of mirrorCandidates.slice(0, 40)) {
    console.log(`  ${row.id} · ${row.title} · ${row.source} · ${row.hostKind}`);
  }
  if (mirrorCandidates.length > 40) {
    console.log(`  … ${mirrorCandidates.length - 40} more`);
  }

  const sqlPath = await writeRepairSql(repairs, orphans);
  if (sqlPath) {
    console.log(`\nRepair SQL written to ${sqlPath} (${repairs.length} updates). Not executed.`);
  } else {
    console.log("\nNo safe Storage URL repairs to generate.");
  }

  console.log(`\nSlowest source: ${slowest[0]?.[0] ?? "n/a"}`);
}

async function classifyRow(
  row: ArtworkRow,
  supabaseUrl: string,
  storageKeys: Set<string>,
  timings: Map<string, TimingBucket>,
): Promise<{
  classified: ClassifiedRow;
  repairs: string[];
  mirrorCandidate: boolean;
  transform: {
    sampled: number;
    ok: number;
    failOriginalOk: number;
    bothFail: number;
  };
}> {
  const title = row.title?.trim() || "(untitled)";
  const source = row.external_source?.trim().toLowerCase() || "unknown";
  const hostKind = artworkImageHostKind(row.image_url) ?? "none";
  const expectedMetKey =
    source === "met" ? metStorageObjectKey(row.external_id) : null;
  const dbKey = supabaseArtworkObjectKey(row.image_url);
  const storageHit =
    (dbKey && storageKeys.has(dbKey)) ||
    (expectedMetKey && storageKeys.has(expectedMetKey))
      ? (dbKey && storageKeys.has(dbKey) ? dbKey : expectedMetKey)
      : null;

  const rightsBlocked = isRightsBlocked(row);
  const usable = isUsableArtworkImageUrl(row.image_url);
  const repairs: string[] = [];

  if (storageHit && (!dbKey || dbKey !== storageHit)) {
    const publicUrl = publicObjectUrl(supabaseUrl, storageHit);
    if (row.image_url?.trim() !== publicUrl) {
      repairs.push(updateSql(row.id, publicUrl, `${title} → ${storageHit}`));
    }
    return {
      classified: {
        id: row.id,
        title,
        source,
        hostKind,
        class: "storage_wrong_url",
        imageUrl: row.image_url,
        note: `Storage has ${storageHit}; DB points at ${row.image_url ?? "null"}`,
      },
      repairs,
      mirrorCandidate: false,
      transform: emptyTransform(),
    };
  }

  if (dbKey && row.image_url && isSupabaseArtworkImageUrl(row.image_url)) {
    const canonical = canonicalArtworkImageUrl(row.image_url);
    if (canonical !== row.image_url.trim()) {
      repairs.push(updateSql(row.id, canonical, `${title} strip render URL`));
    }
  }

  if (!row.image_url?.trim()) {
    return {
      classified: {
        id: row.id,
        title,
        source,
        hostKind: "none",
        class: rightsBlocked ? "rights_unusable" : "image_url_missing",
        imageUrl: null,
        note: rightsBlocked ? "no image stored because of rights" : "image_url is null",
      },
      repairs,
      mirrorCandidate: false,
      transform: emptyTransform(),
    };
  }

  if (!usable) {
    return {
      classified: {
        id: row.id,
        title,
        source,
        hostKind,
        class: rightsBlocked ? "rights_unusable" : "both_fail",
        imageUrl: row.image_url,
        note: rightsBlocked
          ? "collection page / non-image URL; rights prevent reuse"
          : "image_url is not a usable image URL",
      },
      repairs,
      mirrorCandidate: false,
      transform: emptyTransform(),
    };
  }

  const original = preferredArtworkImageSrc(row.image_url) ?? row.image_url;
  const optimized = resizeArtworkImageUrl(original, "card");
  const chain = artworkImageSrcChain(row.image_url, "card");
  const optimizedProbe = await probe(optimized, hostKind, timings);
  let originalProbe: ProbeResult | null = null;
  if (!optimizedProbe.ok && original !== optimized) {
    originalProbe = await probe(original, hostKind, timings);
  }

  const transform = {
    sampled: original !== optimized ? 1 : 0,
    ok: optimizedProbe.ok ? 1 : 0,
    failOriginalOk: !optimizedProbe.ok && originalProbe?.ok ? 1 : 0,
    bothFail: !optimizedProbe.ok && (!originalProbe || !originalProbe.ok) ? 1 : 0,
  };

  if (optimizedProbe.ok || originalProbe?.ok) {
    const failureClass: FailureClass =
      optimizedProbe.ok ? "working" : "optimized_fails_original_works";
    return {
      classified: {
        id: row.id,
        title,
        source,
        hostKind,
        class: failureClass,
        imageUrl: row.image_url,
        note: failureClass === "working"
          ? `chain ${chain.length}`
          : "optimized failed; original worked",
      },
      repairs,
      mirrorCandidate: canMirror(row, hostKind, dbKey),
      transform,
    };
  }

  let alternativeOk = false;
  for (const candidate of chain.slice(2)) {
    const probed = await probe(candidate, hostKind, timings);
    if (probed.ok) {
      alternativeOk = true;
      break;
    }
  }

  return {
    classified: {
      id: row.id,
      title,
      source,
      hostKind,
      class: alternativeOk ? "optimized_fails_original_works" : "both_fail",
      imageUrl: row.image_url,
      note: alternativeOk
        ? "optimized and original failed; alternative worked"
        : `both failed (${optimizedProbe.status}/${originalProbe?.status ?? "-"})`,
    },
    repairs,
    mirrorCandidate: false,
    transform,
  };
}

function canMirror(
  row: ArtworkRow,
  hostKind: string,
  dbKey: string | null,
): boolean {
  if (dbKey) {
    return false;
  }
  if (row.is_public_domain !== true) {
    return false;
  }
  if (isRightsBlocked(row)) {
    return false;
  }
  const source = row.external_source?.trim().toLowerCase() ?? "";
  if (source === "aic") {
    return false;
  }
  if (source === "mmca") {
    return false;
  }
  return hostKind === "wikimedia" || hostKind === "met" || source === "met";
}

function isRightsBlocked(row: ArtworkRow): boolean {
  if (row.is_public_domain === false) {
    return true;
  }
  const license = row.image_license?.toLowerCase() ?? "";
  return (
    /not stored|metadata only|copyright|무단|fair use|non-free|no verified free/.test(
      license,
    )
  );
}

async function probe(
  url: string,
  hostKind: string,
  timings: Map<string, TimingBucket>,
): Promise<ProbeResult> {
  const cached = probeCache.get(url);
  if (cached) {
    return cached;
  }

  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);
  let result: ProbeResult = {
    ok: false,
    ms: 0,
    status: 0,
    contentType: null,
  };

  try {
    const response = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      referrerPolicy: "no-referrer",
      headers: {
        Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
        "User-Agent": BROWSER_USER_AGENT,
      },
    });
    const contentType = response.headers.get("content-type");
    const prefix = await readPrefix(response, 80);
    const looksHtml =
      looksLikeHtml(prefix) || (contentType?.toLowerCase().includes("text/html") ?? false);
    const looksImage =
      isImageMagic(prefix) || (contentType?.toLowerCase().startsWith("image/") ?? false);
    result = {
      ok: response.ok && looksImage && !looksHtml,
      ms: Date.now() - started,
      status: response.status,
      contentType,
    };
    await response.body?.cancel().catch(() => undefined);
  } catch {
    result = {
      ok: false,
      ms: Date.now() - started,
      status: 0,
      contentType: null,
    };
  } finally {
    clearTimeout(timer);
  }

  probeCache.set(url, result);
  recordTiming(timings, hostKind, result);
  return result;
}

async function readPrefix(
  response: Response,
  maxBytes: number,
): Promise<Uint8Array> {
  const reader = response.body?.getReader();
  if (!reader) {
    return new Uint8Array();
  }

  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (total < maxBytes) {
      const { done, value } = await reader.read();
      if (done || !value) {
        break;
      }
      chunks.push(value);
      total += value.byteLength;
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }

  const out = new Uint8Array(Math.min(total, maxBytes));
  let offset = 0;
  for (const chunk of chunks) {
    const slice = chunk.subarray(0, out.length - offset);
    out.set(slice, offset);
    offset += slice.byteLength;
    if (offset >= out.length) {
      break;
    }
  }
  return out;
}

function isImageMagic(bytes: Uint8Array): boolean {
  if (bytes.length < 12) {
    return false;
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return true;
  }
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return true;
  }
  if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) {
    return true;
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
    return true;
  }
  return false;
}

function looksLikeHtml(bytes: Uint8Array): boolean {
  const prefix = new TextDecoder("utf-8", { fatal: false })
    .decode(bytes)
    .trimStart()
    .toLowerCase();
  return (
    prefix.startsWith("<!doctype html") ||
    prefix.startsWith("<html") ||
    prefix.startsWith("<head") ||
    prefix.startsWith("<?xml")
  );
}

function recordTiming(
  timings: Map<string, TimingBucket>,
  hostKind: string,
  result: ProbeResult,
): void {
  const bucket = timings.get(hostKind) ?? {
    count: 0,
    totalMs: 0,
    maxMs: 0,
    fail: 0,
  };
  if (result.ok) {
    bucket.count += 1;
    bucket.totalMs += result.ms;
    bucket.maxMs = Math.max(bucket.maxMs, result.ms);
  } else {
    bucket.fail += 1;
  }
  timings.set(hostKind, bucket);
}

async function loadArtworkRows(supabase: SupabaseClient): Promise<ArtworkRow[]> {
  const rows: ArtworkRow[] = [];
  let from = 0;

  while (true) {
    const to = from + PAGE_SIZE - 1;
    const { data, error } = await supabase
      .from("artworks")
      .select(
        "id, title, image_url, external_source, external_id, image_license, is_public_domain",
      )
      .order("id", { ascending: true })
      .range(from, to);

    if (error) {
      const fallback = await supabase
        .from("artworks")
        .select("id, title, image_url, external_source, external_id, is_public_domain")
        .order("id", { ascending: true })
        .range(from, to);
      if (fallback.error) {
        throw new Error(`Failed to read artworks: ${error.message}`);
      }
      const page = (fallback.data ?? []) as ArtworkRow[];
      rows.push(...page);
      if (page.length < PAGE_SIZE) {
        break;
      }
      from += PAGE_SIZE;
      continue;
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

async function listStorageKeys(supabase: SupabaseClient): Promise<Set<string>> {
  const keys = new Set<string>();
  await listPrefix(supabase, "", keys);
  return keys;
}

async function listPrefix(
  supabase: SupabaseClient,
  prefix: string,
  keys: Set<string>,
): Promise<void> {
  let offset = 0;
  while (true) {
    const { data, error } = await supabase.storage.from(BUCKET).list(prefix || undefined, {
      limit: LIST_PAGE_SIZE,
      offset,
    });
    if (error) {
      throw new Error(`Could not list ${BUCKET}/${prefix}: ${error.message}`);
    }
    const items = data ?? [];
    for (const item of items) {
      const name = item.name?.trim();
      if (!name || name.endsWith("/")) {
        continue;
      }
      const full = prefix ? `${prefix}/${name}` : name;
      const isFolder = item.id === null && !item.metadata;
      if (isFolder) {
        await listPrefix(supabase, full, keys);
      } else {
        keys.add(full);
      }
    }
    if (items.length < LIST_PAGE_SIZE) {
      break;
    }
    offset += LIST_PAGE_SIZE;
  }
}

async function writeRepairSql(repairs: string[], orphans: string[]): Promise<string | null> {
  if (repairs.length === 0) {
    return null;
  }

  const lines = [
    "-- Safe artwork image_url repairs.",
    "-- Generated by scripts/audit-artwork-images.ts",
    "-- Review before running. This file is not executed automatically.",
    "-- Only updates image_url to already-uploaded public Storage objects",
    "-- or strips /render/image query transforms back to object URLs.",
    "",
    "BEGIN;",
    "",
    ...repairs,
    "",
    "COMMIT;",
    "",
  ];

  if (orphans.length > 0) {
    lines.push("-- Orphaned storage objects (not deleted):");
    for (const key of orphans) {
      lines.push(`-- ${key}`);
    }
    lines.push("");
  }

  const outputPath = path.join(process.cwd(), "supabase", "repair-artwork-image-urls.sql");
  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, lines.join("\n"), "utf8");
  return outputPath;
}

function updateSql(id: string, imageUrl: string, comment: string): string {
  return `-- ${comment}\nUPDATE public.artworks SET image_url = ${sqlString(imageUrl)} WHERE id = ${sqlString(id)} AND image_url IS DISTINCT FROM ${sqlString(imageUrl)};`;
}

function sqlString(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

function publicObjectUrl(supabaseUrl: string, objectKey: string): string {
  const encoded = objectKey
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");
  return `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/${BUCKET}/${encoded}`;
}

function printFailures(
  heading: string,
  rows: ClassifiedRow[],
  failureClass: FailureClass,
): void {
  const matches = rows.filter((row) => row.class === failureClass);
  console.log(`\n${heading}: ${matches.length}`);
  for (const row of matches.slice(0, 40)) {
    console.log(`  ${row.id} · ${row.title} · ${row.source} · ${row.note}`);
  }
  if (matches.length > 40) {
    console.log(`  … ${matches.length - 40} more`);
  }
}

function countBy<T>(rows: T[], key: (row: T) => string): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const row of rows) {
    const value = key(row) || "unknown";
    counts[value] = (counts[value] ?? 0) + 1;
  }
  return counts;
}

function average(bucket: TimingBucket): number {
  return bucket.count === 0 ? 0 : bucket.totalMs / bucket.count;
}

function emptyTransform() {
  return { sampled: 0, ok: 0, failOriginalOk: 0, bothFail: 0 };
}

async function runPool(tasks: Array<() => Promise<void>>, concurrency: number): Promise<void> {
  let index = 0;
  async function worker() {
    while (index < tasks.length) {
      const current = index;
      index += 1;
      await tasks[current]?.();
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, tasks.length) }, () => worker()));
}

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing ${name}.`);
  }
  return value;
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
