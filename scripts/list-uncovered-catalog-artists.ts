/**
 * List catalog artists not covered by curated profiles, ranked by artwork count.
 * Run: node --env-file=.env.local --use-system-ca --experimental-strip-types --import ./scripts/register-alias.mjs scripts/list-uncovered-catalog-artists.ts
 */
import { createClient } from "@supabase/supabase-js";
import { CURATED_ARTIST_PROFILES } from "@/data/curated-artist-profiles";
import { normalizeArtistLookupKey } from "@/lib/artist-lookup";
import { isPlaceholderArtistName } from "@/lib/localized-text";

type ArtworkArtistRow = {
  artist: string | null;
  artist_ko: string | null;
};

function buildCuratedKeys(): Set<string> {
  const keys = new Set<string>();
  const add = (value: string | null | undefined) => {
    const key = normalizeArtistLookupKey(value ?? "");
    if (key) keys.add(key);
  };
  for (const profile of CURATED_ARTIST_PROFILES) {
    add(profile.key);
    add(profile.name_ko);
    add(profile.name);
    for (const alias of profile.aliases ?? []) {
      add(alias);
    }
  }
  return keys;
}

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !key) {
    throw new Error("Missing Supabase URL/key");
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const curated = buildCuratedKeys();

  type Agg = {
    key: string;
    display: string;
    artist: string | null;
    artist_ko: string | null;
    count: number;
    variants: Set<string>;
  };
  const counts = new Map<string, Agg>();

  const pageSize = 1000;
  for (let from = 0; ; from += pageSize) {
    const to = from + pageSize - 1;
    const { data, error } = await supabase
      .from("artworks")
      .select("artist, artist_ko")
      .range(from, to);
    if (error) throw error;
    const rows = (data ?? []) as ArtworkArtistRow[];
    if (rows.length === 0) break;
    for (const row of rows) {
      const candidates = [row.artist_ko, row.artist]
        .map((v) => v?.trim() || "")
        .filter(Boolean);
      if (candidates.length === 0) continue;
      if (candidates.every((n) => isPlaceholderArtistName(n))) continue;

      // Prefer English/canonical for grouping when available
      const primary = row.artist?.trim() || row.artist_ko?.trim() || "";
      const keyNorm = normalizeArtistLookupKey(primary);
      if (!keyNorm) continue;

      // Also check if ANY name variant is curated
      const anyCurated = candidates.some((n) =>
        curated.has(normalizeArtistLookupKey(n)),
      );
      if (anyCurated) {
        // still count under curated for totals later via separate path
      }

      const existing = counts.get(keyNorm);
      const display = row.artist_ko?.trim() || primary;
      if (existing) {
        existing.count += 1;
        for (const c of candidates) existing.variants.add(c);
        if (!existing.artist && row.artist?.trim()) {
          existing.artist = row.artist.trim();
        }
        if (!existing.artist_ko && row.artist_ko?.trim()) {
          existing.artist_ko = row.artist_ko.trim();
        }
      } else {
        counts.set(keyNorm, {
          key: keyNorm,
          display,
          artist: row.artist?.trim() || null,
          artist_ko: row.artist_ko?.trim() || null,
          count: 1,
          variants: new Set(candidates),
        });
      }
    }
    if (rows.length < pageSize) break;
  }

  // Merge alias collisions: if any variant key matches curated OR another group's variant
  const ranked = [...counts.values()].sort((a, b) => b.count - a.count);

  const isCovered = (agg: Agg) => {
    if (curated.has(agg.key)) return true;
    for (const v of agg.variants) {
      if (curated.has(normalizeArtistLookupKey(v))) return true;
    }
    return false;
  };

  const covered = ranked.filter(isCovered);
  const uncovered = ranked.filter((a) => !isCovered(a));

  const payload = {
    curated_profiles: CURATED_ARTIST_PROFILES.length,
    unique_catalog_artists: ranked.length,
    covered_artists: covered.length,
    uncovered_artists: uncovered.length,
    covered_artworks: covered.reduce((n, a) => n + a.count, 0),
    uncovered_artworks: uncovered.reduce((n, a) => n + a.count, 0),
    next50: uncovered.slice(0, 50).map((a) => ({
      key: a.key,
      display: a.display,
      artist: a.artist,
      artist_ko: a.artist_ko,
      count: a.count,
      variants: [...a.variants].slice(0, 8),
    })),
    remaining_after50: Math.max(0, uncovered.length - 50),
    top20_after_batch: uncovered.slice(50, 70).map((a) => ({
      display: a.display,
      artist: a.artist,
      artist_ko: a.artist_ko,
      count: a.count,
    })),
    all_uncovered: uncovered.map((a) => ({
      key: a.key,
      display: a.display,
      artist: a.artist,
      artist_ko: a.artist_ko,
      count: a.count,
      variants: [...a.variants].slice(0, 12),
    })),
  };

  const outPath = "data/_uncovered-artists-next50.json";
  const fs = await import("node:fs");
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), "utf8");
  console.log(JSON.stringify(payload, null, 2));
  console.log(`\nWrote ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
