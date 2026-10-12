import { isPlaceholderArtistName } from "../../lib/localized-text.ts";
import { cleanArtistName, flipLastFirst } from "./catalog-expansion.ts";

export type ClevelandCreator = {
  name?: string | null;
  description?: string | null;
  role?: string | null;
  qualifier?: string | null;
  extent?: string | null;
  use_in_caption?: boolean | null;
};

export type ClevelandLegacyArtist = {
  name?: string | null;
  role?: string | null;
};

export type ClevelandArtistSource = {
  artists?: ClevelandLegacyArtist[] | null;
  creators?: ClevelandCreator[] | null;
};

export type ClevelandArtistParse = {
  artist: string | null;
  needsReview: boolean;
  reviewReason: string | null;
};

const ARTIST_ROLE = /artist|painter|printmaker|sculptor/i;

export function clevelandArtistFromRecord(
  artwork: ClevelandArtistSource,
): ClevelandArtistParse {
  const creators = (artwork.creators ?? []).filter((creator) => creator != null);
  if (creators.length > 0) {
    return parseCreators(creators);
  }

  const artists = (artwork.artists ?? []).filter((artist) => artist != null);
  if (artists.length > 0) {
    return parseLegacyArtists(artists);
  }

  return { artist: null, needsReview: false, reviewReason: null };
}

function parseCreators(creators: ClevelandCreator[]): ClevelandArtistParse {
  const captioned = creators.filter((creator) => creator.use_in_caption !== false);
  const pool = captioned.length > 0 ? captioned : creators;
  const withArtistRole = pool.filter((creator) => {
    const role = creator.role?.trim() ?? "";
    return role.length === 0 || ARTIST_ROLE.test(role);
  });
  const chosen = withArtistRole.length > 0 ? withArtistRole : pool;

  const parts: string[] = [];
  let namedCount = 0;
  let partial = false;

  for (const creator of chosen) {
    const base = creatorBaseName(creator);
    if (!base) {
      continue;
    }
    const qualifier = creator.qualifier?.trim() ?? "";
    if (/^and$/i.test(qualifier) && parts.length > 0) {
      parts[parts.length - 1] = `${parts[parts.length - 1]} and ${base}`;
      continue;
    }
    if (creator.extent?.trim()) {
      partial = true;
    }
    const qualified = applyQualifier(base, qualifier);
    const extent = creator.extent?.trim();
    parts.push(extent ? `${qualified} (${extent})` : qualified);
    namedCount += 1;
  }

  if (parts.length === 0) {
    return { artist: null, needsReview: false, reviewReason: null };
  }

  const needsReview = partial || namedCount > 1;
  return {
    artist: parts.join("; "),
    needsReview,
    reviewReason: !needsReview
      ? null
      : namedCount > 1
        ? "multiple creators"
        : "creator applies only to part of the object",
  };
}

function parseLegacyArtists(artists: ClevelandLegacyArtist[]): ClevelandArtistParse {
  const preferred =
    artists.find((artist) => ARTIST_ROLE.test(artist.role ?? "")) ?? artists[0];
  const name = creatorBaseName({ description: preferred?.name ?? null });
  const extraNames = artists
    .filter((artist) => artist !== preferred)
    .map((artist) => creatorBaseName({ description: artist.name ?? null }))
    .filter((value): value is string => Boolean(value));
  if (!name && extraNames.length === 0) {
    return { artist: null, needsReview: false, reviewReason: null };
  }
  const parts = [name, ...extraNames].filter((value): value is string => Boolean(value));
  return {
    artist: parts.join("; "),
    needsReview: parts.length > 1,
    reviewReason: parts.length > 1 ? "multiple creators" : null,
  };
}

function creatorBaseName(creator: {
  description?: string | null;
  name?: string | null;
}): string | null {
  const raw = trim(creator.description) || trim(creator.name);
  if (!raw) {
    return null;
  }
  const cleaned = flipLastFirst(stripCreatorDecoration(raw));
  if (!cleaned || isPlaceholderArtistName(cleaned)) {
    return null;
  }
  return cleaned;
}

/** Removes trailing life-date clauses, including one nested parenthetical, before last-name flipping. */
function stripCreatorDecoration(value: string): string {
  let text = cleanArtistName(value);
  const trailing = /\s*\((?:[^()]|\([^()]*\))*\)\s*$/u;
  while (trailing.test(text)) {
    const next = text.replace(trailing, "").trim();
    if (!next || next === text) {
      break;
    }
    text = next;
  }
  return text;
}

function applyQualifier(base: string, qualifier: string): string {
  if (!qualifier || /^and$/i.test(qualifier)) {
    return base;
  }
  if (base.toLowerCase().startsWith(qualifier.toLowerCase())) {
    return base;
  }
  return `${qualifier} ${base}`;
}

function trim(value: string | null | undefined): string | null {
  const trimmed = value?.replace(/\s+/g, " ").trim() ?? "";
  return trimmed.length > 0 ? trimmed : null;
}
