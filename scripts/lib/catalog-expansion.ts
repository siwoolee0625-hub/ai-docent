import {
  USER_AGENT,
  isNamedArtist,
  isUsableImageUrl,
  nullableText,
  sleep,
  type ArtworkSeedRow,
  type SkippedRecord,
} from "./artwork-import.ts";
import { artistMatchKeys, type CatalogArtwork } from "./artwork-catalog-index.ts";
import { KOREAN_PRIORITY_ARTISTS } from "../../data/korean-priority-artists.ts";

export const TARGET_NEW_MIN = 500;
export const TARGET_NEW_MAX = 600;
export const BUCKET_TARGETS = {
  painting: 250,
  object: 150,
  east_asian: 100,
  korean: 100,
} as const;

export type ExpansionBucket = keyof typeof BUCKET_TARGETS;

export type ExpansionCandidate = ArtworkSeedRow & {
  queryLabel: string;
};

export type CollectionBatch = {
  source: string;
  rows: ExpansionCandidate[];
  skipped: SkippedRecord[];
  fetchedCount: number;
};

export type ImageAuditEntry = {
  identifier: string;
  image_url: string | null;
  source: string;
  status: "valid" | "failed" | "missing";
  detail: string;
};

export type DuplicateHit = {
  identifier: string;
  reason: string;
  title: string;
  artist: string;
};

