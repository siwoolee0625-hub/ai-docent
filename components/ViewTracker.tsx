"use client";

import { recordRecentlyViewed } from "@/lib/use-recently-viewed";
import { useEffect } from "react";

export function ViewTracker({ artworkId }: { artworkId: string }) {
  useEffect(() => {
    recordRecentlyViewed(artworkId);
  }, [artworkId]);

  return null;
}