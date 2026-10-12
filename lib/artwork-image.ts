import {
  aicLqipCardFallback as lookupAicLqipCardFallback,
  verifiedArtworkImageFallback as lookupVerifiedCommonsFallback,
} from "../data/artwork-image-fallbacks.ts";

const STORAGE_PUBLIC_PREFIX = "/storage/v1/object/public/artwork-images/";
const STORAGE_RENDER_PREFIX = "/storage/v1/render/image/public/artwork-images/";
const IIIF_IMAGE_REQUEST_PATTERN =
  /\/full\/([^/]+)\/(\d+)\/default\.(jpg|jpeg|png|webp)$/i;
const WIKIMEDIA_HOST_PATTERN = /^(upload|thumb)\.wikimedia\.org$/i;
const WIKIMEDIA_THUMB_WIDTH_PATTERN = /\/(\d+)px-/;
const IMAGE_PATH_EXTENSION_PATTERN = /\.(?:jpe?g|png|webp|gif|avif)(?:$|\?)/i;
const MET_ORIGINAL_OBJECT_KEY_PATTERN =
  /^met\/([a-zA-Z0-9._-]+)\.(?:jpe?g|png|webp)$/i;

export const ARTWORK_IMAGE_BUCKET = "artwork-images";
export const ARTWORK_THUMB_PREFIX = "artwork-thumbs";
export const ARTWORK_IMAGE_CARD_WIDTH = 480;
export const ARTWORK_IMAGE_HERO_WIDTH = 900;
// AIC documents 200, 400, 600, and 843 as the cache-friendly IIIF widths.
const AIC_CARD_WIDTH = 400;
const AIC_HERO_WIDTH = 843;
const STORAGE_CARD_WIDTH = ARTWORK_IMAGE_CARD_WIDTH;
const STORAGE_HERO_WIDTH = ARTWORK_IMAGE_HERO_WIDTH;
// Commons thumbnailer returns 400 for some uncached widths, including 480.
const WIKIMEDIA_CARD_WIDTH = 500;
const WIKIMEDIA_HERO_WIDTH = 1280;

export type ArtworkImageDisplaySize = "card" | "hero";

export type ArtworkImageSrcStage =
  | "thumb"
  | "optimized"
  | "original"
  | "fallback";

export type ArtworkImageCandidate = {
  url: string;
  stage: ArtworkImageSrcStage;
};

export type ArtworkImageLookup = {
  id?: string | number | null;
  external_source?: string | null;
  external_id?: string | number | null;
  image_url?: string | null;
};

export type ArtworkImageUrlSet = {
  primary: string | null;
  commons: string | null;
  lqip: string | null;
  candidates: ArtworkImageCandidate[];
};

export type ArtworkCardVisualSource = "commons" | "lqip" | "typography";

export type ArtworkImageHostKind =
  | "aic"
  | "met"
  | "supabase"
  | "wikimedia"
  | "museum"
  | "other";

export function isHttpImageUrl(value: string | null | undefined): boolean {
  if (!value) {
    return false;
  }

  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function isSupabaseArtworkImageUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      (url.protocol === "https:" || url.protocol === "http:") &&
      (url.pathname.includes(STORAGE_PUBLIC_PREFIX) ||
        url.pathname.includes(STORAGE_RENDER_PREFIX))
    );
  } catch {
    return false;
  }
}

export function artworkImageHostKind(
  value: string | null | undefined,
): ArtworkImageHostKind | null {
  const trimmed = value?.trim() ?? "";
  if (!isHttpImageUrl(trimmed)) {
    return null;
  }

  const url = new URL(trimmed);
  const host = url.hostname.toLowerCase();

  if (isSupabaseArtworkImageUrl(trimmed)) {
    return "supabase";
  }
  if (host === "www.artic.edu" || host === "artic.edu") {
    return "aic";
  }
  if (host === "images.metmuseum.org") {
    return "met";
  }
  if (WIKIMEDIA_HOST_PATTERN.test(host) || host.endsWith(".wikimedia.org")) {
    return "wikimedia";
  }
  if (looksLikeMuseumImageHost(host)) {
    return "museum";
  }
  return "other";
}

/**
 * True when the URL is actually an image we can render.
 * HTML collection pages stored in image_url are not treated as images.
 */
