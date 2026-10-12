import {
  normalizeExhibitionTitle,
  stripDuplicatedVenueFragment,
} from "../../lib/exhibition-title.ts";
import { koreaTodayIso } from "../../lib/exhibitions.ts";
import {
  catalogWorksForArtist,
  loadArtworkCatalogIndex,
  type CatalogArtwork,
} from "./artwork-catalog-index.ts";
import {
  nullableText,
  sqlLiteral,
  stripHtml,
  writeSeedFile,
} from "./artwork-import.ts";
import {
  collectKoreanExhibitions,
  type ExhibitionArtistSeed,
  type ExhibitionSeedRow,
  type ExhibitionTagSeed,
  type SkippedExhibition,
} from "./korean-exhibition-import.ts";
import {
  lookupWikidataArtist,
  resolveWikidataLabels,
  type WikidataArtist,
} from "./wikidata-artist.ts";

export type ImageReuseStatus =
  | "none"
  | "kogl_type0"
  | "kogl_type1"
  | "public_domain"
  | "wikimedia_commons";

export type ArtistProfileSeed = {
  canonical_name: string;
  name_ko: string | null;
  name_en: string | null;
  birth_year: number | null;
  death_year: number | null;
  nationality: string | null;
  movement: string | null;
  short_bio: string | null;
  image_url: string | null;
  source_url: string;
  majorWorks: CatalogArtwork[];
};

export type ExhibitionArtistV2 = ExhibitionArtistSeed & {
  role: string | null;
  display_order: number;
  featured: boolean;
  profile_key: string | null;
};

export type ExhibitionWorkSeed = {
  title: string;
  artist_name: string | null;
  year_text: string | null;
  image_url: string | null;
  source_url: string;
  display_order: number;
  artwork: CatalogArtwork | null;
};

export type ExhibitionV2Seed = Omit<ExhibitionSeedRow, "artists"> & {
  image_source_url: string | null;
  image_license: string | null;
  image_reuse_status: ImageReuseStatus | null;
  description_source_url: string | null;
  artists: ExhibitionArtistV2[];
  works: ExhibitionWorkSeed[];
};

export type ExhibitionV2QualityReport = {
  generatedAt: string;
  today: string;
  fetchedCount: number;
  duplicateCount: number;
  retained: number;
  dropped: number;
  withOfficialImage: number;
  withArtistProfiles: number;
  withArtistMajorWorks: number;
  withConfirmedExhibitionWorks: number;
  withOfficialIntroduction: number;
  sourceDistribution: Record<string, number>;
  retainedTitles: string[];
  droppedRows: Array<{ identifier: string; title?: string; reason: string }>;
};

const TARGET_MIN = 30;
const TARGET_MAX = 50;

const PRIORITY_VENUE =
  /국립현대미술관|서울시립|리움|호암|국립중앙박물관|국립\S{0,12}박물관|예술의전당|한가람|이응노미술관|경기도미술관|대전시립미술관|울산시립미술관|부산시립미술관|대구미술관|광주시립미술관|아르코미술관|사비나미술관|제주현대미술관|대림미술관|아모레|MMCA|SeMA|Leeum/i;

const DROP_VENUE =
  /CGV|온라인 갤러리|주캐나다|문화원|취미인간|아트허브|동작아트갤러리|봄내극장|갤러리\s*원$|갤러리오로라|금산갤러리|인가희|갤러리 조이|갤러리그라프|유엠 갤러리|오션갤러리|비커밍|스페이스포포|갤러리 플래닛|아트 포 랩|양주시립미술창작/i;

const DROP_TITLE =
  /리플렛|리플릿|워크숍|강연|모집|공고|설명회|인력양성|현장탐구|통신교육|어린이 문화유산 그림전|개방 수장고 개편|플레이 라운지|유휴공간|신진미술인 지원|자치구 협력|투어링 케이-아츠|박물관 속 작은 전시/i;

