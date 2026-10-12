import { HomeActionGrid } from "@/components/HomeActions";
import {
  HomeArtworkRecommendationFeed,
  HomeTodayArtworkFeed,
} from "@/components/HomeArtworkFeed";
import {
  HomeArtworkRecommendationSkeleton,
  HomeSpotlightSkeleton,
} from "@/components/HomeFeedSkeletons";
import { HomeRecentlyViewedFeed } from "@/components/HomeRecentlyViewedFeed";
import { PageHeader } from "@/components/PageHeader";
import { Settings } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

export function HomeView() {
  return (
    <div className="flex min-w-0 flex-col gap-5 pb-4 pt-6">
      <div className="relative px-5">
        <div className="pr-11">
          <PageHeader sans className="[&>p:last-child]:mt-2"
            eyebrow="AI DOCENT"
            title="오늘은 어떤 작품을 만나볼까요?"
            description="작품 탐색부터 취향에 맞는 추천까지 한곳에서."
          />
        </div>
        <Link
          href="/settings"
          aria-label="설정"
          className="absolute right-0 top-0 inline-flex h-11 w-11 items-center justify-center text-muted-foreground hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <Settings className="h-[18px] w-[18px]" strokeWidth={1.35} />
        </Link>
      </div>

      <Suspense fallback={<HomeSpotlightSkeleton />}>
        <HomeTodayArtworkFeed />
      </Suspense>

      <HomeActionGrid />

      <Suspense fallback={<HomeArtworkRecommendationSkeleton />}>
        <HomeArtworkRecommendationFeed />
      </Suspense>

      <Suspense fallback={null}>
        <HomeRecentlyViewedFeed />
      </Suspense>
    </div>
  );
}
