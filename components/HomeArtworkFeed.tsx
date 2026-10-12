import {
  HomeFeedInlineError,
  HomeSectionHeading,
} from "@/components/HomeFeedSkeletons";
import { HomeFeedRetryButton } from "@/components/HomeFeedRetry";
import { HomeArtworkRecommendationList } from "@/components/HomePersonalizedLists";
import { HomeDailyArtwork } from "@/components/HomeDailyArtwork";
import { ARTWORK_VIEWS_HOME_LIMIT } from "@/lib/artwork-views";
import { loadRecentViewedArtworks } from "@/lib/artwork-views.server";
import { loadDailyHomeArtwork, loadHomeFavorites } from "@/lib/home-data";
import { loadHomeFeedSafely } from "@/lib/home-safe";
import { loadPersonalizedHomeArtworks } from "@/lib/personalized-home-data";
import { ARTWORKS_UNAVAILABLE_MESSAGE } from "@/lib/supabase-artworks";
import { toArtworkCardPayload, toArtworkSpotlightPayload } from "@/lib/artwork";
import {
  PERSONALIZED_HOME_RECOMMENDATION_LIMIT,
} from "@/lib/personalized-home";
import { io } from "next/cache";
import { unstable_rethrow } from "next/navigation";

const SPOTLIGHT_UNAVAILABLE = {
  ok: false as const,
  message: ARTWORKS_UNAVAILABLE_MESSAGE,
};

const PERSONALIZED_UNAVAILABLE = {
  ok: false as const,
  message: ARTWORKS_UNAVAILABLE_MESSAGE,
};

function HomeTodayArtworkUnavailable({ message }: { message: string }) {
  return (
    <section className="px-5" aria-label="오늘의 작품">
      <HomeSectionHeading sans title="오늘의 작품" />
      <HomeFeedInlineError>{message}</HomeFeedInlineError>
      <HomeFeedRetryButton />
    </section>
  );
}

export async function HomeTodayArtworkFeed() {
  try {
    await io();
    // Finish the session read before the shared catalog cache runs.
    // A parallel cookies() call can fail this cached fill.
    await loadHomeFavorites();
    const result = await loadHomeFeedSafely(
      () => loadDailyHomeArtwork(),
      SPOTLIGHT_UNAVAILABLE,
    );
    if (!result.ok) {
      return <HomeTodayArtworkUnavailable message={result.message} />;
    }

    if (result.artworks.length === 0) {
      return (
        <section className="px-5" aria-label="오늘의 작품">
          <HomeSectionHeading sans title="오늘의 작품" />
          <p className="mt-2.5 text-[13px] leading-relaxed text-muted-foreground">
            오늘은 보여 드릴 작품이 없어요.
          </p>
        </section>
      );
    }

    return (
      <section className="px-5" aria-label="오늘의 작품">
        <HomeDailyArtwork
          artworks={result.artworks.map((artwork) =>
            toArtworkSpotlightPayload(artwork),
          )}
        />
      </section>
    );
  } catch (error) {
    unstable_rethrow(error);
    return (
      <HomeTodayArtworkUnavailable message={ARTWORKS_UNAVAILABLE_MESSAGE} />
    );
  }
}

function HomeRecommendationUnavailable({ message }: { message: string }) {
  return (
    <section className="px-5" aria-label="작품 추천">
      <HomeSectionHeading sans title="작품 추천" href="/explore" linkLabel="더보기" />
      <HomeFeedInlineError>{message}</HomeFeedInlineError>
      <HomeFeedRetryButton />
    </section>
  );
}

export async function HomeArtworkRecommendationFeed() {
  try {
    await io();
    await loadHomeFavorites();
    const [result, recent, spotlightResult] = await Promise.all([
      loadHomeFeedSafely(
        () => loadPersonalizedHomeArtworks(),
        PERSONALIZED_UNAVAILABLE,
      ),
      loadHomeFeedSafely(
        () => loadRecentViewedArtworks(ARTWORK_VIEWS_HOME_LIMIT),
        [],
      ),
      loadHomeFeedSafely(
        () => loadDailyHomeArtwork(),
        SPOTLIGHT_UNAVAILABLE,
      ),
    ]);
    if (!result.ok) {
      return <HomeRecommendationUnavailable message={result.message} />;
    }
    const hidden = new Set(recent.map((artwork) => artwork.id));
    const spotlight = spotlightResult.ok ? spotlightResult.artwork : null;
    if (spotlight) {
      hidden.add(spotlight.id);
    }

    const personalized = result.recommendations
      .filter((item) => !hidden.has(item.artwork.id))
      .slice(0, PERSONALIZED_HOME_RECOMMENDATION_LIMIT)
      .map((item) => ({ artwork: toArtworkCardPayload(item.artwork) }));
    if (personalized.length > 0) {
      return (
        <HomeArtworkRecommendationList
          items={personalized}
          href="/taste"
        />
      );
    }

    const discovery = result.discovery
      .filter((artwork) => !hidden.has(artwork.id))
      .slice(0, PERSONALIZED_HOME_RECOMMENDATION_LIMIT)
      .map((artwork) => ({ artwork: toArtworkCardPayload(artwork) }));
    if (discovery.length > 0) {
      return (
        <HomeArtworkRecommendationList
          items={discovery}
          href="/explore"
        />
      );
    }

    return (
      <HomeArtworkRecommendationList
        items={[]}
        href={result.profile.favoriteCount > 0 ? "/taste" : "/explore"}
        showEmptyHint
      />
    );
  } catch (error) {
    unstable_rethrow(error);
    return (
      <HomeRecommendationUnavailable message={ARTWORKS_UNAVAILABLE_MESSAGE} />
    );
  }
}