export async function buildKoreanExhibitionV2(): Promise<{
  exhibitions: ExhibitionV2Seed[];
  profiles: ArtistProfileSeed[];
  skipped: SkippedExhibition[];
  report: ExhibitionV2QualityReport;
}> {
  const collected = await collectKoreanExhibitions();
  const skipped: SkippedExhibition[] = [...collected.skipped];
  const droppedRows: ExhibitionV2QualityReport["droppedRows"] = collected.skipped.map(
    (item) => ({ identifier: item.identifier, reason: item.reason }),
  );

  const catalog = await loadArtworkCatalogIndex();
  const normalized: ExhibitionSeedRow[] = [];
  const seenContent = new Set<string>();

  for (const row of collected.rows) {
    const prepared = prepareExhibitionRow(row);
    if (!prepared.ok) {
      skipped.push({ identifier: `${row.external_source}:${row.external_id}`, reason: prepared.reason });
      droppedRows.push({
        identifier: `${row.external_source}:${row.external_id}`,
        title: row.title,
        reason: prepared.reason,
      });
      continue;
    }

    const contentKey = [
      prepared.row.title.toLowerCase().replace(/\s+/g, " "),
      prepared.row.start_date,
      prepared.row.end_date,
    ].join("|");
    if (seenContent.has(contentKey)) {
      skipped.push({
        identifier: `${row.external_source}:${row.external_id}`,
        reason: "duplicate exhibition",
      });
      droppedRows.push({
        identifier: `${row.external_source}:${row.external_id}`,
        title: prepared.row.title,
        reason: "duplicate exhibition",
      });
      continue;
    }
    seenContent.add(contentKey);
    normalized.push(prepared.row);
  }

  const ranked = normalized
    .map((row) => ({ row, score: qualityScore(row) }))
    .sort((left, right) => right.score - left.score);

  const kept: ExhibitionSeedRow[] = [];
  for (const item of ranked) {
    const quality = evaluateQuality(item.row, item.score);
    if (!quality.ok) {
      skipped.push({
        identifier: `${item.row.external_source}:${item.row.external_id}`,
        reason: quality.reason,
      });
      droppedRows.push({
        identifier: `${item.row.external_source}:${item.row.external_id}`,
        title: item.row.title,
        reason: quality.reason,
      });
      continue;
    }
    kept.push(item.row);
    if (kept.length >= TARGET_MAX) {
      break;
    }
  }

  if (kept.length > TARGET_MAX) {
    kept.length = TARGET_MAX;
  }

  const profileMap = new Map<string, ArtistProfileSeed>();
  const exhibitions: ExhibitionV2Seed[] = [];

  for (const row of kept) {
    const artists = toV2Artists(row);
    await attachArtistProfiles(artists, row, profileMap, catalog);
    const works = confirmedWorksFor(row, catalog);
    exhibitions.push({
      ...row,
      description: clipIntroduction(row.description),
      image_url: null,
      image_source_url: null,
      image_license: null,
      image_reuse_status: row.image_url ? null : "none",
      description_source_url: row.official_url,
      artists,
      works,
    });
  }

  await applySemaKoglImages(exhibitions);

  const qids = [
    ...profileMap.values(),
  ].flatMap((profile) =>
    [profile.nationality, profile.movement].filter(
      (value): value is string => Boolean(value && /^Q\d+$/.test(value)),
    ),
  );
  const labels = await resolveWikidataLabels(qids);
  for (const profile of profileMap.values()) {
    if (profile.nationality && labels.has(profile.nationality)) {
      profile.nationality = labels.get(profile.nationality) ?? profile.nationality;
    }
    if (profile.movement && labels.has(profile.movement)) {
      profile.movement = labels.get(profile.movement) ?? profile.movement;
    }
    if (profile.nationality && /^Q\d+$/.test(profile.nationality)) {
      profile.nationality = null;
    }
    if (profile.movement && /^Q\d+$/.test(profile.movement)) {
      profile.movement = null;
    }
  }

  const today = koreaTodayIso();
  const sourceDistribution: Record<string, number> = {};
  for (const row of exhibitions) {
    sourceDistribution[row.external_source] =
      (sourceDistribution[row.external_source] ?? 0) + 1;
  }

  const report: ExhibitionV2QualityReport = {
    generatedAt: new Date().toISOString(),
    today,
    fetchedCount: collected.fetchedCount,
    duplicateCount: collected.duplicateCount,
    retained: exhibitions.length,
    dropped: droppedRows.length,
    withOfficialImage: exhibitions.filter((row) => row.image_url).length,
    withArtistProfiles: exhibitions.filter((row) =>
      row.artists.some((artist) => artist.profile_key),
    ).length,
    withArtistMajorWorks: exhibitions.filter((row) =>
      row.artists.some((artist) => {
        const profile = artist.profile_key
          ? profileMap.get(artist.profile_key)
          : null;
        return Boolean(profile && profile.majorWorks.length > 0);
      }),
    ).length,
    withConfirmedExhibitionWorks: exhibitions.filter((row) => row.works.length > 0)
      .length,
    withOfficialIntroduction: exhibitions.filter((row) =>
      Boolean(row.description && row.description.length >= 80),
    ).length,
    sourceDistribution,
    retainedTitles: exhibitions.map(
      (row) => `${row.title} · ${row.venue} · ${row.start_date}–${row.end_date}`,
    ),
    droppedRows,
  };

  if (exhibitions.length < TARGET_MIN) {
    console.warn(
      `Quality catalog has ${exhibitions.length} exhibitions (target ${TARGET_MIN}–${TARGET_MAX}).`,
    );
  }

  return {
    exhibitions,
    profiles: [...profileMap.values()].sort((left, right) =>
      left.canonical_name.localeCompare(right.canonical_name, "ko"),
    ),
    skipped,
    report,
  };
}

function prepareExhibitionRow(
  row: ExhibitionSeedRow,
): { ok: true; row: ExhibitionSeedRow } | { ok: false; reason: string } {
  const normalized = normalizeExhibitionTitle(row.title);
  if (!normalized.ok) {
    return { ok: false, reason: normalized.reason };
  }

  const title = stripDuplicatedVenueFragment(normalized.title, row.venue);
  const venue = nullableText(row.venue);
  if (!venue) {
    return { ok: false, reason: "missing venue" };
  }
  if (!row.official_url) {
    return { ok: false, reason: "missing official detail URL" };
  }
  if (row.end_date < koreaTodayIso()) {
    return { ok: false, reason: "already ended" };
  }
  if (DROP_VENUE.test(venue) || /캐나다|뉴욕|파리 문화원/.test(venue)) {
    return { ok: false, reason: "venue is overseas, generic, or not a visual-art institution" };
  }
  if (DROP_TITLE.test(title) || DROP_TITLE.test(row.title)) {
    return { ok: false, reason: "low-quality or non-art listing" };
  }
  if (/협력전시[가-힣]/.test(title.replace(/\s+/g, ""))) {
    return { ok: false, reason: "malformed concatenated exhibition title" };
  }
  if (!isVisualArtRecord(title, venue, row.external_source)) {
    return { ok: false, reason: "not a visual-art exhibition" };
  }

  const koreanVenue = koreanizeVenue(venue, title);

  return {
    ok: true,
    row: {
      ...row,
      title,
      venue: koreanVenue,
      city: row.city ?? cityFromVenue(koreanVenue),
      address: row.address ?? semaAddress(koreanVenue),
      artists: namedArtists(row.artists, title),
      description: clipIntroduction(row.description),
    },
  };
}

