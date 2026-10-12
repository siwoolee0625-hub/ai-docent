import { USER_AGENT, nullableText, sleep } from "./artwork-import.ts";

export type WikidataArtist = {
  qid: string;
  canonical_name: string;
  name_ko: string | null;
  name_en: string | null;
  aliases: string[];
  birth_year: number | null;
  death_year: number | null;
  nationality: string | null;
  movement: string | null;
  short_bio: string | null;
  image_url: string | null;
  source_url: string;
};

type SearchResponse = {
  search?: Array<{ id?: string; label?: string; description?: string }>;
};

type EntityResponse = {
  entities?: Record<string, WikidataEntity>;
};

type WikidataEntity = {
  id?: string;
  labels?: Record<string, { value?: string }>;
  descriptions?: Record<string, { value?: string }>;
  aliases?: Record<string, Array<{ value?: string }>>;
  claims?: Record<string, WikidataClaim[]>;
  sitelinks?: Record<string, { title?: string }>;
};

type WikidataClaim = {
  mainsnak?: {
    datavalue?: {
      value?:
        | string
        | {
            id?: string;
            time?: string;
          };
    };
  };
};

const INSTANCE_OF = "P31";
const HUMAN = "Q5";
const DATE_OF_BIRTH = "P569";
const DATE_OF_DEATH = "P570";
const COUNTRY_OF_CITIZENSHIP = "P27";
const MOVEMENT = "P135";
const IMAGE = "P18";

const ARTIST_HINT =
  /화가|미술가|미술|조각가|사진가|설치\s*미술|판화가|도예|calligrapher|painter|sculptor|artist|photographer|printmaker|visual artist/i;
const NOT_ARTIST =
  /정치인|국회의원|배우|가수|탤런트|스모|씨름|축구|야구|배구|politician|actor|actress|singer|sumo|footballer|baseball/i;

const ARTIST_OCCUPATIONS = new Set([
  "Q483501",
  "Q1028181",
  "Q1281618",
  "Q33231",
  "Q3391743",
  "Q15296811",
  "Q11569986",
  "Q16947657",
  "Q17505902",
  "Q10862983",
  "Q18074503",
]);

export async function lookupWikidataArtist(
  name: string,
): Promise<WikidataArtist | null> {
  const query = nullableText(name);
  if (!query) {
    return null;
  }

  const search = await fetchJson<SearchResponse>(
    `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(query)}&language=ko&uselang=ko&type=item&limit=8&format=json&origin=*`,
  );
  const candidates = search?.search ?? [];
  for (const candidate of candidates) {
    const qid = nullableText(candidate.id);
    if (!qid) {
      continue;
    }
    const searchText = `${candidate.label ?? ""} ${candidate.description ?? ""}`;
    if (NOT_ARTIST.test(searchText) && !ARTIST_HINT.test(searchText)) {
      continue;
    }

    const entity = await fetchEntity(qid);
    if (!entity || !isHuman(entity) || !namesMatchQuery(entity, query)) {
      continue;
    }
    if (!isVisualArtistEntity(entity, candidate.description ?? "")) {
      continue;
    }
    const mapped = mapEntity(entity, query);
    if (mapped) {
      return mapped;
    }
  }
  return null;
}

async function fetchEntity(qid: string): Promise<WikidataEntity | null> {
  const payload = await fetchJson<EntityResponse>(
    `https://www.wikidata.org/wiki/Special:EntityData/${encodeURIComponent(qid)}.json`,
  );
  return payload?.entities?.[qid] ?? null;
}

function isHuman(entity: WikidataEntity): boolean {
  const claims = entity.claims?.[INSTANCE_OF] ?? [];
  return claims.some((claim) => {
    const value = claim.mainsnak?.datavalue?.value;
    return Boolean(value && typeof value === "object" && value.id === HUMAN);
  });
}

function namesMatchQuery(entity: WikidataEntity, query: string): boolean {
  const compactQuery = compactName(query);
  const labels = [
    label(entity, "ko"),
    label(entity, "en"),
    ...(entity.aliases?.ko ?? []).map((item) => item.value ?? ""),
    ...(entity.aliases?.en ?? []).map((item) => item.value ?? ""),
  ];
  return labels.some((value) => {
    const compact = compactName(value);
    return (
      compact === compactQuery ||
      compact.replace(/\s+/g, "") === compactQuery.replace(/\s+/g, "")
    );
  });
}

function isVisualArtistEntity(entity: WikidataEntity, searchDescription: string): boolean {
  const occupations = entityIds(entity, "P106");
  if (occupations.some((id) => ARTIST_OCCUPATIONS.has(id))) {
    return true;
  }

  const description =
    `${searchDescription} ${descriptionFor(entity, "ko") ?? ""} ${descriptionFor(entity, "en") ?? ""}`;
  if (NOT_ARTIST.test(description) && !ARTIST_HINT.test(description)) {
    return false;
  }
  return ARTIST_HINT.test(description);
}

