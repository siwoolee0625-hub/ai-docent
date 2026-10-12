/**
 * Reads public artwork rows and writes supabase/enrich-artwork-metadata.sql.
 * Sources: AIC explicit style fields, then Wikidata structured data.
 * Does not write to Supabase, does not use OpenAI, and does not invent metadata.
 *
 * Run: npm run enrich:metadata
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { normalizeMovementLabel } from "../data/movement-normalization.ts";
import {
  fetchJson,
  formatError,
  isNamedArtist,
  nullableText,
  RequestThrottle,
  sleep,
  sqlLiteral,
  writeSeedFile,
} from "./lib/artwork-import.ts";
import { loadLocalEnvFiles } from "./lib/local-env.ts";

const PAGE_SIZE = 200;
const AIC_ID_BATCH = 80;
const SPARQL_ID_BATCH = 80;
const SPARQL_ARTIST_BATCH = 40;
const SPARQL_FALLBACK_BATCH = 8;
const AIC_REQUEST_GAP_MS = 350;
const WIKIDATA_REQUEST_GAP_MS = 1100;
const AIC_FIELDS = "id,style_title,style_titles";
const AIC_API = "https://api.artic.edu/api/v1/artworks";
const WIKIDATA_SPARQL = "https://query.wikidata.org/sparql";
const OUTPUT_SQL = "supabase/enrich-artwork-metadata.sql";
const AIC_WIKIDATA_PROPERTY = "P4610";
const MET_WIKIDATA_PROPERTY = "P3634";
const MUSEUM_QIDS: Record<string, string> = {
  "Art Institute of Chicago": "Q239303",
  "The Metropolitan Museum of Art": "Q160236",
};
const HANGUL = /[\uac00-\ud7a3]/;

type CatalogRow = {
  id: string;
  external_source: string | null;
  external_id: string | null;
  title: string;
  title_ko: string | null;
  artist: string | null;
  artist_ko: string | null;
  movement: string | null;
  museum: string | null;
};

type FieldUpdate = {
  value: string;
  provenance: string;
};

type PlannedUpdate = {
  id: string;
  title: string;
  title_ko?: FieldUpdate;
  artist_ko?: FieldUpdate;
  movement?: FieldUpdate;
};

type WikidataArtworkHit = {
  itemId: string;
  titleKo: string | null;
  creators: WikidataCreator[];
  movements: WikidataMovement[];
};

type WikidataCreator = {
  id: string;
  labelEn: string | null;
  labelKo: string | null;
};

type WikidataMovement = {
  id: string;
  labelEn: string | null;
  labelKo: string | null;
};

type SparqlBinding = Record<string, { type: string; value: string } | undefined>;

type SparqlResponse = {
  results?: {
    bindings?: SparqlBinding[];
  };
};

type AicStyleResponse = {
  data?: Array<{
    id?: number;
    style_title?: string | null;
    style_titles?: string[] | null;
  }>;
};

const aicThrottle = new RequestThrottle(AIC_REQUEST_GAP_MS);
const wikidataThrottle = new RequestThrottle(WIKIDATA_REQUEST_GAP_MS);

async function main(): Promise<void> {
  await loadLocalEnvFiles();

  const supabaseUrl = requiredEnv("NEXT_PUBLIC_SUPABASE_URL");
  const publishableKey = requiredEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  if (process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY is set. Remove it so the service-role key is never exposed to the browser.",
    );
  }

  const supabase = createClient(supabaseUrl, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const rows = await loadCatalogRows(supabase);
  const before = coverage(rows);

  const aicStyles = await loadAicStyles(rows);
  const wikidataByExternal = await loadWikidataByExternalIds(rows);

  let ambiguousMatchesSkipped = 0;
  const artistAmbiguous = { count: 0 };
  const wikidataByFallback = await loadWikidataFallbackMatches(
    rows,
    wikidataByExternal,
    (count) => {
      ambiguousMatchesSkipped += count;
    },
  );

  const artistKoByName = await loadArtistKoreanLabels(rows, artistAmbiguous);
  ambiguousMatchesSkipped += artistAmbiguous.count;

  const planned: PlannedUpdate[] = [];
  let noReliableMatch = 0;

  for (const row of rows) {
    const source = row.external_source?.trim().toLowerCase() ?? "";
    const externalId = row.external_id?.trim() ?? "";
    const wikidata =
      (externalId ? wikidataByExternal.get(wikidataKey(source, externalId)) : undefined) ??
      wikidataByFallback.get(row.id) ??
      null;

    const update = planUpdate(row, {
      aicStyle: source === "aic" && externalId ? aicStyles.get(externalId) ?? null : null,
      wikidata,
      artistKoByName,
    });

    if (update) {
      planned.push(update);
      logPlannedUpdate(update);
    } else if (!hasKoreanOrMovement(row)) {
      noReliableMatch += 1;
    }
  }

  const afterRows = applyPlanned(rows, planned);
  const after = coverage(afterRows);
  const outputPath = await writeSeedFile(OUTPUT_SQL, renderEnrichmentSql(planned, before, after));

  const titleKoAdded = planned.filter((item) => item.title_ko).length;
  const artistKoAdded = planned.filter((item) => item.artist_ko).length;
  const movementAdded = planned.filter((item) => {
    const current = rows.find((row) => row.id === item.id);
    return Boolean(item.movement) && !nullableText(current?.movement);
  }).length;

  console.log("");
  console.log(`total artworks checked: ${rows.length}`);
  console.log(`title_ko added: ${titleKoAdded}`);
  console.log(`artist_ko added: ${artistKoAdded}`);
  console.log(`movement added: ${movementAdded}`);
  console.log(`rows with at least one verified update: ${planned.length}`);
  console.log(`no reliable match: ${noReliableMatch}`);
  console.log(`ambiguous matches skipped: ${ambiguousMatchesSkipped}`);
  console.log(
    `movement coverage: ${before.movement}/${before.total} -> ${after.movement}/${after.total}`,
  );
  console.log(
    `title_ko coverage: ${before.title_ko}/${before.total} -> ${after.title_ko}/${after.total}`,
  );
  console.log(
    `artist_ko coverage: ${before.artist_ko}/${before.total} -> ${after.artist_ko}/${after.total}`,
  );
  console.log(`output SQL path: ${outputPath}`);
}

function planUpdate(
  row: CatalogRow,
  sources: {
    aicStyle: string | null;
    wikidata: WikidataArtworkHit | null;
    artistKoByName: Map<string, string>;
  },
): PlannedUpdate | null {
  const update: PlannedUpdate = {
    id: row.id,
    title: row.title,
  };

  const titleKo = pickKoreanArtworkTitle(row, sources.wikidata);
  if (titleKo) {
    update.title_ko = titleKo;
  }

  const artistKo = pickKoreanArtistName(row, sources.wikidata, sources.artistKoByName);
  if (artistKo) {
    update.artist_ko = artistKo;
  }

  const movement = pickMovement(row, sources.aicStyle, sources.wikidata);
  if (movement) {
    update.movement = movement;
  }

  if (!update.title_ko && !update.artist_ko && !update.movement) {
    return null;
  }

  return update;
}

function pickKoreanArtworkTitle(
  row: CatalogRow,
  wikidata: WikidataArtworkHit | null,
): FieldUpdate | null {
  if (nullableText(row.title_ko)) {
    return null;
  }

  const titleKo = koreanLabel(wikidata?.titleKo);
  if (!titleKo || namesEquivalent(titleKo, row.title)) {
    return null;
  }

  return {
    value: titleKo,
    provenance: `Wikidata artwork ${wikidata?.itemId}`,
  };
}

function pickKoreanArtistName(
  row: CatalogRow,
  wikidata: WikidataArtworkHit | null,
  artistKoByName: Map<string, string>,
): FieldUpdate | null {
  if (nullableText(row.artist_ko)) {
    return null;
  }

  const artist = nullableText(row.artist);
  if (!artist || !isNamedArtist(artist)) {
    return null;
  }

  const matchedCreators = (wikidata?.creators ?? []).filter((creator) =>
    personNamesMatch(artist, creator.labelEn ?? ""),
  );
  const uniqueKo = uniqueNonEmpty(
    matchedCreators.map((creator) => koreanLabel(creator.labelKo)).filter((value) => value !== null),
  );

  if (uniqueKo.length === 1 && uniqueKo[0] && !namesEquivalent(uniqueKo[0], artist)) {
    return {
      value: uniqueKo[0],
      provenance: `Wikidata artist label ${matchedCreators[0]?.id ?? wikidata?.itemId}`,
    };
  }

  const fromArtistIndex = artistKoByName.get(normalizePersonKey(artist));
  if (fromArtistIndex && !namesEquivalent(fromArtistIndex, artist)) {
    return {
      value: fromArtistIndex,
      provenance: "Wikidata artist label",
    };
  }

  return null;
}

function pickMovement(
  row: CatalogRow,
  aicStyle: string | null,
  wikidata: WikidataArtworkHit | null,
): FieldUpdate | null {
  const existing = nullableText(row.movement);
  if (existing) {
    const normalized = normalizeMovementLabel(existing);
    if (normalized && normalized !== existing) {
      return {
        value: normalized,
        provenance: "source movement display normalization",
      };
    }
    return null;
  }

  if (aicStyle) {
    const normalized = normalizeMovementLabel(aicStyle) ?? aicStyle;
    return {
      value: normalized,
      provenance: "AIC explicit metadata style_title/style_titles",
    };
  }

  const movements = wikidata?.movements ?? [];
  const uniqueIds = uniqueNonEmpty(movements.map((item) => item.id));
  if (uniqueIds.length !== 1) {
    return null;
  }

  const selected = movements.find((item) => item.id === uniqueIds[0]);
  const value =
    koreanLabel(selected?.labelKo) ??
    normalizeMovementLabel(selected?.labelEn ?? null) ??
    nullableText(selected?.labelEn);

  if (!value) {
    return null;
  }

  return {
    value,
    provenance: `Wikidata artwork ${wikidata?.itemId} P135`,
  };
}

async function loadAicStyles(rows: CatalogRow[]): Promise<Map<string, string>> {
  const ids = rows
    .filter((row) => row.external_source?.trim().toLowerCase() === "aic" && row.external_id)
    .map((row) => row.external_id as string);

  const styles = new Map<string, string>();

  for (const batch of chunk(ids, AIC_ID_BATCH)) {
    const params = new URLSearchParams({
      ids: batch.join(","),
      fields: AIC_FIELDS,
      limit: String(batch.length),
    });
    const result = await fetchJson<AicStyleResponse>(`${AIC_API}?${params.toString()}`, {
      throttle: aicThrottle,
    });
    if (!result.ok) {
      console.warn(`AIC style lookup failed: ${result.error}`);
      continue;
    }

    for (const artwork of result.data.data ?? []) {
      if (typeof artwork.id !== "number") {
        continue;
      }
      const style =
        nullableText(artwork.style_title) ??
        nullableText(artwork.style_titles?.find((value) => nullableText(value)));
      if (style) {
        styles.set(String(artwork.id), style);
      }
    }
  }

  console.log(`AIC explicit style records found: ${styles.size}`);
  return styles;
}

async function loadWikidataByExternalIds(
  rows: CatalogRow[],
): Promise<Map<string, WikidataArtworkHit>> {
  const hits = new Map<string, WikidataArtworkHit>();

  const aicIds = idsForSource(rows, "aic");
  const metIds = idsForSource(rows, "met");

  await fillWikidataByProperty(hits, AIC_WIKIDATA_PROPERTY, "aic", aicIds);
  await fillWikidataByProperty(hits, MET_WIKIDATA_PROPERTY, "met", metIds);

  console.log(`Wikidata artwork matches by museum object ID: ${hits.size}`);
  return hits;
}

async function fillWikidataByProperty(
  hits: Map<string, WikidataArtworkHit>,
  property: string,
  source: string,
  ids: string[],
): Promise<void> {
  for (const batch of chunk(ids, SPARQL_ID_BATCH)) {
    const values = batch.map((id) => sparqlString(id)).join(" ");
    const query = `
SELECT ?externalId ?item ?itemKo ?creator ?creatorEn ?creatorKo ?movement ?movementEn ?movementKo WHERE {
  VALUES ?externalId { ${values} }
  ?item wdt:${property} ?externalId.
  OPTIONAL { ?item rdfs:label ?itemKo FILTER(LANG(?itemKo) = "ko") }
  OPTIONAL {
    ?item wdt:P170 ?creator.
    OPTIONAL { ?creator rdfs:label ?creatorEn FILTER(LANG(?creatorEn) = "en") }
    OPTIONAL { ?creator rdfs:label ?creatorKo FILTER(LANG(?creatorKo) = "ko") }
  }
  OPTIONAL {
    ?item wdt:P135 ?movement.
    OPTIONAL { ?movement rdfs:label ?movementEn FILTER(LANG(?movementEn) = "en") }
    OPTIONAL { ?movement rdfs:label ?movementKo FILTER(LANG(?movementKo) = "ko") }
  }
}`;

    const bindings = await sparql(query);
    const grouped = groupArtworkBindings(bindings, "externalId");

    for (const [externalId, hit] of grouped) {
      const key = wikidataKey(source, externalId);
      if (hits.has(key)) {
        continue;
      }
      hits.set(key, hit);
    }
  }
}

async function loadWikidataFallbackMatches(
  rows: CatalogRow[],
  existing: Map<string, WikidataArtworkHit>,
  onAmbiguous: (count: number) => void,
): Promise<Map<string, WikidataArtworkHit>> {
  const pending = rows.filter((row) => {
    const source = row.external_source?.trim().toLowerCase() ?? "";
    const externalId = row.external_id?.trim() ?? "";
    if (externalId && existing.has(wikidataKey(source, externalId))) {
      return false;
    }
    return Boolean(nullableText(row.title) && nullableText(row.artist) && museumQid(row.museum));
  });

  const hits = new Map<string, WikidataArtworkHit>();
  let ambiguous = 0;

  for (const batch of chunk(pending, SPARQL_FALLBACK_BATCH)) {
    const valueRows = batch
      .map((row) => {
        const museumId = museumQid(row.museum);
        if (!museumId) {
          return null;
        }
        return `(${sparqlString(row.id)} ${sparqlLangString(row.title, "en")} ${sparqlLangString(row.artist ?? "", "en")} wd:${museumId})`;
      })
      .filter((value): value is string => value !== null)
      .join("\n    ");

    if (!valueRows) {
      continue;
    }

    const query = `
SELECT ?rowId ?item ?itemKo ?creator ?creatorEn ?creatorKo ?movement ?movementEn ?movementKo WHERE {
  VALUES (?rowId ?titleEn ?artistEn ?museum) {
    ${valueRows}
  }
  ?item rdfs:label ?titleEn.
  ?item wdt:P170 ?creator.
  ?creator rdfs:label ?artistEn.
  ?item wdt:P195 ?museum.
  OPTIONAL { ?item rdfs:label ?itemKo FILTER(LANG(?itemKo) = "ko") }
  OPTIONAL { ?creator rdfs:label ?creatorEn FILTER(LANG(?creatorEn) = "en") }
  OPTIONAL { ?creator rdfs:label ?creatorKo FILTER(LANG(?creatorKo) = "ko") }
  OPTIONAL {
    ?item wdt:P135 ?movement.
    OPTIONAL { ?movement rdfs:label ?movementEn FILTER(LANG(?movementEn) = "en") }
    OPTIONAL { ?movement rdfs:label ?movementKo FILTER(LANG(?movementKo) = "ko") }
  }
}`;

    const bindings = await sparql(query);
    const grouped = new Map<string, WikidataArtworkHit[]>();

    for (const binding of bindings) {
      const rowId = bindingValue(binding, "rowId");
      const itemId = qidFromUri(bindingValue(binding, "item"));
      if (!rowId || !itemId) {
        continue;
      }
      const current = grouped.get(rowId) ?? [];
      const hit = current.find((entry) => entry.itemId === itemId) ?? {
        itemId,
        titleKo: null,
        creators: [],
        movements: [],
      };
      absorbBinding(hit, binding);
      if (!current.some((entry) => entry.itemId === itemId)) {
        current.push(hit);
      }
      grouped.set(rowId, current);
    }

    for (const row of batch) {
      const candidates = grouped.get(row.id) ?? [];
    if (candidates.length > 1) {
      ambiguous += 1;
      continue;
    }
    if (candidates.length === 1 && candidates[0]) {
      hits.set(row.id, candidates[0]);
    }
  }
}

  onAmbiguous(ambiguous);
  console.log(`Wikidata artwork matches by title+artist+museum: ${hits.size}`);
  return hits;
}

async function loadArtistKoreanLabels(
  rows: CatalogRow[],
  ambiguous: { count: number },
): Promise<Map<string, string>> {
  const names = uniqueNonEmpty(
    rows
      .filter((row) => !nullableText(row.artist_ko))
      .map((row) => nullableText(row.artist))
      .filter((artist): artist is string => Boolean(artist && isNamedArtist(artist))),
  );

  const labels = new Map<string, string>();

  for (const batch of chunk(names, SPARQL_ARTIST_BATCH)) {
    const values = batch.map((name) => sparqlLangString(name, "en")).join(" ");
    const query = `
SELECT ?name ?person ?personKo WHERE {
  VALUES ?name { ${values} }
  ?person rdfs:label ?name.
  ?person wdt:P31 wd:Q5.
  OPTIONAL { ?person rdfs:label ?personKo FILTER(LANG(?personKo) = "ko") }
}`;

    const bindings = await sparql(query);
    const grouped = new Map<string, { ids: Set<string>; labels: Set<string> }>();

    for (const binding of bindings) {
      const name = bindingValue(binding, "name");
      const person = qidFromUri(bindingValue(binding, "person"));
      const personKo = koreanLabel(bindingValue(binding, "personKo"));
      if (!name || !person) {
        continue;
      }
      const key = normalizePersonKey(name);
      const entry = grouped.get(key) ?? { ids: new Set<string>(), labels: new Set<string>() };
      entry.ids.add(person);
      if (personKo) {
        entry.labels.add(personKo);
      }
      grouped.set(key, entry);
    }

    for (const name of batch) {
      const entry = grouped.get(normalizePersonKey(name));
      if (!entry) {
        continue;
      }
      if (entry.ids.size !== 1 || entry.labels.size !== 1) {
        if (entry.ids.size > 1) {
          ambiguous.count += 1;
        }
        continue;
      }
      const [label] = entry.labels;
      if (label) {
        labels.set(normalizePersonKey(name), label);
      }
    }
  }

  console.log(`Wikidata unique artist Korean labels: ${labels.size}`);
  return labels;
}

async function sparql(query: string): Promise<SparqlBinding[]> {
  const result = await fetchJson<SparqlResponse>(WIKIDATA_SPARQL, {
    throttle: wikidataThrottle,
    attempts: 5,
    init: {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
        Accept: "application/sparql-results+json",
      },
      body: new URLSearchParams({ query }).toString(),
    },
  });

  if (!result.ok) {
    console.warn(`Wikidata SPARQL failed: ${result.error}`);
    await sleep(2500);
    return [];
  }

  return result.data.results?.bindings ?? [];
}

function groupArtworkBindings(
  bindings: SparqlBinding[],
  idField: string,
): Map<string, WikidataArtworkHit> {
  const grouped = new Map<string, WikidataArtworkHit>();
  const itemIdsByExternal = new Map<string, Set<string>>();

  for (const binding of bindings) {
    const externalId = bindingValue(binding, idField);
    const itemId = qidFromUri(bindingValue(binding, "item"));
    if (!externalId || !itemId) {
      continue;
    }
    const items = itemIdsByExternal.get(externalId) ?? new Set<string>();
    items.add(itemId);
    itemIdsByExternal.set(externalId, items);

    const hit = grouped.get(externalId) ?? {
      itemId,
      titleKo: null,
      creators: [],
      movements: [],
    };
    absorbBinding(hit, binding);
    grouped.set(externalId, hit);
  }

  for (const [externalId, items] of itemIdsByExternal) {
    if (items.size > 1) {
      grouped.delete(externalId);
    }
  }

  return grouped;
}

function absorbBinding(hit: WikidataArtworkHit, binding: SparqlBinding): void {
  hit.titleKo = hit.titleKo ?? koreanLabel(bindingValue(binding, "itemKo"));

  const creatorId = qidFromUri(bindingValue(binding, "creator"));
  if (creatorId && !hit.creators.some((creator) => creator.id === creatorId)) {
    hit.creators.push({
      id: creatorId,
      labelEn: nullableText(bindingValue(binding, "creatorEn")),
      labelKo: koreanLabel(bindingValue(binding, "creatorKo")),
    });
  } else if (creatorId) {
    const creator = hit.creators.find((item) => item.id === creatorId);
    if (creator) {
      creator.labelEn = creator.labelEn ?? nullableText(bindingValue(binding, "creatorEn"));
      creator.labelKo = creator.labelKo ?? koreanLabel(bindingValue(binding, "creatorKo"));
    }
  }

  const movementId = qidFromUri(bindingValue(binding, "movement"));
  if (movementId && !hit.movements.some((movement) => movement.id === movementId)) {
    hit.movements.push({
      id: movementId,
      labelEn: nullableText(bindingValue(binding, "movementEn")),
      labelKo: koreanLabel(bindingValue(binding, "movementKo")),
    });
  } else if (movementId) {
    const movement = hit.movements.find((item) => item.id === movementId);
    if (movement) {
      movement.labelEn = movement.labelEn ?? nullableText(bindingValue(binding, "movementEn"));
      movement.labelKo = movement.labelKo ?? koreanLabel(bindingValue(binding, "movementKo"));
    }
  }
}

async function loadCatalogRows(supabase: SupabaseClient): Promise<CatalogRow[]> {
  const rows: CatalogRow[] = [];
  let from = 0;

  while (true) {
    const { data, error } = await supabase
      .from("artworks")
      .select(
        "id, external_source, external_id, title, title_ko, artist, artist_ko, movement, museum",
      )
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);

    if (error) {
      throw new Error(`Could not load artworks: ${error.message}`);
    }

    const page = (data ?? []) as CatalogRow[];
    rows.push(...page);
    if (page.length < PAGE_SIZE) {
      break;
    }
    from += PAGE_SIZE;
  }

  console.log(`Loaded ${rows.length} artwork rows.`);
  return rows;
}

function renderEnrichmentSql(
  planned: PlannedUpdate[],
  before: Coverage,
  after: Coverage,
): string {
  const generatedAt = new Date().toISOString();
  const header = [
    "-- Generated by scripts/enrich-artwork-metadata.ts",
    `-- Generated at: ${generatedAt}`,
    "-- Sources: AIC explicit style metadata, Wikidata artwork records, Wikidata artist labels.",
    "-- Does not modify schema, identity fields, or image URLs.",
    "-- Paste into the Supabase SQL Editor. This script did not write to the database.",
    `-- Before: title_ko ${before.title_ko}/${before.total}, artist_ko ${before.artist_ko}/${before.total}, movement ${before.movement}/${before.total}`,
    `-- After (if applied): title_ko ${after.title_ko}/${after.total}, artist_ko ${after.artist_ko}/${after.total}, movement ${after.movement}/${after.total}`,
    "",
  ];

  const statements = planned.map((update) => {
    const assignments: string[] = [];
    if (update.title_ko) {
      assignments.push(`  title_ko = ${sqlLiteral(update.title_ko.value)}`);
    }
    if (update.artist_ko) {
      assignments.push(`  artist_ko = ${sqlLiteral(update.artist_ko.value)}`);
    }
    if (update.movement) {
      assignments.push(`  movement = ${sqlLiteral(update.movement.value)}`);
    }

    const provenance = [
      update.title_ko ? `title_ko: ${update.title_ko.provenance}` : null,
      update.artist_ko ? `artist_ko: ${update.artist_ko.provenance}` : null,
      update.movement ? `movement: ${update.movement.provenance}` : null,
    ]
      .filter((item): item is string => item !== null)
      .join("; ");

    return [
      `-- ${update.title.replace(/\s+/g, " ")}`,
      `-- ${provenance}`,
      "UPDATE public.artworks",
      "SET",
      assignments.join(",\n"),
      `WHERE id = ${sqlLiteral(update.id)}`,
      "  AND external_source IS NOT NULL;",
    ].join("\n");
  });

  return [...header, ...statements, ""].join("\n\n");
}

function logPlannedUpdate(update: PlannedUpdate): void {
  const parts = [
    update.title_ko ? `title_ko=${update.title_ko.value} (${update.title_ko.provenance})` : null,
    update.artist_ko
      ? `artist_ko=${update.artist_ko.value} (${update.artist_ko.provenance})`
      : null,
    update.movement ? `movement=${update.movement.value} (${update.movement.provenance})` : null,
  ].filter((item): item is string => item !== null);
  console.log(`UPDATE ${update.id} · ${update.title} · ${parts.join(" | ")}`);
}

type Coverage = {
  total: number;
  title_ko: number;
  artist_ko: number;
  movement: number;
};

function coverage(rows: CatalogRow[]): Coverage {
  return {
    total: rows.length,
    title_ko: rows.filter((row) => nullableText(row.title_ko)).length,
    artist_ko: rows.filter((row) => nullableText(row.artist_ko)).length,
    movement: rows.filter((row) => nullableText(row.movement)).length,
  };
}

function applyPlanned(rows: CatalogRow[], planned: PlannedUpdate[]): CatalogRow[] {
  const byId = new Map(planned.map((item) => [item.id, item]));
  return rows.map((row) => {
    const update = byId.get(row.id);
    if (!update) {
      return row;
    }
    return {
      ...row,
      title_ko: update.title_ko?.value ?? row.title_ko,
      artist_ko: update.artist_ko?.value ?? row.artist_ko,
      movement: update.movement?.value ?? row.movement,
    };
  });
}

function hasKoreanOrMovement(row: CatalogRow): boolean {
  return Boolean(
    nullableText(row.title_ko) || nullableText(row.artist_ko) || nullableText(row.movement),
  );
}

function idsForSource(rows: CatalogRow[], source: string): string[] {
  return uniqueNonEmpty(
    rows
      .filter((row) => row.external_source?.trim().toLowerCase() === source)
      .map((row) => row.external_id?.trim() ?? ""),
  );
}

function museumQid(museum: string | null): string | null {
  const name = nullableText(museum);
  if (!name) {
    return null;
  }
  return MUSEUM_QIDS[name] ?? null;
}

function wikidataKey(source: string, externalId: string): string {
  return `${source}:${externalId}`;
}

function koreanLabel(value: string | null | undefined): string | null {
  const text = nullableText(value);
  if (!text || !HANGUL.test(text)) {
    return null;
  }
  return text;
}

function bindingValue(binding: SparqlBinding, key: string): string | null {
  return nullableText(binding[key]?.value);
}

function qidFromUri(value: string | null): string | null {
  if (!value) {
    return null;
  }
  const match = value.match(/\/(Q\d+)$/);
  return match?.[1] ?? null;
}

function sparqlString(value: string): string {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

function sparqlLangString(value: string, language: string): string {
  return `${sparqlString(value)}@${language}`;
}

function chunk<T>(items: T[], size: number): T[][] {
  const batches: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    batches.push(items.slice(index, index + size));
  }
  return batches;
}

function uniqueNonEmpty<T>(values: Array<T | null | undefined>): T[] {
  const seen = new Set<string>();
  const result: T[] = [];
  for (const value of values) {
    if (value === null || value === undefined || value === "") {
      continue;
    }
    const key = String(value);
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    result.push(value);
  }
  return result;
}

function namesEquivalent(left: string, right: string): boolean {
  return normalizePersonKey(left) === normalizePersonKey(right) && normalizePersonKey(left) !== "";
}

function personNamesMatch(left: string, right: string): boolean {
  const leftTokens = personTokens(left);
  const rightTokens = personTokens(right);
  if (leftTokens.length === 0 || rightTokens.length === 0) {
    return false;
  }
  const [shorter, longer] =
    leftTokens.length <= rightTokens.length ? [leftTokens, rightTokens] : [rightTokens, leftTokens];
  return shorter.every((token) => longer.includes(token));
}

function personTokens(value: string): string[] {
  return normalizePersonKey(value)
    .split(" ")
    .filter((token) => token.length > 1);
}

function normalizePersonKey(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9가-힣]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing ${name}.`);
  }
  return value;
}

main().catch((error: unknown) => {
  console.error(formatError(error));
  process.exitCode = 1;
});