function evaluateQuality(
  row: ExhibitionSeedRow,
  score: number,
): { ok: true } | { ok: false; reason: string } {
  const priority = isPrioritySource(row);
  if (row.external_source === "culture-portal" && !PRIORITY_VENUE.test(row.venue)) {
    return { ok: false, reason: "Culture Portal record is not from a major public museum/gallery" };
  }
  if (
    row.external_source === "culture-portal" &&
    !(row.description && row.description.length >= 40) &&
    row.artists.length === 0 &&
    !/국립현대미술관|서울시립|리움|한가람|이응노|경기도미술관|대전시립|울산시립|아르코|사비나|제주현대/.test(
      row.venue + row.title,
    )
  ) {
    return {
      ok: false,
      reason: "Culture Portal record lacks introduction, named artists, and a core venue",
    };
  }
  if (!priority && score < 5) {
    return { ok: false, reason: "below quality threshold" };
  }
  if (priority && score < 3 && !row.description) {
    return { ok: false, reason: "priority venue record has no introduction" };
  }
  return { ok: true };
}

function qualityScore(row: ExhibitionSeedRow): number {
  let score = 0;
  if (row.external_source === "mmca") score += 6;
  else if (row.external_source === "sema") score += 5;
  else if (row.external_source === "leeum") score += 5;
  else if (row.external_source === "sac") score += 4;
  else if (PRIORITY_VENUE.test(row.venue)) score += 4;
  else score += 1;

  if (row.description && row.description.length >= 120) score += 4;
  else if (row.description && row.description.length >= 40) score += 2;

  if (row.artists.length === 1) score += 3;
  else if (row.artists.length > 1) score += 2;

  if (row.official_url) score += 1;
  if (/어린이|교육전시|가족/.test(`${row.title} ${row.description ?? ""}`)) score -= 2;
  if (/수장고/.test(row.title)) score -= 1;
  if (/디자인|SPECTRUM/.test(row.title) && row.external_source === "ddp") score += 1;
  return score;
}

function isPrioritySource(row: ExhibitionSeedRow): boolean {
  return (
    row.external_source === "mmca" ||
    row.external_source === "sema" ||
    row.external_source === "leeum" ||
    row.external_source === "sac" ||
    PRIORITY_VENUE.test(row.venue)
  );
}

function isVisualArtRecord(
  title: string,
  venue: string,
  source: string,
): boolean {
  const text = `${title} ${venue}`;
  if (/콘서트|오페라|뮤지컬|연극|무용|발레|체육|버스킹|뷰티|아기상어/.test(text)) {
    return false;
  }
  if (/역사박물관|해양박물관|생활사박물관|DMZ|애니메이션박물관/.test(venue) && !/미술/.test(title)) {
    return false;
  }
  if (source === "mmca" || source === "sema" || source === "leeum") {
    return true;
  }
  return /미술관|갤러리|아트|리움|한가람|국립현대|시립미|호암|대림|사진미|미술아카이브|뮤지엄|박물관|DDP|디디피/.test(
    text,
  );
}

function namedArtists(
  artists: ExhibitionArtistSeed[],
  title: string,
): ExhibitionArtistSeed[] {
  const parsed = artists.length > 0 ? artists : parseArtistsFromTitle(title);
  const unique: ExhibitionArtistSeed[] = [];
  const seen = new Set<string>();
  for (const artist of parsed) {
    const name = cleanArtistName(artist.artist_name);
    if (!name) {
      continue;
    }
    const key = name.toLowerCase();
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    unique.push({
      artist_name: name,
      artist_name_ko: hangulOrNull(artist.artist_name_ko ?? name),
    });
  }
  return unique;
}

function parseArtistsFromTitle(title: string): ExhibitionArtistSeed[] {
  const match = title.match(/^([가-힣A-Za-z][가-힣A-Za-z·.\s-]{1,30})\s*[:：]/);
  const name = match?.[1]?.trim();
  if (!name || /공간|전시|뮤지엄|환경|안으로|라운지|아이디어/.test(name)) {
    return [];
  }
  return [{ artist_name: name, artist_name_ko: hangulOrNull(name) }];
}

function cleanArtistName(value: string): string | null {
  const text = value
    .replace(/\s*등[^,]*$/, "")
    .replace(/\s*\(b\.\s*\d{4}\s*\)/gi, "")
    .replace(/\s*작가$/, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!text || text.length < 2 || text.length > 50) {
    return null;
  }
  if (/^[-–—]|^(9인|다수|미정|없음|작가미상|\d+여\s*명)$/i.test(text.replace(/\s+/g, ""))) {
    return null;
  }
  if (/^\d/.test(text) || /여\s*명|점$/.test(text)) {
    return null;
  }
  return text;
}

