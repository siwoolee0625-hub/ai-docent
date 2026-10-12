/**
 * Artwork catalog cleanup audit.
 * Generates reviewable SQL and reports. Never writes to Supabase.
 *
 * Run: npm run catalog:cleanup-audit
 */

import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { UNRESOLVED_IMAGELESS_ARTWORK_IDS as PREVIOUS_UNRESOLVED } from "../data/unresolved-imageless-artwork-ids.ts";
import {
  artworkImageHostKind,
  getArtworkImageUrls,
  isArtworkCardPreviewSrc,
  isUsableArtworkImageUrl,
  preferredArtworkImageSrc,
  verifiedArtworkImageFallback,
} from "../lib/artwork-image.ts";
import { hasHangul } from "../lib/localized-text.ts";
import {
  fetchJson,
  sqlLiteral,
  USER_AGENT,
  writeSeedFile,
  RequestThrottle,
} from "./lib/artwork-import.ts";
import {
  classifyKoreanProse,
  hasLeftoverCasualEnding,
  hasLeftoverEnglish,
  isContentPreserving,
  toFormalKorean,
  type KoreanProseAudit,
  type KoreanProseIssue,
} from "./lib/korean-prose-style.ts";
import { loadLocalEnvFiles } from "./lib/local-env.ts";
import { xmlFirst, xmlItems } from "./lib/korean-xml.ts";

const PAGE_SIZE = 200;
const PROBE_TIMEOUT_MS = 8_000;
const PROBE_CONCURRENCY = 10;
const OPENAI_URL = "https://api.openai.com/v1/chat/completions";
const OPENAI_MODEL = "gpt-4o-mini";
const OPENAI_GAP_MS = 350;
const COMMONS_API = "https://commons.wikimedia.org/w/api.php";
const CHA_IMAGE_URL = "https://www.khs.go.kr/cha/SearchImageOpenapi.do";
const CACHE_PATH = "data/artwork-description-style-cache.json";
const GENERIC_TITLES = new Set([
  "landscape",
  "portrait",
  "self portrait",
  "still life",
  "untitled",
  "study",
  "sketch",
]);

type ArtworkRow = {
  id: string;
  external_source: string | null;
  external_id: string | null;
  title: string;
  title_ko: string | null;
  artist: string | null;
  artist_ko: string | null;
  year_text: string | null;
  movement: string | null;
  period: string | null;
  medium: string | null;
  museum: string | null;
  country: string | null;
  short_description: string | null;
  short_description_ko: string | null;
  historical_context: string | null;
  historical_context_ko: string | null;
  image_url: string | null;
  source_url: string | null;
  image_license: string | null;
  is_public_domain: boolean | null;
};

type ArtistRow = {
  id: string;
  canonical_name: string | null;
  name_ko: string | null;
  short_bio: string | null;
  short_bio_ko: string | null;
  source_url: string | null;
};

type SourceRow = {
  artwork_id: string;
  source_name: string | null;
  source_url: string | null;
};

type FieldAudit = {
  entityId: string;
  field: "short_description_ko" | "historical_context_ko" | "short_bio_ko";
  original: string;
  proposed: string;
  style: KoreanProseAudit["style"];
  issues: KoreanProseIssue[];
  changed: boolean;
  method: "unchanged" | "deterministic";
  needsManualReview: boolean;
};

type ImageClass =
  | "valid_working"
  | "missing"
  | "broken"
  | "non_image"
  | "fallback_working"
  | "inconclusive";

type ImageAudit = {
  id: string;
  title: string;
  source: string;
  image_url: string | null;
  imageClass: ImageClass;
  hostKind: string;
  usablePattern: boolean;
  fallbackWorking: boolean;
  probeOk: boolean;
  probeDetail: string;
  recoveredUrl: string | null;
  recoveredLicense: string | null;
  recoverySource: string | null;
  unresolved: boolean;
};

type CacheFile = {
  model: string;
  entries: Record<string, { koreanOverview: string; koreanBackground: string; koreanBio?: string }>;
};

const probeCache = new Map<string, { ok: boolean; status: number; contentType: string | null; detail: string }>();
const openaiThrottle = new RequestThrottle(OPENAI_GAP_MS);
const commonsThrottle = new RequestThrottle(900);
const museumThrottle = new RequestThrottle(280);

