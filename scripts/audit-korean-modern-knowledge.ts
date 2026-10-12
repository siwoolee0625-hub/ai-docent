/**
 * Report Korean 근현대 knowledge-path works in the live catalog.
 * Does not mutate data. Run: node --env-file=.env.local --use-system-ca
 *   --experimental-strip-types --import ./scripts/register-alias.mjs
 *   scripts/audit-korean-modern-knowledge.ts
 */
import { createClient } from "@supabase/supabase-js";
import {
  artworkDisplayArtist,
  artworkDisplayTitle,
  parseArtworkRow,
} from "@/lib/artwork";
import {
  isExploreGridArtwork,
  isImageRestrictedKoreanModernArtwork,
  isKoreanImageRestrictedKnowledgeArtwork,
  KOREAN_MODERN_IMAGE_NOTICE,
} from "@/lib/korean-discovery-images";
import { artworkKoreanPeriodFilterBucket } from "@/lib/korean-explore-period";
import { loadLocalEnvFiles } from "./lib/local-env.ts";

async function main() {
  await loadLocalEnvFiles();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !key) {
    throw new Error("Supabase URL/publishable key missing.");
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await supabase
    .from("artworks")
    .select(
      "id, title, title_ko, artist, artist_ko, year_text, period, country, museum, image_url, source_url, external_source, external_id",
    )
    .eq("country", "대한민국")
    .limit(5000);

  if (error) {
    throw new Error(error.message);
  }

  const artworks = (data ?? [])
    .map((row) => parseArtworkRow(row))
    .filter((row): row is NonNullable<typeof row> => Boolean(row));

  const modern = artworks.filter(
    (artwork) => artworkKoreanPeriodFilterBucket(artwork) === "근현대",
  );
  const imageBacked = modern.filter(isExploreGridArtwork);
  const modernKnowledge = modern.filter(isImageRestrictedKoreanModernArtwork);
  const koreanKnowledge = artworks.filter(
    isKoreanImageRestrictedKnowledgeArtwork,
  );

  function printGroup(
    label: string,
    rows: typeof artworks,
  ) {
    const byArtist = new Map<string, string[]>();
    for (const artwork of rows) {
      const artist = artworkDisplayArtist(artwork);
      const list = byArtist.get(artist) ?? [];
      const bucket = artworkKoreanPeriodFilterBucket(artwork) ?? "?";
      list.push(
        `${artworkDisplayTitle(artwork)} (${artwork.year_text ?? artwork.period ?? "?"}) · ${bucket} [${artwork.id}]`,
      );
      byArtist.set(artist, list);
    }
    console.log(label);
    if (rows.length === 0) {
      console.log("  (none in catalog)");
      return;
    }
    for (const [artist, works] of [...byArtist.entries()].sort((a, b) =>
      a[0].localeCompare(b[0], "ko"),
    )) {
      console.log(`- ${artist}`);
      for (const work of works) {
        console.log(`  · ${work}`);
      }
    }
  }

  console.log(KOREAN_MODERN_IMAGE_NOTICE);
  console.log(`Korean domestic rows scanned: ${artworks.length}`);
  console.log(`근현대 total: ${modern.length}`);
  console.log(`근현대 image-card eligible: ${imageBacked.length}`);
  console.log(`근현대 knowledge (image-restricted): ${modernKnowledge.length}`);
  console.log(
    `Korean knowledge/search (any period, image-restricted): ${koreanKnowledge.length}`,
  );
  console.log("");
  printGroup("근현대 knowledge path:", modernKnowledge);
  console.log("");
  printGroup("All Korean image-restricted knowledge/search works:", koreanKnowledge);

  const lee = artworks.filter((artwork) => {
    const blob = `${artwork.artist ?? ""} ${artwork.artist_ko ?? ""} ${artwork.title ?? ""} ${artwork.title_ko ?? ""}`;
    return /이중섭|Lee Jung-?seob|Lee Jung Seob/i.test(blob);
  });
  console.log("");
  console.log(`이중섭 / Lee Jung-seob artwork rows: ${lee.length}`);
  for (const artwork of lee) {
    console.log(
      `  · ${artworkDisplayTitle(artwork)} · ${artworkDisplayArtist(artwork)} · bucket=${artworkKoreanPeriodFilterBucket(artwork)} · image=${Boolean(artwork.image_url?.trim())}`,
    );
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