function toV2Artists(row: ExhibitionSeedRow): ExhibitionArtistV2[] {
  const featuredLimit = row.artists.length <= 3 ? row.artists.length : 4;
  return row.artists.map((artist, index) => {
    const inTitle = row.title.includes(artist.artist_name_ko ?? artist.artist_name);
    const featured =
      row.artists.length <= 3 || inTitle || index < featuredLimit;
    return {
      ...artist,
      role: row.artists.length === 1 ? "개인전" : "참여 작가",
      display_order: index + 1,
      featured,
      profile_key: null,
    };
  });
}

async function attachArtistProfiles(
  artists: ExhibitionArtistV2[],
  row: ExhibitionSeedRow,
  profileMap: Map<string, ArtistProfileSeed>,
  catalog: CatalogArtwork[],
): Promise<void> {
  const featured = artists.filter((artist) => artist.featured).slice(0, 6);
  for (const artist of featured) {
    const key = artist.artist_name_ko ?? artist.artist_name;
    const existing = findProfile(profileMap, key);
    if (existing) {
      artist.profile_key = existing.canonical_name;
      continue;
    }

    const museumFacts = factsFromIntroduction(row.description, key);
    let wikidata: WikidataArtist | null = null;
    try {
      wikidata = await lookupWikidataArtist(key);
      if (!wikidata && artist.artist_name !== key) {
        wikidata = await lookupWikidataArtist(artist.artist_name);
      }
    } catch {
      wikidata = null;
    }

    if (
      wikidata &&
      museumFacts.birth_year &&
      wikidata.birth_year &&
      Math.abs(wikidata.birth_year - museumFacts.birth_year) > 2
    ) {
      wikidata = null;
    }

    if (!wikidata && !museumFacts.short_bio && !museumFacts.birth_year) {
      continue;
    }

    const names = uniqueNames([
      key,
      artist.artist_name,
      artist.artist_name_ko,
      wikidata?.canonical_name,
      wikidata?.name_ko,
      wikidata?.name_en,
      ...(wikidata?.aliases ?? []),
    ]);
    const majorWorks = catalogWorksForArtist(catalog, names, 6);
    const canonical =
      wikidata?.canonical_name ??
      artist.artist_name_ko ??
      artist.artist_name;
    const profile: ArtistProfileSeed = {
      canonical_name: canonical,
      name_ko: wikidata?.name_ko ?? hangulOrNull(artist.artist_name_ko ?? artist.artist_name),
      name_en: wikidata?.name_en ?? (hangulOrNull(artist.artist_name) ? null : artist.artist_name),
      birth_year: museumFacts.birth_year ?? wikidata?.birth_year ?? null,
      death_year: museumFacts.death_year ?? wikidata?.death_year ?? null,
      nationality: wikidata?.nationality ?? null,
      movement: wikidata?.movement ?? null,
      short_bio: chooseArtistBio(museumFacts.short_bio, wikidata?.short_bio ?? null),
      image_url: wikidata?.image_url ?? null,
      source_url:
        wikidata?.source_url ??
        row.official_url ??
        "https://www.wikidata.org/",
      majorWorks,
    };
    profileMap.set(canonical, profile);
    artist.profile_key = canonical;
  }
}

function findProfile(
  profileMap: Map<string, ArtistProfileSeed>,
  name: string,
): ArtistProfileSeed | undefined {
  const compact = name.trim().toLowerCase();
  for (const profile of profileMap.values()) {
    const aliases = [profile.canonical_name, profile.name_ko, profile.name_en]
      .filter((value): value is string => Boolean(value))
      .map((value) => value.toLowerCase());
    if (aliases.includes(compact)) {
      return profile;
    }
  }
  return undefined;
}

function factsFromIntroduction(
  description: string | null,
  artistName: string,
): { birth_year: number | null; death_year: number | null; short_bio: string | null } {
  if (!description) {
    return { birth_year: null, death_year: null, short_bio: null };
  }

  const escaped = artistName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const lifespan = description.match(
    new RegExp(`${escaped}[^\\n]{0,40}?\\((?:[^)]*,\\s*)?(\\d{4})\\s*[–~-]\\s*(\\d{4})\\)`),
  );
  const sentence = firstSentenceAbout(description, artistName);

  return {
    birth_year: lifespan ? Number(lifespan[1]) : null,
    death_year: lifespan ? Number(lifespan[2]) : null,
    short_bio: sentence,
  };
}

function firstSentenceAbout(description: string, artistName: string): string | null {
  if (!description.includes(artistName)) {
    return null;
  }
  const sentences = description.split(/(?<=다\.|요\.|다\n)/);
  const match = sentences.find((sentence) => {
    if (!sentence.includes(artistName) || sentence.trim().length < 24) {
      return false;
    }
    if (/[‹《「]/.test(sentence) && (sentence.match(/의\s*[‹《「]/g) ?? []).length >= 2) {
      return false;
    }
    const namedOthers = (sentence.match(/[가-힣]{2,4}의\s*[‹《「]/g) ?? []).length;
    return namedOthers < 2;
  });
  if (!match) {
    return null;
  }
  const text = match.replace(/\s+/g, " ").trim();
  return text.length > 420 ? `${text.slice(0, 420).trim()}…` : text;
}