async function main(): Promise<void> {
  await loadLocalEnvFiles();
  const supabase = createClient(
    requiredEnv("NEXT_PUBLIC_SUPABASE_URL"),
    requiredEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  const artworks = await loadArtworks(supabase);
  const artists = await loadArtists(supabase);

  console.log(`Loaded ${artworks.length} artworks, ${artists.length} artist profiles.`);

  const descriptionAudits = auditDescriptions(artworks, artists);
  printDescriptionAudit(descriptionAudits);

  const previousImages = await loadPreviousImageAudit();
  const imageAudits = reclassifyImages(artworks, previousImages);
  printImageAudit(imageAudits);

  const unresolved = imageAudits.filter((row) => row.unresolved);
  await writeOutputs({
    artworks,
    artists,
    descriptionAudits,
    imageAudits,
    unresolved,
    usedOpenAi: false,
  });
}

function auditDescriptions(artworks: ArtworkRow[], artists: ArtistRow[]): FieldAudit[] {
  const audits: FieldAudit[] = [];
  for (const row of artworks) {
    audits.push(
      auditField(
        row.id,
        "short_description_ko",
        row.short_description_ko,
        "overview",
        row.historical_context_ko,
      ),
    );
    audits.push(
      auditField(
        row.id,
        "historical_context_ko",
        row.historical_context_ko,
        "background",
        row.short_description_ko,
      ),
    );
  }
  for (const row of artists) {
    audits.push(auditField(row.id, "short_bio_ko", row.short_bio_ko, "bio"));
  }
  return audits.filter((item) => item.original.length > 0 || item.changed);
}

function auditField(
  entityId: string,
  field: FieldAudit["field"],
  original: string | null,
  _role?: "overview" | "background" | "bio",
  _counterpart?: string | null,
): FieldAudit {
  const text = original?.trim() ?? "";
  const classified = classifyKoreanProse(text);
  if (!text || classified.style === "english") {
    return {
      entityId,
      field,
      original: text,
      proposed: text,
      style: classified.style,
      issues: classified.issues,
      changed: false,
      method: "unchanged",
      needsManualReview: false,
    };
  }

  let proposed = text;
  let method: FieldAudit["method"] = "unchanged";
  if (classified.needsNormalization) {
    const converted = toFormalKorean(text);
    if (converted !== text && isContentPreserving(text, converted)) {
      proposed = converted;
      method = "deterministic";
    }
  }

  const after = classifyKoreanProse(proposed);
  const needsManualReview =
    hasLeftoverCasualEnding(proposed) ||
    hasLeftoverEnglish(proposed) ||
    (classified.needsNormalization && proposed === text) ||
    after.issues.includes("leftover_casual_ending") ||
    after.issues.includes("leftover_english");

  return {
    entityId,
    field,
    original: text,
    proposed,
    style: classified.style,
    issues: classified.issues,
    changed: proposed !== text,
    method,
    needsManualReview,
  };
}

function printDescriptionAudit(audits: FieldAudit[]): void {
  const korean = audits.filter((item) => item.original && hasHangul(item.original));
  const byStyle: Record<string, number> = {};
  for (const item of korean) {
    byStyle[item.style] = (byStyle[item.style] ?? 0) + 1;
  }
  console.log("\n=== Korean prose audit ===");
  console.log(`Korean fields with text: ${korean.length}`);
  console.log(`Proposed for normalization: ${korean.filter((item) => item.changed).length}`);
  console.log(`Still needing manual review: ${korean.filter((item) => item.needsManualReview).length}`);
  console.log("by style:");
  for (const [style, count] of Object.entries(byStyle)) {
    console.log(`  ${style}: ${count}`);
  }
}

function reclassifyImages(
  artworks: ArtworkRow[],
  previousById: Map<string, ImageAudit>,
): ImageAudit[] {
  console.log(
    `\nReclassifying ${artworks.length} artwork images from the previous audit, Commons/runtime fallbacks, and stored URLs. Not probing AIC.`,
  );
  return artworks.map((row) => classifyImageOffline(row, previousById.get(row.id)));
}

function classifyImageOffline(row: ArtworkRow, previous?: ImageAudit): ImageAudit {
  const urls = getArtworkImageUrls(row, "card");
  const reusableCandidates = urls.candidates.filter((item) => !isArtworkCardPreviewSrc(item.url));
  const commons = verifiedArtworkImageFallback(row);
  const usablePattern = isUsableArtworkImageUrl(row.image_url);
  const hostKind = artworkImageHostKind(row.image_url) ?? "none";
  const recoveredUrl =
    previous?.recoveredUrl && isUsableArtworkImageUrl(previous.recoveredUrl)
      ? previous.recoveredUrl.split("?")[0] ?? previous.recoveredUrl
      : null;
  const previousDetail = previous?.probeDetail ?? "not probed in this run";
  const positiveDead = isPositiveBrokenProbe(previousDetail);
  const inconclusive = isInconclusiveProbe(previousDetail, row.image_url);
  const hasReusableFallback = Boolean(commons) || Boolean(recoveredUrl);
  const hasReusableExisting =
    reusableCandidates.length > 0 || (usablePattern && !positiveDead);

  const base: ImageAudit = {
    id: row.id,
    title: row.title?.trim() || "(untitled)",
    source: row.external_source?.trim().toLowerCase() || "unknown",
    image_url: row.image_url,
    imageClass: "missing",
    hostKind,
    usablePattern,
    fallbackWorking: Boolean(commons),
    probeOk: previous?.probeOk === true && !inconclusive && !positiveDead,
    probeDetail: previousDetail,
    recoveredUrl,
    recoveredLicense: recoveredUrl ? previous?.recoveredLicense ?? null : null,
    recoverySource: recoveredUrl ? previous?.recoverySource ?? null : null,
    unresolved: false,
  };

  if (hasReusableFallback) {
    return {
      ...base,
      imageClass: "fallback_working",
      fallbackWorking: true,
      probeOk: true,
      probeDetail: commons
        ? `verified Commons/runtime fallback ${commons}`
        : `previous recovery ${recoveredUrl}`,
      unresolved: false,
    };
  }

  if (hasReusableExisting) {
    return {
      ...base,
      imageClass: inconclusive ? "inconclusive" : previous?.probeOk ? "valid_working" : "valid_working",
      probeDetail: inconclusive
        ? `inconclusive probe kept as usable existing image: ${previousDetail}`
        : previous?.probeOk
          ? previousDetail
          : "usable existing image URL; not treated as broken",
      unresolved: false,
    };
  }

  if (!row.image_url?.trim() && reusableCandidates.length === 0) {
    return {
      ...base,
      imageClass: "missing",
      probeDetail: "image_url is null/empty and no Commons/runtime fallback",
      unresolved: true,
    };
  }

  if (row.image_url?.trim() && !usablePattern && !hasReusableFallback) {
    return {
      ...base,
      imageClass: "non_image",
      probeDetail: "image_url is not a renderable image URL and no fallback",
      unresolved: true,
    };
  }

  if (positiveDead && !hasReusableFallback && !hasReusableExisting) {
    return {
      ...base,
      imageClass: "broken",
      probeDetail: previousDetail,
      unresolved: true,
    };
  }

  return {
    ...base,
    imageClass: "inconclusive",
    probeDetail: `inconclusive; not excluded: ${previousDetail}`,
    unresolved: false,
  };
}

function isInconclusiveProbe(detail: string, url: string | null): boolean {
  if (/HTTP 429/i.test(detail)) {
    return true;
  }
  if (!/HTTP 403/i.test(detail)) {
    return false;
  }
  const host = hostOf(url);
  if (/artic\.edu$/i.test(host) || /wikimedia\.org$/i.test(host)) {
    return true;
  }
  return /text\/html/i.test(detail);
}

function isPositiveBrokenProbe(detail: string): boolean {
  return /HTTP 404\b/i.test(detail) || /HTTP 410\b/i.test(detail);
}

function hostOf(url: string | null | undefined): string {
  if (!url) {
    return "";
  }
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return "";
  }
}

