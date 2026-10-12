import { ArtworkFillList } from "@/components/ArtworkFillList";
import { HomeSectionHeading } from "@/components/HomeFeedSkeletons";
import { toArtworkCardPayload, type Artwork } from "@/lib/artwork";
import { toArtworkFillItems } from "@/lib/artwork-fill-items";
import {
  ARTWORK_VIEWS_HOME_LIMIT,
  selectHomeRecentlyViewedVisualArtworks,
} from "@/lib/artwork-views";

export function RecentlyViewedSection({
  artworks,
}: {
  artworks: Artwork[];
}) {
  const visualArtworks = selectHomeRecentlyViewedVisualArtworks(
    artworks,
    ARTWORK_VIEWS_HOME_LIMIT,
  );
  if (visualArtworks.length === 0) {
    return null;
  }

  return (
    <ArtworkFillList
      items={toArtworkFillItems(visualArtworks.map(toArtworkCardPayload))}
      limit={ARTWORK_VIEWS_HOME_LIMIT}
      variant="compact"
      prefetch
      hideIfImageUnavailable
      heading={
        <HomeSectionHeading sans
          title="최근 본 작품"
          href="/history"
          linkLabel="더보기"
        />
      }
      sectionClassName="min-w-0 px-5"
      listClassName="mt-3.5 flex min-w-0 gap-3 overflow-x-auto pb-1 [scrollbar-width:none]"
    />
  );
}
