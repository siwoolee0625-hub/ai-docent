/**
 * Read-only list of Today's Artwork titles that still need a Korean name.
 * Does not call a translation API and does not write to the database.
 *
 * Run: node --use-system-ca --experimental-strip-types --import ./scripts/register-alias.mjs scripts/report-home-spotlight-titles.ts
 */

import { createClient } from "@supabase/supabase-js";
import { ARTWORK_CARD_SELECT_COLUMNS, parseArtworkRow, type Artwork } from "@/lib/artwork";
import {
  DAILY_ARTWORK_REPEAT_DAYS,
  dailyArtworkCandidates,
  isDeferredDailyArtwork,
  selectDailyArtworkCalendar,
  selectDailyArtworkSequence,
} from "@/lib/daily-artwork";
import { koreaTodayIso } from "@/lib/exhibitions";
import {
  homeSpotlightTitle,
  homeSpotlightTitleReview,
  homeSpotlightTitleState,
} from "@/lib/home-spotlight-title";
import { loadLocalEnvFiles } from "./lib/local-env.ts";

function isoFromOrdinal(ordinal: number): string {
  const date = new Date(ordinal * 86_400_000);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

async function loadArtworks(): Promise<Artwork[]> {
  await loadLocalEnvFiles();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("missing supabase env");
  }
  const supabase = createClient(url, key);
  const all: Artwork[] = [];
  const pageSize = 500;
  let from = 0;
  while (from < 20_000) {
    const { data, error } = await supabase
      .from("artworks")
      .select(ARTWORK_CARD_SELECT_COLUMNS)
      .order("id", { ascending: true })
      .range(from, from + pageSize - 1);
    if (error) {
      throw new Error(error.message);
    }
    const rows = Array.isArray(data) ? data : [];
    for (const row of rows) {
      const artwork = parseArtworkRow(row);
      if (artwork) {
        all.push(artwork);
      }
    }
    if (rows.length < pageSize) {
      break;
    }
    from += pageSize;
  }
  return all;
}

async function main(): Promise<void> {
  const all = await loadArtworks();
  const today = koreaTodayIso();
  const candidates = dailyArtworkCandidates(all);
  const priority = candidates.filter((artwork) => !isDeferredDailyArtwork(artwork));
  const priorityKorean = priority.filter(
    (artwork) => homeSpotlightTitleState(artwork).source !== "review",
  );
  const priorityReview = priority.filter(
    (artwork) => homeSpotlightTitleState(artwork).source === "review",
  );
  const review = candidates.filter(
    (artwork) => homeSpotlightTitleState(artwork).source === "review",
  );
  console.log(
    JSON.stringify({
      candidates: candidates.length,
      priority: priority.length,
      priorityKorean: priorityKorean.length,
      priorityReview: priorityReview.length,
      review: review.length,
    }),
  );

  const month = selectDailyArtworkCalendar(all, today, 30);
  const ids = month.map((row) => row.artwork.id);
  const repeated = month.some((row, index) =>
    month
      .slice(Math.max(0, index - (DAILY_ARTWORK_REPEAT_DAYS - 1)), index)
      .some((earlier) => earlier.artwork.id === row.artwork.id),
  );
  const englishDays = month.filter(
    (row) => homeSpotlightTitleState(row.artwork).source === "review",
  );
  console.log(
    JSON.stringify({
      days: month.length,
      unique: new Set(ids).size,
      repeatedInside30: repeated,
      englishDays: englishDays.length,
    }),
  );
  for (const row of month) {
    const state = homeSpotlightTitleState(row.artwork);
    console.log(
      JSON.stringify({
        date: row.date,
        source: state.source,
        title: state.title,
        catalogTitle: row.artwork.title,
      }),
    );
  }

  const fallback = selectDailyArtworkSequence(all, today);
  console.log(
    JSON.stringify({
      fallback: fallback.map((artwork) => ({
        id: artwork.id,
        source: homeSpotlightTitleState(artwork).source,
        title: homeSpotlightTitle(artwork),
      })),
    }),
  );

  for (const artwork of priorityReview.slice(0, 8)) {
    const review = homeSpotlightTitleReview(artwork);
    console.log(
      JSON.stringify({
        excluded: artwork.id,
        title: artwork.title,
        reason: review?.reason,
      }),
    );
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "failed");
  process.exitCode = 1;
});