async function loadPreviousImageAudit(): Promise<Map<string, ImageAudit>> {
  const map = new Map<string, ImageAudit>();
  try {
    const text = await readFile(path.join(process.cwd(), "data/artwork-image-audit.json"), "utf8");
    const parsed = JSON.parse(text) as { entries?: ImageAudit[] };
    for (const entry of parsed.entries ?? []) {
      if (entry?.id) {
        map.set(entry.id, entry);
      }
    }
  } catch {
    // First run or missing snapshot: classify from stored URLs and fallbacks only.
  }
  return map;
}

async function recoverImage(
  row: ArtworkRow,
  sources: SourceRow[],
): Promise<{ url: string; license: string; source: string } | null> {
  const source = row.external_source?.trim().toLowerCase() ?? "";
  if (row.is_public_domain === false && source !== "met" && source !== "cleveland") {
    // In-copyright works: only try the owning museum open API when that
    // museum already publishes reusable catalog images.
    if (source !== "aic") {
      return null;
    }
  }

  if (source === "met" && row.external_id) {
    const met = await recoverMet(row.external_id);
    if (met) return met;
  }
  if (source === "aic" && row.external_id) {
    const alreadyAicIiif = /artic\.edu\/iiif\//i.test(row.image_url ?? "");
    if (!alreadyAicIiif) {
      const aic = await recoverAic(row.external_id);
      if (aic) return aic;
    }
  }
  if (source === "cleveland" && row.external_id) {
    const cleveland = await recoverCleveland(row.external_id);
    if (cleveland) return cleveland;
  }
  if (source === "cha" && row.is_public_domain === true && row.external_id) {
    const cha = await recoverCha(row.external_id);
    if (cha) return cha;
  }

  for (const item of sources) {
    const url = item.source_url?.trim() ?? "";
    if (isUsableArtworkImageUrl(url)) {
      const probed = await probeImage(url);
      if (probed.ok) {
        return {
          url,
          license: row.image_license?.trim() || "Existing verified source metadata",
          source: "artwork_sources",
        };
      }
    }
  }

  if (row.is_public_domain === false) {
    return null;
  }
  return recoverCommons(row);
}

async function recoverMet(externalId: string): Promise<{ url: string; license: string; source: string } | null> {
  const result = await fetchJson<{ primaryImage?: string | null; isPublicDomain?: boolean }>(
    `https://collectionapi.metmuseum.org/public/collection/v1/objects/${encodeURIComponent(externalId)}`,
    {
      throttle: museumThrottle,
      init: { headers: { Accept: "application/json", "User-Agent": USER_AGENT } },
    },
  );
  if (!result.ok) return null;
  const url = result.data.primaryImage?.trim() ?? "";
  if (!url || !isUsableArtworkImageUrl(url)) return null;
  return {
    url,
    license: "CC0 1.0 (The Metropolitan Museum of Art Open Access)",
    source: "met_open_access",
  };
}

