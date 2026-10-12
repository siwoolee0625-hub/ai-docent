"use client";

import { HomeSpotlightCard } from "@/components/HomeSpotlightCard";
import type { Artwork } from "@/lib/artwork";
import { useState } from "react";

export function HomeDailyArtwork({ artworks }: { artworks: Artwork[] }) {
  const [index, setIndex] = useState(0);
  const artwork = artworks[index];
  if (!artwork) {
    return null;
  }

  const canAdvance = index < artworks.length - 1;

  return (
    <HomeSpotlightCard
      key={artwork.id}
      artwork={artwork}
      onImageFailed={
        canAdvance
          ? () => {
              setIndex((current) =>
                current < artworks.length - 1 ? current + 1 : current,
              );
            }
          : undefined
      }
    />
  );
}