export function isUsableArtworkImageUrl(
  value: string | null | undefined,
): boolean {
  const trimmed = value?.trim() ?? "";
  if (!isHttpImageUrl(trimmed)) {
    return false;
  }

  const url = new URL(trimmed);
  const path = url.pathname.toLowerCase();

  if (isHtmlCollectionPage(url)) {
    return false;
  }

  if (IMAGE_PATH_EXTENSION_PATTERN.test(path) || IMAGE_PATH_EXTENSION_PATTERN.test(trimmed)) {
    return true;
  }

  const kind = artworkImageHostKind(trimmed);
  return kind === "aic" || kind === "met" || kind === "supabase" || kind === "wikimedia";
}

/**
 * Prefer the stored image_url. After mirroring that is the Supabase Storage
 * public object URL; museum CDNs remain valid until a row is mirrored.
 */
export function preferredArtworkImageSrc(
  imageUrl: string | null | undefined,
): string | null {
  const trimmed = imageUrl?.trim() ?? "";
  if (!isUsableArtworkImageUrl(trimmed)) {
    return null;
  }
  return canonicalArtworkImageUrl(trimmed);
}

export function museumFallbackImageSrc(
  imageUrl: string | null | undefined,
): string | null {
  const trimmed = imageUrl?.trim() ?? "";
  if (!isUsableArtworkImageUrl(trimmed) || isSupabaseArtworkImageUrl(trimmed)) {
    return null;
  }
  return canonicalArtworkImageUrl(trimmed);
}

export function artworkImageSrcForDisplay(
  imageUrl: string | null | undefined,
  size: ArtworkImageDisplaySize,
): string | null {
  const original = preferredArtworkImageSrc(imageUrl);
  if (!original) {
    return null;
  }
  return resizeArtworkImageUrl(original, size);
}

export function artworkImageFallbackSrc(
  imageUrl: string | null | undefined,
  sizedSrc: string | null,
): string | null {
  const original = preferredArtworkImageSrc(imageUrl);
  if (original && sizedSrc && original !== sizedSrc) {
    return original;
  }
  return museumFallbackImageSrc(imageUrl);
}

export function extraArtworkImageFallbackSrc(
  artwork: ArtworkImageLookup,
): string | null {
  return (
    verifiedArtworkImageFallback(artwork) ??
    museumFallbackImageSrc(artworkLookupText(artwork.image_url))
  );
}

export function extraArtworkCardPreviewSrc(
  artwork: ArtworkImageLookup,
): string | null {
  return aicLqipCardFallback(artwork);
}

/**
 * Same resolver ArtworkCard uses. AIC IIIF is attempted first in the
 * candidate list, but runtime visual coverage requires Commons or LQIP
 * because deployed browsers often cannot load artic.edu.
 */
export function getArtworkImageUrls(
  artwork: ArtworkImageLookup,
  size: ArtworkImageDisplaySize = "card",
): ArtworkImageUrlSet {
  const imageUrl = artworkLookupText(artwork.image_url);
  const commons = verifiedArtworkImageFallback(artwork);
  const lqip = size === "card" ? aicLqipCardFallback(artwork) : null;
  return {
    primary: preferredArtworkImageSrc(imageUrl),
    commons,
    lqip,
    candidates: artworkImageSrcCandidates(imageUrl, size, commons, lqip),
  };
}

/**
 * Home recommendation rail only.
 * Verified non-AIC images (Commons, storage, other museum URLs) are tried
 * before artic.edu so a hanging IIIF request does not sit on the blur.
 * Data-URL LQIP previews are omitted: a successful blur is not a finished
 * artwork image, and a fully failed chain must hide the card.
 */
export function homeRecommendationImageUrls(
  artwork: ArtworkImageLookup,
): ArtworkImageUrlSet {
  const urls = getArtworkImageUrls(artwork, "card");
  return {
    ...urls,
    candidates: orderHomeRecommendationImageCandidates(urls.candidates),
  };
}

export function orderHomeRecommendationImageCandidates(
  candidates: readonly ArtworkImageCandidate[],
): ArtworkImageCandidate[] {
  const http = candidates.filter((item) => !isArtworkCardPreviewSrc(item.url));
  const reusable = http.filter((item) => artworkImageHostKind(item.url) !== "aic");
  const aic = http.filter((item) => artworkImageHostKind(item.url) === "aic");
  return [...reusable, ...aic];
}