async function recoverAic(externalId: string): Promise<{ url: string; license: string; source: string } | null> {
  const result = await fetchJson<{
    data?: { image_id?: string | null; is_public_domain?: boolean | null };
    config?: { iiif_url?: string };
  }>(
    `https://api.artic.edu/api/v1/artworks/${encodeURIComponent(externalId)}?fields=id,image_id,is_public_domain`,
    {
      throttle: museumThrottle,
      init: { headers: { Accept: "application/json", "User-Agent": USER_AGENT } },
    },
  );
  if (!result.ok) return null;
  const imageId = result.data.data?.image_id?.trim() ?? "";
  if (!imageId) return null;
  const iiif = (result.data.config?.iiif_url ?? "https://www.artic.edu/iiif/2").replace(/\/$/, "");
  const url = `${iiif}/${imageId}/full/843,/0/default.jpg`;
  const probed = await probeImage(url);
  if (!probed.ok) return null;
  return {
    url,
    license: "AIC collection image via official IIIF",
    source: "aic_open_access",
  };
}

async function recoverCleveland(externalId: string): Promise<{ url: string; license: string; source: string } | null> {
  const result = await fetchJson<{
    data?: { images?: { web?: { url?: string | null } | null } | null; share_license_status?: string | null };
  }>(`https://openaccess-api.clevelandart.org/api/artworks/${encodeURIComponent(externalId)}`, {
    throttle: museumThrottle,
    init: { headers: { Accept: "application/json", "User-Agent": USER_AGENT } },
  });
  if (!result.ok) return null;
  const url = result.data.data?.images?.web?.url?.trim() ?? "";
  if (!url || !isUsableArtworkImageUrl(url)) return null;
  return {
    url,
    license: "CC0 1.0 (Cleveland Museum of Art Open Access)",
    source: "cleveland_open_access",
  };
}

async function recoverCha(externalId: string): Promise<{ url: string; license: string; source: string } | null> {
  const [kdcd, asno, ctcd] = externalId.split(":");
  if (!kdcd || !asno || !ctcd) return null;
  const params = new URLSearchParams({ ccbaKdcd: kdcd, ccbaAsno: asno, ccbaCtcd: ctcd });
  await museumThrottle.wait();
  try {
    const response = await fetch(`${CHA_IMAGE_URL}?${params.toString()}`, {
      headers: { Accept: "application/xml", "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
    });
    if (!response.ok) return null;
    const xml = await response.text();
    for (const chunk of xmlItems(xml)) {
      const nuri = (xmlFirst(chunk, "imageNuri") ?? "").trim().toUpperCase();
      const url = xmlFirst(chunk, "imageUrl")?.replace(/^http:\/\/www\.khs\.go\.kr/i, "https://www.khs.go.kr") ?? "";
      if ((nuri === "A" || nuri === "E") && url && isUsableArtworkImageUrl(url)) {
        return {
          url,
          license:
            nuri === "E"
              ? "공공누리 제0유형; 국가유산청 제공 사진. 출처: 국가유산청"
              : "공공누리 제1유형(출처표시); 국가유산청 제공 사진. 출처: 국가유산청",
          source: "cha_search_image",
        };
      }
    }
  } catch {
    return null;
  }
  return null;
}

async function recoverCommons(
  row: ArtworkRow,
): Promise<{ url: string; license: string; source: string } | null> {
  const title = coreTitle(row.title);
  const artist = artistLastName(row.artist);
  if (!title || !artist || GENERIC_TITLES.has(title.toLowerCase())) {
    return null;
  }
  if (/unknown|anonymous|unidentified|미상/i.test(`${row.artist ?? ""} ${artist}`)) {
    return null;
  }
  const museum = row.museum?.trim() ?? "";
  const query = `"${title}" "${artist}"${museum ? ` "${museum}"` : ""}`;
  const files = await commonsSearch(query);
  for (const file of files.slice(0, 3)) {
    const info = await commonsInfo(file);
    if (!info) continue;
    const blob = info.blob;
    if (!blob.includes(artist.toLowerCase()) || !blob.includes(title.toLowerCase().slice(0, 18))) {
      continue;
    }
    if (!info.licenseOk || !info.url) continue;
    const cleanUrl = info.url.split("?")[0] ?? info.url;
    const probed = await probeImage(cleanUrl);
    if (!probed.ok) continue;
    return {
      url: cleanUrl,
      license: info.licenseLabel,
      source: "wikimedia_commons_verified",
    };
  }
  return null;
}

async function commonsSearch(query: string): Promise<string[]> {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    list: "search",
    srnamespace: "6",
    srlimit: "3",
    srsearch: query,
  });
  const result = await fetchJson<{ query?: { search?: Array<{ title?: string }> } }>(COMMONS_API, {
    throttle: commonsThrottle,
    init: {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
        Accept: "application/json",
        "User-Agent": USER_AGENT,
      },
      body: params.toString(),
    },
  });
  if (!result.ok) return [];
  return (result.data.query?.search ?? [])
    .map((hit) => hit.title?.replace(/^File:/i, "").trim() ?? "")
    .filter(Boolean);
}