function confirmedWorksFor(
  row: ExhibitionSeedRow,
  catalog: CatalogArtwork[],
): ExhibitionWorkSeed[] {
  const works: ExhibitionWorkSeed[] = [];
  const fromProse = extractConfirmedWorksFromOfficialText(row);
  works.push(...fromProse);

  if (/해외 명작:\s*수련과 샹들리에/.test(row.title) && /클로드 모네|모네/.test(artistBlob(row))) {
    if (!works.some((work) => work.title === "수련")) {
      works.push({
        title: "수련",
        artist_name: "클로드 모네",
        year_text: null,
        image_url: null,
        source_url: row.official_url ?? "",
        display_order: works.length + 1,
        artwork: sameHoldingMatch(catalog, "수련", "클로드 모네", "Claude Monet", row.venue),
      });
    }
  }

  return works
    .filter((work) => work.source_url.length > 0)
    .map((work, index) => ({
      ...work,
      display_order: index + 1,
      artwork:
        work.artwork ??
        sameHoldingMatch(
          catalog,
          work.title,
          work.artist_name ?? "",
          work.artist_name ?? "",
          row.venue,
        ),
    }));
}

function chooseArtistBio(
  museumBio: string | null,
  wikidataBio: string | null,
): string | null {
  if (
    museumBio &&
    /화가|미술가|조각가|사진가|설치/.test(museumBio) &&
    !/이번 전시|개인전으로|대규모 개인전/.test(museumBio)
  ) {
    return museumBio;
  }
  return wikidataBio ?? museumBio;
}

function extractConfirmedWorksFromOfficialText(
  row: ExhibitionSeedRow,
): ExhibitionWorkSeed[] {
  const text = row.description;
  const source = row.official_url;
  if (!text || !source) {
    return [];
  }
  if (!/소장품|출품|선보|소개|전시/.test(text)) {
    return [];
  }

  const works: ExhibitionWorkSeed[] = [];
  const pattern =
    /([가-힣]{2,8}|[A-ZÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÿ.\-]{1,28})의\s*[‹《「]\s*([^›》」]{1,60})\s*[›》」]\s*(?:\((\d{4}(?:\s*[–~-]\s*\d{4})?)\))?/g;
  let match = pattern.exec(text);
  while (match) {
    const artistName = cleanArtistName(match[1] ?? "");
    const title = nullableText(match[2]?.replace(/\s+/g, " "));
    if (
      artistName &&
      title &&
      title.length < 80 &&
      title !== "작품" &&
      !/소개하고|비롯해/.test(artistName)
    ) {
      works.push({
        title,
        artist_name: artistName,
        year_text: nullableText(match[3]),
        image_url: null,
        source_url: source,
        display_order: works.length + 1,
        artwork: null,
      });
    }
    match = pattern.exec(text);
  }
  return works.slice(0, 12);
}

function sameHoldingMatch(
  catalog: CatalogArtwork[],
  title: string,
  artistKo: string,
  artistEn: string,
  venue: string,
): CatalogArtwork | null {
  const venueMuseum = /국립현대/.test(venue) ? /mmca|국립현대/i : null;
  const matches = catalogWorksForArtist(catalog, [artistKo, artistEn], 20);
  const titled = matches.find((row) => {
    const titles = [row.title, row.title_ko].filter(Boolean).join(" ");
    if (!titles.includes(title) && !/water lilies|nymphéas/i.test(titles)) {
      return false;
    }
    if (!venueMuseum) {
      return false;
    }
    return venueMuseum.test(`${row.external_source} ${row.source_url ?? ""}`);
  });
  return titled ?? null;
}

function artistBlob(row: ExhibitionSeedRow): string {
  return row.artists.map((artist) => artist.artist_name).join(" ");
}

async function applySemaKoglImages(rows: ExhibitionV2Seed[]): Promise<void> {
  const key = nullableText(process.env.SEOUL_OPEN_DATA_KEY);
  if (!key) {
    return;
  }

  try {
    const url = `http://openapi.seoul.go.kr:8088/${encodeURIComponent(key)}/json/SemaPsgudInfo/1/100/`;
    const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) {
      return;
    }
    const json = (await response.json()) as {
      SemaPsgudInfo?: { row?: Array<Record<string, unknown>> };
    };
    const records = json.SemaPsgudInfo?.row ?? [];
    for (const exhibition of rows) {
      if (exhibition.external_source !== "sema") {
        continue;
      }
      const match = records.find((record) => {
        const title = String(record.TITLE ?? record.title ?? "");
        return title.includes(exhibition.title) || exhibition.title.includes(title);
      });
      const image = nullableText(
        String(match?.MAIN_IMG ?? match?.main_img ?? match?.IMG_URL ?? ""),
      );
      if (!match || !image || !/^https?:\/\//i.test(image)) {
        continue;
      }
      exhibition.image_url = image;
      exhibition.image_source_url =
        "http://data.seoul.go.kr/dataList/OA-15323/S/1/datasetView.do";
      exhibition.image_license = "공공누리 제1유형";
      exhibition.image_reuse_status = "kogl_type1";
    }
  } catch {
    // Official KOGL feed is optional; posters stay omitted when the key fails.
  }
}

function clipIntroduction(value: string | null | undefined): string | null {
  const text = nullableText(stripHtml(value));
  if (!text) {
    return null;
  }
  return text.length > 2400 ? `${text.slice(0, 2400).trim()}…` : text;
}

