import { UNRESOLVED_IMAGELESS_ARTWORK_IDS } from "@/data/unresolved-imageless-artwork-ids";
import { KOREAN_MUST_HAVE_ARTWORKS_DOMESTIC } from "@/data/korean-must-have-artworks-domestic";
import { KOREAN_MUST_HAVE_ARTWORKS } from "@/data/korean-must-have-artworks";
import {
  artworkDisplayArtist,
  artworkDisplayTitle,
  normalizeArtworkLookupText,
  type Artwork,
} from "@/lib/artwork";
import {
  getArtworkImageUrls,
  isArtworkCardPreviewSrc,
} from "@/lib/artwork-image";
import type { ArtworkIdentifyResponse } from "@/lib/artwork-identify-types";
import {
  normalizeArtistLookupKey,
  uniqueArtistLookupNames,
} from "@/lib/artist-lookup";
import { hasHangul } from "@/lib/localized-text";

export const EXPLORE_FEATURED_LIMIT = 12;

export function famousArtworkSearchNeedles(): string[] {
  return FEATURED_FAMOUS_NEEDLES.flatMap((needles) => [...needles]);
}

export function catalogTitleAliasNeedles(query: string): string[] {
  const normalized = query.trim().toLowerCase().replace(/\s+/g, " ");
  if (normalized.length < 3) {
    return [];
  }

  for (const group of FEATURED_FAMOUS_NEEDLES) {
    const aliases = group.map((needle) => needle.toLowerCase());
    if (
      aliases.some(
        (alias) =>
          alias === normalized ||
          alias.includes(normalized) ||
          normalized.includes(alias),
      )
    ) {
      return [...group];
    }
  }

  return [];
}

const KOREAN_DOMESTIC_SOURCES = new Set(["mmca", "emuseum", "cha"]);

const FEATURED_FAMOUS_NEEDLES = [
  [
    "mona lisa",
    "monna lisa",
    "la joconde",
    "joconde",
    "lisa gherardini",
    "모나리자",
  ],
  ["starry night", "별이 빛나는 밤"],
  ["sunflowers", "해바라기"],
  ["liberty leading the people", "민중을 이끄는 자유"],
  ["venus de milo", "밀로의 비너스"],
  ["winged victory of samothrace", "사모트라케의 니케"],
  ["grande jatte", "그랑자트", "그랑드자트"],
  ["the bedroom", "아를의 침실"],
  ["great wave", "가나가와", "가나가와 앞바다의 파도"],
] as const;

/**
 * Recommendation image eligibility.
 * False for the unresolved image-less ID list and for rows with no real
 * card image. Explore browse/search and Scan do not use this as a catalog gate.
 */
export function artworkHasUsableImage(artwork: Artwork): boolean {
  if (UNRESOLVED_IMAGELESS_ARTWORK_IDS.has(artwork.id)) {
    return false;
  }

  return getArtworkImageUrls(artwork, "card").candidates.some(
    (candidate) => !isArtworkCardPreviewSrc(candidate.url),
  );
}

export function isRecommendationImageEligible(artwork: Artwork): boolean {
  return artworkHasUsableImage(artwork);
}

export function hasUsableArtworkImage(
  artwork: { image_url?: string | null },
): boolean {
  return typeof artwork.image_url === "string" && artwork.image_url.trim().length > 0;
}

export function recommendationArtworkCandidates(artworks: Artwork[]): Artwork[] {
  return artworks.filter(isRecommendationImageEligible);
}

export function shouldPreserveImagelessIdentity(
  identity: Pick<ArtworkIdentifyResponse, "status" | "candidates">,
): boolean {
  const winner = identity.candidates[0];
  return (
    identity.status !== "no_match" &&
    winner != null &&
    !artworkHasUsableImage(winner)
  );
}

/**
 * Explore browse order: existing Korean-first ranking among image-backed
 * works, then image-less works. Exact duplicates are collapsed inside each
 * group so an image-less row cannot replace an image-backed canonical.
 */