async function commonsInfo(fileTitle: string): Promise<{
  url: string | null;
  blob: string;
  licenseOk: boolean;
  licenseLabel: string;
} | null> {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    titles: `File:${fileTitle}`,
    prop: "imageinfo",
    iiprop: "url|extmetadata|mime",
  });
  const result = await fetchJson<{
    query?: {
      pages?: Record<
        string,
        {
          imageinfo?: Array<{
            url?: string;
            mime?: string;
            extmetadata?: Record<string, { value?: string }>;
          }>;
        }
      >;
    };
  }>(`${COMMONS_API}?${params.toString()}`, {
    throttle: commonsThrottle,
    init: { headers: { Accept: "application/json", "User-Agent": USER_AGENT } },
  });
  if (!result.ok) return null;
  const page = Object.values(result.data.query?.pages ?? {})[0];
  const info = page?.imageinfo?.[0];
  if (!info?.url) return null;
  const meta = info.extmetadata ?? {};
  const licenseShort = String(meta.LicenseShortName?.value ?? "");
  const usage = String(meta.UsageTerms?.value ?? "");
  const artist = String(meta.Artist?.value ?? "");
  const objectName = String(meta.ObjectName?.value ?? "");
  const blob = `${fileTitle} ${licenseShort} ${usage} ${artist} ${objectName}`.toLowerCase();
  const license = licenseOk(licenseShort, usage);
  return {
    url: info.url,
    blob,
    licenseOk: license.ok,
    licenseLabel: license.label,
  };
}

function licenseOk(licenseShort: string, usageTerms: string): { ok: boolean; label: string } {
  const blob = `${licenseShort} ${usageTerms}`.toLowerCase();
  if (/\bfair use\b|\bnon-free\b|\bcc-by-nc\b|\bnoncommercial\b|\bcc-by-nd\b|\bno derivatives\b/.test(blob)) {
    return { ok: false, label: licenseShort };
  }
  if (/\bcc0\b/.test(blob)) {
    return { ok: true, label: "CC0 1.0 (Wikimedia Commons)" };
  }
  if (/\bpublic domain\b/.test(blob)) {
    return { ok: true, label: "Public Domain (Wikimedia Commons)" };
  }
  if (/\bcc-by-sa\b|\bcc by-sa/.test(blob)) {
    return { ok: true, label: `${licenseShort || "CC BY-SA"} (Wikimedia Commons)` };
  }
  if ((/\bcc-by\b|\bcc by /.test(blob)) && !/by-nc|by-nd/.test(blob)) {
    return { ok: true, label: `${licenseShort || "CC BY"} (Wikimedia Commons)` };
  }
  return { ok: false, label: licenseShort };
}

function printImageAudit(rows: ImageAudit[]): void {
  const counts: Record<string, number> = {};
  for (const row of rows) {
    counts[row.imageClass] = (counts[row.imageClass] ?? 0) + 1;
  }
  const recovered = rows.filter((row) => row.recoveredUrl).length;
  const unresolved = rows.filter((row) => row.unresolved).length;
  console.log("\n=== Image audit ===");
  console.log(`total artworks: ${rows.length}`);
  console.log(`valid working: ${counts.valid_working ?? 0}`);
  console.log(`fallback working: ${counts.fallback_working ?? 0}`);
  console.log(`inconclusive (429 / Cloudflare 403, not excluded): ${counts.inconclusive ?? 0}`);
  console.log(`missing: ${counts.missing ?? 0}`);
  console.log(`broken: ${counts.broken ?? 0}`);
  console.log(`non-image: ${counts.non_image ?? 0}`);
  console.log(`previous recovery kept: ${recovered}`);
  console.log(`genuinely unresolved: ${unresolved}`);
}