function koreanizeVenue(venue: string, title: string): string {
  const haystack = `${venue} ${title}`;
  if (/서서울|Seo-Seoul/i.test(haystack)) return "서울시립 서서울미술관";
  if (/북서울|Buk-Seoul/i.test(haystack)) return "서울시립 북서울미술관";
  if (/남서울|Nam-Seoul/i.test(haystack)) return "서울시립 남서울미술관";
  if (/사진미|Photography Seoul/i.test(haystack)) return "서울시립 사진미술관";
  if (/미술아카이브|Art Archives/i.test(haystack)) return "서울시립 미술아카이브";
  if (/서소문|Seosomun/i.test(haystack)) return "서울시립미술관 서소문본관";
  if (/난지/i.test(haystack)) return "서울시립 난지미술창작스튜디오";
  if (/한가람/.test(haystack)) return "예술의전당 한가람미술관";
  return venue
    .replace(/^Seo-Seoul Museum of Art$/i, "서울시립 서서울미술관")
    .replace(/^Buk-Seoul Museum of Art$/i, "서울시립 북서울미술관")
    .replace(/^Nam-Seoul Museum of Art$/i, "서울시립 남서울미술관")
    .replace(/^Photography Seoul Museum of Art$/i, "서울시립 사진미술관")
    .replace(/^Art Archives Seoul Museum of Art$/i, "서울시립 미술아카이브")
    .replace(/^Seosomun Main Branch$/i, "서울시립미술관 서소문본관");
}

function cityFromVenue(venue: string): string | null {
  if (/서울|종로|중구|용산|서초|은평|노원|양천|관악/.test(venue)) return "서울";
  if (/과천/.test(venue)) return "과천";
  if (/청주/.test(venue)) return "청주";
  if (/대전/.test(venue)) return "대전";
  if (/울산/.test(venue)) return "울산";
  if (/경기/.test(venue)) return "경기";
  if (/제주/.test(venue)) return "제주";
  return null;
}

function semaAddress(venue: string): string | null {
  if (/서소문/.test(venue)) return "서울특별시 중구 덕수궁길 61";
  if (/북서울/.test(venue)) return "서울특별시 노원구 동일로 1238";
  if (/서서울/.test(venue)) return "서울특별시 양천구 남부순환로 331";
  if (/남서울/.test(venue)) return "서울특별시 관악구 남부순환로 2076";
  if (/사진미|미술아카이브/.test(venue)) return "서울특별시 은평구 통일로 684";
  if (/리움/.test(venue)) return "서울특별시 용산구 이태원로55길 60-16";
  if (/한가람|예술의전당/.test(venue)) return "서울특별시 서초구 남부순환로 2406";
  return null;
}

function hangulOrNull(value: string | null | undefined): string | null {
  const text = nullableText(value);
  if (!text || !/[\uAC00-\uD7A3]/.test(text)) {
    return null;
  }
  return text;
}

function uniqueNames(values: Array<string | null | undefined>): string[] {
  const seen = new Set<string>();
  const names: string[] = [];
  for (const value of values) {
    const text = nullableText(value);
    if (!text) {
      continue;
    }
    const key = text.toLowerCase();
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    names.push(text);
  }
  return names;
}