export function prepareExploreCatalog(artworks: Artwork[]): Artwork[] {
  const withImage: Artwork[] = [];
  const withoutImage: Artwork[] = [];
  for (const artwork of artworks) {
    if (artworkHasUsableImage(artwork)) {
      withImage.push(artwork);
    } else {
      withoutImage.push(artwork);
    }
  }

  return [
    ...rankArtworksKoreanFirst(dedupeExactDiscoveryArtworks(withImage)),
    ...rankArtworksKoreanFirst(dedupeExactDiscoveryArtworks(withoutImage)),
  ];
}

export function isKoreanDomesticArtwork(artwork: Artwork): boolean {
  const source = artwork.external_source?.trim().toLowerCase() ?? "";
  if (KOREAN_DOMESTIC_SOURCES.has(source)) {
    return true;
  }

  const museum = artwork.museum?.trim() ?? "";
  return (
    museum.includes("국립현대미술관") ||
    /국립(중앙|경주|부여|공주|광주|진주|청주|전주|대구|김해|제주|춘천|나주|익산|고궁|한글|민속)박물관/.test(
      museum,
    ) ||
    museum.includes("서울시립") ||
    museum.includes("리움")
  );
}

export function koreanFirstDisplayPriority(artwork: Artwork): number {
  let score = 0;

  if (matchesOverseasMustHave(artwork)) {
    score += 100;
  }
  if (matchesDomesticMustHave(artwork)) {
    score += 90;
  }
  if (isKoreanDomesticArtwork(artwork)) {
    score += 40;
  }
  if (artworkHasUsableImage(artwork)) {
    score += 20;
  }
  if (artwork.title_ko?.trim()) {
    score += 8;
  }
  if (artwork.artist_ko?.trim()) {
    score += 8;
  }
  if (/대한민국|한국/.test(artwork.country ?? "")) {
    score += 5;
  }

  return score;
}

export function sortArtworksKoreanFirst(artworks: Artwork[]): Artwork[] {
  return prepareDiscoveryArtworks(artworks);
}

export function rankArtworksKoreanFirst(artworks: Artwork[]): Artwork[] {
  const ranked = artworks.map((artwork) => ({
    artwork,
    score: koreanFirstDisplayPriority(artwork),
    title: artworkDisplayTitle(artwork),
  }));
  ranked.sort((left, right) => {
    const scoreGap = right.score - left.score;
    if (scoreGap !== 0) {
      return scoreGap;
    }
    const titleGap = left.title.localeCompare(right.title, "ko");
    if (titleGap !== 0) {
      return titleGap;
    }
    return left.artwork.id.localeCompare(right.artwork.id);
  });
  return ranked.map((item) => item.artwork);
}

export function prepareDiscoveryArtworks(artworks: Artwork[]): Artwork[] {
  return preferWorkFamilyRepresentatives(
    dedupeExactDiscoveryArtworks(
      rankArtworksKoreanFirst(artworks.filter(artworkHasUsableImage)),
    ),
  );
}

export function dedupeExactDiscoveryArtworks(artworks: Artwork[]): Artwork[] {
  const groups = groupExactDiscoveryDuplicates(artworks);
  const chosen = new Set(
    groups.map((group) => pickCanonicalDiscoveryArtwork(group).id),
  );
  return artworks.filter((artwork) => chosen.has(artwork.id));
}

export function preferWorkFamilyRepresentatives(artworks: Artwork[]): Artwork[] {
  const familyMembers = new Map<string, Artwork[]>();
  for (const artwork of artworks) {
    const key = workFamilyKey(artwork);
    if (!key) {
      continue;
    }
    const group = familyMembers.get(key) ?? [];
    group.push(artwork);
    familyMembers.set(key, group);
  }

  const representativeByFamily = new Map<string, Artwork>();
  for (const [key, group] of familyMembers) {
    if (!isObviousVariantFamily(group)) {
      continue;
    }
    representativeByFamily.set(key, pickCanonicalDiscoveryArtwork(group));
  }

  const seen = new Set<string>();
  const result: Artwork[] = [];
  for (const artwork of artworks) {
    const key = workFamilyKey(artwork);
    const representative = key ? representativeByFamily.get(key) : undefined;
    if (!representative) {
      result.push(artwork);
      continue;
    }
    if (seen.has(key!)) {
      continue;
    }
    seen.add(key!);
    result.push(representative);
  }
  return result;
}

