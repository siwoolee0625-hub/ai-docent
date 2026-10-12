/**
 * Read-only check that the 151 Cleveland corrections match the backup
 * and that the other Cleveland rows still have their original artist fields.
 */

import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { artworkDisplayArtist, type Artwork } from "@/lib/artwork";
import { loadLocalEnvFiles } from "./lib/local-env.ts";

type Backup = {
  corrections: Array<{
    id: string;
    external_id: string;
    artist: string | null;
    artist_ko: string | null;
    proposed_artist: string;
    proposed_artist_ko: string | null;
  }>;
  unchanged: Array<{
    id: string;
    externalId: string;
    bucket: string;
    artist: string | null;
    artistKo: string | null;
  }>;
};

await loadLocalEnvFiles();
const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
if (!url || !key) {
  console.error("Supabase credentials are missing.");
  process.exit(1);
}

const backup = JSON.parse(
  await readFile("docs/cleveland-artist-correction-backup.json", "utf8"),
) as Backup;
const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const rows: Array<{
  id: string;
  external_id: string | null;
  artist: string | null;
  artist_ko: string | null;
}> = [];
for (let from = 0; from < 5000; from += 500) {
  const { data, error } = await supabase
    .from("artworks")
    .select("id, external_id, artist, artist_ko")
    .eq("external_source", "cleveland")
    .range(from, from + 499);
  if (error) {
    throw new Error(error.message);
  }
  rows.push(...(data ?? []));
  if (!data || data.length < 500) {
    break;
  }
}

const byId = new Map(rows.map((row) => [row.id, row]));
let correctionsOk = 0;
let displayOk = 0;
const problems: string[] = [];
for (const correction of backup.corrections) {
  const row = byId.get(correction.id);
  if (!row || row.external_id !== correction.external_id) {
    problems.push(`missing ${correction.external_id}`);
    continue;
  }
  if (row.artist !== correction.proposed_artist || (row.artist_ko ?? null) !== correction.proposed_artist_ko) {
    problems.push(`value ${correction.external_id}`);
    continue;
  }
  correctionsOk += 1;
  const display = artworkDisplayArtist({
    artist: row.artist,
    artist_ko: row.artist_ko,
    external_source: "cleveland",
    external_id: row.external_id,
  } as Artwork);
  const expected = correction.proposed_artist_ko ?? correction.proposed_artist;
  if (display === expected) {
    displayOk += 1;
  } else {
    problems.push(`display ${correction.external_id}`);
  }
}

let protectedOk = 0;
for (const row of backup.unchanged) {
  const stored = byId.get(row.id);
  if (stored && stored.artist === row.artist && stored.artist_ko === row.artistKo) {
    protectedOk += 1;
  } else {
    problems.push(`protected ${row.externalId}`);
  }
}

const six = ["136510", "135382", "130391", "95272", "125234", "120286"];
const sixOk = six.every((externalId) => {
  const correction = backup.corrections.find((row) => row.external_id === externalId);
  const stored = correction ? byId.get(correction.id) : undefined;
  return stored?.artist === correction?.proposed_artist;
});

console.log(
  JSON.stringify({
    clevelandRows: rows.length,
    correctionsOk,
    displayOk,
    protectedOk,
    sixOk,
    problems: problems.length,
  }),
);
if (problems.length > 0) {
  console.log(problems.slice(0, 10).join("\n"));
  process.exit(1);
}
