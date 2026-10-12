/**
 * One-off audit: unique artists in public.artworks + existing artist_profiles coverage.
 * Run: node --env-file=.env.local --use-system-ca --experimental-strip-types --import ./scripts/register-alias.mjs scripts/audit-catalog-artists.ts
 */

import { createClient } from "@supabase/supabase-js";
import { normalizeArtistLookupKey } from "@/lib/artist-lookup";
import { isPlaceholderArtistName } from "@/lib/localized-text";

type ArtworkArtistRow = {
  artist: string | null;
  artist_ko: string | null;
};

type ProfileRow = {
  canonical_name: string;
  name_ko: string | null;
  name_en: string | null;
  nationality: string | null;
  movement: string | null;
  short_bio: string | null;
  short_bio_ko: string | null;
};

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

  const counts = new Map<
    string,
    { display: string; count: number; artist: string | null; artist_ko: string | null }
  >();

  const pageSize = 1000;
  for (let from = 0; ; from += pageSize) {
    const to = from + pageSize - 1;
    const { data, error } = await supabase
      .from("artworks")
      .select("artist, artist_ko")
      .range(from, to);
    if (error) {
      throw error;
    }
    const rows = (data ?? []) as ArtworkArtistRow[];
    if (rows.length === 0) {
      break;
    }
    for (const row of rows) {
      const display =
        row.artist_ko?.trim() ||
        row.artist?.trim() ||
        "";
      if (!display || isPlaceholderArtistName(display)) {
        continue;
      }
      const keyNorm = normalizeArtistLookupKey(display);
      if (!keyNorm) {
        continue;
      }
      const existing = counts.get(keyNorm);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(keyNorm, {
          display,
          count: 1,
          artist: row.artist,
          artist_ko: row.artist_ko,
        });
      }
    }
    if (rows.length < pageSize) {
      break;
    }
  }

  const profiles: ProfileRow[] = [];
  for (let from = 0; ; from += pageSize) {
    const to = from + pageSize - 1;
    const { data, error } = await supabase
      .from("artist_profiles")
      .select(
        "canonical_name, name_ko, name_en, nationality, movement, short_bio, short_bio_ko",
      )
      .range(from, to);
    if (error) {
      throw error;
    }
    const rows = (data ?? []) as ProfileRow[];
    if (rows.length === 0) {
      break;
    }
    profiles.push(...rows);
    if (rows.length < pageSize) {
      break;
    }
  }

  const ranked = [...counts.values()].sort((a, b) => b.count - a.count);
  const withBio = profiles.filter(
    (p) => Boolean(p.short_bio_ko?.trim() || p.short_bio?.trim()),
  );
  const withNat = profiles.filter((p) => Boolean(p.nationality?.trim()));
  const withMov = profiles.filter((p) => Boolean(p.movement?.trim()));

  const priorityKo = [
    "이중섭",
    "박수근",
    "김환기",
    "장욱진",
    "유영국",
    "천경자",
    "이응노",
    "박서보",
    "이우환",
    "윤형근",
    "백남준",
    "고희동",
    "오지호",
    "이상범",
    "권진규",
    "김기창",
    "박래현",
    "이인성",
    "최욱경",
    "하종현",
    "정상화",
    "김창열",
    "서도호",
    "이불",
    "문신",
    "김종영",
  ];

  console.log(
    JSON.stringify(
      {
        unique_artists: ranked.length,
        total_artworks_with_artist: ranked.reduce((n, r) => n + r.count, 0),
        artist_profiles: profiles.length,
        profiles_with_bio: withBio.length,
        profiles_with_nationality: withNat.length,
        profiles_with_movement: withMov.length,
        top_40: ranked.slice(0, 40).map((r) => ({
          name: r.display,
          artist: r.artist,
          artist_ko: r.artist_ko,
          count: r.count,
        })),
        priority_korean_in_catalog: priorityKo.map((name) => {
          const hit = ranked.find(
            (r) =>
              normalizeArtistLookupKey(r.display) ===
                normalizeArtistLookupKey(name) ||
              normalizeArtistLookupKey(r.artist_ko ?? "") ===
                normalizeArtistLookupKey(name) ||
              normalizeArtistLookupKey(r.artist ?? "") ===
                normalizeArtistLookupKey(name),
          );
          return { name, count: hit?.count ?? 0, display: hit?.display ?? null };
        }),
        international_sample: [
          "Vincent van Gogh",
          "Claude Monet",
          "Pierre-Auguste Renoir",
          "Edgar Degas",
          "Pablo Picasso",
          "Rembrandt",
          "Johannes Vermeer",
          "Katsushika Hokusai",
          "Leonardo da Vinci",
          "Paul Cézanne",
          "Paul Gauguin",
          "Edvard Munch",
          "Gustav Klimt",
          "Wassily Kandinsky",
          "Ai Weiwei",
        ].map((name) => {
          const keyNorm = normalizeArtistLookupKey(name);
          const hit = ranked.find(
            (r) =>
              normalizeArtistLookupKey(r.display).includes(keyNorm) ||
              normalizeArtistLookupKey(r.artist ?? "").includes(keyNorm) ||
              normalizeArtistLookupKey(r.artist_ko ?? "").includes(keyNorm) ||
              keyNorm.includes(normalizeArtistLookupKey(r.display)),
          );
          return { name, count: hit?.count ?? 0, display: hit?.display ?? null };
        }),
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