export function groupExactDiscoveryDuplicates(artworks: Artwork[]): Artwork[][] {
  if (artworks.length === 0) {
    return [];
  }

  const parent = artworks.map((_, index) => index);
  const find = (index: number): number => {
    let current = index;
    while (parent[current] !== current) {
      parent[current] = parent[parent[current]] ?? parent[current];
      current = parent[current];
    }
    return current;
  };
  const union = (left: number, right: number) => {
    const parentLeft = find(left);
    const parentRight = find(right);
    if (parentLeft !== parentRight) {
      parent[parentLeft] = parentRight;
    }
  };

  const byExternal = new Map<string, number>();
  const byImage = new Map<string, number>();
  const byIdentity = new Map<string, number[]>();

  for (let index = 0; index < artworks.length; index += 1) {
    const artwork = artworks[index];
    const externalKey = exactExternalKey(artwork);
    if (externalKey) {
      const existing = byExternal.get(externalKey);
      if (existing != null) {
        union(existing, index);
      } else {
        byExternal.set(externalKey, index);
      }
    }

    const imageKey = exactImageKey(artwork);
    if (imageKey) {
      const existing = byImage.get(imageKey);
      if (existing == null) {
        byImage.set(imageKey, index);
      } else if (areImageDuplicateCandidates(artworks[existing], artwork)) {
        union(existing, index);
      }
    }

    for (const identityKey of exactIdentityKeys(artwork)) {
      const bucket = byIdentity.get(identityKey) ?? [];
      bucket.push(index);
      byIdentity.set(identityKey, bucket);
    }
  }

  for (const indexes of byIdentity.values()) {
    for (let left = 0; left < indexes.length; left += 1) {
      for (let right = left + 1; right < indexes.length; right += 1) {
        if (areExactDuplicateCandidates(artworks[indexes[left]], artworks[indexes[right]])) {
          union(indexes[left], indexes[right]);
        }
      }
    }
  }

  const grouped = new Map<number, Artwork[]>();
  for (let index = 0; index < artworks.length; index += 1) {
    const root = find(index);
    const group = grouped.get(root) ?? [];
    group.push(artworks[index]);
    grouped.set(root, group);
  }
  return Array.from(grouped.values());
}

export function groupObviousWorkFamilies(artworks: Artwork[]): Artwork[][] {
  const grouped = new Map<string, Artwork[]>();
  for (const artwork of artworks) {
    const key = workFamilyKey(artwork);
    if (!key) {
      continue;
    }
    const group = grouped.get(key) ?? [];
    group.push(artwork);
    grouped.set(key, group);
  }
  return Array.from(grouped.values()).filter(isObviousVariantFamily);
}

export function pickFamousExploreArtworks(
  artworks: Artwork[],
  limit = EXPLORE_FEATURED_LIMIT,
): Artwork[] {
  const catalog = dedupeExactDiscoveryArtworks(artworks);
  const featured: Artwork[] = [];
  const seen = new Set<string>();
  const seenFamilies = new Set<string>();

  for (const needles of FEATURED_FAMOUS_NEEDLES) {
    const candidates = catalog.filter(
      (artwork) => matchesAnyNeedle(artwork, needles) && !seen.has(artwork.id),
    );
    const preferred = candidates.filter((artwork) => matchesOverseasMustHave(artwork));
    const match = (preferred.length > 0 ? preferred : candidates).sort(
      (left, right) =>
        needleSpecificity(right, needles) - needleSpecificity(left, needles) ||
        canonicalDiscoveryScore(right) - canonicalDiscoveryScore(left) ||
        compareKoreanFirst(left, right),
    )[0];
    if (!match) {
      continue;
    }
    const representative = pickFamilyRepresentative(catalog, match);
    if (seen.has(representative.id)) {
      continue;
    }
    seen.add(representative.id);
    const family = trackedFamilyKey(catalog, representative);
    if (family) {
      seenFamilies.add(family);
    }
    featured.push(representative);
  }

  for (const artwork of sortArtworksKoreanFirst(catalog)) {
    if (featured.length >= limit) {
      break;
    }
    if (seen.has(artwork.id) || !matchesOverseasMustHave(artwork)) {
      continue;
    }
    const family = trackedFamilyKey(catalog, artwork);
    if (family && seenFamilies.has(family)) {
      continue;
    }
    seen.add(artwork.id);
    if (family) {
      seenFamilies.add(family);
    }
    featured.push(artwork);
  }

  return preferWorkFamilyRepresentatives(featured).slice(0, limit);
}

