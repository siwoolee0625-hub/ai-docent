"use client";

import { recordArtworkView } from "@/app/artwork/actions";
import { isArtworkUuid } from "@/lib/artwork";
import { isDemoModeClient } from "@/lib/demo-mode";
import { useEffect } from "react";

export function ArtworkViewRecorder({ artworkId }: { artworkId: string }) {
  useEffect(() => {
    if (!isArtworkUuid(artworkId) || isDemoModeClient()) {
      return;
    }

    void recordArtworkView(artworkId);
  }, [artworkId]);

  return null;
}