export function renderExhibitionV2SeedSql(options: {
  exhibitions: ExhibitionV2Seed[];
  profiles: ArtistProfileSeed[];
  skipped: SkippedExhibition[];
  report: ExhibitionV2QualityReport;
}): string {
  const header = [
    "-- Generated by scripts/import-korean-exhibitions-v2.ts",
    `-- Generated at: ${options.report.generatedAt}`,
    "-- Source: Official MMCA AjaxExhibitionList, SeMA Whatson, Leeum, SAC, DDP, 문화포털 (filtered), Wikidata artist facts, existing artwork catalog for major works.",
    `-- Korea calendar date: ${options.report.today}`,
    `-- High-quality exhibitions retained: ${options.report.retained}`,
    `-- Dropped/skipped records: ${options.report.dropped}`,
    `-- With official reusable image: ${options.report.withOfficialImage}`,
    `-- With artist profiles: ${options.report.withArtistProfiles}`,
    `-- With artist major works: ${options.report.withArtistMajorWorks}`,
    `-- With confirmed exhibition works: ${options.report.withConfirmedExhibitionWorks}`,
    `-- With official introduction: ${options.report.withOfficialIntroduction}`,
    `-- Source distribution: ${JSON.stringify(options.report.sourceDistribution)}`,
    "-- Paste into the Supabase SQL Editor after supabase/exhibitions-v2-schema.sql.",
    "-- This file replaces the previous Korean exhibition catalog. It does not write via service-role keys.",
    "",
  ];

  const skipComments = options.skipped.slice(0, 120).map(
    (item) => `-- DROPPED: ${item.identifier} (${item.reason.replace(/\s+/g, " ")})`,
  );
  if (options.skipped.length > 120) {
    skipComments.push(
      `-- DROPPED: ${options.skipped.length - 120} more rows omitted from comments`,
    );
  }

  const reset = [
    "DELETE FROM public.exhibition_works;",
    "DELETE FROM public.artist_major_works;",
    "DELETE FROM public.exhibition_artists;",
    "DELETE FROM public.exhibition_tags;",
    "DELETE FROM public.exhibitions;",
    "DELETE FROM public.artist_profiles;",
    "",
  ];

  const profileStatements = options.profiles.map((profile) => {
    const values = [
      sqlLiteral(profile.canonical_name),
      sqlLiteral(profile.name_ko),
      sqlLiteral(profile.name_en),
      profile.birth_year === null ? "NULL" : String(profile.birth_year),
      profile.death_year === null ? "NULL" : String(profile.death_year),
      sqlLiteral(profile.nationality),
      sqlLiteral(profile.movement),
      sqlLiteral(profile.short_bio),
      sqlLiteral(profile.image_url),
      sqlLiteral(profile.source_url),
    ];
    return [
      "INSERT INTO public.artist_profiles (canonical_name, name_ko, name_en, birth_year, death_year, nationality, movement, short_bio, image_url, source_url, updated_at)",
      "VALUES (",
      `  ${values.join(",\n  ")},`,
      "  now()",
      ")",
      "ON CONFLICT (canonical_name)",
      "DO UPDATE SET",
      "  name_ko = COALESCE(EXCLUDED.name_ko, public.artist_profiles.name_ko),",
      "  name_en = COALESCE(EXCLUDED.name_en, public.artist_profiles.name_en),",
      "  birth_year = COALESCE(EXCLUDED.birth_year, public.artist_profiles.birth_year),",
      "  death_year = COALESCE(EXCLUDED.death_year, public.artist_profiles.death_year),",
      "  nationality = COALESCE(EXCLUDED.nationality, public.artist_profiles.nationality),",
      "  movement = COALESCE(EXCLUDED.movement, public.artist_profiles.movement),",
      "  short_bio = COALESCE(EXCLUDED.short_bio, public.artist_profiles.short_bio),",
      "  image_url = COALESCE(EXCLUDED.image_url, public.artist_profiles.image_url),",
      "  source_url = EXCLUDED.source_url,",
      "  updated_at = now()",
      ";",
    ].join("\n");
  });

  const exhibitionStatements = options.exhibitions.map((row) => {
    const values = [
      sqlLiteral(row.external_source),
      sqlLiteral(row.external_id),
      sqlLiteral(row.title),
      sqlLiteral(row.venue),
      sqlLiteral(row.city),
      sqlLiteral(row.address),
      sqlLiteral(row.start_date),
      sqlLiteral(row.end_date),
      sqlLiteral(row.description),
      sqlLiteral(row.image_url),
      sqlLiteral(row.image_source_url),
      sqlLiteral(row.image_license),
      sqlLiteral(row.image_reuse_status),
      sqlLiteral(row.official_url),
      sqlLiteral(row.ticket_url),
      sqlLiteral(row.description_source_url),
    ];
    return [
      "INSERT INTO public.exhibitions (external_source, external_id, title, venue, city, address, start_date, end_date, description, image_url, image_source_url, image_license, image_reuse_status, official_url, ticket_url, description_source_url, updated_at)",
      "VALUES (",
      `  ${values.join(",\n  ")},`,
      "  now()",
      ")",
      "ON CONFLICT (external_source, external_id)",
      "DO UPDATE SET",
      "  title = EXCLUDED.title,",
      "  venue = EXCLUDED.venue,",
      "  city = EXCLUDED.city,",
      "  address = EXCLUDED.address,",
      "  start_date = EXCLUDED.start_date,",
      "  end_date = EXCLUDED.end_date,",
      "  description = EXCLUDED.description,",
      "  image_url = EXCLUDED.image_url,",
      "  image_source_url = EXCLUDED.image_source_url,",
      "  image_license = EXCLUDED.image_license,",
      "  image_reuse_status = EXCLUDED.image_reuse_status,",
      "  official_url = EXCLUDED.official_url,",
      "  ticket_url = EXCLUDED.ticket_url,",
      "  description_source_url = EXCLUDED.description_source_url,",
      "  updated_at = now()",
      ";",
    ].join("\n");
  });

  const artistStatements: string[] = [];
  const tagStatements: string[] = [];
  const workStatements: string[] = [];
  const majorWorkStatements: string[] = [];

  for (const row of options.exhibitions) {
    for (const artist of row.artists) {
      artistStatements.push(
        [
          "INSERT INTO public.exhibition_artists (exhibition_id, artist_id, artist_name, artist_name_ko, role, display_order)",
          "SELECT e.id, p.id,",
          `  ${sqlLiteral(artist.artist_name)}, ${sqlLiteral(artist.artist_name_ko)}, ${sqlLiteral(artist.role)}, ${artist.display_order}`,
          "FROM public.exhibitions e",
          "LEFT JOIN public.artist_profiles p",
          `  ON p.canonical_name = ${sqlLiteral(artist.profile_key)}`,
          `WHERE e.external_source = ${sqlLiteral(row.external_source)}`,
          `  AND e.external_id = ${sqlLiteral(row.external_id)}`,
          "ON CONFLICT (exhibition_id, artist_name) DO UPDATE SET",
          "  artist_id = EXCLUDED.artist_id,",
          "  artist_name_ko = COALESCE(EXCLUDED.artist_name_ko, public.exhibition_artists.artist_name_ko),",
          "  role = EXCLUDED.role,",
          "  display_order = EXCLUDED.display_order",
          ";",
        ].join("\n"),
      );
    }

    for (const tag of uniqueTags(row.tags)) {
      tagStatements.push(
        [
          "INSERT INTO public.exhibition_tags (exhibition_id, movement, period, country)",
          "SELECT id,",
          `  ${sqlLiteral(tag.movement)}, ${sqlLiteral(tag.period)}, ${sqlLiteral(tag.country)}`,
          "FROM public.exhibitions",
          `WHERE external_source = ${sqlLiteral(row.external_source)}`,
          `  AND external_id = ${sqlLiteral(row.external_id)}`,
          ";",
        ].join("\n"),
      );
    }

    for (const work of row.works) {
      const artworkJoin = work.artwork
        ? [
            "JOIN public.artworks a",
            `  ON a.external_source = ${sqlLiteral(work.artwork.external_source)}`,
            ` AND a.external_id = ${sqlLiteral(work.artwork.external_id)}`,
          ]
        : [];
      workStatements.push(
        [
          "INSERT INTO public.exhibition_works (exhibition_id, artwork_id, title, artist_name, year_text, image_url, source_url, display_order, verification_status)",
          "SELECT e.id,",
          work.artwork ? "a.id" : "NULL",
          ",",
          `  ${sqlLiteral(work.title)}, ${sqlLiteral(work.artist_name)}, ${sqlLiteral(work.year_text)}, ${sqlLiteral(work.image_url)}, ${sqlLiteral(work.source_url)}, ${work.display_order}, 'confirmed'`,
          "FROM public.exhibitions e",
          ...artworkJoin,
          `WHERE e.external_source = ${sqlLiteral(row.external_source)}`,
          `  AND e.external_id = ${sqlLiteral(row.external_id)}`,
          ";",
        ].join("\n"),
      );
    }
  }

  for (const profile of options.profiles) {
    profile.majorWorks.forEach((work, index) => {
      majorWorkStatements.push(
        [
          "INSERT INTO public.artist_major_works (artist_id, artwork_id, importance_rank, source_url)",
          "SELECT p.id, a.id,",
          `  ${index + 1}, ${sqlLiteral(work.source_url)}`,
          "FROM public.artist_profiles p",
          "JOIN public.artworks a",
          `  ON a.external_source = ${sqlLiteral(work.external_source)}`,
          ` AND a.external_id = ${sqlLiteral(work.external_id)}`,
          `WHERE p.canonical_name = ${sqlLiteral(profile.canonical_name)}`,
          "ON CONFLICT (artist_id, artwork_id) DO UPDATE SET",
          "  importance_rank = EXCLUDED.importance_rank,",
          "  source_url = COALESCE(EXCLUDED.source_url, public.artist_major_works.source_url)",
          ";",
        ].join("\n"),
      );
    });
  }

  return [
    ...header,
    ...skipComments,
    "",
    ...reset,
    ...profileStatements,
    "",
    ...exhibitionStatements,
    "",
    ...artistStatements,
    "",
    ...tagStatements,
    "",
    ...workStatements,
    "",
    ...majorWorkStatements,
    "",
  ].join("\n");
}