export function pickKoreanExploreArtworks(
  artworks: Artwork[],
  limit = EXPLORE_FEATURED_LIMIT,
): Artwork[] {
  const domestic = prepareDiscoveryArtworks(artworks.filter(isKoreanDomesticArtwork));
  const featured: Artwork[] = [];
  const seen = new Set<string>();

  for (const artwork of domestic) {
    if (!matchesDomesticMustHave(artwork) || seen.has(artwork.id)) {
      continue;
    }
    seen.add(artwork.id);
    featured.push(artwork);
  }

  for (const artwork of domestic) {
    if (featured.length >= limit) {
      break;
    }
    if (seen.has(artwork.id)) {
      continue;
    }
    seen.add(artwork.id);
    featured.push(artwork);
  }

  return featured.slice(0, limit);
}

export function artworkMatchesExploreQuery(
  artwork: Artwork,
  query: string,
): boolean {
  const normalized = normalizeSearchText(query);
  if (!normalized) {
    return true;
  }

  return artworkSearchHaystack(artwork).includes(normalized);
}

function artworkSearchHaystack(artwork: Artwork): string {
  const aliases: string[] = [
    artwork.title,
    artwork.title_ko ?? "",
    artworkDisplayTitle(artwork),
    artwork.artist ?? "",
    artwork.artist_ko ?? "",
    artworkDisplayArtist(artwork),
  ];

  const overseas = matchingOverseasMustHave(artwork);
  if (overseas?.titleKo) {
    aliases.push(overseas.titleKo);
  }
  if (overseas?.title) {
    aliases.push(overseas.title);
  }
  if (overseas?.artist) {
    aliases.push(overseas.artist);
  }

  const domestic = matchingDomesticMustHave(artwork);
  if (domestic) {
    aliases.push(domestic.title, domestic.titleEn ?? "", domestic.artist);
  }

  return normalizeSearchText(aliases.join(" "));
}

function matchesOverseasMustHave(artwork: Artwork): boolean {
  return matchingOverseasMustHave(artwork) !== null;
}

function matchesDomesticMustHave(artwork: Artwork): boolean {
  return matchingDomesticMustHave(artwork) !== null;
}

const PREPARED_OVERSEAS_MUST_HAVES = KOREAN_MUST_HAVE_ARTWORKS.map((entry) => ({
  entry,
  titles: [entry.title, entry.titleKo ?? ""]
    .map((title) => normalizeSearchText(title))
    .filter((title) => title.length > 0),
  artist: entry.artist,
  artistKey: normalizeSearchText(entry.artist),
}));

const PREPARED_DOMESTIC_MUST_HAVES = KOREAN_MUST_HAVE_ARTWORKS_DOMESTIC.map(
  (entry) => ({
    entry,
    titles: [entry.title, entry.titleEn ?? ""]
      .map((title) => normalizeSearchText(title))
      .filter((title) => title.length > 0),
    artist: entry.artist,
    artistKey: normalizeSearchText(entry.artist),
  }),
);

function matchingOverseasMustHave(artwork: Artwork) {
  const titles = artworkMatchTitles(artwork);
  const names = artworkMatchNames(artwork);
  return (
    PREPARED_OVERSEAS_MUST_HAVES.find(
      (entry) =>
        entry.titles.some((title) => preparedTitlesLooselyMatch(titles, title)) &&
        preparedArtistsLooselyMatch(names, entry.artist, entry.artistKey),
    )?.entry ?? null
  );
}

