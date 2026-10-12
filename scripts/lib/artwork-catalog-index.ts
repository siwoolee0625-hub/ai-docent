import { readFile } from "node:fs/promises";
import path from "node:path";

export type CatalogArtwork = {
  external_source: string;
  external_id: string;
  title: string;
  title_ko: string | null;
  artist: string;
  artist_ko: string | null;
  year_text: string | null;
  movement: string | null;
  medium: string | null;
  museum: string | null;
  country: string | null;
  image_url: string | null;
  source_url: string | null;
};

const SEED_FILES = [
  "seed-korean-domestic-artworks.sql",
  "seed-korean-priority-overseas.sql",
  "seed-aic-artworks.sql",
  "seed-met-artworks.sql",
  "seed-artworks.sql",
];

export async function loadArtworkCatalogIndex(): Promise<CatalogArtwork[]> {
  const rows: CatalogArtwork[] = [];
  const seen = new Set<string>();

  for (const file of SEED_FILES) {
    const absolute = path.join(process.cwd(), "supabase", file);
    let sql: string;
    try {
      sql = await readFile(absolute, "utf8");
    } catch {
      continue;
    }

    for (const row of parseArtworkInserts(sql)) {
      const key = `${row.external_source}:${row.external_id}`;
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      rows.push(row);
    }
  }

  return rows;
}

export function catalogWorksForArtist(
  catalog: CatalogArtwork[],
  names: string[],
  limit = 6,
): CatalogArtwork[] {
  const keys = new Set(
    names
      .flatMap((name) => artistMatchKeys(name))
      .filter((key) => key.length > 1),
  );
  if (keys.size === 0) {
    return [];
  }

  const matched = catalog.filter((row) => {
    const rowKeys = [
      ...artistMatchKeys(row.artist),
      ...artistMatchKeys(row.artist_ko ?? ""),
    ];
    return rowKeys.some((key) => keys.has(key));
  });

  matched.sort((left, right) => {
    const leftScore = majorWorkScore(left);
    const rightScore = majorWorkScore(right);
    if (leftScore !== rightScore) {
      return rightScore - leftScore;
    }
    return (left.title_ko ?? left.title).localeCompare(
      right.title_ko ?? right.title,
      "ko",
    );
  });

  const unique: CatalogArtwork[] = [];
  const titles = new Set<string>();
  for (const row of matched) {
    const titleKey = (row.title_ko ?? row.title).trim().toLowerCase();
    if (titles.has(titleKey)) {
      continue;
    }
    titles.add(titleKey);
    unique.push(row);
    if (unique.length >= limit) {
      break;
    }
  }
  return unique;
}

export function artistMatchKeys(value: string): string[] {
  const text = value.normalize("NFC").trim();
  if (!text) {
    return [];
  }

  const keys = new Set<string>();
  keys.add(compactArtistKey(text));

  const withoutParen = text.replace(/\s*\([^)]*\)\s*/g, " ").trim();
  if (withoutParen) {
    keys.add(compactArtistKey(withoutParen));
  }

  for (const part of text.split(/\s*[/|,;·]\s*/)) {
    const trimmed = part.trim();
    if (trimmed.length >= 2) {
      keys.add(compactArtistKey(trimmed));
    }
  }

  return [...keys].filter((key) => key.length >= 2);
}

function compactArtistKey(value: string): string {
  return value
    .normalize("NFC")
    .toLowerCase()
    .replace(/[“”"'`.,]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function majorWorkScore(row: CatalogArtwork): number {
  let score = 0;
  if (row.image_url) {
    score += 3;
  }
  if (/mmca|emuseum|cha|museum/.test(row.external_source)) {
    score += 4;
  }
  if (row.title_ko) {
    score += 1;
  }
  return score;
}

function parseArtworkInserts(sql: string): CatalogArtwork[] {
  const rows: CatalogArtwork[] = [];
  const blocks = sql.split(/INSERT INTO public\.artworks /i);
  for (const block of blocks.slice(1)) {
    const valuesIndex = block.search(/VALUES\s*\(/i);
    if (valuesIndex < 0) {
      continue;
    }
    const valuesChunk = block.slice(valuesIndex);
    const parsed = parseSqlValueList(valuesChunk);
    if (parsed.length < 6) {
      continue;
    }

    const externalSource = asString(parsed[0]);
    const externalId = asString(parsed[1]);
    const title = asString(parsed[2]);
    const artist = asString(parsed[4]);
    if (!externalSource || !externalId || !title || !artist) {
      continue;
    }

    rows.push({
      external_source: externalSource,
      external_id: externalId,
      title,
      title_ko: asString(parsed[3]),
      artist,
      artist_ko: asString(parsed[5]),
      year_text: asString(parsed[6]),
      movement: asString(parsed[7]),
      medium: asString(parsed[9]),
      museum: asString(parsed[10]),
      country: asString(parsed[11]),
      image_url: asString(parsed[14]),
      source_url: asString(parsed[15]),
    });
  }
  return rows;
}

function parseSqlValueList(chunk: string): Array<string | null> {
  const start = chunk.indexOf("(");
  if (start < 0) {
    return [];
  }

  const values: Array<string | null> = [];
  let index = start + 1;
  while (index < chunk.length) {
    while (index < chunk.length && /[\s,]/.test(chunk[index] ?? "")) {
      index += 1;
    }
    const char = chunk[index];
    if (char === ")" || char === undefined) {
      break;
    }
    if (chunk.startsWith("NULL", index)) {
      values.push(null);
      index += 4;
      continue;
    }
    if (chunk.startsWith("TRUE", index) || chunk.startsWith("FALSE", index)) {
      values.push(chunk.startsWith("TRUE", index) ? "TRUE" : "FALSE");
      index += chunk.startsWith("TRUE", index) ? 4 : 5;
      continue;
    }
    if (char === "'") {
      let value = "";
      index += 1;
      while (index < chunk.length) {
        const current = chunk[index];
        if (current === "'" && chunk[index + 1] === "'") {
          value += "'";
          index += 2;
          continue;
        }
        if (current === "'") {
          index += 1;
          break;
        }
        value += current;
        index += 1;
      }
      values.push(value);
      continue;
    }
    break;
  }
  return values;
}

function asString(value: string | null | undefined): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}
