"use server";

import type { Artwork } from "@/lib/artwork";
import { isDemoModeServer } from "@/lib/demo-mode.server";
import { PERSONALIZED_HOME_RECENT_ID_LIMIT } from "@/lib/personalized-home";
import { listArtworksByIds } from "@/lib/supabase-artworks";

export async function loadRecentArtworks(ids: string[]): Promise<Artwork[]> {
  if (await isDemoModeServer()) {
    return [];
  }

  const cleaned = ids
    .filter((id): id is string => typeof id === "string")
    .map((id) => id.trim())
    .filter((id) => id.length > 0 && id.length <= 80)
    .filter((id, index, all) => all.indexOf(id) === index)
    .slice(0, PERSONALIZED_HOME_RECENT_ID_LIMIT);

  if (cleaned.length === 0) {
    return [];
  }

  try {
    return await listArtworksByIds(cleaned);
  } catch {
    return [];
  }
}