function matchingDomesticMustHave(artwork: Artwork) {
  const titles = artworkMatchTitles(artwork);
  const names = artworkMatchNames(artwork);
  return (
    PREPARED_DOMESTIC_MUST_HAVES.find(
      (entry) =>
        entry.titles.some((title) => preparedTitlesLooselyMatch(titles, title)) &&
        preparedArtistsLooselyMatch(names, entry.artist, entry.artistKey),
    )?.entry ?? null
  );
}

function artworkMatchTitles(artwork: Artwork): string[] {
  return [artwork.title, artwork.title_ko ?? ""].map(normalizeSearchText);
}

function artworkMatchNames(artwork: Artwork): string[] {
  return [artwork.artist ?? "", artwork.artist_ko ?? ""].map(normalizeSearchText);
}

function preparedTitlesLooselyMatch(
  titles: readonly string[],
  wanted: string,
): boolean {
  if (!wanted) {
    return false;
  }
  return titles.some(
    (title) =>
      title === wanted ||
      title.includes(wanted) ||
      (wanted.length >= 4 && wanted.includes(title) && title.length >= 4),
  );
}

function preparedArtistsLooselyMatch(
  names: readonly string[],
  artist: string,
  wanted: string,
): boolean {
  if (!wanted || wanted === "unknown" || wanted.includes("ancient greek")) {
    return true;
  }
  if (artist === "작가 미상") {
    return true;
  }
  const wantedLast = wanted.split(" ").filter(Boolean).at(-1) ?? wanted;
  return names.some(
    (name) =>
      name.includes(wanted) ||
      name.includes(wantedLast) ||
      (wantedLast.length >= 2 && wanted.includes(name)),
  );
}

function matchesAnyNeedle(artwork: Artwork, needles: readonly string[]): boolean {
  const haystack = [
    artwork.title,
    artwork.title_ko ?? "",
    artworkDisplayTitle(artwork),
    matchingOverseasMustHave(artwork)?.titleKo ?? "",
    matchingOverseasMustHave(artwork)?.title ?? "",
  ]
    .map(normalizeSearchText)
    .join(" ");

  return needles.some((needle) => {
    const normalized = normalizeSearchText(needle);
    return normalized.length > 0 && haystack.includes(normalized);
  });
}

function needleSpecificity(
  artwork: Artwork,
  needles: readonly string[],
): number {
  const titles = [artwork.title, artwork.title_ko ?? ""].map(normalizeSearchText);
  let best = 0;
  for (const needle of needles) {
    const wanted = normalizeSearchText(needle);
    if (!wanted) {
      continue;
    }
    for (const title of titles) {
      if (!title) {
        continue;
      }
      if (title === wanted) {
        best = Math.max(best, 100);
      } else if (title.startsWith(wanted) || title.endsWith(wanted)) {
        best = Math.max(best, 70 + Math.max(0, 30 - title.length));
      } else if (title.includes(wanted)) {
        best = Math.max(best, 20 + Math.max(0, 30 - title.length));
      }
    }
  }
  if (isVariantArtwork(artwork)) {
    best -= 40;
  }
  return best;
}

function compareKoreanFirst(left: Artwork, right: Artwork): number {
  const scoreGap = koreanFirstDisplayPriority(right) - koreanFirstDisplayPriority(left);
  if (scoreGap !== 0) {
    return scoreGap;
  }

  const titleGap = artworkDisplayTitle(left).localeCompare(
    artworkDisplayTitle(right),
    "ko",
  );
  if (titleGap !== 0) {
    return titleGap;
  }

  return left.id.localeCompare(right.id);
}

function normalizeSearchText(value: string): string {
  return normalizeArtworkLookupText(value);
}

function pickCanonicalDiscoveryArtwork(group: Artwork[]): Artwork {
  return [...group].sort((left, right) => {
    const scoreGap = canonicalDiscoveryScore(right) - canonicalDiscoveryScore(left);
    if (scoreGap !== 0) {
      return scoreGap;
    }
    return left.id.localeCompare(right.id);
  })[0];
}