export function artworkCardVisualSource(
  artwork: ArtworkImageLookup,
): ArtworkCardVisualSource {
  const urls = getArtworkImageUrls(artwork, "card");
  const hasCommons = urls.candidates.some(
    (item) => artworkImageHostKind(item.url) === "wikimedia",
  );
  const hasLqip = urls.candidates.some((item) =>
    isArtworkCardPreviewSrc(item.url),
  );
  if (hasCommons) {
    return "commons";
  }
  if (hasLqip) {
    return "lqip";
  }
  return "typography";
}

export function verifiedArtworkImageFallback(
  artwork: ArtworkImageLookup,
): string | null {
  return lookupMappedFallback(lookupVerifiedCommonsFallback, artwork);
}

export function aicLqipCardFallback(
  artwork: ArtworkImageLookup,
): string | null {
  return lookupMappedFallback(lookupAicLqipCardFallback, artwork);
}

export function artworkLookupText(value: unknown): string | null {
  const text = normalizeArtworkLookupText(value);
  return text || null;
}

export function isArtworkCardPreviewSrc(
  value: string | null | undefined,
): boolean {
  const trimmed = value?.trim() ?? "";
  return /^data:image\/(gif|jpeg|jpg|png|webp);base64,/i.test(trimmed);
}

/**
 * A card can render when at least one HTTP candidate is not an Art Institute
 * IIIF URL. Those URLs answer 403 HTML in deployed browsers. Data-URL blur
 * previews do not count as a finished artwork image.
 */
export function hasRenderableCardImage(artwork: ArtworkImageLookup): boolean {
  return getArtworkImageUrls(artwork, "card").candidates.some((candidate) => {
    if (isArtworkCardPreviewSrc(candidate.url)) {
      return false;
    }
    return artworkImageHostKind(candidate.url) !== "aic";
  });
}

/**
 * Finite display chain:
 * AIC cards: optimized IIIF → original AIC → verified Commons → official LQIP → typography.
 * AIC heroes: optimized IIIF → original AIC → verified Commons → typography.
 * Other hosts: pre-generated thumb → optimized → original → verified alternative.
 * Never repeats a URL. Callers must not retry beyond this list.
 */
export function artworkImageSrcCandidates(
  imageUrl: string | null | undefined,
  size: ArtworkImageDisplaySize,
  extraFallback?: string | null,
  cardPreview?: string | null,
): ArtworkImageCandidate[] {
  const original = preferredArtworkImageSrc(imageUrl);
  const chain: ArtworkImageCandidate[] = [];

  const push = (
    value: string | null | undefined,
    stage: ArtworkImageSrcStage,
  ) => {
    const next = value?.trim() ?? "";
    if (!next || chain.some((item) => item.url === next)) {
      return;
    }
    if (isArtworkCardPreviewSrc(next)) {
      if (size !== "card") {
        return;
      }
      chain.push({ url: next, stage: "fallback" });
      return;
    }
    if (!isUsableArtworkImageUrl(next)) {
      return;
    }
    chain.push({ url: next, stage });
  };

  const pushVerifiedExtra = (extraValue: string | null | undefined) => {
    const extra = preferredArtworkImageSrc(extraValue);
    if (extra && artworkImageHostKind(extra) !== "aic") {
      push(resizeArtworkImageUrl(extra, size), "fallback");
      push(extra, "fallback");
    }
  };

  if (original && artworkImageHostKind(original) === "aic") {
    push(resizeArtworkImageUrl(original, size), "optimized");
    push(original, "original");
    pushVerifiedExtra(extraFallback);
    if (size === "card") {
      push(cardPreview, "fallback");
    }
    return chain;
  }

  if (original) {
    push(preGeneratedSupabaseThumbnailUrl(original, size), "thumb");
    push(resizeArtworkImageUrl(original, size), "optimized");
    push(original, "original");
    for (const alternative of verifiedAlternativeUrls(original, size)) {
      push(alternative, "fallback");
    }
  }

  const extra = preferredArtworkImageSrc(extraFallback);
  if (extra && extra !== original && artworkImageHostKind(extra) !== "aic") {
    push(preGeneratedSupabaseThumbnailUrl(extra, size), "fallback");
    push(resizeArtworkImageUrl(extra, size), "fallback");
    push(extra, "fallback");
  }

  if (size === "card") {
    push(cardPreview, "fallback");
  }

  return chain;
}