async function writeOutputs(input: {
  artworks: ArtworkRow[];
  artists: ArtistRow[];
  descriptionAudits: FieldAudit[];
  imageAudits: ImageAudit[];
  unresolved: ImageAudit[];
  usedOpenAi: boolean;
}): Promise<void> {
  const koreanFields = input.descriptionAudits.filter(
    (item) => item.original && hasHangul(item.original),
  );
  const proposed = koreanFields.filter((item) => item.changed);
  const manualReview = koreanFields.filter((item) => item.needsManualReview);
  const recovered = input.imageAudits.filter((row) => row.recoveredUrl);
  const working =
    input.imageAudits.filter(
      (row) =>
        row.imageClass === "valid_working" ||
        row.imageClass === "fallback_working" ||
        row.imageClass === "inconclusive",
    ).length;
  const discoveryEligible = input.imageAudits.length - input.unresolved.length;

  const descriptionJson = {
    generatedAt: new Date().toISOString(),
    usedOpenAi: false,
    normalization: "deterministic-content-preserving",
    fieldsAudited: koreanFields.length,
    proposedNormalization: proposed.length,
    needsManualReview: manualReview.length,
    byStyle: countBy(koreanFields, (item) => item.style),
    entries: koreanFields.map((item) => ({
      entityId: item.entityId,
      field: item.field,
      style: item.style,
      issues: item.issues,
      method: item.method,
      changed: item.changed,
      needsManualReview: item.needsManualReview,
      original: item.original,
      proposed: item.proposed,
    })),
  };
  await writeSeedFile(
    "data/artwork-description-style-audit.json",
    `${JSON.stringify(descriptionJson, null, 2)}\n`,
  );

  const imageJson = {
    generatedAt: new Date().toISOString(),
    total: input.imageAudits.length,
    validWorking: input.imageAudits.filter((row) => row.imageClass === "valid_working").length,
    fallbackWorking: input.imageAudits.filter((row) => row.imageClass === "fallback_working").length,
    inconclusive: input.imageAudits.filter((row) => row.imageClass === "inconclusive").length,
    missing: input.imageAudits.filter((row) => row.imageClass === "missing").length,
    broken: input.imageAudits.filter((row) => row.imageClass === "broken").length,
    nonImage: input.imageAudits.filter((row) => row.imageClass === "non_image").length,
    safelyRecoverable: recovered.length,
    genuinelyUnresolved: input.unresolved.length,
    imageUrlNotNullInsufficient: true,
    previousUnresolvedCount: PREVIOUS_UNRESOLVED.size,
    entries: input.imageAudits,
  };
  await writeSeedFile("data/artwork-image-audit.json", `${JSON.stringify(imageJson, null, 2)}\n`);

  await writeSeedFile(
    "data/unresolved-imageless-artwork-ids.ts",
    renderUnresolvedTs(input.unresolved.map((row) => row.id)),
  );

  await writeSeedFile(
    "supabase/normalize-artwork-description-style.sql",
    renderDescriptionSql(input.artworks, input.artists, proposed),
  );
  await writeSeedFile("supabase/enrich-artwork-images.sql", renderImageSql(recovered));
  await writeSeedFile(
    "data/artwork-content-cleanup-report.md",
    renderReport({
      artworks: input.artworks.length,
      koreanFields: koreanFields.length,
      proposed: proposed.length,
      manualReview: manualReview.length,
      working,
      missing: imageJson.missing,
      broken: imageJson.broken,
      inconclusive: imageJson.inconclusive,
      recovered: recovered.length,
      unresolved: input.unresolved.length,
      discoveryEligible,
      usedOpenAi: false,
    }),
  );

  console.log("\nWrote reviewable SQL and audit files. No remote SQL was executed.");
  console.log(`Discovery-eligible after enrichment SQL: ${discoveryEligible}`);
}

function renderUnresolvedTs(ids: string[]): string {
  const unique = [...new Set(ids)].sort();
  const body = unique.map((id) => `  ${JSON.stringify(id)},`).join("\n");
  return `/**
 * Artwork IDs with positive evidence of no usable/reusable image or fallback.
 * HTTP 429 and Cloudflare/bot-challenge 403 are inconclusive and are not listed.
 * Generated by scripts/audit-artwork-catalog-cleanup.ts.
 * Public discovery loaders exclude these IDs. Direct detail and user-owned
 * relations still resolve the row.
 *
 * Do not delete these artworks. Regenerate this file after applying
 * supabase/enrich-artwork-images.sql.
 */
export const UNRESOLVED_IMAGELESS_ARTWORK_IDS: ReadonlySet<string> = new Set([
${body}
]);
`;
}

function renderDescriptionSql(
  artworks: ArtworkRow[],
  artists: ArtistRow[],
  proposed: FieldAudit[],
): string {
  const artworkUpdates: string[] = [];
  for (const row of artworks) {
    const overview = proposed.find(
      (item) => item.entityId === row.id && item.field === "short_description_ko",
    );
    const background = proposed.find(
      (item) => item.entityId === row.id && item.field === "historical_context_ko",
    );
    if (!overview && !background) continue;
    const assignments: string[] = [];
    if (overview?.changed) {
      assignments.push(`  short_description_ko = ${sqlLiteral(overview.proposed)}`);
    }
    if (background?.changed) {
      assignments.push(`  historical_context_ko = ${sqlLiteral(background.proposed)}`);
    }
    if (assignments.length === 0) continue;
    artworkUpdates.push(
      `-- ${row.title.replace(/\s+/g, " ")}\nUPDATE public.artworks\nSET\n${assignments.join(",\n")}\nWHERE id = ${sqlLiteral(row.id)};`,
    );
  }

  const artistUpdates: string[] = [];
  for (const row of artists) {
    const bio = proposed.find(
      (item) => item.entityId === row.id && item.field === "short_bio_ko",
    );
    if (!bio?.changed) continue;
    artistUpdates.push(
      `-- artist ${row.canonical_name ?? row.id}\nUPDATE public.artist_profiles\nSET short_bio_ko = ${sqlLiteral(bio.proposed)}\nWHERE id = ${sqlLiteral(row.id)};`,
    );
  }

  return [
    "-- Normalize Korean artwork-detail prose to 합쇼체 (ㅂ니다/습니다).",
    "-- Content-preserving deterministic conversion only. Does not summarize or add facts.",
    "-- Generated by scripts/audit-artwork-catalog-cleanup.ts",
    "-- Review before running. This file is not executed automatically.",
    "-- Does not delete artwork rows.",
    "",
    "BEGIN;",
    "",
    ...artworkUpdates,
    "",
    ...artistUpdates,
    "",
    "COMMIT;",
    "",
  ].join("\n");
}