function pickFamilyRepresentative(catalog: Artwork[], artwork: Artwork): Artwork {
  const key = workFamilyKey(artwork);
  if (!key) {
    return artwork;
  }
  const family = catalog.filter((candidate) => workFamilyKey(candidate) === key);
  if (!isObviousVariantFamily(family)) {
    return artwork;
  }
  return pickCanonicalDiscoveryArtwork(family);
}

function isObviousVariantFamily(group: Artwork[]): boolean {
  if (group.length < 2) {
    return false;
  }
  return group.some(isVariantArtwork);
}

function trackedFamilyKey(catalog: Artwork[], artwork: Artwork): string | null {
  const key = workFamilyKey(artwork);
  if (!key) {
    return null;
  }
  const family = catalog.filter((candidate) => workFamilyKey(candidate) === key);
  return isObviousVariantFamily(family) ? key : null;
}

function canonicalDiscoveryScore(artwork: Artwork): number {
  let score = 0;
  if (hangulLabel(artworkDisplayTitle(artwork))) {
    score += 100;
  }
  if (hangulLabel(artworkDisplayArtist(artwork))) {
    score += 80;
  }
  if (artworkHasUsableImage(artwork)) {
    score += 60;
  }
  if (!isVariantArtwork(artwork)) {
    score += 40;
  }
  score += officialSourceScore(artwork);
  score += metadataRichness(artwork);
  return score;
}

function officialSourceScore(artwork: Artwork): number {
  const raw = artwork.external_source?.trim().toLowerCase() ?? "";
  if (raw === "artic") {
    return 8;
  }
  const family = sourceFamily(raw);
  if (!family) {
    return 0;
  }
  if (
    family === "mmca" ||
    family === "emuseum" ||
    family === "cha" ||
    family === "met" ||
    family === "aic" ||
    family === "cleveland" ||
    family === "rijksmuseum" ||
    family === "louvre" ||
    family === "moma" ||
    family === "national_gallery" ||
    family === "nga"
  ) {
    return 25;
  }
  return 5;
}

function metadataRichness(artwork: Artwork): number {
  const fields = [
    artwork.title_ko,
    artwork.artist_ko,
    artwork.year_text,
    artwork.movement,
    artwork.period,
    artwork.medium,
    artwork.museum,
    artwork.country,
    artwork.short_description,
    artwork.historical_context,
    artwork.source_url,
  ];
  return fields.reduce((sum, field) => sum + (field?.trim() ? 2 : 0), 0);
}

function exactExternalKey(artwork: Artwork): string | null {
  const source = sourceFamily(artwork.external_source);
  const externalId = artwork.external_id?.trim().toLowerCase();
  if (!source || !externalId) {
    return null;
  }
  return `${source}:${externalId}`;
}

function exactIdentityKeys(artwork: Artwork): string[] {
  const artist = artistFamilyToken(artwork);
  if (!artist || artist === "unknown" || artist.length < 3) {
    return [];
  }

  const titles = new Set<string>();
  for (const value of [artwork.title, artwork.title_ko ?? ""]) {
    const title = normalizeArtworkLookupText(value);
    if (title.length >= 4 && !isGenericTitle(title)) {
      titles.add(title);
    }
  }

  for (const group of FEATURED_FAMOUS_NEEDLES) {
    const aliases = group.map((needle) => normalizeArtworkLookupText(needle));
    const exactHit = aliases.some((alias) => titles.has(alias));
    if (!exactHit) {
      continue;
    }
    for (const alias of aliases) {
      if (alias.length >= 4) {
        titles.add(alias);
      }
    }
  }

  return [...titles].map((title) => `${title}|${artist}`);
}

function areExactDuplicateCandidates(left: Artwork, right: Artwork): boolean {
  if (isVariantArtwork(left) !== isVariantArtwork(right)) {
    return false;
  }
  if (!externalIdsCompatible(left, right)) {
    return false;
  }
  if (!yearsCompatible(left, right)) {
    return false;
  }
  return museumsCompatible(left, right);
}

function areImageDuplicateCandidates(left: Artwork, right: Artwork): boolean {
  if (isVariantArtwork(left) !== isVariantArtwork(right)) {
    return false;
  }
  if (!artistsCompatible(left, right)) {
    return false;
  }
  if (!museumsCompatible(left, right)) {
    return false;
  }
  return titlesCompatible(left, right);
}