export function artworkImageSrcChain(
  imageUrl: string | null | undefined,
  size: ArtworkImageDisplaySize,
  extraFallback?: string | null,
): string[] {
  return artworkImageSrcCandidates(imageUrl, size, extraFallback).map(
    (item) => item.url,
  );
}

export function resizeArtworkImageUrl(
  imageUrl: string,
  size: ArtworkImageDisplaySize,
): string {
  const canonical = canonicalArtworkImageUrl(imageUrl);

  const iiifWidth = size === "card" ? AIC_CARD_WIDTH : AIC_HERO_WIDTH;
  const iiif = resizeIiifImageUrl(canonical, iiifWidth);
  if (iiif) {
    return iiif;
  }

  const met = resizeMetImageUrl(canonical, size);
  if (met) {
    return met;
  }

  const wikimediaWidth =
    size === "card" ? WIKIMEDIA_CARD_WIDTH : WIKIMEDIA_HERO_WIDTH;
  const wikimedia = resizeWikimediaImageUrl(canonical, wikimediaWidth);
  if (wikimedia) {
    return wikimedia;
  }

  const storageWidth = size === "card" ? STORAGE_CARD_WIDTH : STORAGE_HERO_WIDTH;
  const supabase = resizeSupabaseImageUrl(canonical, storageWidth);
  if (supabase) {
    return supabase;
  }

  return canonical;
}

export function canonicalArtworkImageUrl(imageUrl: string): string {
  const objectUrl = supabaseObjectUrl(imageUrl);
  if (objectUrl) {
    return objectUrl;
  }
  return canonicalizeWikimediaHost(imageUrl);
}

export function supabaseArtworkObjectKey(
  imageUrl: string | null | undefined,
): string | null {
  const trimmed = imageUrl?.trim() ?? "";
  if (!isSupabaseArtworkImageUrl(trimmed)) {
    return null;
  }

  try {
    const url = new URL(canonicalArtworkImageUrl(trimmed));
    const prefixIndex = url.pathname.indexOf(STORAGE_PUBLIC_PREFIX);
    if (prefixIndex < 0) {
      return null;
    }
    const encoded = url.pathname.slice(prefixIndex + STORAGE_PUBLIC_PREFIX.length);
    if (!encoded) {
      return null;
    }
    return encoded
      .split("/")
      .map((part) => decodeURIComponent(part))
      .join("/");
  } catch {
    return null;
  }
}

function resizeIiifImageUrl(imageUrl: string, width: number): string | null {
  try {
    const url = new URL(imageUrl);
    const match = url.pathname.match(IIIF_IMAGE_REQUEST_PATTERN);
    if (!match) {
      return null;
    }

    const currentSize = match[1];
    const targetSize = `${width},`;
    if (currentSize === targetSize || currentSize === String(width)) {
      return imageUrl;
    }

    const nextPath = url.pathname.replace(
      /\/full\/[^/]+\//i,
      `/full/${targetSize}/`,
    );
    if (nextPath === url.pathname) {
      return imageUrl;
    }

    url.pathname = nextPath;
    return decodeIiifComma(url.toString());
  } catch {
    return null;
  }
}

function resizeMetImageUrl(
  imageUrl: string,
  size: ArtworkImageDisplaySize,
): string | null {
  try {
    const url = new URL(imageUrl);
    if (url.hostname.toLowerCase() !== "images.metmuseum.org") {
      return null;
    }
    if (size === "hero") {
      return imageUrl;
    }
    if (url.pathname.includes("/original/")) {
      url.pathname = url.pathname.replace("/original/", "/web-large/");
      return url.toString();
    }
    return imageUrl;
  } catch {
    return null;
  }
}

function canonicalizeWikimediaHost(imageUrl: string): string {
  return imageUrl.replace(
    /^https?:\/\/thumb\.wikimedia\.org/i,
    "https://upload.wikimedia.org",
  );
}

