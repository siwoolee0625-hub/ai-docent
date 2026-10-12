import "server-only";

import { listExploreCatalogIndex, listCatalogIndex } from "@/lib/supabase-artworks";
import { isExploreGridArtwork } from "@/lib/korean-discovery-images";
import { pickTasteStarterPool } from "@/lib/taste-starter";
import type { Artwork } from "@/lib/artwork";
import { cacheLife } from "next/cache";

export async function loadTasteStarterPool(): Promise<Artwork[]> {
  "use cache";
  cacheLife("hours");
  try {
    const catalog = (await listExploreCatalogIndex()).filter(isExploreGridArtwork);
    const pool = pickTasteStarterPool(catalog);
    if (pool.length > 0) {
      return pool;
    }
  } catch {
    // Fall through to the smaller cached catalog.
  }

  const fallback = (await listCatalogIndex()).filter(isExploreGridArtwork);
  return pickTasteStarterPool(fallback);
}