function entityIds(entity: WikidataEntity, property: string): string[] {
  return (entity.claims?.[property] ?? [])
    .map((claim) => {
      const value = claim.mainsnak?.datavalue?.value;
      return value && typeof value === "object" ? value.id ?? null : null;
    })
    .filter((id): id is string => Boolean(id));
}

function compactName(value: string | null | undefined): string {
  return (value ?? "")
    .normalize("NFC")
    .toLowerCase()
    .replace(/[“”"'`.,]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function mapEntity(entity: WikidataEntity, query: string): WikidataArtist | null {
  const qid = nullableText(entity.id);
  if (!qid) {
    return null;
  }

  const nameKo = label(entity, "ko");
  const nameEn = label(entity, "en");
  const canonical =
    hangulName(nameKo) ?? hangulName(query) ?? nameKo ?? nameEn ?? query;
  const description =
    descriptionFor(entity, "ko") ?? descriptionFor(entity, "en");
  const imageFile = stringClaim(entity, IMAGE);
  const wikipediaKo = entity.sitelinks?.kowiki?.title;
  const sourceUrl = wikipediaKo
    ? `https://ko.wikipedia.org/wiki/${encodeURIComponent(wikipediaKo.replaceAll(" ", "_"))}`
    : `https://www.wikidata.org/wiki/${qid}`;

  return {
    qid,
    canonical_name: canonical,
    name_ko: hangulName(nameKo) ?? (hangulName(query) ? query : null),
    name_en: nameEn,
    aliases: uniqueStrings([
      query,
      canonical,
      nameKo,
      nameEn,
      ...(entity.aliases?.ko ?? []).map((item) => item.value ?? ""),
      ...(entity.aliases?.en ?? []).map((item) => item.value ?? ""),
    ]),
    birth_year: yearClaim(entity, DATE_OF_BIRTH),
    death_year: yearClaim(entity, DATE_OF_DEATH),
    nationality: entityIdLabelPlaceholder(entity, COUNTRY_OF_CITIZENSHIP),
    movement: entityIdLabelPlaceholder(entity, MOVEMENT),
    short_bio: description,
    image_url: commonsFileUrl(imageFile),
    source_url: sourceUrl,
  };
}

function entityIdLabelPlaceholder(
  entity: WikidataEntity,
  property: string,
): string | null {
  const value = entity.claims?.[property]?.[0]?.mainsnak?.datavalue?.value;
  if (!value || typeof value !== "object" || !value.id) {
    return null;
  }
  return value.id;
}

export async function resolveWikidataLabels(
  ids: string[],
): Promise<Map<string, string>> {
  const unique = [...new Set(ids.filter(Boolean))];
  const labels = new Map<string, string>();
  if (unique.length === 0) {
    return labels;
  }

  for (const chunk of chunked(unique, 40)) {
    const url =
      "https://www.wikidata.org/w/api.php?" +
      new URLSearchParams({
        action: "wbgetentities",
        ids: chunk.join("|"),
        props: "labels",
        languages: "ko|en",
        format: "json",
        origin: "*",
      }).toString();
    const payload = await fetchJson<EntityResponse>(url);
    for (const [id, entity] of Object.entries(payload?.entities ?? {})) {
      const text = label(entity, "ko") ?? label(entity, "en");
      if (text) {
        labels.set(id, text);
      }
    }
  }
  return labels;
}

function label(entity: WikidataEntity, lang: string): string | null {
  return nullableText(entity.labels?.[lang]?.value);
}

function descriptionFor(entity: WikidataEntity, lang: string): string | null {
  return nullableText(entity.descriptions?.[lang]?.value);
}

function yearClaim(entity: WikidataEntity, property: string): number | null {
  const value = entity.claims?.[property]?.[0]?.mainsnak?.datavalue?.value;
  const time =
    value && typeof value === "object" && typeof value.time === "string"
      ? value.time
      : null;
  const match = time?.match(/(-?\d{4})/);
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  return Number.isFinite(year) ? year : null;
}

function stringClaim(entity: WikidataEntity, property: string): string | null {
  const value = entity.claims?.[property]?.[0]?.mainsnak?.datavalue?.value;
  return typeof value === "string" ? nullableText(value) : null;
}

function commonsFileUrl(fileName: string | null): string | null {
  if (!fileName) {
    return null;
  }
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}`;
}

function hangulName(value: string | null | undefined): string | null {
  const text = nullableText(value);
  if (!text || !/[\uAC00-\uD7A3]/.test(text)) {
    return null;
  }
  return text;
}

function uniqueStrings(values: Array<string | null | undefined>): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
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
    result.push(text);
  }
  return result;
}

function chunked<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
}

async function fetchJson<T>(url: string): Promise<T | null> {
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(20000),
      });
      if (!response.ok) {
        if (attempt < 3 && (response.status === 429 || response.status >= 500)) {
          await sleep(600 * attempt);
          continue;
        }
        return null;
      }
      return (await response.json()) as T;
    } catch {
      if (attempt >= 3) {
        return null;
      }
      await sleep(600 * attempt);
    }
  }
  return null;
}
