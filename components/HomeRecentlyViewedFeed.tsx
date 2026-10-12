import { RecentlyViewedSection } from "@/components/RecentlyViewedSection";
import { ARTWORK_VIEWS_MAX } from "@/lib/artwork-views";
import { loadRecentViewedArtworks } from "@/lib/artwork-views.server";
import { loadHomeFavorites } from "@/lib/home-data";
import { loadHomeFeedSafely } from "@/lib/home-safe";
import { io } from "next/cache";
import { unstable_rethrow } from "next/navigation";

export async function HomeRecentlyViewedFeed() {
  try {
    await io();
    await loadHomeFavorites();
    // Load the full recent-views window, then filter image-eligible works
    // before the Home display limit so image-less entries do not take a slot.
    const artworks = await loadHomeFeedSafely(
      () => loadRecentViewedArtworks(ARTWORK_VIEWS_MAX),
      [],
    );
    if (artworks.length === 0) {
      return null;
    }

    return <RecentlyViewedSection artworks={artworks} />;
  } catch (error) {
    unstable_rethrow(error);
    return null;
  }
}