function uniqueTags(tags: ExhibitionTagSeed[]): ExhibitionTagSeed[] {
  const seen = new Set<string>();
  const unique: ExhibitionTagSeed[] = [];
  for (const tag of tags) {
    if (!tag.movement && !tag.period && !tag.country) {
      continue;
    }
    const key = `${tag.movement ?? ""}|${tag.period ?? ""}|${tag.country ?? ""}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    unique.push(tag);
  }
  return unique;
}

export function renderExhibitionV2QualityReport(
  report: ExhibitionV2QualityReport,
): string {
  const droppedCounts = new Map<string, number>();
  for (const row of report.droppedRows) {
    const reason = row.reason.split(".")[0] ?? row.reason;
    droppedCounts.set(reason, (droppedCounts.get(reason) ?? 0) + 1);
  }

  return [
    "# Korean exhibition catalog v2 — data quality report",
    "",
    `Generated at: ${report.generatedAt}`,
    `Korea calendar date: ${report.today}`,
    "",
    "## Summary",
    "",
    `- Exhibitions retained: **${report.retained}**`,
    `- Exhibitions dropped/skipped: **${report.dropped}**`,
    `- With official reusable image: **${report.withOfficialImage}**`,
    `- With artist profiles: **${report.withArtistProfiles}**`,
    `- With artist major works: **${report.withArtistMajorWorks}**`,
    `- With confirmed exhibition works: **${report.withConfirmedExhibitionWorks}**`,
    `- With official introduction: **${report.withOfficialIntroduction}**`,
    "",
    "## Source distribution",
    "",
    ...Object.entries(report.sourceDistribution).map(
      ([source, count]) => `- ${source}: ${count}`,
    ),
    "",
    "## Retained exhibitions",
    "",
    ...report.retainedTitles.map((title) => `- ${title}`),
    "",
    "## Drop reasons",
    "",
    ...[...droppedCounts.entries()]
      .sort((left, right) => right[1] - left[1])
      .map(([reason, count]) => `- ${reason}: ${count}`),
    "",
    "## Notes",
    "",
    "- Exhibition posters are stored only when an official KOGL Type 0/1 or equivalent reuse grant is present. MMCA, Leeum, and SAC posters remain omitted.",
    "- Artist major works come from existing `public.artworks` rows. Missing catalog works were not invented.",
    "- Confirmed exhibition works require an official checklist, page, press release, gallery text, or caption. Famous works are never treated as currently on view without that evidence.",
    "",
  ].join("\n");
}

export async function writeExhibitionV2Outputs(options: {
  exhibitions: ExhibitionV2Seed[];
  profiles: ArtistProfileSeed[];
  skipped: SkippedExhibition[];
  report: ExhibitionV2QualityReport;
}): Promise<{ sqlPath: string; reportPath: string }> {
  const sql = renderExhibitionV2SeedSql(options);
  const report = renderExhibitionV2QualityReport(options.report);
  const sqlPath = await writeSeedFile("supabase/seed-korean-exhibitions-v2.sql", sql);
  const reportPath = await writeSeedFile(
    "data/exhibition-v2-quality-report.md",
    report,
  );
  return { sqlPath, reportPath };
}
