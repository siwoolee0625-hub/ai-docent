import {
  artworkDisplayArtist,
  artworkDisplayDescription,
  artworkDisplayTitle,
  type Artwork,
} from "@/lib/artwork";
import { preferredArtworkImageSrc } from "@/lib/artwork-image";
import {
  exhibitionDateRange,
  exhibitionDisplayDescription,
  exhibitionPosterUrl,
  exhibitionVenueLine,
  type Exhibition,
} from "@/lib/exhibition";
import { isPlaceholderArtistName } from "@/lib/localized-text";
import { PWA_APP_NAME } from "@/lib/pwa-brand";
import { getCanonicalShareOrigin } from "@/lib/site-url";

export type SharePayload = {
  title: string;
  text: string;
  url: string;
};

const UNKNOWN_ARTIST_LABEL = "작가 미상";
const SHARE_DESCRIPTION_MAX = 180;

export function artworkSharePath(id: string) {
  return `/artwork/${id}`;
}

export function exhibitionSharePath(id: string) {
  return `/exhibitions/${id}`;
}

export function canonicalSharePath(pathOrUrl: string) {
  const raw = pathOrUrl.trim();
  if (!raw) {
    return "/";
  }

  let pathname = raw;
  try {
    const parsed = /^[a-z][a-z0-9+.-]*:/i.test(raw)
      ? new URL(raw)
      : new URL(raw, "https://ai-docent.invalid");
    pathname = parsed.pathname;
  } catch {
    pathname = raw.split("#")[0]?.split("?")[0] ?? "/";
  }

  const normalized = pathname.replace(/\/{2,}/g, "/").replace(/\/+$/, "");
  return normalized.startsWith("/") ? normalized || "/" : `/${normalized}`;
}

export function canonicalShareUrl(
  pathOrUrl: string,
  origin = getCanonicalShareOrigin(),
) {
  const path = canonicalSharePath(pathOrUrl);
  const base = origin.replace(/\/$/, "");
  return `${base}${path}`;
}

export function artworkSharePayload(
  artwork: Artwork,
  origin = getCanonicalShareOrigin(),
): SharePayload {
  const title = artworkDisplayTitle(artwork);
  const artist = knownArtworkArtist(artwork);
  return {
    title: shareSheetTitle(title),
    text: artist ? `${title} — ${artist}` : title,
    url: canonicalShareUrl(artworkSharePath(artwork.id), origin),
  };
}

export function exhibitionSharePayload(
  exhibition: Pick<
    Exhibition,
    "id" | "title" | "venue" | "city" | "start_date" | "end_date"
  >,
  origin = getCanonicalShareOrigin(),
): SharePayload {
  const title = exhibition.title.trim();
  const venue = exhibitionVenueLine(exhibition).trim();
  const range =
    exhibition.start_date.trim() || exhibition.end_date.trim()
      ? exhibitionDateRange(exhibition)
      : "";
  const detail = [venue, range].filter(Boolean).join(" · ");
  return {
    title: shareSheetTitle(title),
    text: detail ? `${title}\n${detail}` : title,
    url: canonicalShareUrl(exhibitionSharePath(exhibition.id), origin),
  };
}

export function artworkSharePreview(artwork: Artwork) {
  const title = artworkDisplayTitle(artwork);
  const artist = knownArtworkArtist(artwork);
  const description =
    conciseShareText(artworkDisplayDescription(artwork)) ||
    (artist ? `${title} — ${artist}` : title);
  return {
    title,
    description,
    canonicalPath: artworkSharePath(artwork.id),
    canonicalUrl: canonicalShareUrl(artworkSharePath(artwork.id)),
    imageUrl: preferredArtworkImageSrc(artwork.image_url),
  };
}

export function exhibitionSharePreview(
  exhibition: Pick<
    Exhibition,
    | "id"
    | "title"
    | "venue"
    | "city"
    | "start_date"
    | "end_date"
    | "description"
    | "description_ko"
    | "image_url"
    | "image_reuse_status"
  >,
) {
  const title = exhibition.title.trim();
  const venue = exhibitionVenueLine(exhibition).trim();
  const range = exhibitionDateRange(exhibition);
  const description =
    conciseShareText(exhibitionDisplayDescription(exhibition)) ||
    [venue, range].filter(Boolean).join(" · ") ||
    title;
  return {
    title,
    description,
    canonicalPath: exhibitionSharePath(exhibition.id),
    canonicalUrl: canonicalShareUrl(exhibitionSharePath(exhibition.id)),
    imageUrl: exhibitionPosterUrl(exhibition),
  };
}

function shareSheetTitle(name: string) {
  return `${name} · ${PWA_APP_NAME}`;
}

function knownArtworkArtist(artwork: Artwork) {
  const artist = artworkDisplayArtist(artwork);
  if (!artist || artist === UNKNOWN_ARTIST_LABEL || isPlaceholderArtistName(artist)) {
    return null;
  }
  return artist;
}

function conciseShareText(value: string | null | undefined) {
  if (!value) {
    return null;
  }
  const compact = value.replace(/\s+/g, " ").trim();
  if (!compact) {
    return null;
  }
  if (compact.length <= SHARE_DESCRIPTION_MAX) {
    return compact;
  }
  return `${compact.slice(0, SHARE_DESCRIPTION_MAX - 1).trimEnd()}…`;
}
