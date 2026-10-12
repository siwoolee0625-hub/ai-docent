import {
  fetchJson,
  isNamedArtist,
  isUsableImageUrl,
  nullableText,
  RequestThrottle,
  stripHtml,
  type ArtworkSeedRow,
  type SkippedRecord,
} from "./artwork-import.ts";
import { normalizeMovementLabel } from "../../data/movement-normalization.ts";
import {
  catalogDuplicateReason,
  contentKey,
  famousArtistCanonical,
  FAMOUS_ARTIST_TARGETS,
  identityKey,
  skipReasonForRecord,
  titleArtistMuseumKey,
  type ExpansionCandidate,
} from "./catalog-expansion.ts";
import type { CatalogArtwork } from "./artwork-catalog-index.ts";

const MET_SEARCH_URL =
  "https://collectionapi.metmuseum.org/public/collection/v1.1/search";
const MET_OBJECT_URL =
  "https://collectionapi.metmuseum.org/public/collection/v1/objects";
const AIC_API_BASE = "https://api.artic.edu/api/v1";
const AIC_SEARCH_URL = `${AIC_API_BASE}/artworks/search`;
const AIC_IIIF_BASE = "https://www.artic.edu/iiif/2";
const MET_HEADERS = {
  Referer: "https://www.metmuseum.org/",
  Accept: "application/json",
};
const AIC_FIELDS = [
  "id",
  "title",
  "artist_title",
  "date_display",
  "medium_display",
  "place_of_origin",
  "style_title",
  "style_titles",
  "classification_title",
  "description",
  "short_description",
  "image_id",
  "is_public_domain",
].join(",");

const throttle = new RequestThrottle(700);
const MAX_PER_ARTIST = 6;

type MetSearchResponse = {
  objectIDs?: number[] | null;
};

type MetObject = {
  objectID?: number;
  isPublicDomain?: boolean;
  title?: string | null;
  artistDisplayName?: string | null;
  objectDate?: string | null;
  medium?: string | null;
  country?: string | null;
  culture?: string | null;
  period?: string | null;
  primaryImage?: string | null;
  primaryImageSmall?: string | null;
  objectURL?: string | null;
  classification?: string | null;
  department?: string | null;
};

type AicArtwork = {
  id?: number;
  title?: string | null;
  artist_title?: string | null;
  date_display?: string | null;
  medium_display?: string | null;
  place_of_origin?: string | null;
  style_title?: string | null;
  style_titles?: string[] | null;
  classification_title?: string | null;
  description?: string | null;
  short_description?: string | null;
  image_id?: string | null;
  is_public_domain?: boolean | null;
};

type AicSearchResponse = {
  data?: AicArtwork[];
  config?: { iiif_url?: string };
};

function artistMatches(canonical: string, actual: string | null): boolean {
  const name = nullableText(actual);
  if (!name) return false;
  return famousArtistCanonical(name) === canonical || name.toLowerCase().includes(canonical.toLowerCase().split(" ").at(-1) ?? "___");
}

function mapMet(object: MetObject): ArtworkSeedRow | { error: string } {
  if (object.isPublicDomain !== true) {
    return { error: "isPublicDomain is not true" };
  }
  const title = nullableText(object.title);
  const artist = nullableText(object.artistDisplayName);
  const imageUrl =
    nullableText(object.primaryImageSmall) ?? nullableText(object.primaryImage);
  if (!title || typeof object.objectID !== "number") {
    return { error: "missing title or objectID" };
  }
  const skip = skipReasonForRecord({
    title,
    artist,
    medium: nullableText(object.medium) ?? nullableText(object.classification),
    type: nullableText(object.classification),
    department: nullableText(object.department),
    imageUrl,
    allowUnknownArtist: /ceramic|porcelain|sculpture|bronze|jade/i.test(
      `${object.medium ?? ""} ${object.classification ?? ""}`,
    ),
  });
  if (skip) return { error: skip };
  if (!artist || !isNamedArtist(artist)) {
    return { error: "missing artist" };
  }
  if (!imageUrl || !isUsableImageUrl(imageUrl)) {
    return { error: "missing image" };
  }
  return {
    external_source: "met",
    external_id: String(object.objectID),
    title,
    title_ko: null,
    artist,
    artist_ko: null,
    year_text: nullableText(object.objectDate),
    movement: null,
    period: nullableText(object.period),
    medium: nullableText(object.medium),
    museum: "The Metropolitan Museum of Art",
    country: nullableText(object.country) ?? nullableText(object.culture),
    short_description: null,
    historical_context: null,
    image_url: imageUrl,
    source_url: nullableText(object.objectURL),
    image_license: "Public Domain / The Met Open Access",
    is_public_domain: true,
  };
}

