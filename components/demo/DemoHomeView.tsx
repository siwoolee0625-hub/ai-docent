// FROZEN WANTED DEMO — do not modify unless explicitly requested
import { HomeActionGrid, HomeBrowsePills } from "@/components/demo/DemoHomeActions";
import {
  HomeRecommendationFeed,
  HomeSpotlightFeed,
} from "@/components/demo/DemoHomeArtworkFeed";
import { HomeExhibitionFeed } from "@/components/demo/DemoHomeExhibitionFeed";
import {
  HomeExhibitionFeedSkeleton,
  HomeRecommendationSkeleton,
  HomeSpotlightSkeleton,
} from "@/components/HomeFeedSkeletons";
import { PageHeader } from "@/components/PageHeader";
import { Suspense } from "react";

export function DemoHomeView() {
  return (
    <div className="flex flex-col gap-5 pb-4 pt-6">
      <PageHeader
        className="px-5"
        eyebrow="AI DOCENT"
        title="오늘은 어떤 작품을 만나볼까요?"
        description="작품 탐색, 취향 추천, 전시까지 한곳에서."
      />

      <Suspense fallback={<HomeSpotlightSkeleton />}>
        <HomeSpotlightFeed />
      </Suspense>

      <HomeActionGrid />

      <Suspense fallback={<HomeRecommendationSkeleton />}>
        <HomeRecommendationFeed />
      </Suspense>

      <Suspense fallback={<HomeExhibitionFeedSkeleton />}>
        <HomeExhibitionFeed />
      </Suspense>

      <HomeBrowsePills />
    </div>
  );
}
