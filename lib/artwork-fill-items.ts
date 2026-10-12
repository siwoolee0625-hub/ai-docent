import type { Artwork } from "@/lib/artwork";

export type ArtworkFillItem = {
  artwork: Artwork;
  reason?: string | null;
};

export function toArtworkFillItems(artworks: Artwork[]): ArtworkFillItem[] {
  return artworks.map((artwork) => ({ artwork }));
}