export const FAMOUS_ARTIST_TARGETS: readonly {
  canonical: string;
  aliases: readonly string[];
  korean: string;
}[] = [
  {
    canonical: "Vincent van Gogh",
    aliases: ["Vincent van Gogh", "Van Gogh", "빈센트 반 고흐"],
    korean: "빈센트 반 고흐",
  },
  {
    canonical: "Claude Monet",
    aliases: ["Claude Monet", "Monet", "클로드 모네"],
    korean: "클로드 모네",
  },
  {
    canonical: "Pierre-Auguste Renoir",
    aliases: ["Pierre-Auguste Renoir", "Pierre Auguste Renoir", "Renoir", "피에르 오귀스트 르누아르"],
    korean: "피에르 오귀스트 르누아르",
  },
  {
    canonical: "Edgar Degas",
    aliases: ["Edgar Degas", "Hilaire-Germain-Edgar Degas", "드가", "에드가 드가"],
    korean: "에드가 드가",
  },
  {
    canonical: "Paul Cézanne",
    aliases: ["Paul Cézanne", "Paul Cezanne", "Cézanne", "폴 세잔"],
    korean: "폴 세잔",
  },
  {
    canonical: "Paul Gauguin",
    aliases: ["Paul Gauguin", "Gauguin", "폴 고갱"],
    korean: "폴 고갱",
  },
  {
    canonical: "Georges Seurat",
    aliases: ["Georges Seurat", "Seurat", "조르주 쇠라"],
    korean: "조르주 쇠라",
  },
  {
    canonical: "Rembrandt",
    aliases: [
      "Rembrandt",
      "Rembrandt van Rijn",
      "Rembrandt Harmensz. van Rijn",
      "Rembrandt Harmenszoon van Rijn",
      "렘브란트",
    ],
    korean: "렘브란트",
  },
  {
    canonical: "Johannes Vermeer",
    aliases: ["Johannes Vermeer", "Jan Vermeer", "Vermeer", "요하네스 페르메이르"],
    korean: "요하네스 페르메이르",
  },
  {
    canonical: "Francisco Goya",
    aliases: [
      "Francisco Goya",
      "Francisco de Goya",
      "Francisco José de Goya",
      "Goya",
      "프란시스코 고야",
    ],
    korean: "프란시스코 고야",
  },
  {
    canonical: "J.M.W. Turner",
    aliases: [
      "J.M.W. Turner",
      "J. M. W. Turner",
      "Joseph Mallord William Turner",
      "Turner",
      "J. M. W. 터너",
    ],
    korean: "J. M. W. 터너",
  },
  {
    canonical: "Sandro Botticelli",
    aliases: ["Sandro Botticelli", "Botticelli", "Alessandro Botticelli", "산드로 보티첼리"],
    korean: "산드로 보티첼리",
  },
  {
    canonical: "Raphael",
    aliases: ["Raphael", "Raffaello", "Raffaello Sanzio", "Raffaello Santi", "라파엘로"],
    korean: "라파엘로",
  },
  {
    canonical: "Caravaggio",
    aliases: [
      "Caravaggio",
      "Michelangelo Merisi",
      "Michelangelo Merisi da Caravaggio",
      "카라바조",
    ],
    korean: "카라바조",
  },
  {
    canonical: "Peter Paul Rubens",
    aliases: ["Peter Paul Rubens", "Pieter Paul Rubens", "Rubens", "페테르 파울 루벤스"],
    korean: "페테르 파울 루벤스",
  },
  {
    canonical: "Gustav Klimt",
    aliases: ["Gustav Klimt", "Klimt", "구스타프 클림트"],
    korean: "구스타프 클림트",
  },
  {
    canonical: "Edvard Munch",
    aliases: ["Edvard Munch", "Munch", "에드바르 뭉크"],
    korean: "에드바르 뭉크",
  },
  {
    canonical: "Wassily Kandinsky",
    aliases: ["Wassily Kandinsky", "Vasily Kandinsky", "Kandinsky", "바실리 칸딘스키"],
    korean: "바실리 칸딘스키",
  },
  {
    canonical: "Piet Mondrian",
    aliases: ["Piet Mondrian", "Pieter Cornelis Mondriaan", "Mondrian", "피에트 몬드리안"],
    korean: "피에트 몬드리안",
  },
  {
    canonical: "Katsushika Hokusai",
    aliases: ["Katsushika Hokusai", "Hokusai", "가쓰시카 호쿠사이", "호쿠사이", "葛飾北斎"],
    korean: "가쓰시카 호쿠사이",
  },
  {
    canonical: "Utagawa Hiroshige",
    aliases: ["Utagawa Hiroshige", "Ando Hiroshige", "Hiroshige", "우타가와 히로시게"],
    korean: "우타가와 히로시게",
  },
  {
    canonical: "Édouard Manet",
    aliases: ["Édouard Manet", "Edouard Manet", "Manet", "에두아르 마네"],
    korean: "에두아르 마네",
  },
  {
    canonical: "Henri Matisse",
    aliases: ["Henri Matisse", "Matisse", "앙리 마티스"],
    korean: "앙리 마티스",
  },
  {
    canonical: "Camille Pissarro",
    aliases: ["Camille Pissarro", "Pissarro", "카미유 피사로"],
    korean: "카미유 피사로",
  },
  {
    canonical: "Mary Cassatt",
    aliases: ["Mary Cassatt", "Cassatt", "메리 카사트"],
    korean: "메리 카사트",
  },
  {
    canonical: "Frans Hals",
    aliases: ["Frans Hals", "프란스 할스"],
    korean: "프란스 할스",
  },
  {
    canonical: "Jan Steen",
    aliases: ["Jan Steen", "얀 스텐"],
    korean: "얀 스텐",
  },
  {
    canonical: "El Greco",
    aliases: ["El Greco", "Domenikos Theotokopoulos", "엘 그레코"],
    korean: "엘 그레코",
  },
  {
    canonical: "Diego Velázquez",
    aliases: ["Diego Velázquez", "Diego Velazquez", "Velázquez", "벨라스케스"],
    korean: "디에고 벨라스케스",
  },
  {
    canonical: "Titian",
    aliases: ["Titian", "Tiziano", "Tiziano Vecellio", "티치아노"],
    korean: "티치아노",
  },
  {
    canonical: "Anthony van Dyck",
    aliases: ["Anthony van Dyck", "Antoon van Dyck", "Van Dyck", "안토니 반 다이크"],
    korean: "안토니 반 다이크",
  },
  {
    canonical: "Jacob van Ruisdael",
    aliases: ["Jacob van Ruisdael", "Jacob Isaacksz. van Ruisdael", "Ruisdael", "야코프 반 라이스달"],
    korean: "야코프 반 라이스달",
  },
];

const SKIP_TYPES =
  /^(photograph|bound volume|book|manuscript|coin|medal|stamp|portfolio|armament|arms and armor|numismatics|leaflet|poster)$/i;