function renderImageSql(recovered: ImageAudit[]): string {
  const updates = recovered
    .filter((row) => row.recoveredUrl)
    .map((row) => {
      const license = row.recoveredLicense
        ? `,\n  image_license = ${sqlLiteral(row.recoveredLicense)}`
        : "";
      return `-- ${row.title.replace(/\s+/g, " ")} via ${row.recoverySource}\nUPDATE public.artworks\nSET image_url = ${sqlLiteral(row.recoveredUrl ?? "")}${license}\nWHERE id = ${sqlLiteral(row.id)}\n  AND (\n    image_url IS NULL\n    OR btrim(image_url) = ''\n    OR image_url IS DISTINCT FROM ${sqlLiteral(row.recoveredUrl ?? "")}\n  );`;
    });
  return [
    "-- Verified reusable image enrichment for currently unusable artwork images.",
    "-- Generated by scripts/audit-artwork-catalog-cleanup.ts",
    "-- Review before running. This file is not executed automatically.",
    "-- Does not delete artwork rows. Direct /artwork/[id] remains valid.",
    "",
    "BEGIN;",
    "",
    ...updates,
    "",
    "COMMIT;",
    "",
  ].join("\n");
}

function renderReport(input: {
  artworks: number;
  koreanFields: number;
  proposed: number;
  manualReview: number;
  working: number;
  missing: number;
  broken: number;
  inconclusive: number;
  recovered: number;
  unresolved: number;
  discoveryEligible: number;
  usedOpenAi: boolean;
}): string {
  return `# Artwork catalog cleanup report

Generated by \`scripts/audit-artwork-catalog-cleanup.ts\` at ${new Date().toISOString()}.
SQL was generated for review only and was **not** executed. No artwork rows were deleted.

## Korean description style

- Description rows audited (Korean fields with text, including artist bios on artwork detail): **${input.koreanFields}**
- Description rows proposed for normalization: **${input.proposed}**
- Rows still needing manual review: **${input.manualReview}**
- Target style: formal museum 합쇼체 (\`ㅂ니다/습니다\`)
- Method: content-preserving deterministic conversion only. Existing facts and sentence meaning are kept. OpenAI rewrite: no.
- Review file: \`supabase/normalize-artwork-description-style.sql\`

## Images

- Total artworks: **${input.artworks}**
- Usable existing image, verified Commons/runtime fallback, or previous recovery: **${input.working}**
- Inconclusive probes (HTTP 429 or Cloudflare/bot-challenge 403): **${input.inconclusive}** — not treated as broken
- Missing image with no fallback: **${input.missing}**
- Positively broken (404/410) with no fallback: **${input.broken}**
- Previous verified recovery kept in SQL: **${input.recovered}**
- Genuinely unresolved image-less works: **${input.unresolved}**
- HTTP 429 and Cloudflare 403 are inconclusive. AIC was not bulk-probed again.

## Discovery eligibility

After applying image enrichment SQL, public discovery should include working + recovered rows.

Final discovery-eligible count in this audit snapshot (working now + recovered SQL, excluding unresolved): **${input.discoveryEligible}**

Unresolved image-less works are excluded from these NORMAL public discovery surfaces, via shared catalog loaders / \`artworkHasUsableImage\`:

- Explore browse (\`listExploreCatalogIndex\` / \`getExploreIndexedCatalog\`)
- Explore search (indexes the same catalog)
- Home recommendations (\`listHomeArtworkCandidates\`, \`listRecommendationCandidates\`, \`prepareDiscoveryArtworks\`)
- Taste recommendations (\`listCatalogIndex\`, \`listRecommendationCandidates\`)
- Taste Starter (\`listExploreCatalogIndex\` + existing image eligibility)
- Artist work lists (Explore catalog)
- Same-artist / related discovery lists
- Exhibition major-work cards and exhibition work lists/recommendations that render catalog cards

Not excluded:

- Direct \`/artwork/[id]\`
- Favorites, collections, history, reflections, visits (\`listArtworksByIds\` and user-owned relations)
- Demo (\`components/demo/**\` unchanged)

## Files

- \`data/artwork-description-style-audit.json\`
- \`data/artwork-image-audit.json\`
- \`data/unresolved-imageless-artwork-ids.ts\`
- \`supabase/normalize-artwork-description-style.sql\`
- \`supabase/enrich-artwork-images.sql\`
`;
}

async function probeImage(url: string): Promise<{ ok: boolean; status: number; detail: string; contentType: string | null }> {
  const cached = probeCache.get(url);
  if (cached) return { ...cached, detail: cached.detail };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);
  let result = { ok: false, status: 0, detail: "request failed", contentType: null as string | null };
  try {
    const response = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36",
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
      status: response.status,
      contentType,
      detail: `HTTP ${response.status} ${contentType ?? "no-type"}`,
    };
    await response.body?.cancel().catch(() => undefined);
  } catch (error) {
    result = {
      ok: false,
      status: 0,
      contentType: null,
      detail: error instanceof Error ? error.message : "probe failed",
    };
  } finally {
    clearTimeout(timer);
  }
  probeCache.set(url, result);
  return result;
}

