/**
 * Coverage accounting for curated artist profiles.
 * Run: node --env-file=.env.local --use-system-ca --experimental-strip-types --import ./scripts/register-alias.mjs scripts/report-curated-coverage.ts
 */
import { createClient } from "@supabase/supabase-js";
import { CURATED_ARTIST_PROFILES } from "@/data/curated-artist-profiles";
import { normalizeArtistLookupKey } from "@/lib/artist-lookup";
import { isPlaceholderArtistName } from "@/lib/localized-text";

const NON_HUMAN =
  /\b(unknown|anonymous|unidentified|workshop of|after |follower of|circle of|school of|attributed to|style of|imitator|manufactory|factory|tiffany|& co\.?|company|\bco\b|atelier of|studio of|firm of|vincennes|meissen|s[eè]vres|royal porcelain|imperial porcelain|manufacture|master of the |armory)\b|작가 미상|미상/i;

type Agg = {
  key: string;
  display: string;
  artist: string | null;
  artist_ko: string | null;
  count: number;
  variants: Set<string>;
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
    for (const alias of profile.aliases ?? []) add(alias);
  }
  return keys;
}

function isNonHuman(agg: Agg): boolean {
  const blob = [agg.key, agg.display, agg.artist, agg.artist_ko]
    .filter(Boolean)
    .join(" ");
  if (NON_HUMAN.test(blob)) return true;
  if (
    [agg.artist, agg.artist_ko, agg.display].some(
      (n) => n && isPlaceholderArtistName(n),
    )
  ) {
    return true;
  }
  return false;
}

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !key) throw new Error("Missing Supabase URL/key");

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const curated = buildCuratedKeys();
  const counts = new Map<string, Agg>();

  const pageSize = 1000;
  for (let from = 0; ; from += pageSize) {
    const to = from + pageSize - 1;
    const { data, error } = await supabase
      .from("artworks")
      .select("artist, artist_ko")
      .range(from, to);
    if (error) throw error;
    const rows = data ?? [];
    if (rows.length === 0) break;
    for (const row of rows) {
      const candidates = [row.artist_ko, row.artist]
        .map((v) => (typeof v === "string" ? v.trim() : ""))
        .filter(Boolean);
      if (candidates.length === 0) continue;
      const primary = row.artist?.trim() || row.artist_ko?.trim() || "";
      const keyNorm = normalizeArtistLookupKey(primary);
      if (!keyNorm) continue;
      const existing = counts.get(keyNorm);
      const display = row.artist_ko?.trim() || primary;
      if (existing) {
        existing.count += 1;
        for (const c of candidates) existing.variants.add(c);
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

  const ranked = [...counts.values()].sort((a, b) => b.count - a.count);
  const isCovered = (agg: Agg) => {
    if (curated.has(agg.key)) return true;
    for (const v of agg.variants) {
      if (curated.has(normalizeArtistLookupKey(v))) return true;
    }
    return false;
  };

  const A = ranked.length;
  const excluded = ranked.filter(isNonHuman);
  const human = ranked.filter((a) => !isNonHuman(a));
  const B = human.length;
  const C = CURATED_ARTIST_PROFILES.length;
  const D = ranked.filter(isCovered).length;
  const E = excluded.length;
  const resolvedHuman = human.filter(isCovered);
  const unresolvedHuman = human.filter((a) => !isCovered(a));
  const F = unresolvedHuman.length;

  const batch = CURATED_ARTIST_PROFILES.slice(-50);
  const sentences = (t: string) => (t.match(/다\./g) || []).length;
  const avg = (nums: number[]) =>
    nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;

  const report = {
    A_raw_named_catalog_strings: A,
    B_normalized_human_artists: B,
    C_curated_profile_objects: C,
    D_catalog_names_resolved_by_aliases: D,
    E_excluded_non_human_unknown: E,
    F_unresolved_human_artists: F,
    human_coverage_pct: +((resolvedHuman.length / B) * 100).toFixed(1),
    catalog_alias_coverage_pct: +((D / A) * 100).toFixed(1),
    batch2: {
      count: batch.length,
      avg_life: +avg(batch.map((p) => sentences(p.life_ko || ""))).toFixed(2),
      avg_art: +avg(batch.map((p) => sentences(p.art_style_ko || ""))).toFixed(
        2,
      ),
      src2: batch.filter((p) => (p.source_urls?.length ?? 0) >= 2).length,
      table: batch.map((p) => ({
        artist: p.name,
        descriptor: p.descriptor_ko,
        lifespan: p.lifespan,
        sources: p.source_urls?.length ?? 0,
      })),
    },
    top20_unresolved_human: unresolvedHuman.slice(0, 20).map((a) => ({
      count: a.count,
      display: a.display,
      artist: a.artist,
      artist_ko: a.artist_ko,
    })),
  };

  console.log(JSON.stringify(report, null, 2));
  const fs = await import("node:fs");
  fs.writeFileSync(
    "data/_batch2-coverage-report.json",
    JSON.stringify(report, null, 2),
    "utf8",
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