function artistsCompatible(left: Artwork, right: Artwork): boolean {
  const leftArtist = artistFamilyToken(left);
  const rightArtist = artistFamilyToken(right);
  if (!leftArtist || !rightArtist) {
    return true;
  }
  return leftArtist === rightArtist;
}

function titlesCompatible(left: Artwork, right: Artwork): boolean {
  const leftTitles = new Set(artworkTitleTokens(left));
  if (leftTitles.size === 0) {
    return artworkTitleTokens(right).length === 0;
  }
  return artworkTitleTokens(right).some((title) => leftTitles.has(title));
}

function artworkTitleTokens(artwork: Artwork): string[] {
  const titles = [artwork.title, artwork.title_ko ?? ""]
    .map((value) => normalizeArtworkLookupText(value))
    .filter((title) => title.length >= 4);
  const keys = new Set(titles);
  for (const group of FEATURED_FAMOUS_NEEDLES) {
    const aliases = group.map((needle) => normalizeArtworkLookupText(needle));
    if (!aliases.some((alias) => titles.includes(alias))) {
      continue;
    }
    for (const alias of aliases) {
      if (alias.length >= 4) {
        keys.add(alias);
      }
    }
  }
  return [...keys];
}

function isGenericTitle(title: string): boolean {
  if (title.length >= 24) {
    return false;
  }
  return /^(untitled|portrait|self portrait|landscape|still life|study|head|figure|composition|butterfly|plate|bottle|jar|standing buddha|seated buddha|water container|pharmacy jar|wide mouthed bottle|duck head finial)\b/.test(
    title,
  );
}

function externalIdsCompatible(left: Artwork, right: Artwork): boolean {
  const leftSource = sourceFamily(left.external_source);
  const rightSource = sourceFamily(right.external_source);
  const leftId = left.external_id?.trim().toLowerCase() ?? "";
  const rightId = right.external_id?.trim().toLowerCase() ?? "";

  if (leftSource && rightSource && leftSource === rightSource && leftId && rightId) {
    return leftId === rightId;
  }
  if (!leftId || !rightId) {
    return true;
  }
  return leftId === rightId;
}

function yearsCompatible(left: Artwork, right: Artwork): boolean {
  const leftYear = artworkYearKey(left);
  const rightYear = artworkYearKey(right);
  if (!leftYear || !rightYear) {
    return true;
  }
  return leftYear === rightYear;
}

function museumsCompatible(left: Artwork, right: Artwork): boolean {
  const leftInstitution = museumInstitutionKey(left);
  const rightInstitution = museumInstitutionKey(right);
  if (leftInstitution && rightInstitution) {
    return leftInstitution === rightInstitution;
  }

  const leftMuseum = normalizeArtworkLookupText(left.museum ?? "");
  const rightMuseum = normalizeArtworkLookupText(right.museum ?? "");
  if (!leftMuseum || !rightMuseum) {
    return true;
  }
  return (
    leftMuseum === rightMuseum ||
    leftMuseum.includes(rightMuseum) ||
    rightMuseum.includes(leftMuseum)
  );
}

function museumInstitutionKey(artwork: Artwork): string | null {
  const source = sourceFamily(artwork.external_source);
  if (source) {
    return source;
  }

  const museum = normalizeArtworkLookupText(artwork.museum ?? "");
  if (!museum) {
    return null;
  }
  if (/metropolitan|\bmet\b/.test(museum)) {
    return "met";
  }
  if (/art institute of chicago|\baic\b|\bartic\b/.test(museum)) {
    return "aic";
  }
  if (/cleveland/.test(museum)) {
    return "cleveland";
  }
  if (/rijksmuseum/.test(museum)) {
    return "rijksmuseum";
  }
  if (/louvre/.test(museum)) {
    return "louvre";
  }
  if (/\bmoma\b|museum of modern art/.test(museum)) {
    return "moma";
  }
  if (/national gallery/.test(museum)) {
    return "national_gallery";
  }
  if (/국립현대|\bmmca\b/.test(museum)) {
    return "mmca";
  }
  if (/서울시립/.test(museum)) {
    return "sema";
  }
  if (/리움|leeum/.test(museum)) {
    return "leeum";
  }
  return museum;
}

