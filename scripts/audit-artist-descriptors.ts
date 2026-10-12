/**
 * Audit artist descriptor coverage: curated vs metadata fallback.
 * Run: node --env-file=.env.local --use-system-ca --experimental-strip-types --import ./scripts/register-alias.mjs scripts/audit-artist-descriptors.ts
 */

import { createClient } from "@supabase/supabase-js";
import {
  resolveArtistDescriptor,
} from "@/lib/artist-descriptor";
import { normalizeArtistLookupKey } from "@/lib/artist-lookup";
import { isPlaceholderArtistName } from "@/lib/localized-text";

type Agg = {
  display: string;
  artist: string | null;
  artist_ko: string | null;
  count: number;
  countries: Map<string, number>;
  movements: Map<string, number>;
  periods: Map<string, number>;
  years: Map<string, number>;
};

function top(map: Map<string, number>): string | null {
  return [...map.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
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

  const artists = new Map<string, Agg>();

  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("artworks")
      .select("artist, artist_ko, country, movement, period, year_text")
      .range(from, from + 999);
    if (error) {
      throw error;
    }
    const rows = data ?? [];
    if (rows.length === 0) {
      break;
    }
    for (const row of rows) {
      const display =
        (row.artist_ko as string | null)?.trim() ||
        (row.artist as string | null)?.trim() ||
        "";
      if (!display || isPlaceholderArtistName(display)) {
        continue;
      }
      const keyNorm = normalizeArtistLookupKey(display);
      if (!artists.has(keyNorm)) {
        artists.set(keyNorm, {
          display,
          artist: row.artist,
          artist_ko: row.artist_ko,
          count: 0,
          countries: new Map(),
          movements: new Map(),
          periods: new Map(),
          years: new Map(),
        });
      }
      const agg = artists.get(keyNorm)!;
      agg.count += 1;
      const bump = (m: Map<string, number>, v: unknown) => {
        const t = typeof v === "string" ? v.trim() : "";
        if (!t) return;
        m.set(t, (m.get(t) || 0) + 1);
      };
      bump(agg.countries, row.country);
      bump(agg.movements, row.movement);
      bump(agg.periods, row.period);
      bump(agg.years, row.year_text);
    }
    if (rows.length < 1000) {
      break;
    }
  }

  let curated = 0;
  let metadata = 0;
  let nameOnly = 0;
  const nonCuratedSamples: Array<{
    name: string;
    descriptor: string | null;
    source: string | null;
    country: string | null;
    movement: string | null;
    period: string | null;
  }> = [];

  for (const agg of artists.values()) {
    const fields = {
      artist: agg.artist,
      artist_ko: agg.artist_ko,
      country: top(agg.countries),
      movement: top(agg.movements),
      period: top(agg.periods),
      year_text: top(agg.years),
    };
    const result = resolveArtistDescriptor(fields);
    if (result.source === "curated") {
      curated += 1;
    } else if (result.source === "metadata") {
      metadata += 1;
      nonCuratedSamples.push({
        name: agg.display,
        descriptor: result.descriptor,
        source: result.source,
        country: fields.country,
        movement: fields.movement,
        period: fields.period,
      });
    } else {
      nameOnly += 1;
      nonCuratedSamples.push({
        name: agg.display,
        descriptor: null,
        source: null,
        country: fields.country,
        movement: fields.movement,
        period: fields.period,
      });
    }
  }

  // Stable "random" sample of 20 non-curated
  const nonCurated = nonCuratedSamples.sort((a, b) =>
    a.name.localeCompare(b.name, "ko"),
  );
  const step = Math.max(1, Math.floor(nonCurated.length / 20));
  const random20 = [];
  for (let i = 0; i < nonCurated.length && random20.length < 20; i += step) {
    random20.push(nonCurated[i]);
  }

  console.log(
    JSON.stringify(
      {
        named_artists_total: artists.size,
        curated_descriptor_count: curated,
        metadata_fallback_descriptor_count: metadata,
        total_with_descriptor: curated + metadata,
        remaining_name_only: nameOnly,
        coverage_pct: Number(
          (((curated + metadata) / artists.size) * 100).toFixed(1),
        ),
        sample_20_non_curated: random20,
      },
      null,
      2,
    ),
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
