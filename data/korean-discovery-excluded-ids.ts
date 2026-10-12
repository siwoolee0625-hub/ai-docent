/**
 * Korean catalog rows whose image_url is nonblank but not usable:
 * HTTP failure, HTML/error body, or unclear reuse.
 * Blank rows are already excluded by artworkHasUsableImage.
 * Normal discovery cards use this set. Do not delete the artworks.
 */
export const KOREAN_DISCOVERY_EXCLUDED_IDS: ReadonlySet<string> = new Set([

]);
