import { ArtworkFillList } from "@/components/ArtworkFillList";
import type { Artwork } from "@/lib/artwork";
import { toArtworkFillItems } from "@/lib/artwork-fill-items";

type ArtworkGridProps = {
  artworks: Artwork[];
  /** Eager-load this many leading cards. Explore uses the first row only. */
  priorityCount?: number;
};

export function ArtworkGrid({ artworks, priorityCount = 0 }: ArtworkGridProps) {
  return (
    <ArtworkFillList
      items={toArtworkFillItems(artworks)}
      listClassName="grid grid-cols-2 gap-x-3 gap-y-5"
      hideIfImageUnavailable={false}
      prefetch={false}
      priorityCount={priorityCount}
      empty={
        <p className="py-4 text-[13px] leading-relaxed text-muted-foreground">
          해당하는 작품이 없습니다.
        </p>
      }
    />
  );
}
