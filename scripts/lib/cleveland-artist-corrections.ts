/**
 * Parses docs/cleveland-artist-audit.md into the 151 corrections
 * and the rows that must stay unchanged.
 */

export type ArtistCorrection = {
  id: string;
  externalId: string;
  title: string;
  currentArtist: string;
  currentArtistKo: string;
  proposedArtist: string;
  proposedArtistKo: string | null;
  sourceUrl: string;
  reason: string;
};

export type ProtectedArtwork = {
  id: string;
  externalId: string;
  bucket: "unknown" | "review" | "correct";
};

export type ParsedClevelandAudit = {
  corrections: ArtistCorrection[];
  unknown: Array<{ id: string; externalId: string; title: string }>;
  review: Array<{ id: string; externalId: string; title: string }>;
  correct: Array<{ externalId: string; title: string; artist: string }>;
};

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function parseClevelandAuditReport(markdown: string): ParsedClevelandAudit {
  const correctionsText = section(markdown, "## Proposed corrections", "## Manual review");
  const reviewText = section(markdown, "## Manual review", "## Genuinely unknown creators");
  const unknownText = section(markdown, "## Genuinely unknown creators", null);
  const correctText = section(markdown, "## Correct stored artists", "## Proposed corrections");

  const corrections = correctionsText
    .split(/\n### /)
    .map((block) => block.trim())
    .filter((block) => block.includes("Artwork UUID:"))
    .map(parseCorrection);
  const review = parseReviewBlocks(reviewText);
  const unknown = parseUnknownLines(unknownText);
  const correct = parseCorrectLines(correctText);

  assertUnique(corrections.map((row) => row.id), "correction artwork UUID");
  assertUnique(corrections.map((row) => row.externalId), "correction Cleveland external ID");
  assertUnique(
    [...corrections, ...review, ...unknown].map((row) => row.id),
    "Cleveland artwork UUID",
  );

  return { corrections, unknown, review, correct };
}

export function sqlLiteral(value: string | null): string {
  if (value == null) {
    return "null";
  }
  return `'${value.replaceAll("'", "''")}'`;
}

export function buildRollbackSql(
  corrections: Array<{
    id: string;
    externalId: string;
    currentArtist: string;
    currentArtistKo: string | null;
    proposedArtist: string;
    proposedArtistKo: string | null;
  }>,
): string {
  const restores = corrections.map((row) => {
    const artistKoPredicate =
      row.proposedArtistKo == null
        ? "artist_ko is null"
        : `artist_ko = ${sqlLiteral(row.proposedArtistKo)}`;
    return `  update public.artworks
  set artist = ${sqlLiteral(row.currentArtist)},
      artist_ko = ${sqlLiteral(row.currentArtistKo)}
  where id = ${sqlLiteral(row.id)}
    and external_source = 'cleveland'
    and external_id = ${sqlLiteral(row.externalId)}
    and artist = ${sqlLiteral(row.proposedArtist)}
    and ${artistKoPredicate};
  get diagnostics n = row_count;
  if n > 1 then
    raise exception 'rollback matched % rows for ${row.id}', n;
  end if;
  restored := restored + n;`;
  });

  const idList = corrections.map((row) => sqlLiteral(row.id)).join(", ");

  return `-- Rolls back the Cleveland artist corrections applied from docs/cleveland-artist-audit.md.
-- Restores only rows that still have the corrected artist values.
-- A row that was never updated, or was edited again afterward, is left alone.
-- If any targeted row still has a non-original artist after these restores, the transaction aborts.

begin;

do $rollback$
declare
  restored integer := 0;
  n integer := 0;
  remaining integer := 0;
begin
${restores.join("\n")}

  if restored > ${corrections.length} then
    raise exception 'rollback restored % rows, expected at most ${corrections.length}', restored;
  end if;

  select count(*) into remaining
  from public.artworks
  where id in (${idList})
    and external_source = 'cleveland'
    and artist is distinct from 'Unknown';

  if remaining <> 0 then
    raise exception 'rollback incomplete: % targeted rows still have a non-original artist', remaining;
  end if;

  raise notice 'restored % Cleveland artist rows', restored;
end
$rollback$;

commit;
`;
}

function parseCorrection(block: string): ArtistCorrection {
  const titleHeading = block.split("\n", 1)[0]?.trim() ?? "";
  const correction: ArtistCorrection = {
    id: field(block, "Artwork UUID").replaceAll("`", ""),
    externalId: field(block, "Cleveland external ID").replaceAll("`", ""),
    title: field(block, "Artwork title"),
    currentArtist: field(block, "Current artist name"),
    currentArtistKo: field(block, "Current Korean artist name"),
    proposedArtist: field(block, "Proposed artist name"),
    proposedArtistKo: koreanField(field(block, "Proposed Korean artist name")),
    sourceUrl: field(block, "Official source URL"),
    reason: field(block, "Reason"),
  };
  if (!UUID_PATTERN.test(correction.id)) {
    throw new Error(`Invalid artwork UUID in "${titleHeading}".`);
  }
  if (!correction.externalId || !correction.proposedArtist || !correction.sourceUrl) {
    throw new Error(`Incomplete correction for ${correction.id}.`);
  }
  if (correction.title !== titleHeading && titleHeading.length > 0) {
    throw new Error(`Title heading does not match the title field for ${correction.id}.`);
  }
  return correction;
}

function parseReviewBlocks(text: string): ParsedClevelandAudit["review"] {
  return text
    .split(/\n### /)
    .map((block) => block.trim())
    .filter((block) => block.includes("Artwork UUID:"))
    .map((block) => ({
      id: field(block, "Artwork UUID").replaceAll("`", ""),
      externalId: field(block, "Cleveland external ID").replaceAll("`", ""),
      title: block.split("\n", 1)[0]?.trim() ?? "",
    }));
}

function parseUnknownLines(text: string): ParsedClevelandAudit["unknown"] {
  const rows: ParsedClevelandAudit["unknown"] = [];
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("- ")) {
      continue;
    }
    const body = trimmed.slice(2);
    const uuidMatch = body.match(/ · ([0-9a-f-]{36})$/i);
    if (!uuidMatch || uuidMatch.index == null) {
      throw new Error(`Unreadable unknown-creator line: ${trimmed}`);
    }
    const id = uuidMatch[1] ?? "";
    const head = body.slice(0, uuidMatch.index);
    const splitAt = head.indexOf(" · ");
    if (splitAt <= 0) {
      throw new Error(`Unreadable unknown-creator line: ${trimmed}`);
    }
    rows.push({
      externalId: head.slice(0, splitAt).trim(),
      title: head.slice(splitAt + 3).trim(),
      id,
    });
  }
  return rows;
}