const SKIP_TITLE =
  /^(untitled$|recto\b|verso\b|page from\b|leaf from\b|folio\b|document\b|letter to\b|manuscript\b|book of\b|photograph of\b|fragment of\b|sherd\b|rim fragment\b|base fragment\b|handle fragment\b)/i;

const DOCUMENT_BLOB =
  /\b(archive|archival|document|manuscript|codex|incunable|printed book|bound volume|account book|letter\b|photograph of a)\b/i;

const FRAGMENT_BLOB =
  /\b(fragment|sherd|shard|rim of|base of|handle of|unidentified fragment)\b/i;

const OBJECT_TERMS =
  /\b(porcelain|celadons?|ceramic|stoneware|earthenware|pottery|jar|bottle|bowl|vase|vessel|sculpture|bronze|stone|marble|lacquer|jade|enamel|terracotta|earthenware|white porcelain|celadon)\b|백자|청자|도자기|항아리|병|그릇|조각|청동|분청|매병|불상|보살/;

const PAINTING_TERMS =
  /\b(oil|watercolor|watercolour|tempera|acrylic|canvas|fresco|panel painting|painting|gouache|pastel)\b|유채|수채|유화|수묵|채색/;

const PRINT_TERMS =
  /\b(woodblock|woodcut|ukiyo-?e|nishiki-e|print|lithograph|etching)\b|목판화|우키요에/;

const EAST_ASIAN_COUNTRY =
  /korea|japan|china|korean|japanese|chinese|대한민국|한국|일본|중국/i;

const KOREAN_SOURCES = new Set(["mmca", "emuseum", "cha"]);

const WEAK_ATTRIBUTION =
  /^(circle of|follower of|workshop of|studio of|after |manner of|school of|attributed to)/i;

const COUNTRY_FROM_CULTURE: Record<string, string> = {
  korea: "Korea",
  korean: "Korea",
  japan: "Japan",
  japanese: "Japan",
  china: "China",
  chinese: "China",
  france: "France",
  french: "France",
  italy: "Italy",
  italian: "Italy",
  netherlands: "Netherlands",
  dutch: "Netherlands",
  flanders: "Flanders",
  flemish: "Flanders",
  spain: "Spain",
  spanish: "Spain",
  germany: "Germany",
  german: "Germany",
  england: "England",
  english: "England",
  britain: "United Kingdom",
  british: "United Kingdom",
  austria: "Austria",
  austrian: "Austria",
  russia: "Russia",
  russian: "Russia",
  greece: "Greece",
  greek: "Greece",
  egypt: "Egypt",
  egyptian: "Egypt",
  india: "India",
  indian: "India",
  iran: "Iran",
  persian: "Iran",
  turkey: "Turkey",
  ottoman: "Turkey",
};

export function identityKey(row: Pick<ArtworkSeedRow, "external_source" | "external_id">): string {
  return `${row.external_source}:${row.external_id}`;
}