function mapAic(artwork: AicArtwork, iiifBase: string): ArtworkSeedRow | { error: string } {
  if (artwork.is_public_domain !== true) {
    return { error: "is_public_domain is not true" };
  }
  const title = nullableText(artwork.title);
  const artist = nullableText(artwork.artist_title);
  const imageId = nullableText(artwork.image_id);
  if (!title || typeof artwork.id !== "number" || !imageId) {
    return { error: "missing title, id, or image" };
  }
  const imageUrl = `${iiifBase.replace(/\/$/, "")}/${imageId}/full/843,/0/default.jpg`;
  const skip = skipReasonForRecord({
    title,
    artist,
    medium: nullableText(artwork.medium_display),
    type: nullableText(artwork.classification_title),
    imageUrl,
    allowUnknownArtist: false,
  });
  if (skip) return { error: skip };
  if (!artist || !isNamedArtist(artist)) {
    return { error: "missing artist" };
  }
  return {
    external_source: "aic",
    external_id: String(artwork.id),
    title,
    title_ko: null,
    artist,
    artist_ko: null,
    year_text: nullableText(artwork.date_display),
    movement: normalizeMovementLabel(
      nullableText(artwork.style_title) ??
        nullableText(artwork.style_titles?.find((value) => nullableText(value))),
    ),
    period: null,
    medium: nullableText(artwork.medium_display),
    museum: "Art Institute of Chicago",
    country: nullableText(artwork.place_of_origin),
    short_description: stripHtml(artwork.short_description),
    historical_context: stripHtml(artwork.description),
    image_url: imageUrl,
    source_url: `https://www.artic.edu/artworks/${artwork.id}`,
    image_license: "CC0 1.0 Universal (Art Institute of Chicago Open Access)",
    is_public_domain: true,
  };
}

function catalogSets(catalog: CatalogArtwork[]) {
  return {
    identity: new Set(catalog.map((row) => `${row.external_source}:${row.external_id}`)),
    content: new Set(
      catalog.map((row) =>
        contentKey({
          title: row.title,
          artist: row.artist,
          year_text: row.year_text,
          museum: row.museum ?? "",
        }),
      ),
    ),
    titleArtistMuseum: new Set(
      catalog.map((row) =>
        titleArtistMuseumKey({
          title: row.title,
          artist: row.artist,
          museum: row.museum ?? "",
        }),
      ),
    ),
  };
}