function resizeWikimediaImageUrl(
  imageUrl: string,
  width: number,
): string | null {
  try {
    const canonical = canonicalizeWikimediaHost(imageUrl);
    const url = new URL(canonical);
    if (!WIKIMEDIA_HOST_PATTERN.test(url.hostname)) {
      return null;
    }

    if (WIKIMEDIA_THUMB_WIDTH_PATTERN.test(url.pathname)) {
      const currentWidth = Number(
        url.pathname.match(WIKIMEDIA_THUMB_WIDTH_PATTERN)?.[1] ?? "",
      );
      if (currentWidth === width && canonical === imageUrl) {
        return imageUrl;
      }
      // Replace only the last width token so existing percent-encoding stays intact.
      const resized = canonical.replace(
        /\/(\d+)px-([^/]+)$/,
        `/${width}px-$2`,
      );
      return resized === canonical && currentWidth === width ? canonical : resized;
    }

    const originalMatch = canonical.match(
      /^(https?:\/\/(?:upload|thumb)\.wikimedia\.org)(\/wikipedia\/[^/]+\/)([0-9a-f]\/[0-9a-f]{2}\/)([^/?#]+)(\?.*)?$/i,
    );
    if (!originalMatch) {
      return null;
    }

    const [, origin, prefix, hashes, file, query = ""] = originalMatch;
    const encodedFile = encodeWikimediaPathSegment(file);
    const thumbFile = /\.svg$/i.test(file)
      ? `${width}px-${encodedFile}.png`
      : `${width}px-${encodedFile}`;
    return `${origin}${prefix}thumb/${hashes}${encodedFile}/${thumbFile}${query}`;
  } catch {
    return null;
  }
}

function encodeWikimediaPathSegment(segment: string): string {
  try {
    return encodeURIComponent(decodeURIComponent(segment)).replace(
      /%20/g,
      "_",
    );
  } catch {
    return encodeURIComponent(segment.replace(/ /g, "_"));
  }
}

function resizeSupabaseImageUrl(imageUrl: string, width: number): string | null {
  const objectUrl = supabaseObjectUrl(imageUrl);
  if (!objectUrl) {
    return null;
  }

  // Hero views skip runtime /render/image. Stored Met originals are already
  // web-sized (~100KB), so the transform cost is not worth a 900px copy.
  if (width === STORAGE_HERO_WIDTH) {
    return objectUrl;
  }

  try {
    const url = new URL(objectUrl);
    url.pathname = url.pathname.replace(
      STORAGE_PUBLIC_PREFIX,
      STORAGE_RENDER_PREFIX,
    );
    url.search = "";
    url.searchParams.set("width", String(width));
    url.searchParams.set("resize", "contain");
    url.searchParams.set("quality", "75");
    return url.toString();
  } catch {
    return null;
  }
}

function supabaseObjectUrl(imageUrl: string): string | null {
  try {
    const url = new URL(imageUrl);
    if (url.pathname.includes(STORAGE_RENDER_PREFIX)) {
      url.pathname = url.pathname.replace(
        STORAGE_RENDER_PREFIX,
        STORAGE_PUBLIC_PREFIX,
      );
      url.search = "";
      return url.toString();
    }
    if (url.pathname.includes(STORAGE_PUBLIC_PREFIX)) {
      url.search = "";
      return url.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function verifiedAlternativeUrls(
  original: string,
  size: ArtworkImageDisplaySize,
): string[] {
  try {
    const url = new URL(original);
    if (url.hostname.toLowerCase() !== "images.metmuseum.org") {
      return [];
    }
    if (url.pathname.includes("/web-large/")) {
      return [original.replace("/web-large/", "/original/")];
    }
    if (size === "hero" && url.pathname.includes("/original/")) {
      return [original.replace("/original/", "/web-large/")];
    }
    return [];
  } catch {
    return [];
  }
}

function decodeIiifComma(value: string): string {
  return value.replace(/\/full\/(\d+)%2C\//gi, "/full/$1,/");
}

function looksLikeMuseumImageHost(host: string): boolean {
  return (
    host.endsWith("khs.go.kr") ||
    host.endsWith("heritage.go.kr") ||
    host.endsWith("mmca.go.kr") ||
    host.endsWith("emuseum.go.kr") ||
    host.endsWith("museum.go.kr") ||
    host.endsWith("louvre.fr") ||
    host.endsWith("moma.org") ||
    host.endsWith("nationalgallery.org.uk") ||
    host.endsWith("nga.gov") ||
    host.endsWith("si.edu")
  );
}

function isHtmlCollectionPage(url: URL): boolean {
  const host = url.hostname.toLowerCase();
  const path = url.pathname.toLowerCase();

  if (IMAGE_PATH_EXTENSION_PATTERN.test(path)) {
    return false;
  }

  if (host.endsWith("heritage.go.kr") && path.includes("/culselectdetail")) {
    return true;
  }
  if (host.endsWith("mmca.go.kr") && path.includes("collectionsdetailpage")) {
    return true;
  }
  if (host.endsWith("moma.org") && path.includes("/collection/works/")) {
    return true;
  }
  if (host.endsWith("nationalgallery.org.uk") && !path.includes("/media/")) {
    return true;
  }
  if (host.endsWith("collections.louvre.fr") && path.includes("/ark:")) {
    return true;
  }
  if (
    (host === "commons.wikimedia.org" || host.endsWith(".wikipedia.org")) &&
    path.includes("/wiki/") &&
    !path.includes("/special:filepath/")
  ) {
    return true;
  }
  if (path.endsWith(".do") || path.endsWith(".html") || path.endsWith(".htm") || path.endsWith(".php")) {
    return true;
  }

  return false;
}

export function metStorageObjectKey(externalId: string | null | undefined): string | null {
  const normalizedId = externalId?.trim() ?? "";
  if (!/^[a-zA-Z0-9._-]+$/.test(normalizedId)) {
    return null;
  }
  return `met/${normalizedId}.jpg`;
}

export function metOriginalIdFromObjectKey(
  objectKey: string | null | undefined,
): string | null {
  const match = objectKey?.trim().match(MET_ORIGINAL_OBJECT_KEY_PATTERN);
  return match?.[1] ?? null;
}

export function metThumbnailObjectKey(
  metId: string | null | undefined,
  width: number,
): string | null {
  const normalizedId = metId?.trim() ?? "";
  if (!/^[a-zA-Z0-9._-]+$/.test(normalizedId)) {
    return null;
  }
  if (width !== STORAGE_CARD_WIDTH && width !== STORAGE_HERO_WIDTH) {
    return null;
  }
  return `${ARTWORK_THUMB_PREFIX}/met/${normalizedId}-${width}.jpg`;
}

export function preGeneratedSupabaseThumbnailUrl(
  imageUrl: string,
  size: ArtworkImageDisplaySize,
): string | null {
  // 900px hero copies are not generated by default: stored Met originals
  // already average ~100KB, so detail views should use the public object.
  if (size !== "card") {
    return null;
  }

  const objectKey = supabaseArtworkObjectKey(imageUrl);
  const metId = metOriginalIdFromObjectKey(objectKey);
  if (!metId) {
    return null;
  }

  const thumbKey = metThumbnailObjectKey(metId, STORAGE_CARD_WIDTH);
  if (!thumbKey) {
    return null;
  }

  return supabasePublicObjectUrlForKey(imageUrl, thumbKey);
}

export function supabasePublicObjectUrlForKey(
  imageUrl: string,
  objectKey: string,
): string | null {
  const objectUrl = supabaseObjectUrl(imageUrl);
  if (!objectUrl) {
    return null;
  }

  try {
    const url = new URL(objectUrl);
    const prefixIndex = url.pathname.indexOf(STORAGE_PUBLIC_PREFIX);
    if (prefixIndex < 0) {
      return null;
    }

    const encoded = objectKey
      .split("/")
      .map((part) => encodeURIComponent(part))
      .join("/");
    url.pathname = `${url.pathname.slice(0, prefixIndex)}${STORAGE_PUBLIC_PREFIX}${encoded}`;
    url.search = "";
    return url.toString();
  } catch {
    return null;
  }
}

function lookupMappedFallback(
  lookup: (artwork: {
    id?: string | null;
    external_source?: string | null;
    external_id?: string | null;
  }) => string | null,
  artwork: ArtworkImageLookup,
): string | null {
  const id = normalizeArtworkLookupText(artwork.id);
  const source = normalizeArtworkLookupText(artwork.external_source).toLowerCase();
  const externalId = normalizeArtworkLookupText(artwork.external_id);

  const byUuidOrSource = lookup({
    id: id || null,
    external_source: source || null,
    external_id: externalId || null,
  });
  if (byUuidOrSource) {
    return byUuidOrSource;
  }

  if (!externalId) {
    return null;
  }

  return lookup({
    id: null,
    external_source: "aic",
    external_id: externalId,
  });
}

function normalizeArtworkLookupText(value: unknown): string {
  if (value == null) {
    return "";
  }
  if (typeof value === "number") {
    return Number.isFinite(value) ? String(value) : "";
  }
  if (typeof value === "bigint") {
    return String(value);
  }
  if (typeof value === "string") {
    return value.trim();
  }
  return "";
}
