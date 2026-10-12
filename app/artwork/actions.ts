"use server";

import { recordCatalogArtworkView } from "@/lib/artwork-views.server";

export async function recordArtworkView(artworkId: string): Promise<void> {
  await recordCatalogArtworkView(artworkId);
}