export async function collectMetAicGapFill(options: {
  catalog: CatalogArtwork[];
  existingCandidates: ExpansionCandidate[];
  thinArtistCanonicals: string[];
}): Promise<{
  rows: ExpansionCandidate[];
  skipped: SkippedRecord[];
  fetchedCount: number;
  duplicateCount: number;
}> {
  const rows: ExpansionCandidate[] = [];
  const skipped: SkippedRecord[] = [];
  const seen = new Set([
    ...options.existingCandidates.map(identityKey),
    ...options.catalog.map((row) => `${row.external_source}:${row.external_id}`),
  ]);
  const sets = catalogSets(options.catalog);
  let fetchedCount = 0;
  let duplicateCount = 0;

  const targets = FAMOUS_ARTIST_TARGETS.filter((item) =>
    options.thinArtistCanonicals.includes(item.canonical),
  );

  for (const target of targets) {
    console.log(`Gap fill Met: ${target.canonical}`);
    const search = await fetchJson<MetSearchResponse>(
      `${MET_SEARCH_URL}?${new URLSearchParams({
        q: target.canonical,
        isPublicDomain: "true",
        hasImages: "true",
        limit: "40",
        offset: "0",
      }).toString()}`,
      { throttle, attempts: 5, init: { headers: MET_HEADERS } },
    );
    if (!search.ok) {
      skipped.push({ identifier: `met gap ${target.canonical}`, reason: search.error });
    } else {
      let accepted = 0;
      for (const objectId of search.data.objectIDs ?? []) {
        if (accepted >= MAX_PER_ARTIST) break;
        fetchedCount += 1;
        const detail = await fetchJson<MetObject>(`${MET_OBJECT_URL}/${objectId}`, {
          throttle,
          attempts: 5,
          init: { headers: MET_HEADERS },
        });
        if (!detail.ok) {
          skipped.push({ identifier: `met:${objectId}`, reason: detail.error });
          continue;
        }
        const mapped = mapMet(detail.data);
        if ("error" in mapped) {
          skipped.push({ identifier: `met:${objectId}`, reason: mapped.error });
          continue;
        }
        if (!artistMatches(target.canonical, mapped.artist)) {
          continue;
        }
        const key = identityKey(mapped);
        if (seen.has(key)) {
          duplicateCount += 1;
          continue;
        }
        const duplicate = catalogDuplicateReason(
          mapped,
          options.catalog,
          sets.identity,
          sets.content,
          sets.titleArtistMuseum,
        );
        if (duplicate) {
          duplicateCount += 1;
          skipped.push({ identifier: key, reason: duplicate });
          continue;
        }
        seen.add(key);
        rows.push({ ...mapped, queryLabel: `met gap ${target.canonical}` });
        accepted += 1;
      }
    }

    console.log(`Gap fill AIC: ${target.canonical}`);
    const aic = await fetchJson<AicSearchResponse>(AIC_SEARCH_URL, {
      throttle,
      init: {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          q: target.canonical,
          query: {
            bool: {
              must: [{ term: { is_public_domain: true } }],
            },
          },
          fields: AIC_FIELDS.split(","),
          limit: 12,
        }),
      },
    });
    if (!aic.ok) {
      skipped.push({ identifier: `aic gap ${target.canonical}`, reason: aic.error });
      continue;
    }
    const iiifBase = aic.data.config?.iiif_url ?? AIC_IIIF_BASE;
    let acceptedAic = 0;
    for (const artwork of aic.data.data ?? []) {
      if (acceptedAic >= MAX_PER_ARTIST) break;
      fetchedCount += 1;
      const mapped = mapAic(artwork, iiifBase);
      if ("error" in mapped) {
        skipped.push({
          identifier: `aic:${artwork.id ?? "?"}`,
          reason: mapped.error,
        });
        continue;
      }
      if (!artistMatches(target.canonical, mapped.artist)) continue;
      const key = identityKey(mapped);
      if (seen.has(key)) {
        duplicateCount += 1;
        continue;
      }
      const duplicate = catalogDuplicateReason(
        mapped,
        options.catalog,
        sets.identity,
        sets.content,
        sets.titleArtistMuseum,
      );
      if (duplicate) {
        duplicateCount += 1;
        skipped.push({ identifier: key, reason: duplicate });
        continue;
      }
      seen.add(key);
      rows.push({ ...mapped, queryLabel: `aic gap ${target.canonical}` });
      acceptedAic += 1;
    }
  }

  return { rows, skipped, fetchedCount, duplicateCount };
}