function sourceFamily(source: string | null | undefined): string | null {
  const value = source?.trim().toLowerCase();
  if (!value) {
    return null;
  }
  if (value === "aic" || value === "artic") {
    return "aic";
  }
  if (value === "met" || value === "metmuseum") {
    return "met";
  }
  if (value === "nga" || value === "national_gallery") {
    return value;
  }
  return value;
}

function exactImageKey(artwork: Artwork): string | null {
  const raw = artwork.image_url?.trim();
  if (!raw) {
    return null;
  }

  try {
    const url = new URL(raw);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();
    const pathname = decodeURIComponent(url.pathname);
    const filePathMatch = pathname.match(/\/special\/filepath\/([^/]+)/i);
    if (filePathMatch?.[1]) {
      return `commons:${filePathMatch[1].toLowerCase()}`;
    }
    const commonsMatch = pathname.match(
      /\/wikipedia\/commons\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/]+)/i,
    );
    if (commonsMatch?.[1]) {
      return `commons:${commonsMatch[1].toLowerCase()}`;
    }
    const path = pathname
      .replace(/\/full\/[^/]+\/\d+\/default\.[a-z0-9]+$/i, "")
      .toLowerCase();
    if (path.length < 12) {
      return null;
    }
    return `${host}${path}`;
  } catch {
    return null;
  }
}

function workFamilyKey(artwork: Artwork): string | null {
  const artist = artistFamilyToken(artwork);
  const core = coreWorkTitle(artwork);
  if (!artist || !core || core.length < 8) {
    return null;
  }
  return `${artist}|${core}`;
}

function artistFamilyToken(artwork: Artwork): string | null {
  const keys = uniqueArtistLookupNames(artwork)
    .map(normalizeArtistLookupKey)
    .filter(Boolean);
  const latin = keys.find((key) => /^[a-z0-9 ]+$/.test(key));
  return latin ?? keys.sort()[0] ?? null;
}

function coreWorkTitle(artwork: Artwork): string {
  let title = artwork.title
    .replace(VARIANT_PREFIX, "")
    .replace(VARIANT_PARENS, "")
    .replace(/^["'“”]+|["'“”]+$/g, "")
    .replace(/\b(1[5-9]\d{2}|20\d{2})\b/g, "");
  title = normalizeArtworkLookupText(title);
  title = title
    .replace(/^(oil|painted|preparatory|preliminary|color|colour|small)\s+/g, "")
    .replace(/^(sketch|study|studies|cartoon|drawing|design|impression)\s+(for|of|to)\s+/g, "")
    .replace(/\s+(study|sketch|습작)$/g, "")
    .replace(/를 위한( 유화)? 습작$/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return title;
}

const VARIANT_PREFIX =
  /^((oil|painted|preparatory|preliminary|color|colour|small)\s+)*(sketch|study|studies|cartoon|modello|drawing|design)\s+(for|of|to)\s+/i;
const VARIANT_PARENS =
  /\s*\(([^)]*(study|sketch|impression|version|variant|습작)[^)]*)\)\s*$/i;
const VARIANT_HINT =
  /\b(oil sketch|study for|studies for|sketch for|study of|습작|스케치)\b/i;

function isVariantArtwork(artwork: Artwork): boolean {
  return [artwork.title, artwork.title_ko ?? ""].some((title) => {
    const trimmed = title.trim();
    return Boolean(
      trimmed &&
        (VARIANT_PREFIX.test(trimmed) ||
          VARIANT_PARENS.test(trimmed) ||
          VARIANT_HINT.test(trimmed)),
    );
  });
}

function artworkYearKey(artwork: Artwork): string | null {
  const match = artwork.year_text?.match(/\b(1[5-9]\d{2}|20\d{2})\b/);
  return match?.[1] ?? null;
}

function hangulLabel(value: string): boolean {
  return hasHangul(value) && value !== "작가 미상";
}