async function readPrefix(response: Response, maxBytes: number): Promise<Uint8Array> {
  const reader = response.body?.getReader();
  if (!reader) return new Uint8Array();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (total < maxBytes) {
      const { done, value } = await reader.read();
      if (done || !value) break;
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
    if (offset >= out.length) break;
  }
  return out;
}

function isImageMagic(bytes: Uint8Array): boolean {
  if (bytes.length < 12) return false;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return true;
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return true;
  if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) return true;
  return (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  );
}

function looksLikeHtml(bytes: Uint8Array): boolean {
  const prefix = new TextDecoder("utf-8", { fatal: false }).decode(bytes).trimStart().toLowerCase();
  return (
    prefix.startsWith("<!doctype html") ||
    prefix.startsWith("<html") ||
    prefix.startsWith("<head") ||
    prefix.startsWith("<?xml")
  );
}

async function loadArtworks(supabase: SupabaseClient): Promise<ArtworkRow[]> {
  return paginate<ArtworkRow>(supabase, "artworks", [
    "id, external_source, external_id, title, title_ko, artist, artist_ko, year_text, movement, period, medium, museum, country, short_description, short_description_ko, historical_context, historical_context_ko, image_url, source_url, image_license, is_public_domain",
    "id, external_source, external_id, title, artist, year_text, medium, museum, country, short_description, historical_context, image_url, source_url, is_public_domain",
  ]);
}

async function loadArtists(supabase: SupabaseClient): Promise<ArtistRow[]> {
  return paginate<ArtistRow>(supabase, "artist_profiles", [
    "id, canonical_name, name_ko, short_bio, short_bio_ko, source_url",
    "id, canonical_name, short_bio, source_url",
  ]);
}

async function loadSources(supabase: SupabaseClient): Promise<SourceRow[]> {
  try {
    return await paginate<SourceRow>(supabase, "artwork_sources", [
      "artwork_id, source_name, source_url",
    ]);
  } catch {
    return [];
  }
}

async function paginate<T>(
  supabase: SupabaseClient,
  table: string,
  columnSets: string[],
): Promise<T[]> {
  const rows: T[] = [];
  let from = 0;
  let columns = columnSets[0] ?? "*";
  while (true) {
    const to = from + PAGE_SIZE - 1;
    let page: T[] | null = null;
    let lastError = "";
    for (const candidate of columnSets) {
      const { data, error } = await supabase
        .from(table)
        .select(candidate)
        .order("id", { ascending: true })
        .range(from, to);
      if (!error) {
        columns = candidate;
        page = (data ?? []) as T[];
        break;
      }
      lastError = error.message;
    }
    if (!page) {
      throw new Error(`Failed to read ${table}: ${lastError || columns}`);
    }
    rows.push(...page);
    if (page.length < PAGE_SIZE) break;
    from += PAGE_SIZE;
  }
  return rows;
}

function groupSources(rows: SourceRow[]): Map<string, SourceRow[]> {
  const map = new Map<string, SourceRow[]>();
  for (const row of rows) {
    const list = map.get(row.artwork_id) ?? [];
    list.push(row);
    map.set(row.artwork_id, list);
  }
  return map;
}

function countBy<T>(rows: T[], key: (row: T) => string): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const row of rows) {
    const value = key(row) || "unknown";
    counts[value] = (counts[value] ?? 0) + 1;
  }
  return counts;
}

function cacheKey(row: ArtworkRow): string {
  return createHash("sha256")
    .update(
      [
        row.id,
        row.short_description_ko ?? "",
        row.historical_context_ko ?? "",
        row.short_description ?? "",
        row.historical_context ?? "",
      ].join("\u001f"),
    )
    .digest("hex");
}

async function loadCache(): Promise<CacheFile> {
  try {
    const text = await readFile(path.join(process.cwd(), CACHE_PATH), "utf8");
    const parsed = JSON.parse(text) as CacheFile;
    if (parsed && typeof parsed.entries === "object") {
      return { model: OPENAI_MODEL, entries: parsed.entries ?? {} };
    }
  } catch {
    // no cache yet
  }
  return { model: OPENAI_MODEL, entries: {} };
}

async function saveCache(cache: CacheFile): Promise<void> {
  await writeFile(
    path.join(process.cwd(), CACHE_PATH),
    `${JSON.stringify({ ...cache, model: OPENAI_MODEL }, null, 2)}\n`,
    "utf8",
  );
}

function coreTitle(title: string): string {
  return title.replace(/\s*\([^)]*\)\s*$/, "").replace(/<[^>]+>/g, "").trim();
}

function artistLastName(artist: string | null): string {
  const name = artist?.trim() ?? "";
  if (!name) return "";
  const parts = name.split(/\s+/);
  return parts[parts.length - 1] ?? "";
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
  if (!value) throw new Error(`Missing ${name}.`);
  return value;
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