export function normalizeLookup(value: string | null | undefined): string {
  return (value ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[“”"'`.,:;!?()[\]{}]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function contentKey(row: Pick<ArtworkSeedRow, "title" | "artist" | "year_text" | "museum">): string {
  return [
    normalizeLookup(row.title),
    normalizeLookup(row.artist),
    yearToken(row.year_text),
    normalizeLookup(row.museum),
  ].join("|");
}

export function titleArtistMuseumKey(
  row: Pick<ArtworkSeedRow, "title" | "artist" | "museum">,
): string {
  return [
    normalizeLookup(row.title),
    normalizeLookup(row.artist),
    normalizeLookup(row.museum),
  ].join("|");
}

export function yearToken(value: string | null | undefined): string {
  const match = (value ?? "").match(/\d{4}/);
  return match?.[0] ?? normalizeLookup(value);
}

export function cleanArtistName(value: string): string {
  return value
    .replace(/\s*\([^)]*\)\s*$/g, "")
    .replace(/\s*\d{3,4}\s*[–-]\s*\d{2,4}\s*$/g, "")
    .trim();
}

export function flipLastFirst(name: string): string {
  const cleaned = cleanArtistName(name);
  const match = cleaned.match(/^([^,]+),\s+(.+)$/);
  if (!match) {
    return cleaned;
  }
  if (WEAK_ATTRIBUTION.test(cleaned) || /workshop|follower|circle|school/i.test(cleaned)) {
    return cleaned;
  }
  return `${match[2]} ${match[1]}`.replace(/\s+/g, " ").trim();
}

export function countryFromCulture(culture: unknown): string | null {
  const text = cultureText(culture);
  const first = text.split(/[,;(]/)[0]?.trim() ?? "";
  if (!first) {
    return null;
  }
  return COUNTRY_FROM_CULTURE[first.toLowerCase()] ?? null;
}

function cultureText(culture: unknown): string {
  if (typeof culture === "string") {
    return culture;
  }
  if (Array.isArray(culture)) {
    return culture.filter((item): item is string => typeof item === "string").join(", ");
  }
  return "";
}

export function skipReasonForRecord(input: {
  title: string;
  artist: string | null;
  medium: string | null;
  type?: string | null;
  department?: string | null;
  imageUrl: string | null;
  allowUnknownArtist: boolean;
}): string | null {
  if (!nullableText(input.title)) {
    return "missing title";
  }
  if (SKIP_TITLE.test(input.title.trim())) {
    return "low-information or archival title";
  }
  const type = input.type?.trim() ?? "";
  if (type && SKIP_TYPES.test(type)) {
    return `skipped type: ${type}`;
  }
  const blob = `${input.title} ${input.medium ?? ""} ${type} ${input.department ?? ""}`;
  if (DOCUMENT_BLOB.test(blob) && !OBJECT_TERMS.test(blob) && !PAINTING_TERMS.test(blob)) {
    return "archival document or book";
  }
  if (FRAGMENT_BLOB.test(blob) && !/buddhist|buddha|보살|불상/i.test(blob)) {
    return "fragment with little useful visual information";
  }
  if (!input.imageUrl || !isUsableImageUrl(input.imageUrl)) {
    return "missing image";
  }
  const artist = nullableText(input.artist);
  if (!artist) {
    return input.allowUnknownArtist ? null : "missing artist";
  }
  if (!isNamedArtist(artist) && !input.allowUnknownArtist) {
    return "missing artist";
  }
  return null;
}

export function isObjectWork(row: ArtworkSeedRow): boolean {
  const blob = `${row.title} ${row.medium ?? ""} ${row.short_description ?? ""}`;
  return OBJECT_TERMS.test(blob);
}

export function isPaintingWork(row: ArtworkSeedRow): boolean {
  const blob = `${row.title} ${row.medium ?? ""}`;
  if (isObjectWork(row) && !PAINTING_TERMS.test(blob)) {
    return false;
  }
  return PAINTING_TERMS.test(blob) || (!isObjectWork(row) && !PRINT_TERMS.test(blob) && isNamedArtist(row.artist));
}

export function isEastAsianWork(row: ArtworkSeedRow): boolean {
  if (EAST_ASIAN_COUNTRY.test(`${row.country ?? ""} ${row.museum ?? ""} ${row.period ?? ""}`)) {
    return true;
  }
  if (matchesFamousArtist(row.artist, ["Katsushika Hokusai", "Utagawa Hiroshige"])) {
    return true;
  }
  return PRINT_TERMS.test(`${row.title} ${row.medium ?? ""}`) &&
    /japan|ukiyo|hokusai|hiroshige|china|korea/i.test(
      `${row.title} ${row.artist} ${row.medium ?? ""} ${row.country ?? ""}`,
    );
}

export function isKoreanSourceWork(row: ArtworkSeedRow): boolean {
  if (KOREAN_SOURCES.has(row.external_source)) {
    return true;
  }
  return /대한민국|한국/.test(row.country ?? "") &&
    /국립|리움|서울시립|e뮤지엄|국립현대/.test(row.museum);
}

export function matchesFamousArtist(
  artist: string,
  onlyCanonical?: readonly string[],
): boolean {
  const keys = new Set(artistMatchKeys(artist));
  const targets = onlyCanonical
    ? FAMOUS_ARTIST_TARGETS.filter((item) => onlyCanonical.includes(item.canonical))
    : FAMOUS_ARTIST_TARGETS;
  return targets.some((target) =>
    target.aliases.some((alias) => artistMatchKeys(alias).some((key) => keys.has(key))),
  );
}

export function famousArtistCanonical(artist: string): string | null {
  const keys = new Set(artistMatchKeys(artist));
  for (const target of FAMOUS_ARTIST_TARGETS) {
    if (target.aliases.some((alias) => artistMatchKeys(alias).some((key) => keys.has(key)))) {
      return target.canonical;
    }
  }
  return null;
}

export function classifyBuckets(row: ArtworkSeedRow): ExpansionBucket[] {
  const buckets: ExpansionBucket[] = [];
  if (isKoreanSourceWork(row)) {
    buckets.push("korean");
  }
  if (isEastAsianWork(row) && !isKoreanSourceWork(row)) {
    buckets.push("east_asian");
  }
  if (isObjectWork(row)) {
    buckets.push("object");
  }
  if (
    (isPaintingWork(row) || PRINT_TERMS.test(`${row.title} ${row.medium ?? ""}`)) &&
    (matchesFamousArtist(row.artist) || isPaintingWork(row))
  ) {
    buckets.push("painting");
  }
  return buckets;
}

export function scoreCandidate(row: ArtworkSeedRow, catalogArtistCounts: Map<string, number>): number {
  let score = 0;
  const canonical = famousArtistCanonical(row.artist);
  if (canonical) {
    score += 55;
    const existing = catalogArtistCounts.get(canonical) ?? 0;
    if (existing < 3) score += 20;
    else if (existing < 6) score += 10;
    else if (existing > 12) score -= 8;
  }
  if (isNamedArtist(row.artist) && !WEAK_ATTRIBUTION.test(row.artist)) {
    score += 12;
  } else {
    score -= 6;
  }
  if (row.year_text) score += 6;
  if (row.medium) score += 6;
  if (row.museum) score += 4;
  if (row.source_url) score += 4;
  if (row.short_description) score += 8;
  if (row.historical_context) score += 5;
  if (row.image_license) score += 3;
  if (row.is_public_domain) score += 4;
  if (isObjectWork(row)) score += 14;
  if (isEastAsianWork(row)) score += 10;
  if (isKoreanSourceWork(row)) score += 18;
  if (WEAK_ATTRIBUTION.test(row.artist)) score -= 18;
  if (/^untitled$/i.test(row.title.trim())) score -= 12;
  return score;
}

export function catalogDuplicateReason(
  row: ArtworkSeedRow,
  catalog: CatalogArtwork[],
  catalogIdentity: Set<string>,
  catalogContent: Set<string>,
  catalogTitleArtistMuseum: Set<string>,
): string | null {
  const id = identityKey(row);
  if (catalogIdentity.has(id)) {
    return `duplicate of catalog ${id}`;
  }
  if (catalogContent.has(contentKey(row))) {
    return "duplicate title+artist+year+museum";
  }
  if (catalogTitleArtistMuseum.has(titleArtistMuseumKey(row))) {
    return "duplicate title+artist+museum";
  }
  const titleKey = normalizeLookup(row.title);
  const artistKeys = new Set(artistMatchKeys(row.artist));
  const museumKey = normalizeLookup(row.museum);
  for (const existing of catalog) {
    if (normalizeLookup(existing.museum) !== museumKey) {
      continue;
    }
    const sameArtist = artistMatchKeys(existing.artist).some((key) => artistKeys.has(key));
    if (!sameArtist) {
      continue;
    }
    if (normalizeLookup(existing.title) === titleKey) {
      return `duplicate of ${existing.external_source}:${existing.external_id}`;
    }
  }
  return null;
}

export function artistKoFor(artist: string): string | null {
  const trimmed = artist.trim();
  if (
    !trimmed ||
    /^(unknown|unidentified|anonymous|n\/a|none|not known|artist unknown)(\s+artist)?$/i.test(
      trimmed,
    ) ||
    /wikidata\.org\/\.well-known\/genid/i.test(trimmed)
  ) {
    return "작가 미상";
  }
  const canonical = famousArtistCanonical(artist);
  if (canonical) {
    return FAMOUS_ARTIST_TARGETS.find((item) => item.canonical === canonical)?.korean ?? null;
  }
  const keys = new Set(artistMatchKeys(artist));
  for (const item of KOREAN_PRIORITY_ARTISTS) {
    const names = [item.nameKo, item.nameEn].filter((value): value is string => Boolean(value));
    if (names.some((name) => artistMatchKeys(name).some((key) => keys.has(key)))) {
      return item.nameKo;
    }
  }
  if (/[가-힣]/.test(artist)) {
    return artist;
  }
  return null;
}

export function titleKoFromCatalog(
  title: string,
  catalog: CatalogArtwork[],
): string | null {
  const key = normalizeLookup(title);
  if (key.length < 4) {
    return null;
  }
  for (const row of catalog) {
    if (row.title_ko && normalizeLookup(row.title) === key) {
      return row.title_ko;
    }
  }
  return null;
}

export function applyVerifiedKoreanFields(
  row: ArtworkSeedRow,
  catalog: CatalogArtwork[],
): ArtworkSeedRow {
  return {
    ...row,
    artist_ko: row.artist_ko ?? artistKoFor(row.artist),
    title_ko: row.title_ko ?? titleKoFromCatalog(row.title, catalog),
  };
}

export function catalogArtistCounts(catalog: CatalogArtwork[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const row of catalog) {
    const canonical = famousArtistCanonical(row.artist);
    if (!canonical) continue;
    counts.set(canonical, (counts.get(canonical) ?? 0) + 1);
  }
  return counts;
}

export function selectExpansionBatch(
  candidates: ExpansionCandidate[],
  catalog: CatalogArtwork[],
): ExpansionCandidate[] {
  const artistCounts = catalogArtistCounts(catalog);
  const ranked = [...candidates].sort((left, right) => {
    const delta = scoreCandidate(right, artistCounts) - scoreCandidate(left, artistCounts);
    if (delta !== 0) return delta;
    return identityKey(left).localeCompare(identityKey(right));
  });

  const selected: ExpansionCandidate[] = [];
  const used = new Set<string>();

  const selectedArtistCounts = new Map<string, number>();
  const take = (
    predicate: (row: ExpansionCandidate) => boolean,
    limit: number,
    maxPerFamousArtist = 10,
  ) => {
    for (const row of ranked) {
      if (selected.length >= TARGET_NEW_MAX) break;
      if (selected.filter(predicate).length >= limit) break;
      const key = identityKey(row);
      if (used.has(key) || !predicate(row)) continue;
      const canonical = famousArtistCanonical(row.artist);
      if (canonical && (selectedArtistCounts.get(canonical) ?? 0) >= maxPerFamousArtist) {
        continue;
      }
      used.add(key);
      if (canonical) {
        selectedArtistCounts.set(canonical, (selectedArtistCounts.get(canonical) ?? 0) + 1);
      }
      selected.push(row);
    }
  };

  take(
    (row) =>
      matchesFamousArtist(row.artist) &&
      (isPaintingWork(row) || PRINT_TERMS.test(`${row.title} ${row.medium ?? ""}`)) &&
      !isKoreanSourceWork(row),
    BUCKET_TARGETS.painting,
  );
  take((row) => isObjectWork(row) && !isKoreanSourceWork(row), BUCKET_TARGETS.object);
  take(
    (row) => isEastAsianWork(row) && !isKoreanSourceWork(row),
    BUCKET_TARGETS.east_asian,
  );
  take((row) => isKoreanSourceWork(row), BUCKET_TARGETS.korean);

  if (selected.length < TARGET_NEW_MIN) {
    take(() => true, TARGET_NEW_MAX);
  }

  if (selected.length > TARGET_NEW_MAX) {
    return selected.slice(0, TARGET_NEW_MAX);
  }
  return selected;
}

export function bucketCounts(rows: ArtworkSeedRow[]): Record<ExpansionBucket, number> {
  const counts: Record<ExpansionBucket, number> = {
    painting: 0,
    object: 0,
    east_asian: 0,
    korean: 0,
  };
  for (const row of rows) {
    for (const bucket of classifyBuckets(row)) {
      counts[bucket] += 1;
    }
  }
  return counts;
}

export function translationQueueFor(rows: ArtworkSeedRow[]): Array<{
  cacheKey: string;
  table: "artworks";
  column: string;
  kind: string;
  id: string;
  label: string;
  characters: number;
  cached: false;
}> {
  const jobs: Array<{
    cacheKey: string;
    table: "artworks";
    column: string;
    kind: string;
    id: string;
    label: string;
    characters: number;
    cached: false;
  }> = [];

  for (const row of rows) {
    const id = identityKey(row);
    const fields: Array<[column: string, kind: string, value: string | null, source: string | null]> = [
      ["title_ko", "title", row.title_ko, row.title],
      ["artist_ko", "artist", row.artist_ko, row.artist],
      ["short_description_ko", "artwork_description", null, row.short_description],
      ["historical_context_ko", "historical_context", null, row.historical_context],
    ];
    for (const [column, kind, existing, source] of fields) {
      if (existing?.trim() || !source?.trim()) continue;
      if (column === "artist_ko" && artistKoFor(row.artist)) continue;
      jobs.push({
        cacheKey: `artworks:${id}:${column}`,
        table: "artworks",
        column,
        kind,
        id,
        label: row.title,
        characters: source.length,
        cached: false,
      });
    }
  }
  return jobs;
}

export async function auditImageUrl(url: string): Promise<{ status: "valid" | "failed"; detail: string }> {
  const referer = refererFor(url);
  const headers: Record<string, string> = {
    "User-Agent": USER_AGENT,
    Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
  };
  if (referer) {
    headers.Referer = referer;
  }

  const request = async (method: "HEAD" | "GET") => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12_000);
    try {
      return await fetch(url, {
        method,
        redirect: "follow",
        signal: controller.signal,
        headers,
      });
    } finally {
      clearTimeout(timer);
    }
  };

  let lastDetail = "unknown error";
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    try {
      let response = await request("HEAD");
      if (!response.ok && response.status !== 206) {
        response = await request("GET");
      }
      if (response.status === 429 || response.status === 503) {
        lastDetail = `HTTP ${response.status}`;
        await sleep(1500 * attempt);
        continue;
      }
      if (response.ok || response.status === 206) {
        const type = response.headers.get("content-type") ?? "";
        if (
          !type ||
          type.startsWith("image/") ||
          type.includes("octet") ||
          !type.includes("text/html")
        ) {
          return { status: "valid", detail: `HTTP ${response.status}` };
        }
        lastDetail = `HTTP ${response.status} content-type ${type}`;
      } else {
        lastDetail = `HTTP ${response.status}`;
      }
      if (attempt < 4 && (response.status === 403 || response.status >= 500)) {
        await sleep(600 * attempt);
        continue;
      }
      return { status: "failed", detail: lastDetail };
    } catch (error) {
      lastDetail = error instanceof Error ? error.message : "unknown error";
      if (attempt < 4) {
        await sleep(600 * attempt);
        continue;
      }
    }
  }
  return { status: "failed", detail: lastDetail };
}

function refererFor(url: string): string | null {
  try {
    const host = new URL(url).hostname;
    if (host.includes("artic.edu")) return "https://www.artic.edu/";
    if (host.includes("metmuseum.org")) return "https://www.metmuseum.org/";
    if (host.includes("clevelandart.org")) return "https://www.clevelandart.org/";
    if (host.includes("rijksmuseum.nl") || host.includes("googleapis.com")) {
      return "https://www.rijksmuseum.nl/";
    }
    if (host.includes("wikimedia.org") || host.includes("wikipedia.org")) {
      return "https://commons.wikimedia.org/";
    }
    return null;
  } catch {
    return null;
  }
}

export async function mapPool<T, R>(
  items: T[],
  concurrency: number,
  mapper: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  const workerCount = Math.max(1, Math.min(concurrency, items.length));
  await Promise.all(
    Array.from({ length: workerCount }, async () => {
      while (next < items.length) {
        const index = next;
        next += 1;
        results[index] = await mapper(items[index] as T, index);
      }
    }),
  );
  return results;
}

export function sourceDistribution(rows: ArtworkSeedRow[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const row of rows) {
    counts[row.external_source] = (counts[row.external_source] ?? 0) + 1;
  }
  return counts;
}