function parseCorrectLines(text: string): ParsedClevelandAudit["correct"] {
  const rows: ParsedClevelandAudit["correct"] = [];
  for (const line of text.split(/\r?\n/)) {
    const match = line
      .trim()
      .match(/^- (.+) \(`([^`]+)`\) stored as (.+)$/);
    if (!match) {
      continue;
    }
    rows.push({
      title: match[1]?.trim() ?? "",
      externalId: match[2]?.trim() ?? "",
      artist: match[3]?.trim() ?? "",
    });
  }
  return rows;
}

function section(markdown: string, startHeading: string, endHeading: string | null): string {
  const start = markdown.indexOf(startHeading);
  if (start < 0) {
    throw new Error(`Missing audit section "${startHeading}".`);
  }
  const from = start + startHeading.length;
  const end = endHeading ? markdown.indexOf(endHeading, from) : markdown.length;
  if (end < 0) {
    throw new Error(`Missing audit section "${endHeading}".`);
  }
  return markdown.slice(from, end);
}

function field(block: string, label: string): string {
  const match = block.match(new RegExp(`^- ${escapeRegExp(label)}: (.+)$`, "m"));
  const value = match?.[1]?.trim() ?? "";
  if (!value) {
    throw new Error(`Missing "${label}".`);
  }
  return value;
}

function koreanField(value: string): string | null {
  if (value === "(none verified)") {
    return null;
  }
  return value;
}

function assertUnique(values: string[], label: string): void {
  const seen = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) {
      throw new Error(`Duplicate ${label}: ${value}`);
    }
    seen.add(value);
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
