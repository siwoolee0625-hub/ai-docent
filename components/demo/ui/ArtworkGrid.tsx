// Frozen Wanted demo behavior
import type { Artwork } from "@/lib/artwork";
import {
  ArtworkFillList,
  toArtworkFillItems,
} from "@/components/demo/ui/ArtworkFillList";

type ArtworkGridProps = {
  artworks: Artwork[];
};

export function ArtworkGrid({ artworks }: ArtworkGridProps) {
  return (
    <ArtworkFillList
      items={toArtworkFillItems(artworks)}
      listClassName="grid grid-cols-2 gap-x-3 gap-y-5"
      hideIfImageUnavailable={false}
      prefetch={false}
      empty={
        <p className="py-4 text-[13px] leading-relaxed text-muted-foreground">
          해당하는 작품이 없습니다.
        </p>
      }
    />
  );
}
